# -*- coding: utf-8 -*-
"""Pre-PR KB Quality Harness — công cụ QA độc lập (nằm trong `scripts/`, KHÔNG đóng gói vào `app/`).

Tái sử dụng `doi_song_khuon.kiem_giong_van()`. Chạy trước khi push bất kỳ PR KB / luận giải nào:
    cd engine && PYTHONPATH=. .venv/bin/python scripts/kiem_pr_kb.py --diff origin/main
    cd engine && PYTHONPATH=. .venv/bin/python scripts/kiem_pr_kb.py --all

8 cửa ải khóa các nhóm lỗi hệ thống từ bản review Đợt 2–3:
1. `kiem_lo_ma_noi_bo` (fail-closed): quét MỌI chuỗi báo cáo (kể cả field mới tương lai), chỉ bỏ qua denylist
   khóa kỹ thuật tường minh + baseline nợ cũ trên `main` (`dang_di`, `sap_toi`, `da_qua`).
2. `kiem_giong_phan_hung_va_bd1b`: bắt giọng phán hung (chỉ miễn đúng 1 câu cũ có sẵn trên `main` ở `dung_nguyen_ky_cuu`,
   mọi câu mới kể cả trong Kinh Dịch đều bị chặn) + kiểm BD-1b (chương/năm `thuan` không nhận câu dè chừng).
3. `kiem_ast_py`: AST check `except ...: pass`, `lru_cache`/`read_text` trong `app/kb/`, cảnh báo chuỗi EN cứng trong `app/luangiai/`.
4. `kiem_phu_en_kb`: bản phủ `kb/data/en/*.json` — 0 dấu tiếng Việt & 0 khóa lạ ngoài bản gốc VI.
5. `kiem_tan_suat_1000_la`: đo tần suất detector trên 1.000 lá Bát Tự thật (sức thân thật từ `phan_tich`, seed độc lập).
6. `kiem_web_khong_regex_van_ban`: bắt `.tsx` dùng regex `^Theo`/`^Per` tách văn bản prose từ engine.
7. `kiem_han_do_loi_viet`: tên riêng/thuật ngữ đặc thù trong lời Việt (du niên Bát trạch, cửa Kỳ Môn) phải có chữ Hán đỡ trong cùng mục.
8. `kiem_phuong_cau_han`: phía ghi trong trường `phuong` có cấu trúc phải có chữ phương/quái/sơn tương ứng trong câu Hán."""
from __future__ import annotations

import argparse
import ast
import datetime as dt
import json
import random
import re
import string
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any, Callable

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / "engine"
if str(ENGINE) not in sys.path:
    sys.path.insert(0, str(ENGINE))

from app.luangiai import doi_song_khuon as kh  # noqa: E402

# Denylist khóa kỹ thuật thuần enum/id (KHÔNG phải chữ hiển thị); đã gỡ `chu_de`, `mau`, `huong`, `than`, `hinh`
# vì các khóa đó ở một số route chứa chuỗi/đối tượng hiển thị cho người dùng.
_KHOA_KY_THUAT = frozenset({
    "ma", "ma_mau", "mo_dun", "phien_ban", "loai", "loai_goc", "loai_dc", "muc", "phai",
    "nhom", "nhom_kb", "nhom_chinh", "y_dinh_chung", "ngay_xem", "tu_chuong", "cuc",
    "ma_dung_hoa", "khu_vuc", "trang_thai", "trang_thai_son", "trang_thai_huong",
    "thieu", "key", "id", "slug", "url", "href", "path", "source_id", "school_id",
    "vai", "vai_doc", "moc_nam", "chi_so", "data_testid", "gioi_tinh", "lich", "thang_nhuan",
    "che_do", "truong_phai", "kieu", "hanh", "can", "chi", "quai", "son",
    "cach_dung", "nhom_sao", "cap_do", "ket_luan_than", "bo_loc", "nguon_ma",
    "ten_en", "ma_hinh", "ma_cung", "ma_sao", "ma_que", "duong_dan", "icon",
    "mau_sac", "nhan_tag", "linh_vuc", "phan_loai_ma", "loai_cau",
})

# Cửa 7: tên riêng trong lời Việt `y` → chữ Hán (regex) bắt buộc có trong `han` của CÙNG mục. Mỗi bảng chỉ áp cho tệp
# của mảng nó (tiền tố tên tệp): "sinh khí" ở Nhân tướng / Kinh Dịch / Huyền Không là nghĩa thường (sức sống, vận khí),
# không phải du niên Bát trạch. Sách gọi một du niên bằng nhiều tên (Thiên Y = 天乙 / 巨門; Phục Vị = 伏唫 / 福德 / 輔弼…)
# — bảng nhận đủ tên ấy để không báo sai.
_DU_NIEN_HAN: tuple[tuple[str, str], ...] = (
    ("sinh khí", r"生[氣气]|貪狼"),
    ("diên niên", r"延年|武曲"),
    ("thiên y", r"天[醫医乙]|巨門"),
    ("phục vị", r"伏[位唫吟]|福德|輔弼|左輔"),
    ("ngũ quỷ", r"五鬼|廉貞"),
    ("lục sát", r"六[煞殺]|文曲"),
    ("họa hại", r"[禍祸]害|祿存"),
    ("hoạ hại", r"[禍祸]害|祿存"),
    ("tuyệt mệnh", r"[絕绝]命|破軍"),
    ("nhóm đông", r"[東东]"),
    ("nhóm tây", r"西"),
)
# Tên cửa Kỳ Môn nhận theo CHỮ HOA ("cửa Sinh", "Cửa Khai") — kho luôn viết hoa tên cửa; "cửa sinh sống", "cửa kinh doanh",
# "cửa khai trương" viết thường nên không khớp. Không cần danh sách từ loại trừ gõ tay. Luật có chữ hoa trong mẫu so trên
# lời gốc (giữ hoa thường); luật thường so trên lời viết thường.
_CUA_HAN: tuple[tuple[str, str], ...] = (
    (r"[cC]ửa Hưu\b", r"休"),
    (r"[cC]ửa Sinh\b", r"生(?![氣气])"),        # 生 của 生氣 (du niên) không thay được cửa Sinh
    (r"[cC]ửa Thương\b", r"[傷伤]"),
    (r"[cC]ửa Đỗ\b", r"杜"),
    (r"[cC]ửa Cảnh\b", r"景"),
    (r"[cC]ửa Tử\b", r"死"),
    (r"[cC]ửa Kinh\b", r"[驚惊]"),
    (r"[cC]ửa Khai\b", r"[開开]"),
)
# Lục Thân Kinh Dịch (Tăng San Bốc Dịch / Hoàng Kim Sách): lời Việt nhắc tên hào Lục Thân thì câu Hán trong cùng mục
# phải có chữ tương ứng (Phúc Thần 福 là tên gọi khác của Tử Tôn trong sách cổ). Bắt lỗi ghép nhầm câu sách lệch hào chính.
_LUC_THAN_HAN: tuple[tuple[str, str], ...] = (
    (r"\bphụ mẫu\b", r"父"),
    (r"\bhuynh đệ\b", r"兄"),
    (r"\btử tôn\b", r"子|孫|孙|福"),
    (r"\bthê tài\b", r"財|财|妻"),
    (r"\bquan quỷ\b", r"官|鬼"),
)
# (tiền tố tệp, tiền tố tệp loại trừ, bảng luật)
_THUAT_NGU_THEO_MANG: tuple[tuple[str, tuple[str, ...], tuple[tuple[str, str], ...]], ...] = (
    ("phongthuy_", ("phongthuy_huyen_khong", "phongthuy_tham_thi"), _DU_NIEN_HAN),
    ("ky_mon_", (), _CUA_HAN),
    ("kinhdich_", (), _LUC_THAN_HAN),
)


def _luat_cho_tep(ten: str) -> tuple[tuple[str, str], ...]:
    ra: list[tuple[str, str]] = []
    for dau, tru, bang in _THUAT_NGU_THEO_MANG:
        if ten.startswith(dau) and not ten.startswith(tru):
            ra.extend(bang)
    return tuple(ra)

# Nợ kỹ thuật lịch sử có sẵn trên origin/main (f9485795) — ghi nhận tường minh để chặn mọi vi phạm MỚI
_BASELINE_SLUG_CU = frozenset({"dang_di", "sap_toi", "da_qua"})
_BASELINE_PHAN_HUNG_CU = frozenset({
    "Ứng nghiệm cát vào ngày/tháng Dụng Thần hoặc Nguyên Thần đắc lệnh, xung khai chỗ hợp; ứng hung vào ngày Kỵ Thần vượng.",
})

_RE_SLUG_NOI_BO = re.compile(r"\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b")
_RE_VIET = re.compile(
    r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ"
    r"ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]"
)
_CUM_PHAN_HUNG = (
    "ứng hung", "đại hung", "cực hung", "sát chủ", "tổn thọ", "chết yểu", "tai họa nặng", "phá sản",
)
_CUM_DE_CHUNG_NAM_THUAN = (
    "giữ biên an toàn",
    "phương án dự phòng",
    "cần giữ nhịp chủ động",
    "chủ động phòng thủ",
    "nên tránh",
)
_RE_WEB_PROSE_REGEX = re.compile(r"/\^\(?(?:Theo|Per)\b")
_RE_EN_PROSE = re.compile(r"^[A-Z][a-z]+(?:\s+[A-Za-z0-9,.;:'\"()/–-]+){5,}$")


def _duyet_chu_hien_thi(obj: Any, duong: str = "$") -> list[tuple[str, str]]:
    """Fail-closed: duyệt MỌI chuỗi trong JSON báo cáo, chỉ bỏ qua denylist khóa kỹ thuật tường minh."""
    ra: list[tuple[str, str]] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            ks = str(k)
            if ks.startswith("_") or ks in _KHOA_KY_THUAT:
                continue
            if ks == "viec" and isinstance(v, str):
                continue  # enum mã chủ đề (`tra_loi.viec`), không phải danh sách câu việc
            ra.extend(_duyet_chu_hien_thi(v, f"{duong}.{ks}"))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            ra.extend(_duyet_chu_hien_thi(v, f"{duong}[{i}]"))
    elif isinstance(obj, str) and obj.strip():
        ra.append((duong, obj))
    return ra


_KHOA_HIEN_THI_DON = frozenset({"ten", "tieu_de", "tom_tat", "ket_luan", "noi_dung", "dau_hieu", "ung_ky",
                                "loi", "y", "mo_ta", "doan"})


def kiem_lo_ma_noi_bo(bao_cao: dict, bo_qua: set[str] | None = None) -> list[str]:
    """Cửa 1 (fail-closed): Bắt mã nội bộ `snake_case` lọt vào câu chữ hiển thị (và cả giá trị đơn ở `ten`/`tieu_de`/`dau_hieu`...)."""
    cho_phep = _BASELINE_SLUG_CU | (bo_qua or set())
    loi: list[str] = []
    for duong, txt in _duyet_chu_hien_thi(bao_cao):
        if "http://" in txt or "https://" in txt or txt.startswith("/"):
            continue
        khoa_cuoi = duong.rsplit(".", 1)[-1].split("[", 1)[0]
        if " " not in txt and khoa_cuoi not in _KHOA_HIEN_THI_DON:
            continue
        for m in _RE_SLUG_NOI_BO.findall(txt):
            if m in cho_phep:
                continue
            loi.append(f"Lộ mã nội bộ `{m}` tại {duong}: {txt[:90]}")
    return loi


def kiem_giong_phan_hung_va_bd1b(bao_cao: dict, mo_dun: str | None = None) -> list[str]:
    """Cửa 2: Bắt giọng phán hung (toàn báo cáo, kết hợp `doi_song_khuon.kiem_giong_van`)
    và kiểm tra BD-1b (chương/năm chấm `thuan` không nhận câu dè chừng/phòng thủ trong `can_cu`)."""
    loi: list[str] = []
    for duong, txt in _duyet_chu_hien_thi(bao_cao):
        if txt.strip() in _BASELINE_PHAN_HUNG_CU:
            continue
        low = txt.lower()
        for cum in _CUM_PHAN_HUNG:
            if cum in low:
                loi.append(f"Giọng phán hung `{cum}` tại {duong}: {txt[:90]}")

    for vi_tri, cum in kh.kiem_giong_van(bao_cao, mo_dun=mo_dun):
        loi.append(f"Vi phạm giọng văn `{cum}` tại {vi_tri}")

    for c in bao_cao.get("chuong") or []:
        if not isinstance(c, dict) or c.get("muc") != "thuan":
            continue
        ma_c = c.get("ma", "?")
        for idx, line in enumerate(c.get("can_cu") or []):
            low = str(line).lower()
            for cum in _CUM_DE_CHUNG_NAM_THUAN:
                if cum in low:
                    loi.append(f"BD-1b ngược mức `thuan` tại chuong[{ma_c}].can_cu[{idx}] chứa `{cum}`: {str(line)[:90]}")
    return loi


def kiem_ast_py(duong_dan: Path, dong_moi: set[int] | None = None) -> tuple[list[str], list[str]]:
    """Cửa 3: Phân tích AST file `.py` — trả `(loi_chan, canh_bao)`.
    Khi `dong_moi` được truyền (chế độ `--diff`), chỉ chặn `except: pass` nằm trên dòng mới thêm
    để không chặn oan các tệp cũ trên `main` khi có PR chạm vào dòng khác."""
    src = duong_dan.read_text(encoding="utf-8")
    tree = ast.parse(src, filename=str(duong_dan))
    loi: list[str] = []
    canh_bao: list[str] = []
    posix = duong_dan.as_posix()

    for node in ast.walk(tree):
        if isinstance(node, ast.ExceptHandler):
            if len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
                if dong_moi is None or node.lineno in dong_moi or node.body[0].lineno in dong_moi:
                    loi.append(f"{duong_dan.name}:{node.lineno} — `except ...: pass` nuốt lỗi im lặng")

    ngoai_le_kb = {"nap.py", "loi.py", "tham_dinh.py", "ngay_cap_nhat.py", "do_rieng.py", "store.py", "__init__.py",
                   "sach_ghi.py", "ban_quyen.py"}      # ban_quyen.py đọc kho riêng NGOÀI repo (KB_RIENG_DIR) — không qua nap
    if "/app/kb/" in posix and duong_dan.name not in ngoai_le_kb:
        for so, dong in enumerate(src.splitlines(), 1):
            if dong_moi is not None and so not in dong_moi:
                continue                                   # chế độ --diff: chỉ chặn dòng mới (như except: pass)
            if re.search(r"@lru_cache|functools\.lru_cache", dong):
                loi.append(f"{duong_dan.name}:{so} — dùng `lru_cache` trong app/kb/ (phải dùng `@nap.nho`)")
            if ".read_text(" in dong:
                loi.append(f"{duong_dan.name}:{so} — dùng `.read_text(` trong app/kb/ (phải dùng `nap.doc`)")

    if "/app/luangiai/" in posix:
        parent_map = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
        for node in ast.walk(tree):
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                s = node.value.strip()
                if len(s) < 35 or _RE_VIET.search(s) or not _RE_EN_PROSE.match(s):
                    continue
                p = parent_map.get(node)
                if isinstance(p, ast.Expr):
                    continue
                if isinstance(p, ast.Call) and isinstance(p.func, ast.Name) and p.func.id in ("L", "L3"):
                    continue
                canh_bao.append(f"{duong_dan.name}:{node.lineno} — chuỗi EN viết cứng (nên chuyển sang L() / kb/data/en/): {s[:70]}")

    return loi, canh_bao


# Khóa mảng tra cứu tên cung nội bộ trong KB (không phải lời hiển thị cho người dùng bản Anh)
_KHOA_EN_BO_QUA_DAU = frozenset({"cung_xem", "cung_con"})
# Từ mượn tiếng Pháp nguyên văn trong sách A.E. Waite 1910 (Tarot) có dấu ê/é trùng regex dấu Việt
_TU_PHAP_WAITE = ("_bien-être_", "_Métier_")


def kiem_phu_en_kb(data_dir: Path, chi_tep: set[str] | None = None) -> list[str]:
    """Cửa 4: Kiểm toàn bộ `kb/data/en/**/*.json` — 0 dấu tiếng Việt; có gốc VI thì kiểm thêm 0 khóa lạ;
    không có gốc VI (như `en/loi_khuon.json`, `en/loi/*.json`) vẫn kiểm dấu tiếng Việt + cú pháp `{placeholder}`."""
    en_dir = data_dir / "en"
    if not en_dir.exists():
        return []
    loi: list[str] = []
    _fmt = string.Formatter()

    def _co_dau_viet(s: str) -> bool:
        sach = s
        for t in _TU_PHAP_WAITE:
            sach = sach.replace(t, "")
        return bool(_RE_VIET.search(sach))

    def _kiem_placeholder(s: str, duong: str, tep: str) -> None:
        if "{" not in s and "}" not in s:
            return
        try:
            list(_fmt.parse(s))
        except ValueError as err:
            loi.append(f"en/{tep} lỗi cú pháp placeholder tại {duong} ({err}): {s[:80]}")

    def _so_khoa(goc: Any, phu: Any, duong: str, tep: str, khoa_cha: str = "") -> None:
        if khoa_cha in _KHOA_EN_BO_QUA_DAU:
            return
        if isinstance(phu, str):
            if _co_dau_viet(phu):
                loi.append(f"en/{tep} lọt dấu tiếng Việt tại {duong}: {phu[:80]}")
            return
        if isinstance(phu, dict) and isinstance(goc, dict):
            for k, v in phu.items():
                if str(k).startswith("_"):
                    continue
                if k not in goc:
                    # Khóa chia số ít tiếng Anh (vd `co_dep_mot` đi kèm `co_dep` ở bản gốc VI) là hợp lệ
                    if isinstance(k, str) and k.endswith("_mot") and k[:-4] in goc:
                        _so_khoa(goc[k[:-4]], v, f"{duong}.{k}", tep, k)
                        continue
                    loi.append(f"en/{tep} có khóa lạ `{k}` không tồn tại ở bản gốc tại {duong}")
                else:
                    _so_khoa(goc[k], v, f"{duong}.{k}", tep, k)
        elif isinstance(phu, list) and isinstance(goc, list):
            for i, v in enumerate(phu):
                if i < len(goc):
                    _so_khoa(goc[i], v, f"{duong}[{i}]", tep, khoa_cha)
                elif isinstance(v, str) and _co_dau_viet(v):
                    loi.append(f"en/{tep} lọt dấu tiếng Việt tại {duong}[{i}]: {v[:80]}")

    def _quet_doc_lap(phu: Any, duong: str, tep: str, *, kiem_fmt: bool, khoa_cha: str = "") -> None:
        if khoa_cha in _KHOA_EN_BO_QUA_DAU:
            return
        if isinstance(phu, str):
            if _co_dau_viet(phu):
                loi.append(f"en/{tep} lọt dấu tiếng Việt tại {duong}: {phu[:80]}")
            if kiem_fmt:
                _kiem_placeholder(phu, duong, tep)
            return
        if isinstance(phu, dict):
            for k, v in phu.items():
                if str(k).startswith("_"):
                    continue
                _quet_doc_lap(v, f"{duong}.{k}", tep, kiem_fmt=kiem_fmt, khoa_cha=str(k))
        elif isinstance(phu, list):
            for i, v in enumerate(phu):
                _quet_doc_lap(v, f"{duong}[{i}]", tep, kiem_fmt=kiem_fmt, khoa_cha=khoa_cha)

    for p in sorted(en_dir.rglob("*.json")):
        rel = p.relative_to(en_dir).as_posix()
        if chi_tep is not None and rel not in chi_tep and p.name not in chi_tep:
            continue
        try:
            phu_data = json.loads(p.read_text("utf-8"))
        except json.JSONDecodeError as err:
            loi.append(f"en/{rel} không phải JSON hợp lệ: {err}")
            continue
        goc_p = data_dir / rel
        if goc_p.exists():
            _so_khoa(json.loads(goc_p.read_text("utf-8")), phu_data, "$", rel)
        else:
            _quet_doc_lap(phu_data, "$", rel, kiem_fmt=(rel == "loi_khuon.json" or rel.startswith("loi/")))
    return loi


def kiem_tan_suat_1000_la(
    bo_do: Callable[[dict], list[str]],
    *,
    so_la: int = 1000,
    tran: float = 0.10,
    seed: int = 20261130,
) -> tuple[dict[str, float], list[str]]:
    """Cửa 5: Đo tần suất detector trên `so_la` lá Bát Tự thật (sức thân thật từ `phan_tich`, seed độc lập)."""
    from app.luangiai import battu_doi_song as btd  # noqa: PLC0415

    rng = random.Random(seed)
    dem: Counter[str] = Counter()
    for _ in range(so_la):
        nam, thang, ngay, gio = rng.randint(1955, 2010), rng.randint(1, 12), rng.randint(1, 28), rng.randint(0, 23)
        gt = rng.choice(("nam", "nu"))
        pt = btd.phan_tich(btd._la_so({"lich": dt.datetime(nam, thang, ngay, gio, 0), "gioi_tinh": gt}))
        for ma in set(bo_do(pt)):
            dem[ma] += 1
    ty_le = {k: round(v / so_la, 4) for k, v in dem.items()}
    vuot = [f"Luật `{k}` bắn {v}/{so_la} lá ({v * 100 / so_la:.1f}% > {tran * 100:.0f}%)" for k, v in dem.items() if v / so_la > tran]
    return ty_le, vuot


def kiem_web_khong_regex_van_ban(duong_dan: Path) -> list[str]:
    """Cửa 6: Bắt component `.tsx`/`.ts` dùng regex tách prose `^Theo` / `^Per` từ chuỗi engine trả."""
    src = duong_dan.read_text(encoding="utf-8")
    loi: list[str] = []
    for i, line in enumerate(src.splitlines(), 1):
        if _RE_WEB_PROSE_REGEX.search(line):
            loi.append(f"{duong_dan.name}:{i} — dùng regex tách câu prose từ engine (hãy trả object có cấu trúc): {line.strip()[:80]}")
    return loi


def kiem_han_do_loi_viet(duong_dan: Path) -> list[str]:
    """Cửa 7 (deterministic, 0 AI): Với mỗi mục KB có `han` và `y` (không gắn `tom_y`),
    mỗi tên riêng/thuật ngữ đặc thù trong lời Việt `y` phải có chữ Hán tương ứng trong `han`."""
    luat = _luat_cho_tep(duong_dan.name)
    if not luat:
        return []
    data = json.loads(duong_dan.read_text(encoding="utf-8"))
    loi: list[str] = []

    def _duyet(obj: Any, duong: str) -> None:
        if isinstance(obj, dict):
            han = obj.get("han")
            y = obj.get("y")
            if isinstance(han, str) and han.strip() and isinstance(y, str) and y.strip() and not obj.get("tom_y"):
                low = y.lower()
                for thuat_ngu, mau in luat:
                    nguon = y if any(ch.isupper() for ch in thuat_ngu.replace("[cC]", "")) else low
                    if re.search(thuat_ngu, nguon) and not re.search(mau, han):
                        loi.append(
                            f"{duong_dan.name} {duong}: lời Việt nhắc «{thuat_ngu.replace(chr(92) + 'b', '').replace('[cC]', 'c').lower()}» nhưng câu Hán «{han[:32]}» không có {mau}"
                        )
            for k, v in obj.items():
                _duyet(v, f"{duong}.{k}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                _duyet(v, f"{duong}[{i}]")

    _duyet(data, "$")
    return loi


# Cửa 8: mục có `phuong` [{phuong: …}] (dữ liệu có cấu trúc dựng từ câu sách) → mỗi phía phải có chữ phương / quái / sơn
# tương ứng trong `han`. Bắt kiểu lỗi cắt mất vế câu mà cửa 7 (dựa vào tên riêng) bỏ sót. Chữ chép lệch của bản gõ
# (vd 己 thay 巳) sửa ở bảng đính chính của script nạp, không nới bảng chữ ở đây.
# Mỗi phía nhận: tên quái; «正X» / «X方» với X không đứng sau 東 / 西 (để «東北方» không tính là Bắc); chuỗi chữ sơn của
# phía ấy đi liền «字» / «方», hoặc ≥ 2 chữ sơn cùng phía đi liền («甲乙») — chữ sơn đứng một mình hay mang nghĩa khác
# (子孫, 人丁…).
def _phuong(que: str, chinh: str, son: str) -> str:
    return rf"{que}|(?<![東西]){chinh}方|正{chinh}|[{son}]{{1,3}}[字方]|[{son}]{{2,3}}"


_PHUONG_HAN: dict[str, str] = {
    "Bắc": _phuong("坎", "北", "壬子癸"), "Nam": _phuong("離", "南", "丙午丁"),
    "Đông": _phuong("震", "東", "甲卯乙"), "Tây": _phuong("兌", "西", "庚酉辛"),
    "Đông Nam": r"巽|㢲|東南|[辰巳]{1,2}[字方]|辰巳|巳辰", "Tây Bắc": r"乾|西北|[戌亥]{1,2}[字方]|戌亥|亥戌",
    "Tây Nam": r"坤|西南|[未申]{1,2}[字方]|未申|申未", "Đông Bắc": r"艮|東北|[丑寅]{1,2}[字方]|丑寅|寅丑",
}


def kiem_phuong_cau_han(duong_dan: Path) -> list[str]:
    data = json.loads(duong_dan.read_text(encoding="utf-8"))
    loi: list[str] = []

    def _duyet(obj: Any, duong: str) -> None:
        if isinstance(obj, dict):
            han, ds = obj.get("han"), obj.get("phuong")
            if isinstance(han, str) and isinstance(ds, list):
                for ph in ds:
                    ten = ph.get("phuong") if isinstance(ph, dict) else None
                    if ten in _PHUONG_HAN and not re.search(_PHUONG_HAN[ten], han):
                        loi.append(f"{duong_dan.name} {duong}: phía «{ten}» không có chữ phương / sơn nào trong câu Hán «{han[:32]}»")
            for k, v in obj.items():
                _duyet(v, f"{duong}.{k}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                _duyet(v, f"{duong}[{i}]")

    _duyet(data, "$")
    return loi


def _diem_tach_nhanh(base: str) -> str:
    """Tìm merge-base giữa `base` và HEAD để `--diff` chỉ bắt tệp PR này sửa."""
    try:
        return subprocess.check_output(
            ["git", "-C", str(ROOT), "merge-base", base, "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
    except subprocess.CalledProcessError:
        return base


def _dong_moi_trong_diff(base_ref: str, duong_dan: Path) -> set[int]:
    """Trả tập số dòng mới thêm/sửa của `duong_dan` so với `base_ref`."""
    rel = duong_dan.relative_to(ROOT).as_posix()
    out = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff", "-U0", base_ref, "--", rel],
        text=True,
    )
    dong: set[int] = set()
    for ln in out.splitlines():
        m = re.match(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", ln)
        if m:
            cur = int(m.group(1))
            count = int(m.group(2)) if m.group(2) is not None else 1
            for k in range(cur, cur + count):
                dong.add(k)
    return dong


def _tep_thay_doi(base: str) -> tuple[str, list[Path]]:
    ref = _diem_tach_nhanh(base)
    out = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff", "--name-only", "--diff-filter=ACMR", ref],
        text=True,
    )
    return ref, [ROOT / ln.strip() for ln in out.splitlines() if ln.strip() and (ROOT / ln.strip()).exists()]


# Nợ cũ đã soát (2026-11-30) khi quét mẫu golden: chuỗi có mã nhưng KHÔNG tới mắt người dùng.
# (tiền tố mã lượt gọi, regex đường dẫn JSON, lý do)
_BASELINE_MAU: tuple[tuple[str, str, str], ...] = (
    ("thanso.do_nhay.", r"^\$\.canh_bao\[\d+\]$", "route nội bộ, web không gọi"),
    ("tuvi.hop_tham.", r"^\$\.diem\.tieu_chi\[\d+\]\.ket_luan$", "mã mức; web đổi ra chữ bằng MAU_KET_LUAN"),
)
MAU_GOLDEN = ENGINE / "fixtures" / "golden" / "dau_ra_vi" / "mau.json.gz"


def _trong_baseline_mau(ma: str, thong_bao: str) -> bool:
    m = re.search(r" tại (\$\S*?):", thong_bao)
    duong = m.group(1) if m else ""
    return any(ma.startswith(dau) and re.match(mau, duong) for dau, mau, _ in _BASELINE_MAU)


def kiem_mau_golden(duong_dan: Path = MAU_GOLDEN) -> list[str]:
    """Cửa 1 + 2 trên MỌI mẫu đầu ra golden bản Việt (~540 lượt gọi đủ các mảng) thay vì một lá mẫu mỗi môn.
    Golden chỉ sinh lại khi cố ý đổi lời, nên lỗi mới trong lời hiện ra ở đây ngay lượt sinh lại."""
    import gzip  # noqa: PLC0415

    mau = json.loads(gzip.open(duong_dan).read())
    loi: list[str] = []
    for ma, noi_dung in sorted(mau.items()):
        try:
            bc = json.loads(noi_dung)
        except ValueError:
            continue
        if not isinstance(bc, (dict, list)):
            continue
        for x in kiem_lo_ma_noi_bo(bc) + kiem_giong_phan_hung_va_bd1b(bc if isinstance(bc, dict) else {"ds": bc}):
            if not _trong_baseline_mau(ma, x):
                loi.append(f"[{ma}] {x}")
    return loi


def _kiem_bao_cao_mau() -> list[str]:
    from app import ngon_ngu  # noqa: PLC0415
    from app.calc import ky_mon as km_calc  # noqa: PLC0415
    from app.hoidap import kinhdich as hd_kd  # noqa: PLC0415
    from app.luangiai import battu_doi_song as btd, ky_mon as km_lg, phongthuy_doi_song as ptd, tuvi_doi_song as tvd  # noqa: PLC0415

    loi: list[str] = []
    ngay = dt.date(2026, 11, 29)
    co_iztro = (ENGINE / "ziwei" / "node_modules" / "iztro" / "package.json").exists()

    mau = [
        ("battu_vi", btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay), "battu"),
        ("phongthuy_vi", ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay), "phongthuy"),
        ("kinhdich_vi", hd_kd.tra_loi("Xin việc tháng này có thuận không?", "tu_dong", gia_tri_hao=[8, 7, 6, 8, 7, 8], thoi_diem=dt.datetime(2026, 6, 15, 9, 0)), "kinhdich"),
        ("kymon_vi", km_lg.doc_gio(km_calc.ban_gio(1, True, 0), viec="di_xa"), "kymon"),
    ]
    if co_iztro:
        mau.append(("tuvi_vi", tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay), "tuvi"))
    for ten, bc, mod in mau:
        loi.extend(f"[{ten}] {x}" for x in kiem_lo_ma_noi_bo(bc))
        loi.extend(f"[{ten}] {x}" for x in kiem_giong_phan_hung_va_bd1b(bc, mo_dun=mod))

    with ngon_ngu.dung("en"):
        mau_en = [
            ("battu_en", btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay)),
            ("phongthuy_en", ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay)),
        ]
        if co_iztro:
            mau_en.append(("tuvi_en", tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay)))
        for ten, bc in mau_en:
            loi.extend(f"[{ten}] {x}" for x in kiem_lo_ma_noi_bo(bc))
    return loi


def main() -> int:
    ap = argparse.ArgumentParser(description="Pre-PR KB Quality Harness")
    ap.add_argument("--diff", default=None, help="Chỉ quét tệp thay đổi kể từ merge-base với nhánh gốc (vd origin/main)")
    ap.add_argument("--all", action="store_true", help="Quét báo cáo mẫu 5 môn VI/EN + web/components")
    ap.add_argument("--tan-suat", type=int, default=0, help="Chạy Cửa 5 (đo tần suất trên N lá Bát Tự thật, vd 1000)")
    args = ap.parse_args()

    loi_chan: list[str] = []
    canh_bao: list[str] = []

    if args.diff:
        base_ref, files = _tep_thay_doi(args.diff)
        en_changed: set[str] = set()
        for p in files:
            rel = p.relative_to(ROOT).as_posix()
            if rel.startswith("engine/app/") and p.suffix == ".py":
                l_py, w_py = kiem_ast_py(p, dong_moi=_dong_moi_trong_diff(base_ref, p))
                loi_chan.extend(l_py)
                canh_bao.extend(w_py)
            elif rel.startswith("engine/app/kb/data/en/") and p.suffix == ".json":
                en_changed.add(p.relative_to(ENGINE / "app" / "kb" / "data" / "en").as_posix())
            elif rel.startswith("engine/app/kb/data/") and p.suffix == ".json":
                loi_chan.extend(kiem_han_do_loi_viet(p) + kiem_phuong_cau_han(p))
            elif (rel.startswith("web/components/") or rel.startswith("web/lib/")) and p.suffix in (".ts", ".tsx") and ".test." not in p.name:
                loi_chan.extend(kiem_web_khong_regex_van_ban(p))
        if en_changed:
            loi_chan.extend(kiem_phu_en_kb(ENGINE / "app" / "kb" / "data", chi_tep=en_changed))

    if args.all or not args.diff:
        loi_chan.extend(kiem_mau_golden())
        loi_chan.extend(kiem_phu_en_kb(ENGINE / "app" / "kb" / "data"))
        for p in sorted((ENGINE / "app" / "kb" / "data").rglob("*.json")):
            loi_chan.extend(kiem_han_do_loi_viet(p) + kiem_phuong_cau_han(p))
        loi_chan.extend(_kiem_bao_cao_mau())
        for thu_muc in (ROOT / "web" / "components", ROOT / "web" / "lib"):
            if not thu_muc.exists():
                continue
            for p in sorted(thu_muc.rglob("*")):
                if p.suffix in (".ts", ".tsx") and ".test." not in p.name:
                    loi_chan.extend(kiem_web_khong_regex_van_ban(p))

    if args.tan_suat > 0:
        from app.luangiai import battu_bo_chu as bbc  # noqa: PLC0415
        ty_le, vuot = kiem_tan_suat_1000_la(
            lambda pt: [s.ma for s in bbc.phat_hien_quy_tac(pt["ls"]["tru"], pt["than"])],
            so_la=args.tan_suat,
        )
        print(f"Cửa 5 ({args.tan_suat} lá): {len(ty_le)} luật bắn, cao nhất={max(ty_le.values(), default=0.0)*100:.1f}%")
        loi_chan.extend(vuot)

    if canh_bao:
        print(f"CẢNH BÁO ({len(canh_bao)}):")
        for w in canh_bao[:30]:
            print("  ⚠", w)
    if loi_chan:
        print(f"LỖI CHẶN ({len(loi_chan)}):")
        for e in loi_chan[:50]:
            print("  ✗", e)
        return 1

    print("✓ Pre-PR KB Quality Harness: ĐẠT (0 lỗi chặn).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

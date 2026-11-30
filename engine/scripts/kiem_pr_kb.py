# -*- coding: utf-8 -*-
"""Pre-PR KB Quality Harness — công cụ QA độc lập (nằm trong `scripts/`, KHÔNG đóng gói vào `app/`).

Tái sử dụng `doi_song_khuon.kiem_giong_van()`. Chạy trước khi push bất kỳ PR KB / luận giải nào:
    cd engine && PYTHONPATH=. .venv/bin/python scripts/kiem_pr_kb.py --diff origin/main
    cd engine && PYTHONPATH=. .venv/bin/python scripts/kiem_pr_kb.py --all

6 cửa ải khóa các nhóm lỗi hệ thống từ bản review Đợt 2:
1. `kiem_lo_ma_noi_bo` (fail-closed): quét MỌI chuỗi báo cáo (kể cả field mới tương lai), chỉ bỏ qua denylist
   khóa kỹ thuật tường minh + baseline nợ cũ trên `main` (`dang_di`, `sap_toi`, `da_qua`).
2. `kiem_giong_phan_hung_va_bd1b`: bắt giọng phán hung (chỉ miễn đúng 1 câu cũ có sẵn trên `main` ở `dung_nguyen_ky_cuu`,
   mọi câu mới kể cả trong Kinh Dịch đều bị chặn) + kiểm BD-1b (chương/năm `thuan` không nhận câu dè chừng).
3. `kiem_ast_py`: AST check `except ...: pass`, `lru_cache`/`read_text` trong `app/kb/`, cảnh báo chuỗi EN cứng trong `app/luangiai/`.
4. `kiem_phu_en_kb`: bản phủ `kb/data/en/*.json` — 0 dấu tiếng Việt & 0 khóa lạ ngoài bản gốc VI.
5. `kiem_tan_suat_1000_la`: đo tần suất detector trên 1.000 lá Bát Tự thật (sức thân thật từ `phan_tich`, seed độc lập).
6. `kiem_web_khong_regex_van_ban`: bắt `.tsx` dùng regex `^Theo`/`^Per` tách văn bản prose từ engine."""
from __future__ import annotations

import argparse
import ast
import datetime as dt
import json
import random
import re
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

# Denylist khóa kỹ thuật thuần enum/id (KHÔNG phải chữ hiển thị); mọi field mới lạ mặc định ĐƯỢC QUÉT (fail-closed)
_KHOA_KY_THUAT = frozenset({
    "ma", "ma_mau", "mo_dun", "phien_ban", "loai", "loai_goc", "loai_dc", "muc", "phai",
    "nhom", "nhom_kb", "nhom_chinh", "y_dinh_chung", "ngay_xem", "tu_chuong", "cuc",
    "ma_dung_hoa", "khu_vuc", "trang_thai", "trang_thai_son", "trang_thai_huong",
    "thieu", "key", "id", "slug", "url", "href", "path", "source_id", "school_id",
    "vai", "vai_doc", "moc_nam", "chi_so", "data_testid", "gioi_tinh", "lich", "thang_nhuan",
    "che_do", "truong_phai", "kieu", "hanh", "can", "chi", "quai", "son", "huong",
    "cach_dung", "nhom_sao", "cap_do", "ket_luan_than", "than", "bo_loc", "nguon_ma",
    "ten_en", "ma_hinh", "ma_cung", "ma_sao", "ma_que", "duong_dan", "hinh", "icon",
    "mau", "mau_sac", "nhan_tag", "chu_de", "linh_vuc", "phan_loai_ma", "loai_cau",
})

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
    "ứng hung", "đại hung", "cực hung", "sát chủ", "tổn thọ", "chết yểu", "tai họa nặng",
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


_KHOA_HIEN_THI_DON = frozenset({"ten", "tieu_de", "tom_tat", "ket_luan", "noi_dung", "dau_hieu", "ung_ky"})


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


def kiem_ast_py(duong_dan: Path) -> tuple[list[str], list[str]]:
    """Cửa 3: Phân tích AST file `.py` — trả `(loi_chan, canh_bao)`."""
    src = duong_dan.read_text(encoding="utf-8")
    tree = ast.parse(src, filename=str(duong_dan))
    loi: list[str] = []
    canh_bao: list[str] = []
    posix = duong_dan.as_posix()

    for node in ast.walk(tree):
        if isinstance(node, ast.ExceptHandler):
            if len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
                loi.append(f"{duong_dan.name}:{node.lineno} — `except ...: pass` nuốt lỗi im lặng")

    ngoai_le_kb = {"nap.py", "loi.py", "tham_dinh.py", "ngay_cap_nhat.py", "do_rieng.py", "store.py", "__init__.py", "sach_ghi.py"}
    if "/app/kb/" in posix and duong_dan.name not in ngoai_le_kb:
        if re.search(r"@lru_cache|functools\.lru_cache", src):
            loi.append(f"{duong_dan.name} — dùng `lru_cache` trong app/kb/ (phải dùng `@nap.nho`)")
        if ".read_text(" in src:
            loi.append(f"{duong_dan.name} — dùng `.read_text(` trong app/kb/ (phải dùng `nap.doc`)")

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


def kiem_phu_en_kb(data_dir: Path, chi_tep: set[str] | None = None) -> list[str]:
    """Cửa 4: Kiểm bản phủ `kb/data/en/*.json` — 0 dấu tiếng Việt & 0 khóa lạ ngoài bản gốc VI."""
    en_dir = data_dir / "en"
    if not en_dir.exists():
        return []
    loi: list[str] = []

    def _so_khoa(goc: Any, phu: Any, duong: str, tep: str) -> None:
        if isinstance(phu, str):
            if _RE_VIET.search(phu):
                loi.append(f"en/{tep} lọt dấu tiếng Việt tại {duong}: {phu[:80]}")
            return
        if isinstance(phu, dict) and isinstance(goc, dict):
            for k, v in phu.items():
                if str(k).startswith("_"):
                    continue
                if k not in goc:
                    loi.append(f"en/{tep} có khóa lạ `{k}` không tồn tại ở bản gốc tại {duong}")
                else:
                    _so_khoa(goc[k], v, f"{duong}.{k}", tep)
        elif isinstance(phu, list) and isinstance(goc, list):
            for i, v in enumerate(phu):
                if i < len(goc):
                    _so_khoa(goc[i], v, f"{duong}[{i}]", tep)
                elif isinstance(v, str) and _RE_VIET.search(v):
                    loi.append(f"en/{tep} lọt dấu tiếng Việt tại {duong}[{i}]: {v[:80]}")

    for p in sorted(en_dir.glob("*.json")):
        if chi_tep is not None and p.name not in chi_tep:
            continue
        goc_p = data_dir / p.name
        if not goc_p.exists():
            continue
        _so_khoa(json.loads(goc_p.read_text("utf-8")), json.loads(p.read_text("utf-8")), "$", p.name)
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


def _tep_thay_doi(base: str) -> list[Path]:
    out = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff", "--name-only", "--diff-filter=ACMR", base],
        text=True,
    )
    return [ROOT / ln.strip() for ln in out.splitlines() if ln.strip() and (ROOT / ln.strip()).exists()]


def _kiem_bao_cao_mau() -> list[str]:
    from app import ngon_ngu  # noqa: PLC0415
    from app.hoidap import kinhdich as hd_kd  # noqa: PLC0415
    from app.luangiai import battu_doi_song as btd, phongthuy_doi_song as ptd, tuvi_doi_song as tvd  # noqa: PLC0415

    loi: list[str] = []
    ngay = dt.date(2026, 11, 29)
    co_iztro = (ENGINE / "ziwei" / "node_modules" / "iztro" / "package.json").exists()

    mau = [
        ("battu_vi", btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay), "battu"),
        ("phongthuy_vi", ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay), "phongthuy"),
        ("kinhdich_vi", hd_kd.tra_loi("Xin việc tháng này có thuận không?", "tu_dong", gia_tri_hao=[8, 7, 6, 8, 7, 8], thoi_diem=dt.datetime(2026, 6, 15, 9, 0)), "kinhdich"),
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
    ap.add_argument("--diff", default=None, help="Chỉ quét tệp thay đổi so với nhánh gốc (vd origin/main)")
    ap.add_argument("--all", action="store_true", help="Quét báo cáo mẫu 4 môn VI/EN + web/components")
    args = ap.parse_args()

    loi_chan: list[str] = []
    canh_bao: list[str] = []

    if args.diff:
        files = _tep_thay_doi(args.diff)
        en_changed: set[str] = set()
        for p in files:
            rel = p.relative_to(ROOT).as_posix()
            if rel.startswith("engine/app/") and p.suffix == ".py":
                l_py, w_py = kiem_ast_py(p)
                loi_chan.extend(l_py)
                canh_bao.extend(w_py)
            elif rel.startswith("engine/app/kb/data/en/") and p.suffix == ".json":
                en_changed.add(p.name)
            elif rel.startswith("web/components/") and p.suffix in (".ts", ".tsx"):
                loi_chan.extend(kiem_web_khong_regex_van_ban(p))
        if en_changed:
            loi_chan.extend(kiem_phu_en_kb(ENGINE / "app" / "kb" / "data", chi_tep=en_changed))

    if args.all or not args.diff:
        loi_chan.extend(_kiem_bao_cao_mau())
        for p in sorted((ROOT / "web" / "components").rglob("*.tsx")):
            loi_chan.extend(kiem_web_khong_regex_van_ban(p))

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

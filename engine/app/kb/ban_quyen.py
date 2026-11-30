# -*- coding: utf-8 -*-
"""Tầng KB — nguyên văn sách hiện đại CÒN BẢN QUYỀN theo giấy phép (chế độ 2, chủ dự án duyệt 2026-11-30).

Hai chế độ:
  · Chế độ 1 (mặc định, không cần gì): KB công khai chỉ giữ Ý viết lại bằng lời ban biên tập + trang (mức `luat_tom_y`,
    Kỷ luật Thép mục 1b — không một chuỗi nguyên văn nào trong repo). Quy trình viết lại + bộ đo độ trùng:
    `docs/YEU-CAU-NAP-SACH-CACH-DOC.md` mục 2b, `scripts/kiem_viet_lai.py`.
  · Chế độ 2 (khi có giấy phép bằng văn bản): nguyên văn nằm NGOÀI repo công khai, trong thư mục riêng do biến môi trường
    `KB_RIENG_DIR` trỏ tới (vd Secret Files của Render, hoặc bản sao một repo riêng tư lúc deploy):

        <KB_RIENG_DIR>/giay_phep.json            {"<source_id>": {hồ sơ giấy phép — xem `hop_le`}}
        <KB_RIENG_DIR>/nguyen_van/<source_id>.json   {"<khoá mục KB>": {"van_ban": "...", "trang": "tr. 41"}}

    Chỉ sách có hồ sơ HỢP LỆ (cho đăng trực tuyến + thương mại + đúng bản + đơn vị được cấp + còn hạn) mới trả nguyên văn.
    Thiếu thư mục / tệp hỏng / hết hạn → trả None, engine tự về chế độ 1 (không lỗi, không lộ đường dẫn).

Không bao giờ đọc nguyên văn từ `kb/data/` hay `fixtures/` — test `tests/test_ban_quyen.py` khoá.
"""
from __future__ import annotations

import datetime as dt
import json
import os
from pathlib import Path

from app import config

# Đơn vị được phép dùng nguyên văn: giấy phép phải cấp cho đúng đơn vị vận hành site (không phải cá nhân khác).
DON_VI_HOP_LE = ("hieu ban co ltd", "hieuban.com", "hiểu bản thân")
# Sách hiện đại engine biết khoá mục (source_id KB → mô tả khoá trong tệp nguyên văn).
SACH: dict[str, str] = {
    "tuvi_phi_hoa_luong_672": "khoá = \"<cung đi>|<hoá>|<cung đến>\" như kho `tuong` của tuvi_phi_hoa_luong_672.json",
    "tuvi_trung_chau_60_tinh_he": "khoá = mã tinh hệ (WTZ_SS_01…)",
    "tuvi_trung_chau_cung": "khoá = mã tinh hệ theo cung (TCC_…)",
}


def _thu_muc() -> Path | None:
    p = os.environ.get("KB_RIENG_DIR", "").strip()
    return Path(p) if p and Path(p).is_dir() else None


_NHO: dict[str, tuple[float, dict]] = {}


def _doc(p: Path) -> dict:
    """Đọc JSON riêng, nhớ theo thời điểm sửa tệp (thay tệp trên máy chủ là có hiệu lực, không cần khởi động lại)."""
    try:
        mt = p.stat().st_mtime
        k = str(p)
        if k in _NHO and _NHO[k][0] == mt:
            return _NHO[k][1]
        x = json.loads(p.read_text("utf-8"))
        x = x if isinstance(x, dict) else {}
        _NHO[k] = (mt, x)
        return x
    except (OSError, ValueError):
        return {}


def hop_le(hs: dict | None, hom_nay: dt.date | None = None) -> bool:
    """Hồ sơ giấy phép đủ để hiện nguyên văn trên site bán Sao:
    `cho_dang_truc_tuyen` + `cho_thuong_mai` đều true, `pham_vi` có "ban_goc" hoặc "ban_dich" (đúng bản đang hiện —
    `ban_hien`), `don_vi_duoc_cap` là đơn vị vận hành site, `ngay_ky` ≤ hôm nay ≤ `het_han` (không ghi hạn = không thời hạn),
    và có `van_ban` (tên / số văn bản để tra lại)."""
    if not isinstance(hs, dict):
        return False
    hom_nay = hom_nay or config.hom_nay_vn()
    try:
        ky = dt.date.fromisoformat(str(hs.get("ngay_ky")))
        het = dt.date.fromisoformat(str(hs["het_han"])) if hs.get("het_han") else None
    except ValueError:
        return False
    don_vi = str(hs.get("don_vi_duoc_cap") or "").strip().lower()
    return bool(hs.get("van_ban") and hs.get("cho_dang_truc_tuyen") is True and hs.get("cho_thuong_mai") is True
                and hs.get("ban_hien") in (hs.get("pham_vi") or [])
                and any(d in don_vi for d in DON_VI_HOP_LE)
                and ky <= hom_nay and (het is None or hom_nay <= het))


def giay_phep(source_id: str) -> dict | None:
    """Hồ sơ giấy phép HỢP LỆ của một sách (hoặc None)."""
    d = _thu_muc()
    if not d:
        return None
    hs = _doc(d / "giay_phep.json").get(source_id)
    return hs if hop_le(hs) else None


def nguyen_van(source_id: str, khoa: str) -> dict | None:
    """Đoạn nguyên văn của một mục KB khi sách có giấy phép hợp lệ → {"van_ban", "trang", "giay_phep"}; không thì None."""
    if source_id not in SACH:
        return None
    hs = giay_phep(source_id)
    if not hs:
        return None
    d = _thu_muc()
    m = _doc(d / "nguyen_van" / f"{source_id}.json").get(khoa) if d else None
    if not isinstance(m, dict) or not str(m.get("van_ban") or "").strip():
        return None
    return {"van_ban": str(m["van_ban"]).strip(), "trang": m.get("trang"),
            "giay_phep": f"Trích theo giấy phép {hs['van_ban']}"}


# ───────────────────────── chế độ 1: đo độ trùng giữa lời viết lại và nguyên văn ─────────────────────────
import re as _re  # noqa: E402

_TU = _re.compile(r"[\u3400-\u9fff]|[0-9A-Za-zÀ-ỹ]+", _re.UNICODE)
NGUONG_CHUOI = 8          # ≥ 8 đơn vị liền nhau giống hệt (chữ Hán: 8 chữ; Việt / Anh: 8 từ) → coi là chép
NGUONG_TY_LE = 0.35       # ≥ 35 % cụm 4 đơn vị của lời viết lại có trong nguyên văn → coi là "dịch sát / sửa từ"


def _don_vi(s: str) -> list[str]:
    return [x.lower() for x in _TU.findall(s or "")]


def do_trung(viet_lai: str, goc: str) -> dict:
    """Độ trùng của LỜI VIẾT LẠI so với NGUYÊN VĂN: chuỗi đơn vị giống liền nhau dài nhất + tỉ lệ cụm 4 đơn vị trùng.
    `dat` = False khi vượt một trong hai ngưỡng (chế độ 1 không được phép). Chỉ đo, không sửa."""
    a, b = _don_vi(viet_lai), _don_vi(goc)
    if not a or not b:
        return {"chuoi_dai_nhat": 0, "ty_le_cum": 0.0, "dat": True}
    dai = 0
    truoc = [0] * (len(b) + 1)
    for x in a:                                   # chuỗi con chung dài nhất (theo đơn vị)
        nay = [0] * (len(b) + 1)
        for j, y in enumerate(b, 1):
            if x == y:
                nay[j] = truoc[j - 1] + 1
                dai = max(dai, nay[j])
        truoc = nay
    cum = lambda t: {tuple(t[i:i + 4]) for i in range(len(t) - 3)}  # noqa: E731
    ca, cb = cum(a), cum(b)
    ty = len(ca & cb) / len(ca) if ca else 0.0
    return {"chuoi_dai_nhat": dai, "ty_le_cum": round(ty, 3), "dat": dai < NGUONG_CHUOI and ty < NGUONG_TY_LE}

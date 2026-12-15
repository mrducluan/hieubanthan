# -*- coding: utf-8 -*-
"""ĐO-5 — Sổ thực thể: mỗi mục tri thức có MỘT địa chỉ `môn:loại:mã` kèm tên, nghĩa ngắn, mức độ tin của tệp nguồn và
đường dẫn trang. Dựng tự động từ dữ liệu sẵn có — không viết lại KB, không thêm lời:

- 680 trang kiến thức (`kb.trang.danh_sach`): tên = tiêu đề trang, nghĩa = mô tả trang;
- thuật ngữ từ điển (`tu_dien.json`): tên + biến thể, nghĩa = lời "dễ hiểu".

Mức độ tin lấy theo TỆP nguồn trong sổ `kb/do_tin.py` (không phải từng mục); không phải "đã thẩm định" (EEAT-1).
Dùng cho agent tra cứu (`/v1/thuc-the`) và cửa cho agent; web không cần sổ này.
"""
from __future__ import annotations

import unicodedata

from app.kb import do_tin, nap

# loại trang → (môn, tệp KB nguồn chính, gốc đường dẫn cụm — khớp web/lib/chuyen-huong.json, test khoá)
LOAI = {
    "so": ("thanso", "thanso_meanings.json", "/than-so/y-nghia-so"),
    "cap_so": ("thanso", "thanso_cap_so.json", "/hop-doi/cap-so"),
    "nghe": ("thanso", "bo_sung_nghe.json", "/than-so/nghe-nghiep"),
    "tinh_yeu": ("thanso", "bo_sung_tinh_yeu.json", "/than-so/tinh-yeu"),
    "nam_ca_nhan": ("thanso", "bo_sung_nam_ca_nhan.json", "/than-so/nam-ca-nhan"),
    "no_nghiep": ("thanso", "bo_sung_no_nghiep.json", "/than-so/no-nghiep"),
    "so_kep": ("thanso", "thanso_chaldean.json", "/than-so/so-kep"),
    "que": ("kinhdich", "kinhdich_kb.json", "/kinh-dich/que"),
    "sao": ("tuvi", "tuvi_kb.json", "/tu-vi/chinh-tinh"),
    "cung": ("tuvi", "tuvi_kb.json", "/tu-vi/cung"),
    "sao_cung": ("tuvi", "tuvi_kb.json", "/tu-vi/sao-o-cung"),
    "hoa_cung": ("tuvi", "tuvi_kb.json", "/tu-vi/tu-hoa"),
    "co_thu": ("tuvi", "tuvi_kb.json", "/tu-vi/co-thu"),
    "thap_than": ("battu", "battu_kb.json", "/bat-tu/thap-than"),
    "nhat_chu": ("battu", "battu_kb.json", "/bat-tu/nhat-chu"),
    "menh_nam": ("battu", "battu_kb.json", "/bat-tu/menh-theo-nam"),
    "dau_hieu": ("phongthuy", "phongthuy_kb.json", "/phong-thuy/dau-hieu"),
    "bo_vi": ("nhantuong", "nhan_tuong_kb.json", "/nhan-tuong/bo-vi"),
    "la_bai": ("tarot", "tarot_kb.json", "/tarot/la-bai"),
    "cung_hd": ("chiemtinh", "chiem_tinh_cung_hoang_dao_kb.json", "/chiem-tinh/cung-hoang-dao"),
}
TEP_THUAT_NGU = "tu_dien.json"
DUONG_THUAT_NGU = "/tu-dien"


def bo_dau(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower()).replace("đ", "d")
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def _muc_tin(tep: str) -> str | None:
    return (do_tin.SO.get(tep) or {}).get("muc")


@nap.nho
def tat_ca() -> dict[str, dict]:
    """→ {id: thực thể}. Một bản cho mỗi ngôn ngữ (nap.nho khoá kèm ngôn ngữ)."""
    from app.kb import trang   # noqa: PLC0415 — mục lục trang nặng, chỉ nạp khi cần
    ra: dict[str, dict] = {}
    for t in trang.danh_sach():
        loai = t["loai"]
        if loai not in LOAI:
            continue
        mon, tep, goc = LOAI[loai]
        tid = f"{mon}:{loai}:{t['slug']}"
        ra[tid] = {"id": tid, "mon": mon, "loai": loai, "ma": t["slug"], "ten": t["tieu_de"], "nghia": t.get("mo_ta", ""),
                   "bien_the": [], "nguon_tep": tep, "do_tin": _muc_tin(tep), "trang_thai": t.get("trang_thai"),
                   "duong": f"{goc}/{t['slug']}"}
    for m in nap.doc(TEP_THUAT_NGU).get("muc", []):
        tid = f"{m.get('mo_dun', 'chung')}:thuat_ngu:{m['ma']}"
        ra[tid] = {"id": tid, "mon": m.get("mo_dun", "chung"), "loai": "thuat_ngu", "ma": m["ma"], "ten": m["ten"],
                   "nghia": m.get("de_hieu", ""), "bien_the": list(m.get("bien_the") or []), "nguon_tep": TEP_THUAT_NGU,
                   "do_tin": _muc_tin(TEP_THUAT_NGU), "trang_thai": None, "duong": f"{DUONG_THUAT_NGU}#{m['ma']}"}
    return ra


def lay(tid: str) -> dict | None:
    return tat_ca().get(tid)


def tim(q: str, mon: str | None = None, loai: str | None = None, toi_da: int = 10) -> list[dict]:
    """Tìm theo tên / biến thể / mã (bỏ dấu, không phân biệt hoa thường). Xếp: trùng tên đúng > tên bắt đầu bằng > có chứa."""
    k = bo_dau(q.strip())
    if not k:
        return []
    kq = []
    for t in tat_ca().values():
        if (mon and t["mon"] != mon) or (loai and t["loai"] != loai):
            continue
        ten = [bo_dau(x) for x in (t["ten"], *t["bien_the"])] + [t["ma"].replace("-", " ").replace("_", " ")]
        if any(x == k for x in ten):
            hang = 0
        elif any(x.startswith(k) for x in ten):
            hang = 1
        elif any(k in x for x in ten):
            hang = 2
        else:
            continue
        kq.append((hang, len(t["ten"]), t["id"], t))
    return [t for *_, t in sorted(kq, key=lambda x: x[:3])[:toi_da]]

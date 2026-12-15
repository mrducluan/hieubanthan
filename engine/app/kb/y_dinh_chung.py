# -*- coding: utf-8 -*-
"""KC-3 — Từ điển ý định dùng chung giữa các mảng (KB `y_dinh_chung.json`): mã chung ↔ mã riêng từng mảng, link gợi mở
sang mảng khác cùng một nỗi băn khoăn. Chỉ TRA, tất định."""
from __future__ import annotations

from pathlib import Path
from app.kb import nap

_F = Path(__file__).parent / "data" / "y_dinh_chung.json"
MO_DUN = ("kinhdich", "tuvi", "thanso", "battu", "phongthuy", "hom_nay")
# ĐO-4 — tám bộ phân loại ý định giữ nguyên, chỉ ÁNH XẠ vào sổ chung: khoá trong `rieng` → bộ phân loại nguồn.
BO_PHAN_LOAI = {
    "kinhdich": "20 chủ đề hỏi quẻ (kinhdich_doi_song_kb)", "tuvi": "ý định hỏi đáp Tử vi (hoidap/tuvi.Y_DINH_KW)",
    "thanso": "trụ nỗi đau thần số (thanso_noi_dau.json)", "hom_nay": "ý định Hôm nay (hom_nay.TU_KHOA_Y_DINH)",
    "hoi_dap": "mảng của 'điều được hỏi' (hoidap/mo_dau.DIEU_HOI)", "tarot": "loại việc Tarot (tarot_cau_hoi.VIEC)",
    "co_van": "việc của Cố vấn (co_van_hieu._VIEC)", "ke_hoach": "việc của Kế hoạch tháng (ke_hoach_thang_kb.viec)",
    "kymon": "việc của Kỳ Môn (ky_mon_kb.viec)",
}


@nap.nho
def _d() -> dict:
    try:
        return nap.doc(_F.name)
    except (OSError, ValueError):
        return {"y_dinh": {}, "ten_mo_dun": {}}


def tat_ca() -> dict[str, dict]:
    return _d().get("y_dinh", {})


def ten_mo_dun(ma: str) -> str:
    return _d().get("ten_mo_dun", {}).get(ma, ma)


def tu_ma_rieng(mo_dun: str, ma_rieng: str | None) -> str | None:
    """Mã riêng của một mảng (chủ đề Kinh Dịch, ý định Tử vi, trụ nỗi đau thần số, ý định Hôm nay, phòng phong thuỷ,
    chương Bát tự) → mã chung; không có → None."""
    if not ma_rieng:
        return None
    for ma, y in tat_ca().items():
        if ma_rieng in (y.get("rieng") or {}).get(mo_dun, []):
            return ma
    return ma_rieng if ma_rieng in tat_ca() else None


def goi_mo(ma_chung: str, tru_mo_dun: str | None = None, toi_da: int = 3) -> dict | None:
    """→ {ma, ten, mo_ta, lien_ket: [{mo_dun, ten_mo_dun, duong, nhan}]} bỏ mảng đang đứng; None nếu mã lạ."""
    y = tat_ca().get(ma_chung)
    if not y:
        return None
    lk = [{**x, "ten_mo_dun": ten_mo_dun(x["mo_dun"])} for x in y.get("lien_ket", []) if x["mo_dun"] != tru_mo_dun]
    return {"ma": ma_chung, "ten": y["ten"], "mo_ta": y.get("mo_ta", ""), "lien_ket": lk[:toi_da],
            "tuvi_cung": (y.get("rieng") or {}).get("tuvi_cung"), "thanso_linh_vuc": (y.get("rieng") or {}).get("thanso_linh_vuc")}


def danh_sach() -> list[dict]:
    return [{"ma": ma, "ten": y["ten"], "mo_ta": y.get("mo_ta", "")} for ma, y in tat_ca().items()]


def so(ma_chung: str) -> dict | None:
    """ĐO-4 — một dòng của sổ ý định: tên + mọi mã riêng của từng bộ phân loại + điểm vào (link) từng mảng."""
    y = tat_ca().get(ma_chung)
    if not y:
        return None
    r = y.get("rieng") or {}
    return {"ma": ma_chung, "ten": y["ten"], "mo_ta": y.get("mo_ta", ""),
            "ma_rieng": {k: list(r.get(k) or []) for k in BO_PHAN_LOAI},
            "tuvi_cung": r.get("tuvi_cung"), "thanso_linh_vuc": r.get("thanso_linh_vuc"),
            "diem_vao": [{**x, "ten_mo_dun": ten_mo_dun(x["mo_dun"])} for x in y.get("lien_ket", [])]}


def so_day_du() -> list[dict]:
    return [so(ma) for ma in tat_ca()]

# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Đối chiếu đồng thuận Tử Vi ↔ Bát Tự theo năm (Cross-System Confidence).

Thuần, tất định, KHÔNG thêm hộp (`hop`), KHÔNG đổi `ma_mau` golden, KHÔNG thêm khóa top-level phá allowlist `sao2`.
Đọc trực tiếp mức năm đích từ báo cáo Tử Vi (`tv`) và Bát Tự (`bt`) đã chạy trong `thoi_gian_toi`, phân loại
thành 4 trạng thái khách quan (`cung_thuan`, `cung_than_trong`, `lech_nhip`, `can_bang`) và trả 1 dòng căn cứ
song ngữ VI ↔ EN sạch giọng văn (SK-1 / SX-C)."""
from __future__ import annotations

from app import ngon_ngu

NHAN_VI = "Đối chiếu đồng thuận Tử Vi & Bát Tự"
NHAN_EN = "Cross-system check (Zi Wei & BaZi)"

_TEN_MUC_VI = {"thuan": "thuận", "can_bang": "cân bằng", "can_chu_dong": "cần chủ động đi chậm", "cham": "nên đi chậm"}
_TEN_MUC_EN = {"thuan": "favorable", "can_bang": "balanced", "can_chu_dong": "cautious", "cham": "cautious"}
_CHAM = {"can_chu_dong", "cham"}


def _muc_nam(bc: dict | None, nam: int) -> str | None:
    """Lấy mức (`thuan` | `can_bang` | `cham`) của năm `nam` từ chương `van_han` (dòng 10 năm) hoặc `nam_nay`."""
    if not bc:
        return None
    chuong = bc.get("chuong") or []
    vh = next((c for c in chuong if c.get("ma") == "van_han"), None)
    if vh:
        for g in vh.get("dong_nam") or []:
            if g.get("nam") == nam and g.get("muc") in _TEN_MUC_VI:
                return g["muc"]
    nn = next((c for c in chuong if c.get("ma") == "nam_nay"), None)
    if nn and nn.get("muc") in _TEN_MUC_VI:
        return nn["muc"]
    return None


def _co_canh_bao_dong(bc: dict | None) -> bool:
    """Kiểm tra xem báo cáo có dòng cảnh báo vận hạn / lưu niên xung động trong `can_cu` của `nam_nay` / `van_han` không."""
    if not bc:
        return False
    for c in bc.get("chuong") or []:
        if c.get("ma") in ("nam_nay", "van_han"):
            for ln in c.get("can_cu") or []:
                s = str(ln)
                if any(k in s for k in ("xung trực tiếp", "nhịp chậm", "Hoá Kỵ", "clashing natal", "cautious")):
                    return True
    return False


def doi_chieu_nam(tv: dict | None, bt: dict | None, nam: int) -> dict | None:
    """Đối chiếu chéo Tử Vi (`tv`) và Bát Tự (`bt`) cho năm `nam`.

    Trả `None` khi thiếu 1 trong 2 môn (người dùng không nhập giờ sinh).
    """
    m_tv = _muc_nam(tv, nam)
    m_bt = _muc_nam(bt, nam)
    if not m_tv or not m_bt:
        return None

    cb_tv = _co_canh_bao_dong(tv)
    cb_bt = _co_canh_bao_dong(bt)

    if m_tv == "thuan" and m_bt == "thuan":
        tt = "cung_thuan"
        if ngon_ngu.la_viet():
            dong = (
                f"{NHAN_VI} năm {nam}: Cả hai môn cùng thấy nhịp thuận — độ đồng thuận cao, "
                "phù hợp để chủ động đẩy nhanh kế hoạch trọng tâm và chốt các bước tiến quan trọng."
            )
        else:
            dong = (
                f"{NHAN_EN} for {nam}: Both systems indicate a favorable cycle — high alignment "
                "for moving forward on key plans with confidence."
            )
    elif (m_tv in _CHAM and m_bt in _CHAM) or (m_tv in _CHAM and m_bt == "can_bang" and cb_bt) or (m_bt in _CHAM and m_tv == "can_bang" and cb_tv):
        tt = "cung_than_trong"
        if ngon_ngu.la_viet():
            dong = (
                f"{NHAN_VI} năm {nam}: Cả hai môn cùng ghi nhận tín hiệu nên đi chậm "
                f"(Tử Vi: {_TEN_MUC_VI[m_tv]}, Bát Tự: {_TEN_MUC_VI[m_bt]}) — độ đồng thuận cao về nhịp thận trọng, "
                "nên chừa biên an toàn tài chính, đọc kỹ cam kết và ưu tiên giữ sức."
            )
        else:
            dong = (
                f"{NHAN_EN} for {nam}: Both systems signal a cautious pace "
                f"(Zi Wei: {_TEN_MUC_EN[m_tv]}, BaZi: {_TEN_MUC_EN[m_bt]}) — keep a safety margin, "
                "review commitments carefully, and pace major moves."
            )
    elif (m_tv == "thuan" and m_bt in _CHAM) or (m_bt == "thuan" and m_tv in _CHAM):
        tt = "lech_nhip"
        if ngon_ngu.la_viet():
            dong = (
                f"{NHAN_VI} năm {nam}: Hai môn đang lệch nhịp "
                f"(Tử Vi: {_TEN_MUC_VI[m_tv]}, Bát Tự: {_TEN_MUC_VI[m_bt]}) — có cơ hội mở ra nhưng vẫn có lực cản song song, "
                "nên chia nhỏ kế hoạch theo từng chặng ngắn thay vì dồn toàn lực một lần."
            )
        else:
            dong = (
                f"{NHAN_EN} for {nam}: Mixed signals across systems "
                f"(Zi Wei: {_TEN_MUC_EN[m_tv]}, BaZi: {_TEN_MUC_EN[m_bt]}) — progress in measured steps "
                "rather than committing everything at once."
            )
    else:
        tt = "can_bang"
        if ngon_ngu.la_viet():
            dong = (
                f"{NHAN_VI} năm {nam}: Hai môn nghiêng về nhịp cân bằng "
                f"(Tử Vi: {_TEN_MUC_VI[m_tv]}, Bát Tự: {_TEN_MUC_VI[m_bt]}) — không có va chạm gắt, "
                "hợp duy trì tốc độ đều và củng cố nền tảng hiện có."
            )
        else:
            dong = (
                f"{NHAN_EN} for {nam}: Balanced outlook across systems "
                f"(Zi Wei: {_TEN_MUC_EN[m_tv]}, BaZi: {_TEN_MUC_EN[m_bt]}) — steady pace suits consolidating "
                "existing foundations."
            )

    return {"trang_thai": tt, "muc_tuvi": m_tv, "muc_battu": m_bt, "dong": dong}


def dong_doi_chieu_nam(tv: dict | None, bt: dict | None, nam: int) -> str | None:
    kq = doi_chieu_nam(tv, bt, nam)
    return kq["dong"] if kq else None

# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (Vương Hổ Ứng & Thiệu Vĩ Hoa — `iching-kb`).

Thuần, tất định, sửa dứt điểm 2 lỗi nhận diện `nguyet_pha` / `nhat_pha` / `am_dong` trước đây trong `_goc_nhin_luc_hao`,
mở rộng quét đủ 10 nguyên tắc thực chiến (Phục Thần–Phi Thần, Hồi Đầu Khắc, Tuần Không, Nguyệt Phá, Ám Động/Nhật Phá,
Nhập Mộ, Tiến/Thoái Thần, Lục Xung/Lục Hợp, Tử Tôn/Quan Quỷ Trì Thế, Dụng–Nguyên–Kỵ–Cừu) và trả dòng căn cứ song ngữ
VI ↔ EN đối xứng (không đổi `muc`, `ma_mau` golden)."""
from __future__ import annotations

from app import ngon_ngu
from app.kb import kinhdich_kb

_XUNG = {
    "Tý": "Ngọ", "Ngọ": "Tý", "Sửu": "Mùi", "Mùi": "Sửu",
    "Dần": "Thân", "Thân": "Dần", "Mão": "Dậu", "Dậu": "Mão",
    "Thìn": "Tuất", "Tuất": "Thìn", "Tỵ": "Hợi", "Hợi": "Tỵ",
}
_HOP = {
    "Tý": "Sửu", "Sửu": "Tý", "Dần": "Hợi", "Hợi": "Dần",
    "Mão": "Tuất", "Tuất": "Mão", "Thìn": "Dậu", "Dậu": "Thìn",
    "Tỵ": "Thân", "Thân": "Tỵ", "Ngọ": "Mùi", "Mùi": "Ngọ",
}

_TOM_TAT_EN = {
    "phuc_than_phi_than": "Hidden Focus Line (Fu Shen): the core factor is currently concealed beneath another line and needs an external trigger to surface.",
    "hoi_dau_khac": "Self-Checking Change Line: an active line transforms into a counteracting element; double-check terms and fallback plans before committing.",
    "tuan_khong": "Weekly Void (Xun Kong): the focus line sits in a temporary lull; strong underlying support can still resolve once the void period passes.",
    "nguyet_pha": "Monthly Clash (Yue Po): momentum for the topic is stalled this month; favor review and pacing over forcing immediate closure.",
    "am_dong_nhat_pha": "Daily Impulse (Hidden Move or Day Break): an immediate external shift is active today — accelerating strong foundations or exposing fragile ones.",
    "nhap_mo": "Storage/Hold State (Ru Mu): progress is temporarily held or awaiting clearance; watch for the clashing day to release the bottleneck.",
    "tien_than_thoai_than": "Advancing or Retreating Shift: the moving line signals whether momentum is steadily building or tapering off over time.",
    "luc_xung_luc_hop": "Six-Clash or Six-Harmony Hexagram: the overall structure leans toward rapid turnover (best for clearing issues) or lasting cohesion.",
    "tu_ton_quan_quy_tri_the": "Self Line Bearing Peace or Pressure: your current stance leans either toward calm resolution or heightened responsibility and caution.",
    "dung_nguyen_ky_cuu": "Core Support vs Obstacle Balance: weigh the core focus line alongside its supporting source and active constraints.",
}


def _la_luc_xung(haos: list[dict]) -> bool:
    if len(haos) != 6:
        return False
    return all(_XUNG.get(haos[i].get("dia_chi")) == haos[i + 3].get("dia_chi") for i in range(3))


def _la_luc_hop(haos: list[dict]) -> bool:
    if len(haos) != 6:
        return False
    return all(_HOP.get(haos[i].get("dia_chi")) == haos[i + 3].get("dia_chi") for i in range(3))


def _loai_hoa(h: dict) -> str:
    hoa = h.get("hoa")
    return (hoa.get("loai") or "").lower() if isinstance(hoa, dict) else ""


def chon_nguyen_tac(pt: dict) -> tuple[str, str]:
    """Xác định `(ma_nguyen_tac, ghi_chu_ngan_vi)` chính xác nhất từ kết quả phân tích Lục Hào `pt`."""
    d = pt.get("dung_than") or {}
    vt = d.get("vi_tri") or []
    haos = pt.get("hao") or []
    the = next((h for h in haos if h.get("the_ung") == "Thế"), None)
    muc_tieu = list(vt) + ([the] if the and the not in vt else [])

    # 1. Phục Thần (Dụng Thần ẩn phục)
    if not vt and d.get("phuc_than"):
        p = d["phuc_than"]
        return "phuc_than_phi_than", f"Dụng thần ẩn phục dưới hào {p.get('vi_tri')} (Phi thần {p.get('phi_than')})"

    # 2. Hào động hóa Hồi Đầu Khắc ở Dụng Thần hoặc Hào Thế
    for h in muc_tieu:
        if h.get("dong") and "hồi đầu khắc" in _loai_hoa(h):
            return "hoi_dau_khac", f"Hào {h.get('vi_tri')} ({h.get('luc_than')}) động hóa hồi đầu khắc"

    # 3. Tuần Không ở Dụng Thần hoặc Hào Thế
    if any(h.get("tuan_khong") for h in vt) or (the and the.get("tuan_khong")):
        return "tuan_khong", "Dụng thần hoặc hào Thế đang lâm Tuần Không"

    # 4. Nguyệt Phá (sửa lỗi cũ: đọc đúng cờ boolean `nguyet_pha`)
    if any(h.get("nguyet_pha") for h in vt):
        return "nguyet_pha", "Dụng thần đang chịu Nguyệt Phá trong tháng hiện tại"

    # 5. Ám Động / Nhật Phá (sửa lỗi cũ: đọc đúng `nhat_pha` và `am_dong`)
    if any(h.get("nhat_pha") or h.get("am_dong") for h in vt):
        loai = "Nhật Phá" if any(h.get("nhat_pha") for h in vt) else "Ám Động"
        return "am_dong_nhat_pha", f"Dụng thần gặp trạng thái {loai} từ Nhật Thần"

    # 6. Dụng Thần Nhập Mộ
    if any(h.get("nhap_mo") for h in vt):
        return "nhap_mo", "Dụng thần đang ở trạng thái Nhập Mộ"

    # 7. Hóa Tiến Thần / Hóa Thoái Thần ở Dụng Thần
    for h in vt:
        loai = _loai_hoa(h)
        if h.get("dong") and ("tiến" in loai or "thoái" in loai):
            return "tien_than_thoai_than", f"Dụng thần ở hào {h.get('vi_tri')} động {loai}"

    # 8. Quẻ Lục Xung / Quẻ Lục Hợp
    if _la_luc_xung(haos):
        return "luc_xung_luc_hop", "Quẻ thuộc cách Lục Xung (nhịp biến động nhanh)"
    if _la_luc_hop(haos):
        return "luc_xung_luc_hop", "Quẻ thuộc cách Lục Hợp (nhịp gắn kết, trì hoãn nhẹ)"

    # 9. Tử Tôn Trì Thế / Quan Quỷ Trì Thế
    if the and the.get("luc_than") in ("Tử Tôn", "Quan Quỷ"):
        return "tu_ton_quan_quy_tri_the", f"Hào Thế mang {the.get('luc_than')} trì Thế"

    return "dung_nguyen_ky_cuu", "Xét trục Dụng Thần – Nguyên Thần – Kỵ Thần làm gốc"


def bo_sung_thuc_chien(pt: dict, ra: dict) -> None:
    """Nối `thuc_chien_luu_y` (VI) và 1 dòng căn cứ thực chiến & ứng kỳ đối xứng VI ↔ EN vào `ra`."""
    d = pt.get("dung_than") or {}
    tc_kb = kinhdich_kb.luc_hao_thuc_chien()
    nt_all = tc_kb.get("nguyen_tac") or {}
    ma_nt, ghi_chu = chon_nguyen_tac(pt)
    muc_nt = nt_all.get(ma_nt)

    if ngon_ngu.la_viet():
        tc: dict = {}
        lt_muc = (tc_kb.get("luc_than_thuc_chien") or {}).get(d.get("ten") or "")
        if lt_muc:
            tc["dung_than"] = lt_muc
        if muc_nt:
            tc["nguyen_tac"] = {"ma": ma_nt, "dau_hieu": ghi_chu, **muc_nt}
            ung_ky = muc_nt.get("ung_ky") or ""
            dong = f"Thực chiến Lục Hào ({muc_nt['ten']}): {ghi_chu}. {muc_nt['nghia_doi_thuong']}"
            if ung_ky:
                dong += f" Mốc ứng kỳ: {ung_ky}"
            ra["can_cu"] = list(ra.get("can_cu") or []) + [dong]
        if tc:
            ra["thuc_chien_luu_y"] = tc
    else:
        if muc_nt:
            dong_en = f"Six-Lines Practical Note: {_TOM_TAT_EN.get(ma_nt, _TOM_TAT_EN['dung_nguyen_ky_cuu'])}"
            ra["can_cu"] = list(ra.get("can_cu") or []) + [dong_en]

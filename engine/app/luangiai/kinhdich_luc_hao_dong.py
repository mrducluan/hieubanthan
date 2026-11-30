# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (Vương Hổ Ứng & Thiệu Vĩ Hoa — `iching-kb`).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- Sửa 2 lỗi cũ đọc sai `nguyet_pha` và `nhat_pha`/`am_dong`.
- Đọc trực tiếp `luc_hao.tinh_chat_que(que)` (KT-TT5) thay vì tự tính lại Lục Xung / Lục Hợp.
- KHÔNG chèn dòng mặc định `dung_nguyen_ky_cuu` vào 100% quẻ — chỉ nối dòng khi quẻ thực sự có
  1 trong 9 dấu hiệu thực chiến đặc trưng.
- Toàn bộ lời VI & EN đọc qua `nap.doc` + bản phủ `kb/data/en/kinhdich_luc_hao_thuc_chien.json`."""
from __future__ import annotations

from app import ngon_ngu
from app.calc import luc_hao as lh
from app.kb import kinhdich_kb
from app.luangiai import can_cu_sach as ccs

_NHAN_VI = "Thực chiến Lục Hào"
_NHAN_EN = "Six-Lines Practical Note"


def _loai_hoa(h: dict) -> str:
    hoa = h.get("hoa")
    return (hoa.get("loai") or "").lower() if isinstance(hoa, dict) else ""


def chon_nguyen_tac(pt: dict, que: dict | None = None) -> tuple[str | None, str, str]:
    """Xác định `(ma_nguyen_tac, ghi_chu_vi, ghi_chu_en)` cho 9 dấu hiệu thực chiến đặc trưng.
    Trả `(None, "", "")` khi quẻ bình thường không rơi vào dấu hiệu đặc thù (bỏ fallback mặc định)."""
    d = pt.get("dung_than") or {}
    vt = d.get("vi_tri") or []
    haos = pt.get("hao") or []
    the = next((h for h in haos if h.get("the_ung") == "Thế"), None)
    muc_tieu = list(vt) + ([the] if the and the not in vt else [])

    # 1. Phục Thần (Dụng Thần ẩn phục)
    if not vt and d.get("phuc_than"):
        p = d["phuc_than"]
        return (
            "phuc_than_phi_than",
            f"Dụng thần ẩn phục dưới hào {p.get('vi_tri')} (Phi thần {p.get('phi_than')})",
            f"Focus line sits hidden beneath line {p.get('vi_tri')}",
        )

    # 2. Hào động hóa Hồi Đầu Khắc ở Dụng Thần hoặc Hào Thế
    for h in muc_tieu:
        if h.get("dong") and "hồi đầu khắc" in _loai_hoa(h):
            return (
                "hoi_dau_khac",
                f"Hào {h.get('vi_tri')} ({h.get('luc_than')}) động hóa hồi đầu khắc",
                f"Moving line {h.get('vi_tri')} changes into a self-checking element",
            )

    # 3. Tuần Không ở Dụng Thần hoặc Hào Thế
    if any(h.get("tuan_khong") for h in vt) or (the and the.get("tuan_khong")):
        return (
            "tuan_khong",
            "Dụng thần hoặc hào Thế đang lâm Tuần Không",
            "Focus or Self line currently sits in Weekly Void",
        )

    # 4. Nguyệt Phá (sửa lỗi cũ: đọc đúng cờ boolean `nguyet_pha`)
    if any(h.get("nguyet_pha") for h in vt):
        return (
            "nguyet_pha",
            "Dụng thần đang chịu Nguyệt Phá trong tháng hiện tại",
            "Focus line is under Monthly Clash this solar month",
        )

    # 5. Ám Động / Nhật Phá (sửa lỗi cũ: đọc đúng `nhat_pha` và `am_dong`)
    if any(h.get("nhat_pha") or h.get("am_dong") for h in vt):
        la_pha = any(h.get("nhat_pha") for h in vt)
        return (
            "am_dong_nhat_pha",
            f"Dụng thần gặp trạng thái {'Nhật Phá' if la_pha else 'Ám Động'} từ Nhật Thần",
            f"Focus line receives a {'Day Break' if la_pha else 'Hidden Move'} impulse from the day branch",
        )

    # 6. Dụng Thần Nhập Mộ
    if any(h.get("nhap_mo") for h in vt):
        return (
            "nhap_mo",
            "Dụng thần đang ở trạng thái Nhập Mộ",
            "Focus line currently sits in Storage state",
        )

    # 7. Hóa Tiến Thần / Hóa Thoái Thần ở Dụng Thần
    for h in vt:
        loai = _loai_hoa(h)
        if h.get("dong") and ("tiến" in loai or "thoái" in loai):
            return (
                "tien_than_thoai_than",
                f"Dụng thần ở hào {h.get('vi_tri')} động {loai}",
                f"Focus line {h.get('vi_tri')} moves into an {'advancing' if 'tiến' in loai else 'retreating'} shift",
            )

    # 8. Quẻ Lục Xung / Quẻ Lục Hợp — đọc trực tiếp từ `luc_hao.tinh_chat_que(que)` (KT-TT5)
    if que:
        tc = lh.tinh_chat_que(que)
        if tc.get("loai") == "luc_xung":
            return (
                "luc_xung_luc_hop",
                "Quẻ thuộc cách Lục Xung (nhịp biến động nhanh)",
                "Hexagram carries a Six-Clash structure (fast turnover)",
            )
        if tc.get("loai") == "luc_hop":
            return (
                "luc_xung_luc_hop",
                "Quẻ thuộc cách Lục Hợp (nhịp gắn kết, trì hoãn nhẹ)",
                "Hexagram carries a Six-Harmony structure (steady cohesion)",
            )

    # 9. Tử Tôn Trì Thế / Quan Quỷ Trì Thế
    if the and the.get("luc_than") in ("Tử Tôn", "Quan Quỷ"):
        la_tt = the.get("luc_than") == "Tử Tôn"
        return (
            "tu_ton_quan_quy_tri_the",
            f"Hào Thế mang {the.get('luc_than')} trì Thế",
            f"Self line bears {'Offspring (calm ease)' if la_tt else 'Officer (heightened pressure)'}",
        )

    return None, "", ""


def bo_sung_thuc_chien(pt: dict, ra: dict, que: dict | None = None) -> None:
    """Nối `thuc_chien_luu_y` (VI) và 1 dòng căn cứ thực chiến đối xứng VI ↔ EN khi quẻ có dấu hiệu đặc trưng."""
    d = pt.get("dung_than") or {}
    tc_kb = kinhdich_kb.luc_hao_thuc_chien()
    nt_all = tc_kb.get("nguyen_tac") or {}
    ma_nt, ghi_vi, ghi_en = chon_nguyen_tac(pt, que=que)
    muc_nt = nt_all.get(ma_nt) if ma_nt else None

    if ngon_ngu.la_viet():
        tc: dict = {}
        lt_muc = (tc_kb.get("luc_than_thuc_chien") or {}).get(d.get("ten") or "")
        if lt_muc:
            tc["dung_than"] = lt_muc
        if muc_nt and ma_nt:
            tc["nguyen_tac"] = {"ma": ma_nt, "dau_hieu": ghi_vi, **muc_nt}
        if tc:
            ra["thuc_chien_luu_y"] = tc

    if muc_nt and ma_nt:
        la_vi = ngon_ngu.la_viet()
        dong = ccs.dinh_dang_dong(
            _NHAN_VI if la_vi else _NHAN_EN,
            muc_nt,
            ghi_vi if la_vi else ghi_en,
            (),
            muc_tham_chieu=ra.get("muc"),
            kem_nghia_doi_thuong=True,
        )
        ung_ky = (muc_nt.get("ung_ky") or "").strip()
        if ung_ky:
            dong += f" {'Mốc ứng kỳ' if la_vi else 'Timing cue'}: {ung_ky}"
        ra["can_cu"] = list(ra.get("can_cu") or []) + [dong]

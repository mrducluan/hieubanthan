# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (Vương Hổ Ứng & Thiệu Vĩ Hoa — `iching-kb`).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- Sửa 2 lỗi cũ đọc sai `nguyet_pha` và `nhat_pha`/`am_dong`.
- Đọc trực tiếp `luc_hao.tinh_chat_que(que)` (KT-TT5) thay vì tự tính lại Lục Xung / Lục Hợp.
- Không có nguyên tắc mặc định: quẻ không mang dấu hiệu nào trong 9 dấu hiệu thì chỉ có phần Lục thân.
- Trả khung `thuc_chien_luu_y` có cấu trúc cho mọi ngôn ngữ (lời KB qua bản phủ `en/`, câu dấu hiệu qua `kb.loi.L`);
  không chèn dòng `can_cu` (lặp lại khung)."""
from __future__ import annotations

from app.calc import luc_hao as lh
from app.kb import kinhdich_kb
from app.kb.loi import L
from app.kb.ten import ten
from app.luangiai import can_cu_sach as ccs


def _loai_hoa(h: dict) -> str:
    hoa = h.get("hoa")
    return (hoa.get("loai") or "").lower() if isinstance(hoa, dict) else ""


def chon_nguyen_tac(pt: dict, que: dict | None = None) -> tuple[str | None, str]:
    """(mã nguyên tắc, câu dấu hiệu theo ngôn ngữ của lượt gọi) cho 9 dấu hiệu đặc trưng; quẻ thường → (None, "")."""
    d = pt.get("dung_than") or {}
    vt = d.get("vi_tri") or []
    haos = pt.get("hao") or []
    the = next((h for h in haos if h.get("the_ung") == "Thế"), None)
    muc_tieu = list(vt) + ([the] if the and the not in vt else [])

    if not vt and d.get("phuc_than"):                                                     # 1. Phục thần
        p = d["phuc_than"]
        return "phuc_than_phi_than", L("ccs.kd.phuc", "Dụng thần ẩn dưới hào {h} (phi thần {pt})",
                                       h=p.get("vi_tri"), pt=ten("luc_than_kd", p.get("phi_than") or ""))
    for h in muc_tieu:                                                                    # 2. hồi đầu khắc
        if h.get("dong") and "hồi đầu khắc" in _loai_hoa(h):
            return "hoi_dau_khac", L("ccs.kd.hoi_dau", "Hào {h} động, hoá ra hồi đầu khắc", h=h.get("vi_tri"))
    if any(h.get("tuan_khong") for h in vt) or (the and the.get("tuan_khong")):          # 3. tuần không
        return "tuan_khong", L("ccs.kd.tuan_khong", "Dụng thần hoặc hào Thế đang gặp Tuần Không")
    if any(h.get("nguyet_pha") for h in vt):                                              # 4. nguyệt phá
        return "nguyet_pha", L("ccs.kd.nguyet_pha", "Dụng thần bị tháng xung (Nguyệt Phá)")
    if any(h.get("nhat_pha") or h.get("am_dong") for h in vt):                            # 5. ám động / nhật phá
        return "am_dong_nhat_pha", (L("ccs.kd.nhat_pha", "Dụng thần bị ngày xung khi đang yếu (Nhật Phá)")
                                    if any(h.get("nhat_pha") for h in vt) else
                                    L("ccs.kd.am_dong", "Dụng thần bị ngày xung khi đang vượng (Ám Động)"))
    if any(h.get("nhap_mo") for h in vt):                                                 # 6. nhập mộ
        return "nhap_mo", L("ccs.kd.nhap_mo", "Dụng thần đang Nhập Mộ")
    for h in vt:                                                                          # 7. hoá tiến / thoái
        loai = _loai_hoa(h)
        if h.get("dong") and ("tiến" in loai or "thoái" in loai):
            return "tien_than_thoai_than", (L("ccs.kd.tien", "Dụng thần ở hào {h} động hoá tiến", h=h.get("vi_tri"))
                                            if "tiến" in loai else
                                            L("ccs.kd.thoai", "Dụng thần ở hào {h} động hoá thoái", h=h.get("vi_tri")))
    if que:                                                                               # 8. lục xung / lục hợp
        loai = lh.tinh_chat_que(que).get("loai")
        if loai == "luc_xung":
            return "luc_xung_luc_hop", L("ccs.kd.luc_xung", "Quẻ thuộc loại Lục Xung")
        if loai == "luc_hop":
            return "luc_xung_luc_hop", L("ccs.kd.luc_hop", "Quẻ thuộc loại Lục Hợp")
    if the and the.get("luc_than") in ("Tử Tôn", "Quan Quỷ"):                             # 9. Tử Tôn / Quan Quỷ trì Thế
        return "tu_ton_quan_quy_tri_the", (L("ccs.kd.tu_ton_the", "Hào Thế mang Tử Tôn") if the["luc_than"] == "Tử Tôn"
                                           else L("ccs.kd.quan_quy_the", "Hào Thế mang Quan Quỷ"))
    return None, ""


def bo_sung_thuc_chien(pt: dict, ra: dict, que: dict | None = None) -> None:
    """Gắn khung có cấu trúc `thuc_chien_luu_y` (cả bản Việt lẫn bản Anh — lời qua bản phủ `en/`). Không thêm dòng
    `can_cu`: web đã vẽ khung này (dấu hiệu · nghĩa · hai mặt · ứng kỳ · nguồn), dòng chữ chỉ lặp lại nó."""
    d = pt.get("dung_than") or {}
    tc_kb = kinhdich_kb.luc_hao_thuc_chien()
    ma_nt, dau_hieu = chon_nguyen_tac(pt, que=que)
    tc: dict = {}
    lt = (tc_kb.get("luc_than_thuc_chien") or {}).get(d.get("ten") or "")
    if lt:
        tc["dung_than"] = lt
    nt = (tc_kb.get("nguyen_tac") or {}).get(ma_nt) if ma_nt else None
    if nt and nt.get("theo_loai") and que:
        # Một mã cho hai loại quẻ (Lục Xung / Lục Hợp) nhưng lời phải đúng loại của CHÍNH quẻ này — không giảng Lục Xung
        # cho quẻ Lục Hợp. Mã giữ nguyên (phiếu kiểm chứng, web).
        tcq = lh.tinh_chat_que(que)
        rieng = dict(nt["theo_loai"].get(tcq.get("loai")) or {})
        bien = rieng.pop("bien", None)
        nt = {**{k: v for k, v in nt.items() if k != "theo_loai"}, **rieng}
        # Câu "Lục Xung biến Lục Hợp / Lục Hợp biến Lục Xung" chỉ khi quẻ biến THẬT sang loại kia (KT-TT5 `bien`).
        if bien and tcq.get("bien") in ("xung_hoa_hop", "hop_hoa_xung"):
            k = "mat_tich_cuc" if tcq["bien"] == "xung_hoa_hop" else "mat_tieu_cuc_can_chu_y"
            nt[k] = f"{nt.get(k, '')} {bien}".strip()
    elif nt:
        nt = {k: v for k, v in nt.items() if k != "theo_loai"}
    if nt:
        mat = ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), ra.get("muc"))   # BD-1b: không nói ngược mức của cách đọc
        tc["nguyen_tac"] = {"ma": ma_nt, "dau_hieu": dau_hieu,
                            **{k: v for k, v in nt.items()
                               if not ((k == "mat_tich_cuc" and "tich_cuc" not in mat)
                                       or (k == "mat_tieu_cuc_can_chu_y" and "tieu_cuc" not in mat))}}
    if tc:
        if d.get("ten"):   # tên hiển thị theo ngôn ngữ (mã `dung_than` của cách đọc giữ chữ Việt)
            tc["dung_than_ten"] = ten("luc_than_kd", d["ten"])
        ra["thuc_chien_luu_y"] = tc

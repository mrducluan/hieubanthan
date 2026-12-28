# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (Vương Hổ Ứng & Thiệu Vĩ Hoa — `iching-kb`).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- Sửa 2 lỗi cũ đọc sai `nguyet_pha` và `nhat_pha`/`am_dong`.
- Đọc trực tiếp `luc_hao.tinh_chat_que(que)` (KT-TT5) thay vì tự tính lại Lục Xung / Lục Hợp.
- Không có nguyên tắc mặc định: quẻ không mang dấu hiệu nào trong 9 dấu hiệu thì chỉ có phần Lục thân.
- Trả khung `thuc_chien_luu_y` có cấu trúc cho mọi ngôn ngữ (lời KB qua bản phủ `en/`, câu dấu hiệu qua `kb.loi.L`);
  không chèn dòng `can_cu` (lặp lại khung)."""
from __future__ import annotations

import re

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


# Vế "thuận lợi" / "nên chú ý" của mỗi lục thân chỉ đúng với một số chủ đề (lời KB tự nêu: "Hỏi công danh…", "Nên chú ý
# khi hỏi sức khoẻ…") → chỉ gắn vế khớp chủ đề đang hỏi; chủ đề không nằm trong bảng → không gắn vế đó. Mã chủ đề theo
# `kinhdich_doi_song.chu_de` (biến thể _nam / _nu theo người ấy). Quyết định theo MÃ nên bản Việt và bản Anh giống nhau.
_NAM = ("tinh_cam_nam", "hon_nhan_nam", "hon_nhan_tt_nam")
_NU = ("tinh_cam_nu", "hon_nhan_nu", "hon_nhan_tt_nu")
_TIEN = ("kinh_doanh", "tien_no", "ban_nha", "mat_do")
VE_THEO_CHU_DE: dict[str, dict[str, frozenset]] = {
    "Quan Quỷ": {"mat_tich_cuc": frozenset(("chuyen_viec", "thang_tien", *_NAM)),
                 "mat_tieu_cuc_can_chu_y": frozenset(("suc_khoe", "tranh_chap"))},
    "Thê Tài": {"mat_tich_cuc": frozenset((*_TIEN, *_NU)), "mat_tieu_cuc_can_chu_y": frozenset(("thi_cu", "giay_to"))},
    "Phụ Mẫu": {"mat_tich_cuc": frozenset(("thi_cu", "giay_to", "mua_nha", "xe_co", "gia_dinh")),
                "mat_tieu_cuc_can_chu_y": frozenset(("kinh_doanh",))},
    "Tử Tôn": {"mat_tich_cuc": frozenset(("kinh_doanh", "con_cai", "suc_khoe")),
               "mat_tieu_cuc_can_chu_y": frozenset(("thang_tien", *_NAM))},
    "Huynh Đệ": {"mat_tich_cuc": frozenset(("ban_be", "hop_tac")), "mat_tieu_cuc_can_chu_y": frozenset((*_TIEN, *_NU))},
}


_THE_THUAN = {"tu_ton": frozenset(("suc_khoe", "di_xa", "tranh_chap", "khac", None)), "quan_quy": frozenset(("thang_tien", "chuyen_viec", None))}


def _loc_ve(lt: dict, ten_lt: str, chu_de: str | None) -> dict:
    """Bỏ vế không khớp chủ đề; hỏi sức khoẻ thì vế còn lại luôn kèm câu không thay lời bác sĩ (SK-1)."""
    bang = VE_THEO_CHU_DE.get(ten_lt)
    if not chu_de or not bang:
        return {k: v for k, v in lt.items() if k != "mat_tich_cuc_nguoi"}
    ra = {k: v for k, v in lt.items() if k not in bang or chu_de in bang[k]}
    # Quan Quỷ / Thê Tài: hỏi người ấy thì đọc vế nói về người, hỏi việc / tiền thì đọc vế việc — không trộn hai vế một câu
    nguoi = ra.pop("mat_tich_cuc_nguoi", None)
    if nguoi and "mat_tich_cuc" in ra and chu_de in (*_NAM, *_NU):
        ra["mat_tich_cuc"] = nguoi
    if chu_de == "suc_khoe":
        from app.kb import suc_khoe_kb  # noqa: PLC0415
        mt = suc_khoe_kb.mien_tru()
        for k in bang:
            v = ra.get(k)
            if v and "bác sĩ" not in v and not re.search("doctor|醫師|医生|醫生|医师|의사", v, re.I):
                ra[k] = f"{v.rstrip()} {mt}".strip()
    return ra


_VE_CO_DIEU_KIEN = re.compile(r"vượng|strong|prosperous|旺|왕|강하|힘이 있", re.I)


def _dung_than_manh(d: dict) -> bool:
    """Hào dụng thần đang mạnh: nguyệt lệnh vượng / tướng, hoặc gộp tháng + ngày ra "vượng". Chỉ trả False khi BIẾT hào yếu."""
    vt = d.get("vi_tri") or []
    if not vt:          # không có dữ kiện hào (dụng thần ẩn / nơi gọi không truyền) → không kết luận là yếu
        return True
    return any(_hao_manh(h) for h in vt)


def _hao_manh(h: dict) -> bool:
    return h.get("nguyet_lenh") in ("vượng", "tướng") or h.get("tong") == "vượng"


def bo_sung_thuc_chien(pt: dict, ra: dict, que: dict | None = None, chu_de: str | None = None) -> None:
    """Gắn khung có cấu trúc `thuc_chien_luu_y` (cả bản Việt lẫn bản Anh — lời qua bản phủ `en/`). Không thêm dòng
    `can_cu`: web đã vẽ khung này (dấu hiệu · nghĩa · hai mặt · ứng kỳ · nguồn), dòng chữ chỉ lặp lại nó.
    `chu_de` (mã chủ đề đang hỏi) → chỉ giữ vế lục thân hợp chủ đề (`VE_THEO_CHU_DE`); None → giữ đủ như cũ."""
    d = pt.get("dung_than") or {}
    tc_kb = kinhdich_kb.luc_hao_thuc_chien()
    ma_nt, dau_hieu = chon_nguyen_tac(pt, que=que)
    tc: dict = {}
    lt = (tc_kb.get("luc_than_thuc_chien") or {}).get(d.get("ten") or "")
    if lt:
        ve = _loc_ve(lt, d.get("ten") or "", chu_de)
        # MASTER-1: vế thuận của lục thân là câu CÓ ĐIỀU KIỆN ("Thê Tài vượng tướng … là tượng có nguồn thu"). Chỉ đưa ra khi
        # hào dụng thần của CHÍNH quẻ này đang vượng / tướng theo tháng hoặc mạnh sau khi gộp ngày — trước đó quẻ có Thê Tài
        # "tử" theo tháng vẫn hiện câu "Thê Tài vượng tướng" dưới nhãn "Mặt thuận lợi".
        if "mat_tich_cuc" in ve and _VE_CO_DIEU_KIEN.search(ve["mat_tich_cuc"]) and not _dung_than_manh(d):
            ve = {k: v for k, v in ve.items() if k != "mat_tich_cuc"}
        tc["dung_than"] = ve
    nt = (tc_kb.get("nguyen_tac") or {}).get(ma_nt) if ma_nt else None
    if nt and nt.get("theo_loai") and que:
        # Một mã cho hai loại quẻ (Lục Xung / Lục Hợp) nhưng lời phải đúng loại của CHÍNH quẻ này — không giảng Lục Xung
        # cho quẻ Lục Hợp. Mã giữ nguyên (phiếu kiểm chứng, web).
        if ma_nt == "tu_ton_quan_quy_tri_the":      # đọc đúng lục thân đang ở hào Thế, và chỉ vế hợp việc đang hỏi
            the = next(h for h in pt["hao"] if h.get("the_ung") == "Thế")
            loai = "tu_ton" if the["luc_than"] == "Tử Tôn" else "quan_quy"
            rieng = dict(nt["theo_loai"].get(loai) or {})
            if chu_de not in _THE_THUAN[loai] or not _hao_manh(the):
                rieng["mat_tich_cuc"] = None
            nt = {k: v for k, v in nt.items() if k != "mat_tich_cuc"}
        else:
            rieng = dict(nt["theo_loai"].get(lh.tinh_chat_que(que).get("loai")) or {})
        rieng = {k: v for k, v in rieng.items() if v}
        # Ý "Lục Xung biến Lục Hợp / ngược lại" KHÔNG nhắc ở đây: dòng "Thế chung của quẻ" (KT-TT5) đã nói, "Vì sao nói vậy"
        # có câu sách — nhắc thêm lần thứ ba trong khung này là lặp (RS-5).
        nt = {**{k: v for k, v in nt.items() if k != "theo_loai"}, **rieng}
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

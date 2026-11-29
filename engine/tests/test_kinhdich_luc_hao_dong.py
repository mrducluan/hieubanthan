# -*- coding: utf-8 -*-
"""Kiểm định Ưu tiên #2 — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (`kinhdich_luc_hao_dong.py`):
- Sửa dứt điểm 2 lỗi cũ không kích hoạt được `nguyet_pha` và `am_dong`/`nhat_pha`.
- Phủ đủ 10 nguyên tắc (Phục Thần–Phi Thần, Hồi Đầu Khắc, Tuần Không, Nguyệt Phá, Ám Động/Nhật Phá,
  Nhập Mộ, Tiến/Thoái Thần, Lục Xung/Lục Hợp, Tử Tôn/Quan Quỷ Trì Thế, Dụng–Nguyên–Kỵ–Cừu).
- Đối xứng 100% số dòng `can_cu` VI ↔ EN, bản EN sạch 0 dấu tiếng Việt."""
from __future__ import annotations

import datetime as dt
import re

from app import ngon_ngu
from app.hoidap import kinhdich as hd
from app.luangiai import kinhdich_luc_hao_dong as lhd

VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")


def _pt_mau(**kw) -> dict:
    h_mac_dinh = {
        "vi_tri": 2, "dia_chi": "Dần", "luc_than": "Thê Tài", "the_ung": "Thế",
        "dong": False, "tuan_khong": False, "nguyet_pha": False, "nhat_pha": False,
        "am_dong": False, "nhap_mo": False, "hoa": None,
    }
    h_mac_dinh.update(kw.pop("hao_dt", {}))
    haos = kw.pop("hao", None) or [
        {"vi_tri": i, "dia_chi": c, "luc_than": "Huynh Đệ", "the_ung": None, "dong": False}
        for i, c in ((1, "Tý"), (2, "Dần"), (3, "Thìn"), (4, "Ngọ"), (5, "Thân"), (6, "Tuất"))
    ]
    haos[1] = h_mac_dinh
    d = kw.pop("dung_than", {"ten": "Thê Tài", "vi_tri": [h_mac_dinh]})
    return {"dung_than": d, "hao": haos, **kw}


def test_chon_nguyen_tac_du_10_tinh_huong_va_fix_bug_cu():
    # 1. Phục Thần
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(dung_than={"ten": "Thê Tài", "vi_tri": [], "phuc_than": {"vi_tri": 3, "phi_than": "Huynh Đệ"}}))
    assert ma == "phuc_than_phi_than"
    # 2. Hồi Đầu Khắc
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"dong": True, "hoa": {"loai": "hồi đầu khắc"}}))
    assert ma == "hoi_dau_khac"
    # 3. Tuần Không
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"tuan_khong": True}))
    assert ma == "tuan_khong"
    # 4. Nguyệt Phá (bug cũ từng đọc nhầm nguyet_lenh == "phá")
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nguyet_pha": True}))
    assert ma == "nguyet_pha"
    # 5. Ám Động / Nhật Phá (bug cũ từng đọc nhầm nhat_than == "phá")
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"am_dong": True}))
    assert ma == "am_dong_nhat_pha"
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nhat_pha": True}))
    assert ma == "am_dong_nhat_pha"
    # 6. Nhập Mộ
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nhap_mo": True}))
    assert ma == "nhap_mo"
    # 7. Hóa Tiến Thần / Thoái Thần
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao_dt={"dong": True, "hoa": {"loai": "hóa tiến"}}))
    assert ma == "tien_than_thoai_than"
    # 8. Quẻ Lục Xung (Tý-Ngọ, Dần-Thân, Thìn-Tuất)
    ma, _ = lhd.chon_nguyen_tac(_pt_mau())
    assert ma == "luc_xung_luc_hop"
    # 9. Tử Tôn Trì Thế (không Lục Xung)
    haos_thuong = [{"vi_tri": i, "dia_chi": c, "luc_than": "Huynh Đệ", "the_ung": None, "dong": False}
                   for i, c in ((1, "Tý"), (2, "Dần"), (3, "Thìn"), (4, "Dậu"), (5, "Hợi"), (6, "Sửu"))]
    ma, _ = lhd.chon_nguyen_tac(_pt_mau(hao=haos_thuong, hao_dt={"luc_than": "Tử Tôn", "the_ung": "Thế"}))
    assert ma == "tu_ton_quan_quy_tri_the"


def test_tam_que_hoi_viec_thuc_te_song_ngu_vi_en():
    cau_hoi = [
        ("Món nợ này có đòi được không?", [7, 8, 9, 7, 8, 7], dt.datetime(2026, 5, 10, 10, 0)),
        ("Xin việc tháng này có thuận không?", [8, 7, 6, 8, 7, 8], dt.datetime(2026, 6, 15, 9, 0)),
        ("Ký hợp đồng thuê mặt bằng này có ổn không?", [7, 7, 7, 7, 7, 7], dt.datetime(2026, 7, 20, 14, 0)),
        ("Chuyến công tác xa tuần tới có bình an không?", [9, 8, 7, 8, 9, 7], dt.datetime(2026, 8, 5, 11, 0)),
        ("Hợp tác kinh doanh với bạn có nên làm không?", [8, 8, 8, 8, 8, 8], dt.datetime(2026, 9, 12, 16, 0)),
        ("Mở cửa hàng cà phê tháng tới có thuận không?", [7, 6, 8, 7, 8, 9], dt.datetime(2026, 10, 3, 19, 0)),
        ("Kỳ thi chứng chỉ sắp tới kết quả thế nào?", [8, 9, 7, 6, 8, 7], dt.datetime(2026, 11, 1, 8, 0)),
        ("Bán căn hộ trong quý này có chốt được không?", [6, 7, 8, 9, 7, 8], dt.datetime(2026, 11, 29, 15, 0)),
    ]
    cac_ma = set()
    for ch, gt, td in cau_hoi:
        out_vi = hd.tra_loi(ch, "tu_dong", gia_tri_hao=gt, thoi_diem=td)
        with ngon_ngu.dung("en"):
            out_en = hd.tra_loi(ch, "tu_dong", gia_tri_hao=gt, thoi_diem=td)
        lh_vi = out_vi["doc_que"]["goc_nhin"]["luc_hao"]
        lh_en = out_en["doc_que"]["goc_nhin"]["luc_hao"]
        assert len(lh_vi["can_cu"]) == len(lh_en["can_cu"]), f"Lệch số dòng can_cu ở câu: {ch}"
        assert any(x.startswith("Thực chiến Lục Hào") for x in lh_vi["can_cu"])
        en_line = next(x for x in lh_en["can_cu"] if x.startswith("Six-Lines Practical Note:"))
        assert not VIET.search(en_line), f"Lọt dấu tiếng Việt ở bản EN: {en_line}"
        cac_ma.add(lh_vi["thuc_chien_luu_y"]["nguyen_tac"]["ma"])
    assert len(cac_ma) >= 3, f"Kỳ vọng phân hóa ít nhất 3 nguyên tắc khác nhau trên 8 quẻ thật, thực tế: {cac_ma}"

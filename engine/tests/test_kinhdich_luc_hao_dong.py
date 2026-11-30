# -*- coding: utf-8 -*-
"""Kiểm định #400 — Bộ dò Lục Hào Thực Chiến & Ứng Kỳ (`kinhdich_luc_hao_dong.py`):
- Sửa dứt điểm 2 lỗi cũ `nguyet_pha` và `am_dong`/`nhat_pha`.
- Đọc trực tiếp `luc_hao.tinh_chat_que(que)` (KT-TT5), không tự tính lại Lục Xung/Lục Hợp.
- Bỏ dòng fallback mặc định `dung_nguyen_ky_cuu` khi quẻ bình thường không rơi vào 9 dấu hiệu đặc trưng.
- Song ngữ VI ↔ EN đọc từ `kb/data/en/kinhdich_luc_hao_thuc_chien.json` qua `nap.doc`, 0 dấu Việt trong EN."""
from __future__ import annotations

import datetime as dt
import json
import re

from app import ngon_ngu
from app.calc import kinhdich as kd_calc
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
        for i, c in ((1, "Tý"), (2, "Dần"), (3, "Thìn"), (4, "Dậu"), (5, "Hợi"), (6, "Sửu"))
    ]
    haos[1] = h_mac_dinh
    d = kw.pop("dung_than", {"ten": "Thê Tài", "vi_tri": [h_mac_dinh]})
    return {"dung_than": d, "hao": haos, **kw}


def test_chon_nguyen_tac_du_9_nhanh_va_khong_fallback_mac_dinh():
    # Quẻ bình thường (không rơi vào 9 dấu hiệu đặc trưng) → trả None, KHÔNG nối fallback mặc định!
    ma0, _ = lhd.chon_nguyen_tac(_pt_mau())
    assert ma0 is None
    # 1. Phục Thần
    assert lhd.chon_nguyen_tac(_pt_mau(dung_than={"ten": "Thê Tài", "vi_tri": [], "phuc_than": {"vi_tri": 3, "phi_than": "Huynh Đệ"}}))[0] == "phuc_than_phi_than"
    # 2. Hồi Đầu Khắc
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"dong": True, "hoa": {"loai": "hồi đầu khắc"}}))[0] == "hoi_dau_khac"
    # 3. Tuần Không
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"tuan_khong": True}))[0] == "tuan_khong"
    # 4. Nguyệt Phá
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nguyet_pha": True}))[0] == "nguyet_pha"
    # 5. Ám Động / Nhật Phá
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"am_dong": True}))[0] == "am_dong_nhat_pha"
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nhat_pha": True}))[0] == "am_dong_nhat_pha"
    # 6. Nhập Mộ
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"nhap_mo": True}))[0] == "nhap_mo"
    # 7. Hóa Tiến / Thoái Thần
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"dong": True, "hoa": {"loai": "hóa tiến"}}))[0] == "tien_than_thoai_than"
    # 8. Lục Xung qua luc_hao.tinh_chat_que(que) (quẻ Thuần Càn [7,7,7,7,7,7] là Lục Xung)
    que_can = hd.tra_loi("Ký hợp đồng có ổn không?", "tu_dong", gia_tri_hao=[7, 7, 7, 7, 7, 7], thoi_diem=dt.datetime(2026, 7, 20, 14, 0))["que"]
    assert lhd.chon_nguyen_tac(_pt_mau(), que=que_can)[0] == "luc_xung_luc_hop"
    # 9. Tử Tôn / Quan Quỷ Trì Thế
    assert lhd.chon_nguyen_tac(_pt_mau(hao_dt={"luc_than": "Tử Tôn", "the_ung": "Thế"}))[0] == "tu_ton_quan_quy_tri_the"


def test_que_that_da_nhanh_va_song_ngu_vi_en():
    cau_hoi = [
        ("Món nợ này có đòi được không?", [7, 8, 9, 7, 8, 7], dt.datetime(2026, 5, 10, 10, 0)),
        ("Xin việc tháng này có thuận không?", [8, 7, 6, 8, 7, 8], dt.datetime(2026, 6, 15, 9, 0)),
        ("Ký hợp đồng thuê mặt bằng này có ổn không?", [7, 7, 7, 7, 7, 7], dt.datetime(2026, 7, 20, 14, 0)),
        ("Chuyến công tác xa tuần tới có bình an không?", [9, 8, 7, 8, 9, 7], dt.datetime(2026, 8, 5, 11, 0)),
        ("Hợp tác kinh doanh với bạn có nên làm không?", [8, 8, 8, 8, 8, 8], dt.datetime(2026, 9, 12, 16, 0)),
        ("Mở cửa hàng cà phê tháng tới có thuận không?", [7, 6, 8, 7, 8, 9], dt.datetime(2026, 10, 3, 19, 0)),
        ("Kỳ thi chứng chỉ sắp tới kết quả thế nào?", [8, 9, 7, 6, 8, 7], dt.datetime(2026, 11, 1, 8, 0)),
        ("Bán căn hộ trong quý này có chốt được không?", [6, 7, 8, 9, 7, 8], dt.datetime(2026, 11, 29, 15, 0)),
        # dụng thần là hào Ứng (đối tác) — tên hiển thị phải theo ngôn ngữ (lỗi e2e /en/i-ching: "Significator: Ứng")
        ("Đối tác bên kia có giữ lời không?", [7, 8, 9, 7, 8, 7], dt.datetime(2026, 5, 10, 10, 0)),
    ]
    cac_ma = set()
    for ch, gt, td in cau_hoi:
        out_vi = hd.tra_loi(ch, "tu_dong", gia_tri_hao=gt, thoi_diem=td)
        with ngon_ngu.dung("en"):
            out_en = hd.tra_loi(ch, "tu_dong", gia_tri_hao=gt, thoi_diem=td)
        lh_vi = out_vi["doc_que"]["goc_nhin"]["luc_hao"]
        lh_en = out_en["doc_que"]["goc_nhin"]["luc_hao"]
        # khung có cấu trúc ở cả hai bản; không chèn thêm dòng can_cu lặp lại khung
        assert lh_vi["can_cu"] == [x for x in lh_vi["can_cu"] if "Thực chiến" not in x]
        assert (lh_vi.get("thuc_chien_luu_y") is None) == (lh_en.get("thuc_chien_luu_y") is None)
        assert not VIET.search(json.dumps(lh_en.get("thuc_chien_luu_y"), ensure_ascii=False)), ch
        if lh_en.get("thuc_chien_luu_y") and lh_en.get("dung_than"):
            assert lh_en["thuc_chien_luu_y"].get("dung_than_ten"), ch
        nt = (lh_vi.get("thuc_chien_luu_y") or {}).get("nguyen_tac")
        if nt:
            cac_ma.add(nt["ma"])
            assert "hung" not in (nt.get("ung_ky") or "").lower().split(), "lời ứng kỳ không phán hung"
    assert len(cac_ma) >= 4, f"Kỳ vọng phân hoá >= 4 nguyên tắc trên 8 quẻ thật, thực tế: {cac_ma}"

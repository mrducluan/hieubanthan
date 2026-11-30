# -*- coding: utf-8 -*-
"""Kiểm định #399 (Phong Thủy Vận 9 — Thẩm Thị & Trạch Vận Tân Án):
- Fix bug `cap_huong` là dict → nhánh 2–5 trùng điệp CHẠY THẬT.
- Chính/Linh thần chỉ chạy đúng Vận 9, xếp sau `bon_cuc_son_huong` và KHÔNG bắn "nên tránh" cho Vượng Sơn Vượng Hướng.
- Cửa chính ưu tiên đọc từ `bo_cuc` trước hướng nhà; năm theo Lập Xuân; Nguyệt Hoàng táo bếp.
- Tách Đời sống vs Học thuật (`ung_dung_co_dien.diem_hoc_thuat`), song ngữ VI ↔ EN qua `nap.doc` + `kb/data/en/`."""
from __future__ import annotations

import datetime as dt
import re

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.kb import phongthuy_tham_thi_kb as pt_kb
from app.luangiai import phongthuy_doi_song as ptd, phongthuy_tham_thi_trach_van as pttv

VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")


def test_cap_huong_dict_kich_hoat_that_nhanh_2_5_trung_diep():
    # Năm 2026 sao 5 bay tới cung Ly (Nam); cap_huong là dict {'son': 2, 'huong': 5, 'ma': '2-5'}
    b_dict = {"van": 9, "cuc": "song_tinh_dao_huong", "cap_huong": {"ma": "2-5", "son": 2, "huong": 5}}
    dong = pttv.phat_hien_trung_diep_2_5(b_dict, "Nam", dt.date(2026, 6, 1))
    assert dong is not None
    assert "tr. 390" in dong and "2–5" in dong
    with ngon_ngu.dung("en"):
        dong_en = pttv.phat_hien_trung_diep_2_5(b_dict, "Nam", dt.date(2026, 6, 1))
    assert dong_en is not None and not VIET.search(dong_en)


def test_nha_vuong_son_vuong_huong_huong_nam_khong_bi_chinh_linh_than_phu_dinh():
    b_vs = {"van": 9, "cuc": "vuong_son_vuong_huong", "cuc_ten": "Vượng sơn vượng hướng", "toa": {"son": "Tý"}, "to_hop": []}
    _, dong = pttv.phat_hien_ngoi_nha(b_vs, "Nam", 180.0)
    assert dong is not None
    assert "tr. 124" in dong  # khớp bon_cuc_son_huong (tích cực), KHÔNG bị Chính/Linh thần đè!
    assert "tr. 50" not in dong


def test_cua_chinh_uu_tien_bo_cuc_truoc_huong_nha():
    # Nhà hướng Đông, nhưng bo_cuc khai báo cua_chinh ở Nam (cung Ly, năm 2026 sao 5 tới Nam)
    b_dict = {"van": 9, "cap_huong": {"son": 2, "huong": 5}}
    bo_cuc_in = {"vi_tri": {"cua_chinh": "Nam"}}
    dong = pttv.phat_hien_trung_diep_2_5(b_dict, "Đông", dt.date(2026, 6, 1), bo_cuc_in=bo_cuc_in)
    assert dong is not None and "Nam" in dong


def test_nguyet_hoang_tao_bep_va_song_ngu_vi_en():
    # Ngày 2026-11-29 (giữa tiết tháng Hợi) tìm phương có sao tháng 5 hoặc 2
    ln_th = hk.luu_nguyet_tai(dt.date(2026, 11, 29))
    cung_5 = next(c for c, s in ln_th["cung"].items() if s == 5)
    phuong_5 = next(h for h, c in pttv._HUONG_CUNG.items() if c == cung_5)
    dong = pttv.phat_hien_bep_thang({"vi_tri": {"bep": phuong_5}}, None, dt.date(2026, 11, 29))
    assert dong is not None and "tr. 390" in dong
    with ngon_ngu.dung("en"):
        dong_en = pttv.phat_hien_bep_thang({"vi_tri": {"bep": phuong_5}}, None, dt.date(2026, 11, 29))
    assert dong_en is not None and not VIET.search(dong_en)


def test_tich_hop_bao_cao_phongthuy_tach_hoc_thuat_va_vi_en_doi_xung():
    sinh = {"nam": 1990, "gioi_tinh": "nam"}
    nha = {"huong": "Nam", "nam_xay": 2025, "bo_cuc": {"vi_tri": {"bep": "Tây Nam"}}}
    ngay = dt.date(2026, 11, 29)
    vi = ptd.luan_giai(sinh, nha, ngay_xem=ngay)
    assert vi.get("ung_dung_co_dien", {}).get("diem_hoc_thuat"), "Phải có mục Học thuật Huyền Không trong ung_dung_co_dien"
    with ngon_ngu.dung("en"):
        en = ptd.luan_giai(sinh, nha, ngay_xem=ngay)
    for a, b in zip(vi["chuong"], en["chuong"]):
        assert len(a["can_cu"]) == len(b["can_cu"])
    assert len(pt_kb.tai().get("quy_tac") or []) == 11

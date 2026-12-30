# -*- coding: utf-8 -*-
"""BN-2 — trọng tài của "bộ não tự cải tiến" (luangiai/bo_nao.py) + route quản trị. Viết trước hàm.
Trọng tài chỉ XẾP HÀNG ĐỢI cho người duyệt từ con số tổng (không mã người dùng, không chữ); không sửa KB, không đổi mức."""
from __future__ import annotations

import math

from fastapi.testclient import TestClient

from app.luangiai import bo_nao as bn
from app.main import app

client = TestClient(app)


def _n(nhom, nguoi, khong_dong, do_sau=None, loai="doi_song", phieu=None):
    return {"loai": loai, "nhom": nhom, "do_sau": do_sau or len(nhom.split(".")), "phieu": phieu or nguoi,
            "phieu_cd": khong_dong, "nguoi": nguoi, "nguoi_khong_dong": khong_dong}


def test_can_wilson_khop_gia_tri_tinh_tay():
    # Wilson 90 % (z = 1,645) cho 7 / 14: tâm 0,5, nửa khoảng = z·sqrt(p(1−p)/n + z²/4n²) / (1 + z²/n)
    z = 1.645
    duoi, tren = bn.wilson(7, 14)
    nua = z * math.sqrt(0.25 / 14 + z * z / (4 * 14 * 14)) / (1 + z * z / 14)
    assert abs(duoi - (0.5 - nua)) < 1e-4 and abs(tren - (0.5 + nua)) < 1e-4   # ghi 4 chữ số thập phân
    assert 0.29 < duoi < 0.31                       # tính tay: 0,2988
    assert bn.wilson(0, 0) == (0.0, 1.0)            # không có ai → không biết gì
    assert bn.wilson(0, 10)[0] == 0.0 and bn.wilson(10, 10)[1] == 1.0
    assert bn.wilson(12, 5) == bn.wilson(5, 5)      # tử số vượt mẫu số bị kẹp, không ra số ngoài [0, 1]


def test_it_nguoi_thi_khong_vao_hang_doi_du_ti_le_cao():
    # 3 / 4 người không đồng ý: tỉ lệ 75 % nhưng mới 4 người → chưa đủ để kết luận.
    kq = bn.xep_hang([_n("ds.bt.van_han.ty_kien.x", 4, 3)], [])
    assert kq["hang_doi"] == [] and kq["xet"]["nhom_chua_du_nguoi"] == 1


def test_nhom_du_nguoi_va_chac_chan_lech_thi_vao():
    kq = bn.xep_hang([_n("ds.bt.van_han", 14, 7), _n("ds.bt.su_nghiep", 37, 5)], [])   # 5 / 37: cận dưới 7 %
    ma = [m["khoa"] for m in kq["hang_doi"]]
    assert ma == ["ds.bt.van_han"]                  # 5 / 37 = 14 % — quanh mức chung, không vào
    m = kq["hang_doi"][0]
    assert m["loai"] == "kb_viet_lai" and m["nguoi"] == 14 and m["khong_dong"] == 7
    assert m["can_duoi"] >= bn.NGUONG_CAN_DUOI and "14" in m["ly_do"] and "7" in m["ly_do"]


def test_chon_nhom_sau_nhat_bo_nhom_cha_da_duoc_giai_thich():
    # Chương Vận hạn lệch VÌ một hộp con lệch → chỉ giữ hộp con (sửa đúng chỗ), bỏ chương và mảng.
    dong = [_n("ds.bt", 119, 51), _n("ds.bt.van_han", 14, 7), _n("ds.bt.van_han.ty_kien", 9, 7)]
    kq = bn.xep_hang(dong, [])
    assert [m["khoa"] for m in kq["hang_doi"]] == ["ds.bt.van_han.ty_kien"]


def test_giu_nhom_cha_khi_nhom_con_chi_ganh_phan_nho():
    # Chương Công việc 12 / 37 người không đồng ý, một hộp con 4 / 8: hộp con chỉ gánh 1/3 → vấn đề rải cả chương, giữ cả hai.
    kq = bn.xep_hang([_n("ds.bt.su_nghiep", 37, 12), _n("ds.bt.su_nghiep.tai_sinh_quan", 8, 4)], [])
    assert sorted(m["khoa"] for m in kq["hang_doi"]) == ["ds.bt.su_nghiep", "ds.bt.su_nghiep.tai_sinh_quan"]


def test_nhom_la_ca_mot_mang_khong_bao_gio_vao():
    # "ds.bt" = cả mảng Bát tự: quá rộng để sửa, dù số liệu có lệch.
    assert bn.xep_hang([_n("ds.bt", 100, 60)], [])["hang_doi"] == []
    # Tử vi: đoạn thứ hai là chương (ds.su_nghiep) → được xét.
    assert [m["khoa"] for m in bn.xep_hang([_n("ds.su_nghiep", 20, 12)], [])["hang_doi"]] == ["ds.su_nghiep"]


def test_cau_hoi_khong_phu_lap_lai_thi_vao_va_ghi_ro_mang():
    hoi = [{"mo_dun": "phongthuy", "loai": "bo_tri", "so": 9}, {"mo_dun": "tuvi", "loai": "han", "so": 2}]
    kq = bn.xep_hang([], hoi)
    assert len(kq["hang_doi"]) == 1
    m = kq["hang_doi"][0]
    assert m["loai"] == "dinh_tuyen" and m["khoa"] == "phongthuy/bo_tri" and m["so"] == 9


def test_toi_da_nam_muc_xep_theo_so_nguoi_cham():
    dong = [_n(f"ds.bt.ch{i}", 10 + i, 8 + i) for i in range(8)]
    kq = bn.xep_hang(dong, [{"mo_dun": "tuvi", "loai": "x", "so": 6}])
    assert len(kq["hang_doi"]) == bn.TOI_DA == 5
    assert kq["con_lai"] == 4
    diem = [m["diem"] for m in kq["hang_doi"]]
    assert diem == sorted(diem, reverse=True)
    assert kq["hang_doi"][0]["khoa"] == "ds.bt.ch7"   # nhiều người không đồng ý nhất đứng đầu


def test_tat_dinh_va_khong_phu_thuoc_thu_tu_dau_vao():
    dong = [_n("ds.bt.van_han", 14, 7), _n("ds.thanso.tong_quan.lap", 12, 9), _n("ds.su_nghiep.hoi", 11, 8)]
    a = bn.xep_hang(dong, [])
    b = bn.xep_hang(list(reversed(dong)), [])
    assert a == b


def test_dong_hong_bi_bo_qua_khong_nem_loi():
    dong = [{"nhom": "ds.bt.van_han"}, {"loai": "doi_song", "nhom": "ds.bt.x", "nguoi": "nhiều", "nguoi_khong_dong": 3},
            _n("ds.bt.y", 10, -4), _n("Tôi hỏi gì đó", 10, 9), _n("ds.bt.z", 10, 9)]
    kq = bn.xep_hang(dong, [{"mo_dun": "tuvi"}, {"so": 99}])
    assert [m["khoa"] for m in kq["hang_doi"]] == ["ds.bt.z"]


def test_dau_ra_chi_co_ma_va_so_khong_co_loi_khuyen_noi_dung():
    # Trọng tài không sinh câu luận, không gợi ý lời thay thế (tầng HỌC): mỗi mục chỉ có mã, con số, lý do dạng thống kê.
    kq = bn.xep_hang([_n("ds.bt.van_han", 14, 7)], [{"mo_dun": "phongthuy", "loai": "bo_tri", "so": 9}])
    for m in kq["hang_doi"]:
        assert set(m) <= {"loai", "khoa", "loai_phieu", "nguoi", "khong_dong", "ti_le", "can_duoi", "so", "diem", "ly_do"}
    assert kq["nguong"] == {"toi_thieu_nguoi": bn.TOI_THIEU_NGUOI, "can_duoi": bn.NGUONG_CAN_DUOI,
                            "hoi_toi_thieu": bn.HOI_TOI_THIEU, "toi_da": bn.TOI_DA}


def test_route_quan_tri_tra_hang_doi(monkeypatch):
    monkeypatch.delenv("ENGINE_QUAN_TRI_KEY", raising=False)
    r = client.post("/v1/quan-tri/bo-nao/hang-doi", json={
        "nhom": [_n("ds.bt.van_han", 14, 7)], "hoi": [{"mo_dun": "phongthuy", "loai": "bo_tri", "so": 9}]})
    assert r.status_code == 200, r.text
    assert [m["khoa"] for m in r.json()["hang_doi"]] == ["ds.bt.van_han", "phongthuy/bo_tri"]
    # Mã có chữ tự do bị từ chối ngay ở cửa (422), không lọt vào engine.
    r2 = client.post("/v1/quan-tri/bo-nao/hang-doi", json={"nhom": [_n("câu hỏi của tôi", 14, 7)], "hoi": []})
    assert r2.status_code == 422

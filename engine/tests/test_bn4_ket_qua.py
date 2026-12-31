# -*- coding: utf-8 -*-
"""BN-4 — luật chấm một thay đổi sau ngày kiểm (sổ kết quả của bộ não)."""
import pytest
from fastapi.testclient import TestClient

from app.luangiai import bo_nao as bn
from app.main import app


def test_chua_du_mau_khi_mot_phia_duoi_san():
    assert bn.cham_ket_qua(7, 3, 40, 2)["ket_luan"] == "chua_du_mau"
    assert bn.cham_ket_qua(40, 20, 7, 0)["ket_luan"] == "chua_du_mau"
    assert bn.cham_ket_qua(0, 0, 0, 0) == {"ket_luan": "chua_du_mau", "truoc": None, "sau": None, "z": None}


def test_dat_khi_ti_le_khong_dong_y_giam_vuot_nhieu():
    kq = bn.cham_ket_qua(20, 10, 20, 3)            # 50 % → 15 %
    assert kq["ket_luan"] == "dat" and kq["truoc"] == 0.5 and kq["sau"] == 0.15 and kq["z"] > bn.Z_MOT_PHIA


def test_xau_di_khi_tang_vuot_nhieu():
    assert bn.cham_ket_qua(20, 3, 20, 10)["ket_luan"] == "xau_di"


def test_khong_doi_khi_chenh_nho_hoac_mau_it():
    assert bn.cham_ket_qua(10, 4, 10, 3)["ket_luan"] == "khong_doi"      # 40 % → 30 % trên 10 người: chưa vượt nhiễu
    assert bn.cham_ket_qua(30, 0, 30, 0) == {"ket_luan": "khong_doi", "truoc": 0.0, "sau": 0.0, "z": 0.0}
    assert bn.cham_ket_qua(30, 30, 30, 30)["ket_luan"] == "khong_doi"


def test_nguong_mot_phia_90_co_ca_sat_hai_ben():
    """Soát #615: đổi Z_MOT_PHIA mà test vẫn xanh thì ngưỡng chưa được khoá."""
    sat_tren, sat_duoi = bn.cham_ket_qua(100, 30, 100, 22), bn.cham_ket_qua(8, 3, 8, 1)
    assert sat_tren["ket_luan"] == "dat" and 1.282 <= sat_tren["z"] < 1.35
    assert sat_duoi["ket_luan"] == "khong_doi" and 1.1 < sat_duoi["z"] < 1.282
    assert bn.Z_MOT_PHIA == 1.282 and bn.KQ_TOI_THIEU == 8


def test_doi_xung_va_tat_dinh():
    a, b = bn.cham_ket_qua(25, 12, 31, 6), bn.cham_ket_qua(31, 6, 25, 12)
    assert a["z"] == -b["z"] and (a["ket_luan"], b["ket_luan"]) == ("dat", "xau_di")
    assert a == bn.cham_ket_qua(25, 12, 31, 6)


@pytest.mark.parametrize("so", [(10, 11, 10, 1), (10, 1, 10, 11), (-1, 0, 10, 1), (10, 1, True, 0)])
def test_so_sai_thi_bao_loi(so):
    with pytest.raises(ValueError):
        bn.cham_ket_qua(*so)


def test_route_cham_bo_dong_sai_khong_hong_ca_lo():
    c = TestClient(app)
    r = c.post("/v1/quan-tri/bo-nao/cham", json={"dong": [
        {"id": 1, "truoc_nguoi": 20, "truoc_kd": 10, "sau_nguoi": 20, "sau_kd": 3},
        {"id": 2, "truoc_nguoi": 5, "truoc_kd": 9, "sau_nguoi": 20, "sau_kd": 3},
        {"id": 3, "truoc_nguoi": 2, "truoc_kd": 1, "sau_nguoi": 2, "sau_kd": 0}]})
    assert r.status_code == 200
    assert [(d["id"], d["ket_luan"]) for d in r.json()["dong"]] == [(1, "dat"), (3, "chua_du_mau")]
    assert c.post("/v1/quan-tri/bo-nao/cham", json={"dong": [{"id": 1, "x": 2}]}).status_code == 422

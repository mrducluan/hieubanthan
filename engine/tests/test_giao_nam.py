# -*- coding: utf-8 -*-
"""GIAO-NAM — quãng 1/1 → Lập xuân / Tết: mọi chỗ cùng nói MỘT năm đang đi; câu hỏi "năm nay / năm sau" nói rõ đang tính năm nào."""
import datetime as dt

import pytest
from fastapi.testclient import TestClient

from app import config
from app.hoidap import chung
from app.main import app

C = TestClient(app)
LA = {"birth_date": "1990-05-15", "birth_time": "08:30", "gender": "nu", "noi_sinh": "ha-noi"}


@pytest.fixture(params=[(dt.date(2027, 1, 1), 2026, 2026), (dt.date(2027, 2, 5), 2026, 2027), (dt.date(2027, 2, 6), 2027, 2027),
                        (dt.date(2026, 12, 31), 2026, 2026)], ids=lambda x: str(x[0]))
def moc(request, monkeypatch):
    monkeypatch.setattr(config, "hom_nay_vn", lambda: request.param[0])
    return request.param


def _p(d, **kw):
    r = C.post(f"/v1/{d}", json={"la_so": LA, **kw})
    assert r.status_code == 200, r.text
    return r.json()


def test_nam_mac_dinh_cung_mot_nam(moc):
    _, am, lx = moc
    vh = _p("tuvi/van-han")
    assert vh["nam_xem"] == am == _p("tuvi/luu-nguyet")["nam_am"] == _p("tuvi/ban-do")["thoi_gian"]["nam_xem"]
    assert vh["luu_nien"] == _p("tuvi/van-han", nam_xem=am)["luu_nien"]
    assert _p("battu/luu-nien")["nam"] == lx == _p("battu/ban-do")["thoi_gian"]["nam_xem"]


def test_cau_noi_ro_nam_chi_trong_quang_giao_nam():
    t = chung.chuan_hoa("Năm sau tôi có nên đổi việc không?")
    cau = chung.dong_giao_nam(t, dt.date(2027, 1, 1), "am")
    assert "Tết (6/2/2027)" in cau.replace("06/02", "6/2") and "Bính Ngọ 2026" in cau and "Đinh Mùi 2027" in cau
    assert "Lập xuân" in chung.dong_giao_nam(t, dt.date(2027, 2, 3), "lap_xuan")
    assert chung.dong_giao_nam(t, dt.date(2027, 2, 4), "lap_xuan") is None
    assert chung.dong_giao_nam(t, dt.date(2026, 12, 31), "am") is None
    assert chung.dong_giao_nam(chung.chuan_hoa("Năm 2027 thế nào?"), dt.date(2027, 1, 1), "am") is None


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_dap_mang_cau_noi_ro(mang, monkeypatch):
    k = C.post(f"/v1/{mang}/hoi", json={"cau_hoi": "Năm sau công việc của tôi thế nào?", "la_so": LA, "ngay_xem": "2027-01-10"}).json()
    assert k["cau_tra_loi"].count("Cách tính năm:") == 1
    k = C.post(f"/v1/{mang}/hoi", json={"cau_hoi": "Năm sau công việc của tôi thế nào?", "la_so": LA, "ngay_xem": "2027-03-10"}).json()
    assert "Cách tính năm:" not in k["cau_tra_loi"]

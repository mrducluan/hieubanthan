"""RS-CV: nơi sinh ở /v1/co-van phải CÓ tác dụng (trước bản sửa: nhận rồi bỏ qua) — đi ĐÚNG đường đổi giờ / lịch âm của
/v1/tuvi/an-sao (`tuvi_api._DauVao`), không bộ tính thứ hai."""
from __future__ import annotations

import json

from fastapi.testclient import TestClient

from app.main import app

_C = TestClient(app)
_GOC = dict(cau_hoi="Năm sau tôi có nên mở quán cà phê không?", gioi_tinh="nu", gio_sinh="00:30", do_tin_gio="exact",
            ngay_xem="2026-12-01")


def _tru(**them) -> dict:
    r = _C.post("/v1/co-van", json={**_GOC, **them})
    assert r.status_code == 200, r.text
    return r.json()["ba_tru_tam_tai"]


def test_mien_nam_1968_dung_lich_am_utc8():
    # Tết Mậu Thân: miền Nam 30/01/1968 (lịch UTC+8), miền Bắc 29/01 → sinh 00:30 ngày 30/01 khác năm âm ở hai miền.
    bac = _tru(ngay_sinh="1968-01-30", noi_sinh="ha-noi")
    nam = _tru(ngay_sinh="1968-01-30", noi_sinh="tp-ho-chi-minh")
    assert json.dumps(bac, sort_keys=True) != json.dumps(nam, sort_keys=True)


def test_khong_noi_sinh_nhu_cu_va_ha_noi_trung():
    assert json.dumps(_tru(ngay_sinh="1990-05-17"), sort_keys=True) == json.dumps(
        _tru(ngay_sinh="1990-05-17", noi_sinh="ha-noi"), sort_keys=True)


def test_noi_sinh_la_bi_tu_choi():
    r = _C.post("/v1/co-van", json={**_GOC, "ngay_sinh": "1990-05-17", "noi_sinh": "Hà Nội"})
    assert r.status_code == 422


def test_nuoc_ngoai_theo_thanh_pho():
    r = _C.post("/v1/co-van", json={**_GOC, "ngay_sinh": "1990-07-10", "noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose"})
    assert r.status_code == 200, r.text


def test_khong_gio_thi_noi_sinh_khong_doi_gi():
    goc = {**_GOC, "gio_sinh": None, "do_tin_gio": "unknown", "ngay_sinh": "1968-01-30"}
    a = _C.post("/v1/co-van", json=goc).json()["ba_tru_tam_tai"]
    b = _C.post("/v1/co-van", json={**goc, "noi_sinh": "tp-ho-chi-minh"}).json()["ba_tru_tam_tai"]
    assert a == b

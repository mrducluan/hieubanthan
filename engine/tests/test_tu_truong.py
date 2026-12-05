# -*- coding: utf-8 -*-
"""LECH-TU — độ lệch từ WMM2025: la bàn (bắc từ) ↔ bản đồ (bắc thật). Viết trước phần route."""
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.calc import tu_truong as tt
from app.main import app

client = TestClient(app)
_G = json.loads((Path(__file__).parent.parent / "fixtures" / "golden" / "tu_truong_wmm2025.json").read_text(encoding="utf-8"))


def test_khop_moc_ngoai_seattle():
    # oracle độc lập (cài đặt C của NOAA chuyển sang Python) — khớp gần tuyệt đối thì cả chuỗi tính đúng:
    # hệ số, biến thiên năm, đổi trắc địa ↔ địa tâm, Legendre Schmidt, phép quay.
    for m in _G["moc_ngoai"]:
        assert tt.tu_truong(m["vi_do"], m["kinh_do"], m["nam"])["lech_tu"] == pytest.approx(m["lech_tu"], abs=1e-7)


def test_hoi_quy_golden():
    for m in _G["hoi_quy"]:
        r = tt.tu_truong(m["vi_do"], m["kinh_do"], m["nam"])
        assert r["lech_tu"] == pytest.approx(m["lech_tu"], abs=1e-3), m["ten"]
        assert r["tu_khuynh"] == pytest.approx(m["tu_khuynh"], abs=1e-3), m["ten"]


def test_viet_nam_lech_nho_va_lech_tay():
    # Cả nước lệch Tây dưới 2° → câu "khoảng 1° ở Việt Nam" cũ đúng tầm, nay có số thật theo chỗ đứng.
    for la, lo in ((21.03, 105.85), (16.05, 108.2), (10.78, 106.7), (10.05, 105.75), (22.4, 103.9), (8.6, 104.7)):
        d = tt.tu_truong(la, lo, 2027.0)["lech_tu"]
        assert -2.0 < d < 0.0


def test_vat_ly_co_ban():
    xd = tt.tu_truong(0.0, 0.0, 2026.0)
    assert -40 < xd["tu_khuynh"] < -20                # dị thường Nam Đại Tây Dương: từ khuynh âm
    bac = tt.tu_truong(80.0, 0.0, 2026.0)
    assert bac["tu_khuynh"] > 80                       # gần cực Bắc: kim chúc gần thẳng đứng
    nam = tt.tu_truong(-80.0, 120.0, 2026.0)
    assert nam["tu_khuynh"] < -70
    for r in (xd, bac, nam):
        assert 20_000 < r["cuong_do"] < 70_000
        assert r["cuong_do"] == pytest.approx((r["x"] ** 2 + r["y"] ** 2 + r["z"] ** 2) ** 0.5)


def test_gan_cuc_tu_va_hieu_luc():
    assert tt.tu_truong(86.0, 150.0, 2026.0)["gan_cuc_tu"] is True     # gần cực từ Bắc hiện nay
    assert tt.tu_truong(21.0, 105.8, 2026.0)["gan_cuc_tu"] is False
    assert tt.tu_truong(21.0, 105.8, 2031.0)["ngoai_hieu_luc"] is True
    assert tt.tu_truong(21.0, 105.8, 2029.9)["ngoai_hieu_luc"] is False
    with pytest.raises(ValueError):
        tt.tu_truong(91.0, 0.0, 2026.0)


def test_doi_bac_hai_chieu():
    assert tt.bac_tu_sang_bac_that(359.5, 1.0) == pytest.approx(0.5)
    assert tt.bac_that_sang_bac_tu(0.5, 1.0) == pytest.approx(359.5)
    assert tt.bac_tu_sang_bac_that(10.0, -1.7) == pytest.approx(8.3)


def test_nam_thap_phan():
    from datetime import date
    assert tt.nam_thap_phan(date(2026, 1, 1)) == 2026.0
    assert tt.nam_thap_phan(date(2026, 7, 2)) == pytest.approx(2026.5, abs=0.003)


# ------------------------------------------------------------------ route
def test_route_khong_toa_do_giu_nguyen_dau_ra_cu():
    d = client.post("/v1/phongthuy/do-huong", json={"do_huong": 183.2}).json()
    assert "lech_tu" not in d and d["do_huong"] == 183.2


def test_route_co_toa_do_bao_bac_that():
    # Almaty (toạ độ trong ảnh la bàn điện thoại chủ dự án gửi): lệch Đông ~5° → bắc thật = bắc từ + 5°.
    d = client.post("/v1/phongthuy/do-huong", json={"do_huong": 185.0, "toa_do": [43.2669, 76.9297]}).json()
    lt = d["lech_tu"]
    assert d["do_huong"] == 185.0 and lt["bac_dang_dung"] == "tu"   # mặc định: la kinh truyền thống = bắc từ
    assert 4.5 < lt["do"] < 6.0
    assert lt["khac"]["do_huong"] == pytest.approx(185.0 + lt["do"], abs=0.11)
    assert lt["doi_son"] is True  # Ngọ (bắc từ) → Đinh (bắc thật) and "sơn" in lt["loi"]
    assert "vi_do" not in json.dumps(d) and "43.2669" not in json.dumps(d)   # không trả lại toạ độ


def test_route_chon_bac_that():
    d = client.post("/v1/phongthuy/do-huong", json={"do_huong": 190.0, "toa_do": [43.2669, 76.9297], "bac": "that"}).json()
    assert d["lech_tu"]["bac_dang_dung"] == "that"
    assert d["do_huong"] == pytest.approx(190.0 + d["lech_tu"]["do"], abs=0.11)
    assert d["lech_tu"]["khac"]["do_huong"] == 190.0


def test_route_bac_that_can_toa_do():
    assert client.post("/v1/phongthuy/do-huong", json={"do_huong": 190.0, "bac": "that"}).status_code == 422
    assert client.post("/v1/phongthuy/do-huong", json={"do_huong": 190.0, "toa_do": [95, 0]}).status_code == 422


def test_route_mau_cam_bien_cung_nhan_toa_do():
    d = client.post("/v1/phongthuy/do-huong", json={"mau": [90.0, 90.2, 89.9], "toa_do": [21.03, 105.85]}).json()
    assert -2 < d["lech_tu"]["do"] < 0 and "do" in d


def test_ban_do_bao_do_la_ban_tuong_ung():
    # Bản đồ cho bắc thật; kèm độ la bàn tương ứng để người dùng so với la kinh / điện thoại của mình.
    d = client.post("/v1/phongthuy/huong-ban-do", json={"tam": [21.03, 105.85], "truoc": [21.0301, 105.8510]}).json()
    lt = d["lech_tu"]
    assert lt["bac_dang_dung"] == "that"
    assert lt["khac"]["do_huong"] == pytest.approx((d["do_huong"] - lt["do"]) % 360, abs=0.11)

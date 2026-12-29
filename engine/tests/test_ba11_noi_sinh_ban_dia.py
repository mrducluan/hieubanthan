# -*- coding: utf-8 -*-
"""BA-11 — gõ tên thành phố bằng chữ Hàn / Hán ở ô nơi sinh; câu nối khi sách vừa khen vừa dặn cùng một bàn tay."""
import pytest

from app import ngon_ngu
from app.calc import dia_danh
from app.kb import chi_tay_kb


@pytest.mark.parametrize("q,nn,ten,nuoc", [
    ("서울", "ko", "서울", "KR"), ("서우", "ko", "서울", "KR"), ("런던", "ko", "런던", "GB"), ("뉴욕", "ko", "뉴욕", "US"),
    ("부산", "ko", "부산", "KR"), ("seoul", "ko", "서울", "KR"),
    ("台北", "zh-hant", "台北", "TW"), ("臺北", "zh-hant", "台北", "TW"), ("纽约", "zh-hant", "紐約", "US"), ("雪梨", "zh-hant", "雪梨", "AU"),
    ("吉隆坡", "zh-hans", "吉隆坡", "MY"), ("倫敦", "zh-hans", "伦敦", "GB"), ("首尔", "zh-hans", "首尔", "KR"),
])
def test_go_ten_ban_dia_ra_dung_noi(q, nn, ten, nuoc):
    r = dia_danh.tim(q, 5, nn)[0]
    assert (r["ten"], r["nuoc"]) == (ten, nuoc) and r["ma"].startswith("gn-") and r["zone"]


def test_them_ten_nuoc_de_chon_noi_trung_ten():
    r = dia_danh.tim("런던 캐나다", 5, "ko")
    assert r and all(x["nuoc"] == "CA" for x in r)
    assert dia_danh.tim("不存在的城市", 5, "zh-hant") == []


def test_mo_lai_ho_so_hien_ten_cua_ban_dang_doc():
    ma = dia_danh.tim("seoul", 1, "en")[0]["ma"]
    assert [dia_danh.tra(ma, n)["ten"] for n in ("vi", "en", "ko", "zh-hant", "zh-hans")] == ["Seoul", "Seoul", "서울", "首爾", "首尔"]


def test_ban_viet_anh_khong_doi():
    for nn in ("vi", "en"):
        assert dia_danh.tim("san jose", 1, nn)[0]["ten"] == "San Jose"


KQ = {"hop_le": True, "loi": None, "so_do": {}, "cung": []}


def _do(*nhan):
    return chi_tay_kb.ket_qua_do_tay({**KQ, "nhan": [{"ma": m, "truc": "x", "vua": False} for m in nhan]}, "trai", 30)


def test_sach_vua_khen_vua_dan_thi_co_cau_noi():
    assert _do("long_dai", "ngon_ngan")["hai_loi"]
    assert "hai_loi" not in _do("long_dai") and "hai_loi" not in _do("ngon_ngan")


def test_cau_noi_co_du_nam_ngon_ngu():
    loi = set()
    for nn in ("vi", "en", "ko", "zh-hant", "zh-hans"):
        with ngon_ngu.dung(nn):
            loi.add(_do("long_dai", "ngon_ngan")["hai_loi"])
    assert len(loi) == 5


# ---- một ô gõ cho cả trong nước lẫn nước ngoài ----------------------------------------------------------------------
def _goi(q, nn="vi"):
    with ngon_ngu.dung(nn):
        return dia_danh.goi_y(q, 8, nn)


@pytest.mark.parametrize("q,ma", [
    ("sài gòn", "tp-ho-chi-minh"), ("tphcm", "tp-ho-chi-minh"), ("SG", "tp-ho-chi-minh"), ("hn", "ha-noi"), ("đà lạt", "lam-dong"),
    ("nha trang", "khanh-hoa"), ("vinh", "nghe-an"), ("Huế", "thua-thien-hue"), ("ha no", "ha-noi"), ("hà tây", "ha-noi"),
    ("thành phố hồ chí minh", "tp-ho-chi-minh"), ("tỉnh nghệ an", "nghe-an"), ("vũng tàu", "ba-ria-vung-tau")])
def test_go_ten_quen_ra_dung_tinh(q, ma):
    assert _goi(q)[0]["ma"] == ma and _goi(q)[0]["tinh"]


def test_moi_tinh_go_dung_ten_thi_dung_dau():
    from app.calc import dia_ly
    for t in dia_ly.danh_sach():
        r = _goi(t["ten"])[0]
        assert r["ma"] == t["ma"] and r["khop"], t["ten"]
        assert dia_ly.hien(t["ma"])["ten"] == t["ten"]


def test_nuoc_ngoai_cung_o_do():
    assert _goi("paris")[0]["nuoc"] == "FR" and _goi("praha")[0]["nuoc"] == "CZ"
    assert _goi("하노이", "ko")[0]["ma"] == "ha-noi" and _goi("胡志明", "zh-hant")[0]["ma"] == "tp-ho-chi-minh"


def test_chua_go_thi_hien_noi_hay_chon():
    assert [x["ma"] for x in _goi("")][:2] == ["ha-noi", "tp-ho-chi-minh"]
    for nn, dau in (("en", "New York City"), ("ko", "서울"), ("zh-hant", "台北"), ("zh-hans", "吉隆坡")):
        r = _goi("", nn)
        assert r[0]["ten"] == dau and len(r) == 6


def test_route_mo_lai_ma_tinh_va_giu_cach_goi_cu():
    from fastapi.testclient import TestClient

    from app.main import app
    c = TestClient(app)
    assert c.get("/v1/dia-ly/noi/ha-noi").json()["ten"] == "Hà Nội"
    assert c.get("/v1/dia-ly/noi/khong-co").status_code == 404
    assert c.get("/v1/dia-ly/tim", params={"q": "đà lạt"}).json()["ket_qua"][0]["nuoc"] != "VN"      # web cũ: chỉ nước ngoài
    assert c.get("/v1/dia-ly/tim", params={"q": "đà lạt", "vn": 1}).json()["ket_qua"][0]["ma"] == "lam-dong"


@pytest.mark.parametrize("q,ma", [
    ("Ho Chi Minh City", "tp-ho-chi-minh"), ("Hà Nội, Việt Nam", "ha-noi"), ("Da Nang, Vietnam", "da-nang"), ("Quebec City", "gn-6325494"),
    ("Mexico City", "gn-3530597"), ("New York City", "gn-5128581"),
])
def test_go_ten_kieu_tieng_anh_hay_kem_ten_nuoc(q, ma):
    for nn in ("vi", "en"):
        assert _goi(q, nn)[0]["ma"] == ma


def test_go_co_dau_tieng_viet_thi_chi_goi_y_trong_nuoc():
    assert {x["nuoc"] for x in _goi("đà l")} == {"VN"} and _goi("đà l")[0]["ma"] == "lam-dong"
    assert {x["nuoc"] for x in _goi("da l")} > {"VN"}

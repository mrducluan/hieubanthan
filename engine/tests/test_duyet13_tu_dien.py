# -*- coding: utf-8 -*-
"""DUYET-13 — từ điển: hộp giải nghĩa không gắn nhầm, câu "X là gì?" trả đúng nghĩa (không gieo quẻ, không đòi lá số)."""
import pytest

from app.hoidap import battu, hieu_cau, kinhdich, phongthuy, tuvi
from app.kb import tu_dien
from app.luangiai import hoi


def test_bac_si_khong_phai_vong_sao():
    assert tu_dien.nhan_dien("Đây là lời nhắc chăm sóc, không thay lời bác sĩ.", "tuvi") == []


@pytest.mark.parametrize("cau, ma", [("Số chủ đạo của bạn là 5", "so_duong_doi"), ("Bạn có số cái ở đường đời", "so_chu_dao")])
def test_so_chu_dao_la_duong_doi(cau, ma):
    assert tu_dien.nhan_dien(cau, "thanso")[0]["ma"] == ma


@pytest.mark.parametrize("mon, pl", [("kinhdich", kinhdich), ("tuvi", tuvi), ("battu", battu), ("phongthuy", phongthuy)])
def test_moi_muc_khong_tu_gach_chan_deu_hoi_duoc_nghia(mon, pl):
    """25 mục `tu_dong = false` ("Hào là gì?", "Trụ là gì?", "Toạ là gì?") từng bị gieo quẻ / đòi ngày sinh / trả lời rỗng."""
    for m in tu_dien.tat_ca(mon):
        if m["tu_dong"]:
            continue
        kq = pl.phan_loai(f"{m['ten']} là gì?")
        assert kq["loai"] == "ky_thuat", (m["ten"], kq["loai"])
        assert kq.get("giai_thich") or kq.get("tu_dien") == [m["ma"]], m["ten"]


@pytest.mark.parametrize("cau, ma", [("Lục sát là gì?", "luc_sat"), ("Cách cục là gì?", "cach_cuc"), ("Mệnh chủ là gì?", "menh_chu"),
                                     ("Thân chủ nghĩa là gì", "than_chu"), ("Thái Tuế là gì?", "thai_tue")])
def test_tuvi_dung_thuat_ngu(cau, ma):
    assert tuvi.phan_loai(cau).get("tu_dien") == [ma]


@pytest.mark.parametrize("cau", ["Hôm nay là gì?", "Số tôi là gì", "Ứng dụng này là gì?"])
def test_cau_thuong_khong_thanh_thuat_ngu(cau):
    assert all(hieu_cau.dung_thuat_ngu(cau, m) is None for m in ("kinhdich", "tuvi", "battu", "phongthuy"))


@pytest.mark.parametrize("cau, ma", [("Số nhân cách là gì?", "so_nhan_cach"), ("Phillips là gì?", "phillips"),
                                     ("Pitago là gì?", "pitago")])
def test_thanso_dung_thuat_ngu(cau, ma):
    assert hoi.phan_loai(cau).get("tu_dien") == [ma]


@pytest.mark.parametrize("cau", [" - " * 160, "-" * 500, "a " * 240, "Hào" + " " * 480, "từ " * 160, "\"" * 300 + " là gì", "a- " * 28])
def test_cau_ky_tu_la_khong_treo_may(cau):
    """Mẫu "X là gì" bản đầu mất tới 37 giây với chuỗi gạch ngang (soát độc lập DUYET-13)."""
    import time
    t = time.perf_counter()
    for mon in ("kinhdich", "tuvi", "battu", "phongthuy", "thanso"):
        hieu_cau.dung_thuat_ngu(cau, mon)
    assert time.perf_counter() - t < 0.2


@pytest.mark.parametrize("cau, ma", [('"Trụ" nghĩa là gì ?', "tru"), ("Khái niệm trụ là gì", "tru"), ("tru la gi??", "tru")])
def test_cau_co_dau_ngoac_van_nhan(cau, ma):
    assert hieu_cau.dung_thuat_ngu(cau, "battu")["ma"] == ma

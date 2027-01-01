# -*- coding: utf-8 -*-
"""NS-VN — gõ nơi sinh kiểu nào cũng ra đúng tỉnh: quận / huyện, tên tỉnh cũ trên giấy khai sinh, viết tắt, gõ sai một chữ, quên bật bộ gõ."""
import time

import pytest

from app.calc import dia_danh, dia_ly


def _ma(q: str, gh: int = 6) -> list[str]:
    return [x["ma"] for x in dia_danh.goi_y(q, gh)]


@pytest.mark.parametrize("q,ma", [
    ("Hải Hậu", "nam-dinh"), ("quynh luu", "nghe-an"), ("gò vấp", "tp-ho-chi-minh"), ("q7", "tp-ho-chi-minh"), ("quận 1", "tp-ho-chi-minh"),
    ("quận 9", "tp-ho-chi-minh"), ("đống đa", "ha-noi"), ("ba vì", "ha-noi"), ("lagi", "binh-thuan"), ("tx gò công", "tien-giang"),
    ("huyện củ chi", "tp-ho-chi-minh"), ("h. nghi xuân", "ha-tinh"), ("Thái Thụy, Thái Bình", "thai-binh"), ("châu thành long an", "long-an"),
    ("bmt", "dak-lak"), ("brvt", "ba-ria-vung-tau"), ("hcm", "tp-ho-chi-minh"), ("h", "ha-noi"), ("đ", "da-nang"),
    ("ngệ an", "nghe-an"), ("hải phog", "hai-phong"), ("buon me thuot", "dak-lak"), ("haf nooij", "ha-noi"), ("ddaf nawngx", "da-nang"),
])
def test_dung_dau_danh_sach(q, ma):
    assert _ma(q)[:1] == [ma]


@pytest.mark.parametrize("q,ma", [
    ("Hải Hưng", {"hai-duong", "hung-yen"}), ("nam ha", {"ha-nam", "nam-dinh"}), ("Hà Nam Ninh", {"ha-nam", "nam-dinh", "ninh-binh"}),
    ("nghệ tĩnh", {"nghe-an", "ha-tinh"}), ("Bình Trị Thiên", {"quang-binh", "quang-tri", "thua-thien-hue"}), ("minh hải", {"ca-mau", "bac-lieu"}),
    ("cửu long", {"vinh-long", "tra-vinh"}), ("sông bé", {"binh-duong", "binh-phuoc"}), ("vĩnh phú", {"vinh-phuc", "phu-tho"}),
    ("hà bắc", {"bac-giang", "bac-ninh"}), ("qn", {"quang-ninh", "quang-nam", "quang-ngai"}),
])
def test_tinh_cu_va_viet_tat_ra_du_cac_tinh(q, ma):
    kq = dia_danh.goi_y(q, 8)
    assert ma <= {x["ma"] for x in kq}
    # Nhiều tỉnh cùng hợp → không mục nào được tự nhận hộ người dùng.
    assert sum(bool(x.get("khop")) for x in kq) != 1


def test_ghi_ro_vi_sao_ra_tinh_ay():
    x = dia_danh.goi_y("hải hậu", 6)[0]
    assert (x["ten"], x["qua"], x["khop"]) == ("Nam Định", "Hải Hậu", True)
    assert dia_danh.goi_y("Hải Hưng", 6)[0]["qua"] == "Hải Hưng (tỉnh cũ)"
    assert "qua" not in dia_danh.goi_y("hà nội", 6)[0]


def test_go_sai_khong_tu_nhan_va_khong_lan_nuoc_ngoai():
    kq = dia_danh.goi_y("ngệ an", 6)
    assert not any(x.get("khop") for x in kq) and all(x.get("doan") for x in kq)
    assert dia_danh.goi_y("seoul", 6)[0]["nuoc"] == "KR" and dia_danh.goi_y("paris", 6)[0]["nuoc"] == "FR"
    assert dia_danh.goi_y("zzzzqq", 6) == []


def test_chau_thanh_nhieu_tinh_moi_dong_mot_tinh():
    ma = _ma("châu thành", 12)
    assert len(ma) == len(set(ma)) >= 9


def test_du_lieu_huyen_du_63_tinh():
    h = dia_ly.huyen()
    assert set(h) == {t["ma"] for t in dia_ly.danh_sach()} and sum(map(len, h.values())) > 680
    truot = [(t, x) for t, ds in h.items() for x in ds if t not in {m for _, m, _ in dia_ly.tim(x)}]
    assert truot == []


def test_nhanh():
    dia_danh.goi_y("a", 6)
    t = time.perf_counter()
    for q in ("hải hậu", "ngệ an", "zzzzqq", "q", "châu thành"):
        dia_danh.goi_y(q, 8)
    assert time.perf_counter() - t < 1.0

# -*- coding: utf-8 -*-
"""CT-NB đợt 3 — khung thời gian của một góc transit: vào / ra sai số, các lần chạm đúng (nghịch hành), ngày giờ VN.
Ý lấy từ PR #495 (đóng), viết lại trên `_lan_di_qua` có sẵn."""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import chiem_tinh_lich as ctl, chiem_tinh_natal as ctn, chiem_tinh_transit as ctt

XEM = dt.date(2026, 12, 10)


def _lech(ma: str, ngay: dt.date, dich: float) -> float:
    lon, _ = ctl.vi_tri_hanh_tinh(ma, dt.datetime(ngay.year, ngay.month, ngay.day, 12))
    return abs(((lon - dich + 180.0) % 360.0) - 180.0)


def test_diem_dat_dung_vi_tri_tho_tinh_giua_vong_nghich_hanh_cho_ba_lan_cham():
    lon, _ = ctl.vi_tri_hanh_tinh("tho_tinh", dt.datetime(2026, 9, 15, 12))
    n = {"thien_the": {"mat_troi": {"kinh_do": lon}}, "truc": None}
    k = ctt.khung_thoi_gian_transit(n, "tho_tinh", "trung_hop", "mat_troi", dt.date(2026, 9, 15))
    assert k["loai_dinh"] == "nhieu_lan" and len(k["lan_dinh"]) == 3
    assert "2026-09-15" in k["lan_dinh"]
    assert k["tu_ngay"] < k["lan_dinh"][0] and k["lan_dinh"][-1] < k["den_ngay"]


def test_bien_vao_ra_dung_sai_so_va_ngay_xem_nam_trong_khung():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi")
    ds = ctt.tinh_transit(n, XEM)["goc_chieu_transit"]
    assert ds
    for g in ds:
        k = ctt.khung_thoi_gian_transit(n, g["transit"], g["loai"], g["natal"], XEM)
        assert k is not None, g
        assert k["tu_ngay"] <= XEM.isoformat() <= k["den_ngay"]
        assert k["lan_dinh"] == sorted(k["lan_dinh"])
        assert all(k["tu_ngay"] <= x <= k["den_ngay"] for x in k["lan_dinh"])
        assert k["loai_dinh"] == ("ap_sat_khong_cham" if not k["lan_dinh"] else
                                  "mot_lan" if len(k["lan_dinh"]) == 1 else "nhieu_lan")


def test_ngoai_sai_so_va_hanh_tinh_nhanh_tra_none():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi")
    assert ctt.khung_thoi_gian_transit(n, "kim_tinh", "trung_hop", "mat_troi", XEM) is None
    lon_tt, _ = ctl.vi_tri_hanh_tinh("tho_tinh", dt.datetime(2026, 12, 10, 12))
    n2 = {"thien_the": {"mat_troi": {"kinh_do": (lon_tt + 30) % 360}}, "truc": None}
    assert ctt.khung_thoi_gian_transit(n2, "tho_tinh", "trung_hop", "mat_troi", XEM) is None
    khong_gio = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), noi_sinh="ha-noi")
    assert ctt.khung_thoi_gian_transit(khong_gio, "tho_tinh", "vuong_goc", "asc", XEM) is None


@pytest.mark.parametrize("ma", ["tho_tinh", "hai_vuong"])
def test_lan_cham_la_ngay_vn_cua_thoi_diem_that(ma):
    lon, _ = ctl.vi_tri_hanh_tinh(ma, dt.datetime(2026, 6, 1, 12))
    n = {"thien_the": {"mat_troi": {"kinh_do": lon}}, "truc": None}
    k = ctt.khung_thoi_gian_transit(n, ma, "trung_hop", "mat_troi", dt.date(2026, 6, 1))
    for x in k["lan_dinh"]:
        d = dt.date.fromisoformat(x)
        assert min(_lech(ma, d + dt.timedelta(days=i), lon) for i in (-1, 0, 1)) < 0.1

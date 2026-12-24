# -*- coding: utf-8 -*-
"""MP-3b — chương 1 (miễn phí) có thêm MỘT câu trả lời thẳng theo điều người đọc tự khai: chỉ chép câu đã dựng."""
from __future__ import annotations

import datetime as dt
import json

import pytest

from app.calc import tuvi_an_sao as az
from app.luangiai import toan_bo

XEM = dt.date(2026, 12, 24)


def _tv(khai: dict, ngay=dt.date(1992, 9, 14), gt="nu") -> dict:
    return toan_bo.tuvi({"ngay": ngay, "ti": az.time_index(8, 0), "gioi_tinh": gt, "tz_lich": 7.0, **khai}, ngay_xem=XEM)


def _bt(khai: dict, ngay=dt.date(1992, 9, 14), gt="nu") -> dict:
    return toan_bo.battu({"lich": dt.datetime(ngay.year, ngay.month, ngay.day, 8, 0), "gioi_tinh": gt, **khai}, ngay_xem=XEM)


@pytest.mark.parametrize("lap", [_tv, _bt])
@pytest.mark.parametrize("khai,chuong,ma", [
    ({"tinh_trang": "ket_hon"}, "tinh_cam", "hanh_phuc"),
    ({"cong_viec": "kinh_doanh"}, "tien_bac", "kinh_doanh"),
    ({"con_cai": "con_nho"}, "gia_dinh", "con_cai"),
    ({"tinh_trang": "doc_than", "cong_viec": "lam_cong"}, "tinh_cam", "som_muon"),      # tình trạng đứng trước công việc
])
def test_chep_dung_cau_cua_chuong_goc(lap, khai, chuong, ma):
    b = lap(khai)
    m = b["chuong"][0]["cau_mau_khai"]
    assert (m["tu_chuong"], m["ma"]) == (chuong, ma)
    goc = next(c for c in b["chuong"] if c["ma"] == chuong)
    t = next(x for x in goc["luan_hoi"]["tra_loi"] if x["ma"] == ma)
    assert {k: m[k] for k in t} == t                      # cùng lời, cùng mã kiểm chứng — không dựng lời mới
    assert m["ten_chuong"] == goc["tieu_de"]
    cm = b["chuong"][0].get("cau_mau") or {}
    assert (cm.get("tu_chuong"), cm.get("ma")) != (chuong, ma)      # khác câu mẫu D1


@pytest.mark.parametrize("lap", [_tv, _bt])
def test_khong_khai_thi_khong_co_va_dau_ra_khong_mang_gia_tri_khai(lap):
    assert "cau_mau_khai" not in lap({})["chuong"][0]
    b = lap({"tinh_trang": "ket_hon", "cong_viec": "kinh_doanh", "con_cai": "con_nho"})
    van = json.dumps(b, ensure_ascii=False)
    for gia_tri in ("ket_hon", "kinh_doanh\"", "con_nho"):
        assert f'"{gia_tri}' not in van.replace('"ma": "kinh_doanh"', "")


@pytest.mark.parametrize("lap", [_tv, _bt])
def test_tre_duoi_16_va_nguoi_tu_60_khong_tro_toi_chuong_da_bo(lap):
    assert "cau_mau_khai" not in lap({"tinh_trang": "doc_than"}, ngay=dt.date(2014, 7, 9))["chuong"][0]
    b = lap({"cong_viec": "nghi_huu"}, ngay=dt.date(1962, 3, 21), gt="nam")
    m = b["chuong"][0].get("cau_mau_khai")
    if m:
        assert m["tu_chuong"] in {c["ma"] for c in b["chuong"]}

# -*- coding: utf-8 -*-
"""HH-3 — Lục Hào vượng suy: nguyệt kiến (theo tiết), nhật thần, tuần không. Test viết TRƯỚC.

Bảng tay (Tăng San Bốc Dịch): hành cùng hành tháng → vượng; tháng sinh → tướng; sinh tháng → hưu;
khắc tháng → tù; bị tháng khắc → tử. Tuần không: tuần Giáp Tý → Tuất Hợi.
"""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import vuong_suy as vs


@pytest.mark.parametrize("hanh,chi_thang,ket", [
    ("Mộc", "Dần", "vượng"), ("Hỏa", "Dần", "tướng"), ("Thủy", "Dần", "hưu"),
    ("Kim", "Dần", "tù"), ("Thổ", "Dần", "tử"), ("Thổ", "Thìn", "vượng"), ("Kim", "Thìn", "tướng"),
])
def test_nguyet_lenh(hanh, chi_thang, ket):
    assert vs.nguyet_lenh(hanh, chi_thang) == ket


@pytest.mark.parametrize("can,chi,khong", [
    ("Giáp", "Tý", ["Tuất", "Hợi"]), ("Quý", "Dậu", ["Tuất", "Hợi"]), ("Giáp", "Tuất", ["Thân", "Dậu"]),
    ("Giáp", "Dần", ["Tý", "Sửu"]), ("Mậu", "Ngọ", ["Tý", "Sửu"]), ("Mậu", "Thìn", ["Tuất", "Hợi"]),
])
def test_tuan_khong(can, chi, khong):
    assert vs.tuan_khong(can, chi) == khong


@pytest.mark.parametrize("chi_hao,chi_ngay,ket", [
    ("Dần", "Dần", "lâm nhật"), ("Dần", "Thân", "nhật xung"), ("Ngọ", "Dần", "nhật sinh"),
    ("Dần", "Dậu", "nhật khắc"), ("Tý", "Sửu", "nhật hợp"), ("Tý", "Mão", "không"),
    ("Hợi", "Tý", "nhật phù"), ("Tuất", "Mùi", "nhật phù"), ("Ngọ", "Tỵ", "nhật phù"),
    ("Sửu", "Mùi", "nhật xung"),      # cùng hành Thổ nhưng xung: xung xét trước
])
def test_nhat_than(chi_hao, chi_ngay, ket):
    assert vs.nhat_than(chi_hao, chi_ngay) == ket


def test_thoi_diem_lay_thang_theo_tiet_ngay_theo_can_chi():
    # 17/05/1990 12:30 giờ VN: sau Lập hạ → tháng Tỵ; ngày Nhâm Ngọ (golden bát tự).
    tg = vs.thoi_gian(dt.datetime(1990, 5, 17, 12, 30))
    assert tg["chi_thang"] == "Tỵ" and (tg["can_ngay"], tg["chi_ngay"]) == ("Nhâm", "Ngọ")
    assert tg["tuan_khong"] == ["Thân", "Dậu"]


def test_danh_gia_hao():
    tg = {"chi_thang": "Tỵ", "can_ngay": "Nhâm", "chi_ngay": "Ngọ", "tuan_khong": ["Thân", "Dậu"]}
    d = vs.danh_gia("Dậu", "Kim", tg)
    assert d["nguyet_lenh"] == "tử" and d["nhat_than"] == "nhật khắc" and d["tuan_khong"] is True
    assert d["tong"] == "suy"
    d2 = vs.danh_gia("Ngọ", "Hỏa", tg)
    assert d2["nguyet_lenh"] == "vượng" and d2["nhat_than"] == "lâm nhật" and d2["tong"] == "vượng"


def test_ngay_cung_hanh_khac_chi_la_duoc_do():
    """KD-PHU (chủ dự án quyết 2026-12-30): hào cùng hành với ngày gieo, khác chi, được tính là ngày đỡ («扶»), +1 như ngày sinh."""
    tg = {"chi_thang": "Mão", "can_ngay": "Giáp", "chi_ngay": "Tý", "tuan_khong": ["Tuất", "Hợi"]}
    d = vs.danh_gia("Hợi", "Thủy", tg)          # tháng Mão: Thuỷ hưu (0) + ngày Tý đỡ (+1)
    assert d["nguyet_lenh"] == "hưu" and d["nhat_than"] == "nhật phù" and d["tong"] == "vượng"
    tu = vs.danh_gia("Hợi", "Thủy", {**tg, "chi_thang": "Ngọ"})     # tháng Ngọ: Thuỷ tù (−1) + đỡ (+1)
    assert tu["nguyet_lenh"] == "tù" and tu["tong"] == "bình"


def test_ngay_do_co_cau_sach():
    """Luật «phù» và hai quẻ ví dụ của sách (ngày Mùi đỡ hào Tuất, ngày Tỵ đỡ hào Ngọ) có thật trong kho nguồn."""
    import pathlib

    from app.kb import sach_ghi
    nguon = sach_ghi.chuan((pathlib.Path(__file__).parents[1] / "fixtures/nguon/tang_san_boc_dich.json").read_text("utf-8"))
    for cau in ("扶之拱之者爻與日月同類也", "有未日扶拱", "巳日扶起午火之官"):
        assert sach_ghi.chuan(cau) in nguon, cau

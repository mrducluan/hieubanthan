# -*- coding: utf-8 -*-
"""Bản Anh: lớp đầu ra không để ngày kiểu Việt ("4/2/2027" bị người Mỹ đọc thành 2 tháng 4), nhãn nháp nội bộ, "None"."""
import datetime as dt

import pytest

from app import cong_khai, ngon_ngu
from app.kb import ten
from app.luangiai import lich_hien


@pytest.fixture
def en():
    with ngon_ngu.dung("en"):
        yield


def test_ngay_du_nam_doi_sang_chu(en):
    assert cong_khai.loc("From 4/2/2027 on; born 24/10/1988.") == "From Feb 4, 2027 on; born Oct 24, 1988."
    # số nợ nghiệp, tỉ lệ, ngày không hợp lệ, đường dẫn: giữ nguyên
    for s in ("Karmic Debt 13/4", "stage 2/4", "45/13/2020", "/2026/12/2027/"):
        assert cong_khai.loc(s) == s


def test_ban_viet_giu_nguyen():
    assert cong_khai.loc("Lập xuân 4/2/2027") == "Lập xuân 4/2/2027"
    assert lich_hien.dmy(dt.date(2027, 2, 4)) == "4/2/2027"
    assert ten.chi_ro("Ngọ") == "Ngọ"


def test_ham_ngay_va_ten_chi(en):
    assert lich_hien.dmy(dt.date(2027, 2, 4)) == "Feb 4, 2027"
    assert ten.chi_ro("Ngọ") == "Wu (Horse)" and ten.chi_ro("Dậu") == "You (Rooster)"


def test_nhan_nhap_noi_bo_khong_ra_ban_anh(en):
    assert "draft" not in cong_khai.loc("Ideas summarized, not quoted; AI draft awaiting comparison with the original.").lower()

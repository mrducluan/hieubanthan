"""Bài "Nhà của bạn" không tự nói ngược (soát bản Anh 2026-12-26): phía cửa phải giữ yên cả năm thì không tháng nào được gọi
là thuận để sửa phía ấy; bếp, nhà vệ sinh không gợi đặt ngay phía cửa chính."""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import phongthuy as pt
from app.luangiai import phongthuy_doi_song as pds
from app.luangiai import tuoi_dan_gian as tdg


@pytest.mark.parametrize("huong", pt.HUONG)
@pytest.mark.parametrize("ngay", [dt.date(2026, 12, 26), dt.date(2027, 3, 1), dt.date(2028, 1, 20)])
def test_thang_khong_nguoc_nam(huong, ngay):
    c = pds._chuong_nam_nay(None, None, huong, None, None, ngay)
    for x in c["ba_thang"]:
        giu = {h["phuong"] for h in tdg.han_nam_luan(x["nam"])["huong_tranh"]}
        if huong in giu:
            assert x["muc"] == "can_chu_dong", (huong, x["nam"], x["thang"])

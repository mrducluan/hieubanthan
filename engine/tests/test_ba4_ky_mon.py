# -*- coding: utf-8 -*-
"""BA-4 — lỗi chung người đọc bản xứ chỉ ra ở Kỳ Môn: lời gợi hướng không được nói ngược lời nhắc hướng trống (mọi ngôn ngữ)."""
import datetime as dt
import re

import pytest

from app import ngon_ngu
from app.calc import ky_mon as km
from app.kb import ky_mon_kb as kb
from app.luangiai import ky_mon as rm

NGAY = [dt.date(2027, 1, 1) + dt.timedelta(days=9 * i) for i in range(12)]


@pytest.mark.parametrize("nn", ["vi", "en", "ko", "zh-hant", "zh-hans"])
def test_huong_trong_khong_duoc_goi_la_hop_nhat(nn):
    gap = 0
    with ngon_ngu.dung(nn):
        for ng in NGAY:
            for t, _ in rm.moc_gio(ng):
                d = rm.doc_gio(km.lap_ban(t), viec="ky_ket")
                v = d["viec"]
                if not (v.get("khong_vong") and v["co"]):
                    continue
                gap += 1
                khuon = lambda ma: re.sub(r"\\\{\w+\\\}", ".*?", re.escape(kb.mau(ma)))   # noqa: E731
                assert re.fullmatch(khuon("viec_co_trong"), v["loi"]) and not re.fullmatch(khuon("viec_co"), v["loi"]), v["loi"]
    assert gap > 5


def test_chip_hop_viec_bo_viec_cau_tien_hen_nguoi_o_huong_trong():
    for ng in NGAY:
        for t, _ in rm.moc_gio(ng):
            for h in rm.doc_gio(km.lap_ban(t))["huong"]:
                if h.get("khong_vong"):
                    assert not set(h["hop_viec"]) & set(rm.VIEC_TRONG)


def test_gio_huong_trong_xep_sau_va_ghi_ro():
    co = 0
    for ng in NGAY:
        ds = rm.doc_ngay(ng, viec="ky_ket")["viec"]["gio_tot"]
        for ban_dem in (False, True):
            trong = [bool(g.get("khong_vong")) for g in ds if g["ban_dem"] is ban_dem]
            assert trong == sorted(trong), ds
        for g in ds:
            assert (kb.mau("gio_trong") in g["loi"]) is bool(g.get("khong_vong"))
            co += bool(g.get("khong_vong"))
    assert co > 0

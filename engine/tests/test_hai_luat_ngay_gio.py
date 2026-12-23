# -*- coding: utf-8 -*-
"""Hai luật chủ dự án giao quyết 2026-12-22:
(1) Xem ngày tốt — sách ghi «mọi việc không nên» (诸事不宜) ở cột nào cũng là lời hoãn mọi việc;
(2) Kỳ Môn — giờ có cửa mức vừa mà sách ghi đúng việc (Đỗ, Cảnh) nằm ở danh sách RIÊNG `gio_vua`, không lẫn giờ thuận."""
import datetime as dt

import pytest

from app.kb import ky_mon_kb as kb
from app.luangiai import hoang_lich as hl
from app.luangiai import ky_mon as doc
from app.luangiai import tuan_hai_nguoi as tuan

S = "诸事不宜"


def _ngay(tu, den):
    while tu <= den:
        yield tu
        tu += dt.timedelta(days=1)


def test_ngay_sach_ghi_moi_viec_khong_nen_thi_khong_viec_nao_tot():
    so = 0
    for d in _ngay(dt.date(2026, 1, 1), dt.date(2031, 12, 31)):
        c = hl._calc(d)
        if S not in c["nghi"] + c["ky"]:
            continue
        so += S in c["nghi"]
        assert {hl._danh_gia_viec(c, v) for v in hl._VIEC.values()} == {"tranh"}, d
        assert not hl.tom_tat(d)["dep"], d
        assert all(x["danh_gia"] == "tranh" and "hoãn mọi việc" in x["chu"] for x in hl._viec_lon(c)), d
    assert so >= 15


@pytest.mark.parametrize("d", [dt.date(2026, 5, 2), dt.date(2027, 4, 27)])
def test_hai_ngay_roi_danh_sach_dong_tho(d):
    for viec in ("dong_tho", "an_tang"):
        assert d.isoformat() not in [x["ngay"] for x in hl.chon_ngay(viec, d, d)["ngay"]]


def test_ngay_khac_giu_nguyen_ket_qua():
    for d in _ngay(dt.date(2027, 1, 1), dt.date(2027, 12, 31)):
        c = hl._calc(d)
        if S in c["nghi"] or S in c["ky"] or "馀事勿取" in c["nghi"]:
            continue
        for v in hl._VIEC.values():
            ma = set(v["nghi"])
            tranh = ma & set(c["ky"]) or c["truc"] in v["tranh_truc"] or set(c["ky_dan_gian"]) & set(v["tranh_dan_gian"])
            assert hl._danh_gia_viec(c, v) == ("tranh" if tranh else "tot" if ma & set(c["nghi"]) else "binh")


def test_tuan_goi_ngay_ay_la_ngay_cham():
    kq = tuan.tuan(15, 3, 1990, dt.date(2027, 4, 27))
    n = next(x for x in kq["ngay"] if x["ngay"] == "2027-04-27")
    assert n["nhip"] == "cham" and not n["viec_tot"]


VIEC_CUA_VUA = {"giay_to": "Cảnh", "ra_mat": "Cảnh", "tinh_tam": "Đỗ"}


def test_gio_vua_dung_cua_dung_viec_khong_lan_gio_thuan():
    so = {v: 0 for v in VIEC_CUA_VUA}
    for i in range(0, 60, 3):
        ngay = dt.date(2027, 1, 1) + dt.timedelta(days=i)
        for viec, cua in VIEC_CUA_VUA.items():
            kq = doc.doc_ngay(ngay, viec=viec)
            v = kq["viec"]
            muc = {g["luc"]: g for g in kq["gio"]}
            assert len(v["gio_vua"]) <= 2
            assert not {g["luc"] for g in v["gio_tot"]} & {g["luc"] for g in v["gio_vua"]}
            for g in v["gio_vua"]:
                so[viec] += 1
                assert g["cua"] == cua and "05" <= g["luc"][:2] < "23"
                assert not muc[g["luc"]]["luu_y"], "giờ cả bàn đứng yên / lật ngược thì không gợi"
                bai = doc.doc_gio(doc.km.lap_ban(dt.datetime.fromisoformat(f"{ngay}T{g['luc']}"), utc=7))
                h = next(x for x in bai["huong"] if x["phuong"] == g["phuong"])
                assert h["muc"] == "binh" and not [c for c in h["cach"] if c["loai"] == "hung"]
            assert bool(v["gio_vua"]) == bool(v.get("loi_vua"))
            assert not v["gio_vua"] or "mức vừa" in v["loi_vua"]
    assert all(n >= 5 for n in so.values()), so


def test_viec_khong_co_cua_vua_thi_khong_co_gio_vua():
    cua = kb.phan("cua")
    for viec, v in kb.phan("viec").items():
        if viec not in VIEC_CUA_VUA:
            assert not [c for c in v["cua"] if cua[c]["loai"] == "binh"]
            assert doc.doc_ngay(dt.date(2027, 1, 4), viec=viec)["viec"]["gio_vua"] == []

# -*- coding: utf-8 -*-
"""UI-D2 — khối "Năm … của bạn" đầu bài Luận giải Tử vi / Bát tự: chỉ ghép dòng năm đã tính, không lời mới."""
from __future__ import annotations

import datetime as dt

from app.calc import tuvi_an_sao as az
from app.luangiai import toan_bo

CUOI_NAM = dt.date(2026, 12, 24)
GIUA_NAM = dt.date(2026, 8, 1)


def _tv(ngay: dt.date, xem: dt.date, gt: str = "nu") -> dict:
    return toan_bo.tuvi({"ngay": ngay, "ti": az.time_index(8, 0), "gioi_tinh": gt, "tz_lich": 7.0}, ngay_xem=xem)


def _bt(ngay: dt.date, xem: dt.date, gt: str = "nu") -> dict:
    return toan_bo.battu({"lich": dt.datetime(ngay.year, ngay.month, ngay.day, 8, 0), "gioi_tinh": gt}, ngay_xem=xem)


def _ch(b: dict, ma: str) -> dict:
    return next(c for c in b["chuong"] if c["ma"] == ma)


def _kiem_mot_nguon(b: dict) -> None:
    n = b["nam_cua_ban"]
    dong = {g["nam"]: g for g in _ch(b, "van_han")["dong_nam"]}
    assert n["muc"] == dong[n["nam"]]["muc"]                      # mức năm = dòng Mười năm tới
    assert 1 <= len(n["mang"]) <= 3
    for m in n["mang"]:
        x = next(r for r in _ch(b, m["chuong"])["luan_hoi"]["dong_mang"] if r["nam"] == n["nam"])
        assert m["muc"] == x["muc"] and m["y"].lower() == x["y"].lower()     # mức + lời = dòng năm của chính chương
        assert ("viec" in m) == (m["muc"] == "can_chu_dong")       # việc chỉ khi năm ấy nên đi chậm ở mảng này
        assert m["ten"] == _ch(b, m["chuong"])["tieu_de"]


def test_tuvi_cuoi_nam_noi_ve_nam_toi_giua_nam_noi_ve_nam_nay():
    b = _tv(dt.date(1992, 9, 14), CUOI_NAM)
    assert b["nam_cua_ban"]["nam"] == 2027 and b["nam_cua_ban"]["sap_toi"] and b["nam_cua_ban"]["con_ngay"] > 0
    _kiem_mot_nguon(b)
    g = _tv(dt.date(1992, 9, 14), GIUA_NAM)
    assert g["nam_cua_ban"]["nam"] == 2026 and not g["nam_cua_ban"]["sap_toi"] and "con_ngay" not in g["nam_cua_ban"]
    _kiem_mot_nguon(g)


def test_battu_cung_khuon():
    b = _bt(dt.date(1992, 9, 14), CUOI_NAM)
    assert b["nam_cua_ban"]["nam"] == 2027
    _kiem_mot_nguon(b)


def test_tre_duoi_16_khong_co_khoi():
    assert "nam_cua_ban" not in _tv(dt.date(2014, 7, 9), CUOI_NAM)
    assert "nam_cua_ban" not in _bt(dt.date(2014, 7, 9), CUOI_NAM)


def test_tu_60_tuoi_khong_co_mang_cong_viec():
    for b in (_tv(dt.date(1962, 3, 21), CUOI_NAM, "nam"), _bt(dt.date(1962, 3, 21), CUOI_NAM, "nam")):
        if "nam_cua_ban" in b:
            assert "su_nghiep" not in {m["chuong"] for m in b["nam_cua_ban"]["mang"]}
            _kiem_mot_nguon(b)

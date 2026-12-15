# -*- coding: utf-8 -*-
"""Hướng C — lời đại vận / lưu niên nói rõ chạm chữ nào trong lá số (một nguồn với Bản đồ lá số), không đổi mức,
không lặp giữa hai chương, trẻ chưa đủ 16 tuổi không nghe "vợ chồng"."""
from __future__ import annotations

import datetime as dt

from app.luangiai import battu_ban_do as bd, battu_doi_song as bds, toan_bo

XEM = dt.date(2026, 11, 10)


def _chuong(b: dict, ma: str) -> dict:
    return next(c for c in b["chuong"] if c["ma"] == ma)


def test_hop_dai_van_noi_chu_bi_cham():
    sinh = {"lich": dt.datetime(1990, 5, 17, 12, 30), "gioi_tinh": "nam"}
    b = toan_bo.battu(sinh, ngay_xem=XEM)
    ls = bds._la_so(sinh)
    hai = [c for k in range(len(ls["dai_van"]["ds"])) for c in bd.cau_cham_van(ls, k, True, 99, hai=True)]
    hop = _chuong(b, "cuoc_doi")["hop"]
    than = " ".join(h.get("noi_dung") or "" for h in hop)
    cu = " ".join(" ".join(h.get("can_cu") or []) for h in hop)
    assert any(d in than for d, _ in hai)            # thân hộp: phần đời bị chạm, lời thường
    assert any(k in cu for _, k in hai)               # tên chữ, tên trụ: ở "Vì sao nói vậy"
    assert "trụ " not in than


def test_khong_doi_muc_va_khong_lap():
    sinh = {"lich": dt.datetime(1988, 10, 24, 7, 0), "gioi_tinh": "nu"}
    b = toan_bo.battu(sinh, ngay_xem=XEM)
    ls = bds._la_so(sinh)
    van = {d for k in range(len(ls["dai_van"]["ds"])) for d, _ in bd.cau_cham_van(ls, k, True, 99, hai=True)}
    for h in _chuong(b, "van_han")["hop"]:
        nd = h.get("noi_dung") or ""
        assert not any(c in nd for c in van), h["tieu_de"]
        assert "trụ " not in nd
    dong = bds.dong_nam_cua(sinh, XEM)
    assert all(g["muc"] in ("thuan", "can_bang", "can_chu_dong") for g in dong)


def test_tre_duoi_16_khong_nghe_vo_chong():
    sinh = {"lich": dt.datetime(2015, 3, 3, 9, 0), "gioi_tinh": "nam"}
    b = toan_bo.battu(sinh, ngay_xem=XEM)
    for ma in ("cuoc_doi", "van_han"):
        c = next((x for x in b["chuong"] if x["ma"] == ma), None)
        if c:
            assert "vợ chồng" not in " ".join(h.get("noi_dung") or "" for h in c["hop"])

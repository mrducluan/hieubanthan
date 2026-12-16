# -*- coding: utf-8 -*-
"""CUA-TRE — một cửa cho bài của người chưa đủ 16 tuổi tròn (TUOI-16, cha mẹ đọc hộ): phần HIỆN SẴN của bài Luận giải
Tử vi, Bát tự, Chân dung tổng hợp, Thời gian tới không còn chuyện người lớn (danh sách `loi_tre_kb.gap`); hộp người lớn
gập vào "Ít liên quan lúc này" (không xoá, không đổi mức / mã); năm và giai đoạn khi người ấy đã đủ 16 tuổi giữ lời."""
from __future__ import annotations

import datetime as dt

import pytest

from app import config
from app.luangiai import battu_doi_song as bds, chan_dung_tong_hop as cd, loi_tre, thoi_gian_toi as tgt
from app.luangiai import tuvi_doi_song as tds

X = dt.date(2026, 12, 16)
HO_SO = [(dt.date(2016, 6, 3), 5, "nu"), (dt.date(2013, 1, 20), 0, "nam"), (dt.date(2011, 10, 7), 9, "nu"),
         (dt.date(2014, 8, 15), 3, "nam")]
_BO_QUA = ("can_cu", "ma_mau", "thuat_ngu", "thuat_ngu_bai", "sach", "nguon")


def _hien(o, ra: list[str]) -> None:
    """Chuỗi HIỆN SẴN (bỏ hộp đã gập, chương khoá, năm / giai đoạn khi đã đủ 16 tuổi, căn cứ)."""
    if isinstance(o, str):
        ra.append(o)
    elif isinstance(o, dict):
        if o.get("it_lien_quan") or o.get("khoa") or o.get("tu_chuong") == "van_han":   # cốt lõi năm: theo dòng năm
            return
        if (o.get("tu_tuoi") or 0) >= config.TUOI_NGUOI_LON:
            return
        if "nam" in o and isinstance(o.get("tuoi"), int) and o["tuoi"] - 1 >= config.TUOI_NGUOI_LON:
            return
        for k, v in o.items():
            if k not in _BO_QUA:
                _hien(v, ra)
    elif isinstance(o, list):
        for v in o:
            _hien(v, ra)


def _sai(bc: dict) -> list[str]:
    ra: list[str] = []
    _hien(bc, ra)
    return [s for s in ra if loi_tre.con_nguoi_lon(s)]


@pytest.mark.parametrize("d,ti,gt", HO_SO)
def test_tu_vi_bat_tu_tre_khong_chuyen_nguoi_lon(d, ti, gt):
    tv = tds.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, X, gon_tre=True)
    bt = bds.lap({"lich": dt.datetime(d.year, d.month, d.day, ti * 2), "gioi_tinh": gt, "co_gio": True}, X, gon_tre=True)
    assert tv["vai_doc"] == bt["vai_doc"] == "cha_me"
    assert _sai(tv) == [] and _sai(bt) == []


@pytest.mark.parametrize("d,ti,gt", HO_SO[:2])
def test_chan_dung_tre_khong_chuong_viec_tien(d, ti, gt):
    r = cd.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, {"lich": dt.datetime(d.year, d.month, d.day, ti * 2), "gioi_tinh": gt,
                                                        "co_gio": True}, None, X)
    assert r["vai_doc"] == "cha_me"
    assert "cong_viec_tien" not in [c["ma"] for c in r["chuong"]]
    assert not {"cong_viec", "tien_bac", "tinh_cam"} & {x["ma"] for x in r["ma_tran"]["dong"]}
    assert _sai(r) == []


def test_thoi_gian_toi_tre():
    d = dt.date(2016, 6, 3)
    r = tgt.lap(d, X, gioi_tinh="nu", tv_sinh={"ngay": d, "ti": 5, "gioi_tinh": "nu"},
                bt_sinh={"lich": dt.datetime(2016, 6, 3, 10, 30), "gioi_tinh": "nu", "co_gio": True})
    assert r["vai_doc"] == "cha_me" and _sai(r) == []


def test_nguoi_lon_khong_doi():
    d = dt.date(1990, 6, 3)
    r = tds.lap({"ngay": d, "ti": 5, "gioi_tinh": "nu"}, X)
    assert r.get("vai_doc") != "cha_me"
    assert loi_tre.ap({"chuong": [{"hop": [{"noi_dung": "góp vốn"}]}]}, 30) == {"chuong": [{"hop": [{"noi_dung": "góp vốn"}]}]}


def test_hoi_dap_tre_khong_doc_chuyen_nguoi_lon():
    from app.hoidap import battu, tuvi
    s = {"ngay": dt.date(2014, 3, 2), "ti": 6, "gioi_tinh": "nu"}
    r = tuvi.tra_loi("Tôi có lấy được chồng tốt không?", sinh=s, ngay_xem=X)
    assert r.get("cua_tre") and "cha mẹ" in r["cau_tra_loi"]
    r = battu.tra_loi("Tình duyên của tôi thế nào?", sinh={"lich": dt.datetime(2014, 3, 2, 12), "gioi_tinh": "nu",
                                                            "co_gio": True}, ngay_xem=X)
    assert r.get("cua_tre")
    assert not tuvi.tra_loi("Năm nay học hành thế nào?", sinh=s, ngay_xem=X).get("cua_tre")
    assert "an toàn" in tuvi.tra_loi("Tôi muốn chết", sinh=s, ngay_xem=X)["cau_tra_loi"]
    lon = tuvi.tra_loi("Tôi có lấy được chồng tốt không?", sinh={"ngay": dt.date(1990, 3, 2), "ti": 6, "gioi_tinh": "nu"},
                       ngay_xem=X)
    assert not lon.get("cua_tre")


def test_vong_cung_nhip_tre_nhan_tre():
    from app.luangiai import tuvi_nhip_3_thang as nhip
    r = nhip.lap({"ngay": dt.date(2016, 6, 3), "ti": 5, "gioi_tinh": "nu"}, X)
    nhan = {c["ten"]: c["nhan_ngan"] for c in r["cung"]}
    assert nhan["Phu Thê"] == "Bạn thân" and nhan["Tử Nữ"] == "Em nhỏ" and nhan["Quan Lộc"] == "Học hành"


def test_than_so_tre_khong_mat_tinh_cam():
    from app.luangiai import thanso
    r = thanso.luan_giai(["Nguyen", "Minh", "Anh"], 3, 6, 2016, "tung_phan")
    assert "tinh_cam" not in [m["ma"] for m in r["chan_dung"]["mat"]]
    r = thanso.luan_giai(["Nguyen", "Minh", "Anh"], 3, 6, 1990, "tung_phan")
    assert "tinh_cam" in [m["ma"] for m in r["chan_dung"]["mat"]]

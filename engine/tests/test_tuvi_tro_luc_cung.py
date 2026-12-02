# -*- coding: utf-8 -*-
"""Kiểm định Bản đồ Trợ lực & Kích hoạt theo năm:
1. 0/60 lá số golden mâu thuẫn với tuvi_cach_cuc.py (Lộc–Mã giao trì, Tả Hữu giáp Mệnh, Xương Khúc giáp Mệnh).
2. Kích hoạt sao lưu theo năm (`kich_hoat_nam`) ghép đúng mảnh còn thiếu cho đơn tinh bẩm sinh.
3. Bảo vệ TUOI-16b cho hồ sơ dưới 16 tuổi tại Phu Thê / Tử Nữ.
4. Song ngữ VI/EN đồng khung, 0 rò chữ Việt bản Anh, 0 chữ Hán, 422 khi khuyết giờ.
"""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app import ngon_ngu
from app.calc import tuvi_an_sao as az, tuvi_cach_cuc as cc
from app.luangiai import tuvi_tro_luc as tl
from tests import _dau_ra as dr

_G60 = json.loads((Path(__file__).resolve().parents[1] / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"]
_HAN = re.compile(r"[㐀-鿿豈-﫿]")


def test_khong_mau_thuan_cach_cuc_va_kich_hoat_nam_tren_60_la_golden():
    co_giap = 0
    co_kich_hoat = 0

    for ca in _G60:
        ngay = dt.date.fromisoformat(ca["ngay"])
        la = az.an_sao_tho(ngay, ca["ti"], ca["gioi_tinh"], "vi-VN")
        sl = az.sao_luu_nam(ngay, ca["ti"], ca["gioi_tinh"], dt.date(2026, 6, 15))
        r_cc = {x["ma"] for x in cc.nhan_dien(la)}
        kq = tl.phan_tich_tro_luc_cung(la, "Mệnh", sao_luu=sl, nam_xem=2026)

        by_ma = {x["ma"]: x for x in kq["tro_luc"]}
        # 1 nguồn chân lý: 0/60 lá mâu thuẫn với tuvi_cach_cuc.py
        assert ("loc_ma_giao_tri" in r_cc) == (by_ma.get("loc_ma", {}).get("trang_thai") == "truc_tiep")
        assert ("ta_huu_giap_menh" in r_cc) == (by_ma.get("ta_huu", {}).get("trang_thai") == "giap_cung")
        assert ("xuong_khuc_giap_menh" in r_cc) == (by_ma.get("xuong_khuc", {}).get("trang_thai") == "giap_cung")

        if kq["so_cap_giap"] > 0:
            co_giap += 1
        if kq["kich_hoat_nam"]:
            co_kich_hoat += 1

        s_json = json.dumps(kq, ensure_ascii=False)
        assert not _HAN.search(s_json)

        with ngon_ngu.dung("en"):
            kq_en = tl.phan_tich_tro_luc_cung(la, "Mệnh", sao_luu=sl, nam_xem=2026)
        assert dr.khung(kq) == dr.khung(kq_en)
        assert not dr.loi_en(kq_en), f"Rò chữ Việt bản Anh: {dr.loi_en(kq_en)}"

    assert co_giap >= 5
    assert co_kich_hoat >= 3


def test_bao_ve_tuoi_duoi_16_tai_phu_the_va_tu_nu():
    ngay = dt.date(2016, 5, 17)
    la = az.an_sao_tho(ngay, 6, "nam", "vi-VN")
    for cung in ("Phu Thê", "Tử Nữ"):
        kq = tl.phan_tich_tro_luc_cung(la, cung, nam_xem=2026, duoi_16=True)
        assert kq["an_duoi_16"] is True
        assert kq["co_tin_hieu"] is False
        assert kq["tro_luc"] == [] and kq["diem_tu_ganh"] == [] and kq["kich_hoat_nam"] == []
        assert kq["nhip_5_nam"] == [] and kq["so_do"] is None
    # Các cung học tập / bản mệnh vẫn hoạt động bình thường
    kq_menh = tl.phan_tich_tro_luc_cung(la, "Mệnh", nam_xem=2026, duoi_16=True)
    assert kq_menh["an_duoi_16"] is False


def test_api_tro_luc_cung_song_ngu_va_422_khuyet_gio():
    client = dr.may_khach()
    hs = dr.HO_SO[0]
    for cung, slug in (("Mệnh", "menh"), ("Tài Bạch", "tai_bach"), ("Quan Lộc", "quan_loc"), ("Phu Thê", "phu_the")):
        sv, bv = dr.goi(client, ("tl", "POST", "/v1/tuvi/tro-luc-cung", {"la_so": hs["ls"], "cung": cung, "nam_xem": 2026}), "vi")
        se, be = dr.goi(client, ("tl", "POST", "/v1/tuvi/tro-luc-cung", {"la_so": hs["ls"], "cung": cung, "nam_xem": 2026}), "en")
        assert sv == se == 200
        dv, de = json.loads(bv.decode("utf-8")), json.loads(be.decode("utf-8"))
        assert dv["cung_ma"] == de["cung_ma"] == slug
        assert len(dv["nhip_5_nam"]) == 5 and [x["nam"] for x in dv["nhip_5_nam"]] == [2026, 2027, 2028, 2029, 2030]
        assert dv["so_do"] and len(dv["so_do"]["tam_hop"]) == 2
        assert dr.khung(dv) == dr.khung(de)
        assert not dr.loi_en(de), dr.loi_en(de)

    # Khuyết giờ sinh -> 422
    ls_khuyet = {**hs["ls"], "do_tin_gio": "unknown"}
    s422, _ = dr.goi(client, ("tl422", "POST", "/v1/tuvi/tro-luc-cung", {"la_so": ls_khuyet, "cung": "Mệnh"}), "vi")
    assert s422 == 422

    # API-level TUOI-16b: server tự tính tuổi < 16 từ ngày sinh, ẩn Phu Thê & Tử Nữ + rỗng nhip_5_nam / so_do
    ls_tre = {**hs["ls"], "birth_date": "2016-05-17"}
    for cung in ("Phu Thê", "Tử Nữ"):
        st_t, bt = dr.goi(client, ("tl16", "POST", "/v1/tuvi/tro-luc-cung", {"la_so": ls_tre, "cung": cung, "nam_xem": 2026}), "vi")
        assert st_t == 200
        dt_t = json.loads(bt.decode("utf-8"))
        assert dt_t["an_duoi_16"] is True and dt_t["co_tin_hieu"] is False
        assert dt_t["nhip_5_nam"] == [] and dt_t["so_do"] is None

    # Khớp mục đầu nhip_5_nam với kich_hoat_nam
    s_ok, b_ok = dr.goi(client, ("tl_kh", "POST", "/v1/tuvi/tro-luc-cung", {"la_so": hs["ls"], "cung": "Quan Lộc", "nam_xem": 2026}), "vi")
    assert s_ok == 200
    d_ok = json.loads(b_ok.decode("utf-8"))
    assert d_ok["nhip_5_nam"][0]["nam"] == 2026
    assert d_ok["nhip_5_nam"][0]["kich_hoat"] == d_ok["kich_hoat_nam"]

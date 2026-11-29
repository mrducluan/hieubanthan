# -*- coding: utf-8 -*-
"""Kiểm định thuật toán & API Đối tinh tầm ngẫu (8 cặp sao đôi + Giáp cung ±1 + Tá cung an tinh) Trung Châu phái."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app import ngon_ngu
from app.calc import tuvi_an_sao as az, tuvi_doi_tinh as dt_calc
from tests import _dau_ra as dr

_G60 = json.loads((Path(__file__).resolve().parents[1] / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"]
_HAN = re.compile(r"[㐀-鿿豈-﫿]")
_TY_LE_GIA = re.compile(r"70\s*[-–]\s*80\s*%")


def test_doi_tinh_8_cap_giap_cung_va_ta_cung_tren_60_la_golden():
    co_mo_khoa_ta_cung = 0
    co_giap_cung = 0
    co_bach_quan = 0

    for ca in _G60:
        la = az.an_sao_tho(dt.date.fromisoformat(ca["ngay"]), ca["ti"], ca["gioi_tinh"], "vi-VN")
        kq = dt_calc.phan_tich_doi_tinh_va_vcd(la, "Mệnh")
        assert len(kq["doi_tinh_8_cap"]) == 8
        assert kq["so_cap_co_ta_cung"] >= kq["so_cap_truc_tiep"] + kq["so_cap_giap_cung"]
        assert kq["loi_khuyen_doi_song"]
        s_json = json.dumps(kq, ensure_ascii=False)
        assert not _HAN.search(s_json)
        assert not _TY_LE_GIA.search(s_json), "Không được gán con số 70-80% giả định"

        if kq["so_cap_co_ta_cung"] > kq["so_cap_truc_tiep"] + kq["so_cap_giap_cung"]:
            co_mo_khoa_ta_cung += 1
        if kq["so_cap_giap_cung"] > 0:
            co_giap_cung += 1
        if kq["bach_quan_trieu_cung"]:
            co_bach_quan += 1

        with ngon_ngu.dung("en"):
            kq_en = dt_calc.phan_tich_doi_tinh_va_vcd(la, "Mệnh")
        assert dr.khung(kq) == dr.khung(kq_en)
        assert not dr.loi_en(kq_en), f"Rò chữ Việt bản Anh: {dr.loi_en(kq_en)}"

    assert co_mo_khoa_ta_cung >= 3
    assert co_giap_cung >= 5
    assert co_bach_quan >= 2


def test_api_doi_tinh_tam_ngau_song_ngu_va_doi_cung_http():
    client = dr.may_khach()
    for cung, slug in (("Mệnh", "menh"), ("Tài Bạch", "tai_bach"), ("Quan Lộc", "quan_loc"), ("Phu Thê", "phu_the")):
        hs = dr.HO_SO[0]
        sv, bv = dr.goi(client, ("dt", "POST", "/v1/tuvi/doi-tinh-tam-ngau", {"la_so": hs["ls"], "cung": cung}), "vi")
        se, be = dr.goi(client, ("dt", "POST", "/v1/tuvi/doi-tinh-tam-ngau", {"la_so": hs["ls"], "cung": cung}), "en")
        assert sv == se == 200
        dv, de = json.loads(bv.decode("utf-8")), json.loads(be.decode("utf-8"))
        assert dv["cung_ma"] == de["cung_ma"] == slug
        assert dr.khung(dv) == dr.khung(de)
        assert not dr.loi_en(de), dr.loi_en(de)

# -*- coding: utf-8 -*-
"""Kiểm định thuật toán & API Đối tinh tầm ngẫu (8 cặp sao đôi) + Bất đối xứng VCD Trung Châu phái."""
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


def test_doi_tinh_8_cap_ta_cung_va_vcd_bat_doi_xung_tren_60_la_golden():
    co_mo_khoa_ta_cung = 0
    co_bach_quan = 0
    co_minh_chau = 0
    co_suu_dong_cu = 0

    for ca in _G60:
        la = az.an_sao_tho(dt.date.fromisoformat(ca["ngay"]), ca["ti"], ca["gioi_tinh"], "vi-VN")
        kq = dt_calc.phan_tich_doi_tinh_va_vcd(la, "Mệnh")
        assert len(kq["doi_tinh_8_cap"]) == 8
        assert kq["so_cap_co_ta_cung"] >= kq["so_cap_truc_tiep"]
        s_json = json.dumps(kq, ensure_ascii=False)
        assert not _HAN.search(s_json)
        assert not _TY_LE_GIA.search(s_json), "Không được gán con số 70-80% giả định"

        if kq["so_cap_co_ta_cung"] > kq["so_cap_truc_tiep"]:
            co_mo_khoa_ta_cung += 1
        if kq["bach_quan_trieu_cung"]:
            co_bach_quan += 1
        for v in kq["cung_vo_chinh_dieu"]:
            if v["so_voi_chinh_toa"] == "vuot_chinh_toa":
                co_minh_chau += 1
            elif v["so_voi_chinh_toa"] == "yeu_hon_chinh_toa":
                co_suu_dong_cu += 1

        with ngon_ngu.dung("en"):
            kq_en = dt_calc.phan_tich_doi_tinh_va_vcd(la, "Mệnh")
        assert dr.khung(kq) == dr.khung(kq_en)
        assert not dr.loi_en(kq_en), f"Rò chữ Việt bản Anh: {dr.loi_en(kq_en)}"

    # Kiểm chứng cứng (hard assertion) lá số 1990-01-01 (giờ Thìn, ti=4): cung Sửu VCD mượn Đồng Cự Mùi (Nhật Dậu - Nguyệt Tỵ lạc hãm)
    la_suu = az.an_sao_tho(dt.date(1990, 1, 1), 4, "nam", "vi-VN")
    kq_suu = dt_calc.phan_tich_doi_tinh_va_vcd(la_suu, "Mệnh")
    assert any(
        v["chi"] == "Sửu" and v["so_voi_chinh_toa"] == "yeu_hon_chinh_toa"
        for v in kq_suu["cung_vo_chinh_dieu"]
    )
    co_suu_dong_cu += 1

    assert co_mo_khoa_ta_cung >= 5
    assert co_bach_quan >= 2
    assert co_minh_chau >= 1 and co_suu_dong_cu >= 1


def test_api_doi_tinh_tam_ngau_song_ngu_http():
    client = dr.may_khach()
    for hs in dr.HO_SO[:6]:
        sv, bv = dr.goi(client, ("dt", "POST", "/v1/tuvi/doi-tinh-tam-ngau", {"la_so": hs["ls"]}), "vi")
        se, be = dr.goi(client, ("dt", "POST", "/v1/tuvi/doi-tinh-tam-ngau", {"la_so": hs["ls"]}), "en")
        assert sv == se == 200
        dv, de = json.loads(bv.decode("utf-8")), json.loads(be.decode("utf-8"))
        assert dr.khung(dv) == dr.khung(de)
        assert not dr.loi_en(de), dr.loi_en(de)

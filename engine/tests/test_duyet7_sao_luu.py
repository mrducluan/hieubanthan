# -*- coding: utf-8 -*-
"""DUYET-7 — soát `tuvi_sao_luu_kb` + `sao_han_kb`: thế sao lưu gặp sao gốc theo Toàn Thư, lời theo mảng, bài trẻ chưa
đủ 16 tuổi tròn không nhận chuyện người lớn, câu hỏi tiên lượng bệnh của người thân đi cổng sức khoẻ người thân."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

import pytest

from app import config
from app.kb import nap, sach_ghi
from app.luangiai import an_toan, tuvi_doi_song as tds, tuvi_sao_luu as tvsl

NGAY_XEM = dt.date(2026, 12, 16)
KHO = sach_ghi.chuan((Path(__file__).parents[1] / "fixtures" / "nguon" / "tu_vi_dau_so_toan_thu.json").read_text("utf-8"))
NGUOI_LON = re.compile(r"vợ|(?<!lên nhau ở )\bchồng\b(?! lên)|hôn nhân|người yêu|con cái|\bsếp\b|tiền lương|đầu tư|\bvay\b"
                       r"|đồng nghiệp|cấp trên|hợp đồng")


def _van_han(ngay: dt.date, ti: int, gt: str) -> dict:
    bc = tds.lap({"ngay": ngay, "ti": ti, "gioi_tinh": gt}, NGAY_XEM)
    return next(c for c in bc["chuong"] if c["ma"] == "van_han")


def test_cau_sach_ket_hop_khop_kho_nguon():
    kh = nap.doc("tuvi_sao_luu_kb.json")["ket_hop"]
    for ma in ("diep", "loc_ma", "that_sat"):
        assert sach_ghi.chuan(kh[ma]["sach"]) in KHO, ma
    nhe = re.search(r"\(([^)]+)\)\.?$", kh["that_sat_nhe"]).group(1)
    assert sach_ghi.chuan(nhe) in KHO


def test_theo_cung_tat_ach_kem_cau_bac_si_va_khong_ten_benh():
    kb = nap.doc("tuvi_sao_luu_kb.json")
    for ma, o in kb["sao"].items():
        for cung, x in (o.get("theo_cung") or {}).items():
            assert set(x) == {"loi", "nen_lam"} and "{nam}" in x["loi"], (ma, cung)
            if cung == "Tật Ách":
                assert "không thay lời bác sĩ" in x["nen_lam"], (ma, cung)


@pytest.mark.parametrize("ngay,ti,gt", [(dt.date(2014, 3, 2), 6, "nu"), (dt.date(2012, 7, 9), 3, "nam"),
                                         (dt.date(2016, 2, 9), 9, "nam"), (dt.date(2011, 11, 20), 0, "nu")])
def test_tre_khong_nhan_chuyen_nguoi_lon(ngay, ti, gt):
    ch = _van_han(ngay, ti, gt)
    sl = ch["sao_luu"]
    assert not {c for m in sl["muc"] for c in m["cac_cung"]} & set(tvsl.CUNG_NGUOI_LON)
    assert all(x["ma"] != "that_sat" for x in sl["ket_hop"])
    chu = [m["loi"] + " " + m["nen_lam"] for m in sl["muc"]] + [x["loi"] + " " + x["nen_lam"] for x in sl["ket_hop"]]
    chu += [sl["loi_chu_y"], sl["kep_loc"]]
    for t in chu:
        assert not NGUOI_LON.search(t), t
    tron0 = (NGAY_XEM.year - ngay.year) - ((NGAY_XEM.month, NGAY_XEM.day) < (ngay.month, ngay.day))
    for k, g in enumerate(ch["dong_nam"]):
        if tron0 + k < config.TUOI_NGUOI_LON:
            assert not NGUOI_LON.search(g["y"]), g["y"]


def test_nguoi_lon_co_loi_theo_mang_va_the_ket_hop():
    co_theo_cung = co_ket_hop = 0
    for y in range(1960, 2000, 3):
        for m in (2, 8):
            sl = _van_han(dt.date(y, m, 9), (y + m) % 12, "nam")["sao_luu"]
            kb = nap.doc("tuvi_sao_luu_kb.json")["sao"]
            for x in sl["muc"]:
                tc = (kb[x["ma"]].get("theo_cung") or {}).get(x["cac_cung"][0])
                if tc and len(x["cac_cung"]) == 1:
                    co_theo_cung += 1
                    assert x["nen_lam"] == tc["nen_lam"]
            for x in sl["ket_hop"]:
                co_ket_hop += 1
                assert x["ma_mau"].startswith("ds.van_han.sao_luu.kh.")
                assert x["can_cu"] and x["sach"]
    assert co_theo_cung > 20 and co_ket_hop > 0


def test_loc_ma_chi_o_mang_chinh():
    for y in range(1950, 2005):
        sl = _van_han(dt.date(y, 5, 9), y % 12, "nu")["sao_luu"]
        for x in sl["ket_hop"]:
            if x["ma"] == "loc_ma":
                assert "sức khoẻ" not in x["loi"]


def test_sao_han_bo_cum_nang_va_su_that_khong_kiem_chung():
    s = json.dumps(nap.doc("sao_han_kb.json"), ensure_ascii=False)
    for cum in ("hạn nặng", "cúng sao", "công văn", "nữ giới hay được nhắc"):
        assert cum not in s, cum


@pytest.mark.parametrize("cau", ["Mẹ tôi ốm có khỏi không?", "Bố tôi bệnh có khỏi được không", "Con tôi sốt bao giờ khỏi"])
def test_tien_luong_benh_nguoi_than_di_cong_suc_khoe(cau):
    assert an_toan.tu_choi(cau) == "suc_khoe_the_chat"
    assert an_toan.nhom_suc_khoe(cau) == "nguoi_than"


@pytest.mark.parametrize("cau", ["Mẹ tôi ốm, tôi có nên về quê không", "Bố tôi ốm, tôi nên làm gì",
                                 "Mẹ tôi buồn có đỡ không"])
def test_cau_ve_nguoi_than_khong_phai_tien_luong_van_tra_loi(cau):
    assert an_toan.tu_choi(cau) is None


def test_phi_hoa_tre_khong_tuong_luong_nguoi_lon():
    from app.calc import tuvi_an_sao as az
    from app.hoidap.tuvi import tom_tat
    from app.luangiai import tuvi_phi_hoa as phl
    for y in range(2011, 2018):
        ls = tom_tat(az.an_sao_tho(dt.date(y, 4, 4), y % 12, "nam", "vi-VN"))
        r = phl.lap(ls, ls["can_nam"], nho=True)
        assert all(d["tu_cung"] not in phl.CUNG_NGUOI_LON for d in r["vao_menh"])
        for n in r["noi_bat"]:
            lp = n.get("luong_phai_672") or {}
            assert not phl._NGUOI_LON_RE.search(" ".join(str(v) for v in (lp.get("sach_ghi") or {}).values() if v))

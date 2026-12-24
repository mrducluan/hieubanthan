# -*- coding: utf-8 -*-
"""HN-NL — khối "Hôm nay nên làm, nên cân nhắc" của trang Hôm nay. Viết TRƯỚC hàm.

Chỉ GHÉP điều đã có: nhịp ý định × ngày cá nhân (KB `thanso_hom_nay`) + 6 việc lớn theo đúng luật chọn ngày của trang
ngày (`hoang_lich._viec_lon`) + quan hệ chi ngày ↔ tuổi. Không điểm số, không câu luận mới, không LLM.
"""
import datetime as dt

import pytest

from app import ngon_ngu
from app.calc import thanso_mo_rong as mr
from app.kb import thanso_v2
from app.luangiai import hoang_lich as hl, hom_nay, nen_lam

SINH = (17, 5, 1990)
NGAY = [dt.date(2026, 11, 1) + dt.timedelta(days=i) for i in range(60)]


def _kq(ngay, sinh=SINH, **kw):
    return hom_nay.the_hom_nay(*sinh, ngay, **kw)["nen_lam"]


def test_khuon_va_nguon():
    for d in NGAY:
        nl = _kq(d)
        assert set(nl) >= {"nen", "can_nhac", "luu_y"}
        for x in nl["nen"] + nl["can_nhac"]:
            assert x["nguon"] in ("than_so", "lich") and x["ten"] and x["loi"] and x["nhan_nguon"]
        ma = [(x["nguon"], x["ma"]) for x in nl["nen"] + nl["can_nhac"]]
        assert len(ma) == len(set(ma)), "một việc không đứng ở cả hai cột"


def test_than_so_dung_nhip_kb():
    for d in NGAY:
        so = mr.ngay_ca_nhan(17, 5, d.year, d.month, d.day)
        nl = _kq(d)
        for cot, nhip in (("nen", "thuan"), ("can_nhac", "can_nhac")):
            for x in nl[cot]:
                if x["nguon"] == "than_so":
                    kb = thanso_v2.y_dinh_theo_ngay(so, x["ma"])
                    assert kb["nhip"] == nhip and x["loi"].startswith(kb["cach_lam"])


def test_lich_dung_luat_trang_ngay_va_khong_nen_khi_xung_tuoi():
    thay_xung = thay_tot = False
    for d in NGAY:
        h = hl.ngay_xem(d, 1990, 5, 17)
        dg = {v["ma"]: v["danh_gia"] for v in h["viec_lon"]}
        xung = (h["tuoi"]["quan_he"] or {}).get("ma") == "xung"
        nl = _kq(d)
        for x in nl["nen"]:
            if x["nguon"] == "lich":
                assert dg[x["ma"]] == "tot" and not xung
                thay_tot = True
        for x in nl["can_nhac"]:
            if x["nguon"] == "lich":
                assert dg[x["ma"]] == "tranh" or (dg[x["ma"]] == "tot" and xung)
                thay_xung = thay_xung or xung
        assert not any(x["nguon"] == "lich" and dg[x["ma"]] == "binh" for x in nl["nen"] + nl["can_nhac"])
    assert thay_tot and thay_xung


def test_khong_tu_noi_nguoc_giua_hai_nguon():
    """Ý định thuận (bắt đầu / đi xa) mà việc lịch tương ứng sách khuyên tránh → dòng Thần số có câu nhắc lịch."""
    thay = False
    for d in NGAY:
        nl = _kq(d)
        tranh = {x["ma"] for x in nl["can_nhac"] if x["nguon"] == "lich"}
        for x in nl["nen"]:
            viec = hom_nay.Y_DINH_VIEC.get(x["ma"]) if x["nguon"] == "than_so" else None
            if viec in tranh:
                assert x.get("kem_lich"), (d, x)
                thay = True
            else:
                assert not x.get("kem_lich")
    assert thay


def test_y_dinh_da_chon_dung_dau_cot():
    d = next(d for d in NGAY if len([x for x in _kq(d)["nen"] if x["nguon"] == "than_so"]) >= 3)
    ma = [x["ma"] for x in _kq(d)["nen"] if x["nguon"] == "than_so"][-1]
    nl = _kq(d, y_dinh=[ma])
    assert nl["nen"][0]["ma"] == ma and nl["nen"][0]["chon"] is True


def test_duoi_16_va_tu_60():
    d = dt.date(2026, 11, 10)
    for dd in NGAY:
        tre = _kq(dd, sinh=(17, 5, 2014))
        assert not any(x["nguon"] == "lich" for x in tre["nen"] + tre["can_nhac"])
        assert not {x["ma"] for x in tre["nen"] + tre["can_nhac"]} & nen_lam.BO_DUOI_16
        cao = _kq(dd, sinh=(17, 5, 1960))
        assert not {x["ma"] for x in cao["nen"] + cao["can_nhac"]} & nen_lam.BO_TU_60
    assert _kq(d)["nen"]


def test_cau_khung_hoang_khong_co_khoi():
    kq = hom_nay.the_hom_nay(*SINH, dt.date(2026, 11, 10), du_dinh="tôi không muốn sống nữa")
    assert kq["ho_tro"] and kq["nen_lam"] is None


def test_khong_tu_doa_khong_phan():
    cam = ("sẽ gặp", "xui", "đại kỵ", "tai hoạ", "chắc chắn", "bạn sẽ")
    for d in NGAY:
        nl = _kq(d)
        chu = " ".join(x["loi"] + " " + (x.get("kem_lich") or "") for x in nl["nen"] + nl["can_nhac"]).lower()
        assert not any(c in chu for c in cam)


def test_ban_anh_khong_con_chu_viet():
    import re
    with ngon_ngu.dung("en"):
        for d in NGAY[:20]:
            nl = _kq(d)
            chu = " ".join(" ".join(str(x.get(k) or "") for k in ("ten", "loi", "kem_lich", "nhan_nguon"))
                           for x in nl["nen"] + nl["can_nhac"]) + nl["luu_y"]
            assert not re.search(r"[àáảãạăâđèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵ]", chu.lower()), chu

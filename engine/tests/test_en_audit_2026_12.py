# -*- coding: utf-8 -*-
"""EN-AUDIT (12/2026): lỗi bắt được khi chạy thử bản tiếng Anh như người xem — khoá để không quay lại."""
import datetime as dt
import json
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.hoidap import en_gloss_ts
from app.luangiai import ban_do_con_so, hoi_en, tarot

EN = Path(__file__).resolve().parents[1] / "app" / "kb" / "data" / "en"
LA = [{"id": "gay_3", "nguoc": False}, {"id": "dai_16", "nguoc": True}, {"id": "tien_hoang_hau", "nguoc": False}]
XEM = dt.date(2026, 12, 26)


def _hoi(cau, la=None):
    with ngon_ngu.dung("en"):
        return tarot.hoi(cau, trai_bai="ba_la_loi_khuyen" if la else None, la=la, ngay_xem=XEM)


@pytest.mark.parametrize("cau", ["What does card 2 mean?", "the second card", "position 2", "2nd card"])
def test_tarot_hoi_la_thu_n(cau):
    r = _hoi(cau, LA)
    assert r["xu_ly"] == "vi_tri" and r["la"] == "dai_16"


@pytest.mark.parametrize("cau,xu_ly", [("What do four aces mean?", "khai_niem"), ("Two Paths spread", "trai_bai"),
                                       ("Does he love me?", "nguoi_khac"), ("Is tarot accurate?", "khai_niem")])
def test_tarot_hoi_cau_web_goi_y(cau, xu_ly):
    assert _hoi(cau)["xu_ly"] == xu_ly


def test_tarot_khong_co_vi_tri_ket_cuc_thi_noi_ro():
    assert _hoi("What does the outcome card say?", LA)["cau_tra_loi"].startswith("This spread does not have the position")


def test_tarot_moi_la_deu_thuan_khong_bia_cho_can_canh():
    la = [{"id": x, "nguoc": False} for x in ("dai_19", "dai_21", "dai_17")]
    with ngon_ngu.dung("en"):
        bc = tarot.bao_cao("ba_la_loi_khuyen", la, cau_hoi="Does my partner hide things from me?", ngay_xem=XEM)
    chu = json.dumps(bc, ensure_ascii=False)
    assert "None of these cards points to trouble" in chu and "Watch out for:" not in bc["chuong"][0]["hop"][0]["noi_dung"]


def test_thanso_net_cang_thang_khong_thanh_viec_nen_lam():
    m = {"loai": "chan_dung", "so": 4, "chan_dung": "Steady.", "diem_mu": ["Stubborn."], "khi_cang_thang": "Shuts down."}
    with ngon_ngu.dung("en"):
        assert "Shuts down" not in "|".join(hoi_en._so_phan(m))


@pytest.mark.parametrize("cau,cum", [("What stage of my life am I in?", "dinh cao"), ("What is my hidden passion?", "dam me an"),
                                     ("What is my main challenge?", "thu thach"), ("Which coming month is good to start?", "khi nao"),
                                     ("What kind of workplace suits me?", "cong viec")])
def test_thanso_hieu_cau_tieng_anh(cau, cum):
    assert cum in en_gloss_ts.gloss(cau, XEM)


def test_ban_do_con_so_thang_viet_bang_chu():
    with ngon_ngu.dung("en"):
        bc = ban_do_con_so.bao_cao(["Daniel James Carter"], 14, 9, 1988, XEM, "tung_phan")
    assert not re.search(r"(?<!\d)\d{1,2}/20\d\d", json.dumps(bc["chuong"], ensure_ascii=False))


# Bản dịch Wilhelm / Baynes (1950) còn bản quyền: cụm đặc trưng của bản ấy không được có trong lời tiếng Anh.
_BAYNES = re.compile(r"it furthers|supreme success|cross(ing)? the great water|perseverance (furthers|brings)|no blame\b.*superior man", re.I)


def test_khong_co_cum_ban_dich_baynes():
    lot = [f"{p.name}: {m.group(0)}" for p in [*EN.glob("*que*.json"), *EN.glob("kinhdich*.json"), *EN.glob("loi/*.json")]
           for m in [_BAYNES.search(p.read_text(encoding="utf-8"))] if m]
    assert not lot, lot

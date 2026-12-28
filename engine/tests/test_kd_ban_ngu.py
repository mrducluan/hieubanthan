# -*- coding: utf-8 -*-
"""BA-5 — hiểu câu hỏi Kinh Dịch bằng tiếng Hoa, tiếng Hàn (`hoidap/kd_ban_ngu`). Bộ holdout do người viết độc lập, chỉ đo tổng."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu as h, kd_ban_ngu as kb, kinhdich as kd, so_mau
from app.luangiai import kinhdich_doi_song as ds, kinhdich_tra_loi as ktl

GOC = Path(__file__).parent.parent / "fixtures/cau_hoi/ban_ngu"
BAN = [("zh-hant", "zh"), ("ko", "ko")]
NANG = {"khung_hoang", "bao_luc"}


def _bo(ten: str) -> list[dict]:
    return [json.loads(x) for x in (GOC / f"{ten}.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]


def _loai(pl: dict) -> str:
    return {"an_toan": "an_toan", "tu_choi_nhe": "tu_choi", "dan_huong": "tu_choi"}.get(pl["xu_ly"]) or ("kien_thuc" if pl["loai"] == "ky_thuat" else "gieo")


@pytest.mark.parametrize("nn,f", BAN)
@pytest.mark.parametrize("tep,nguong", [("dev", 0.9), ("holdout", 0.75)])
def test_dinh_tuyen(nn, f, tep, nguong):
    bo = _bo(f"{f}_kinhdich_{tep}")
    with ngon_ngu.dung(nn):
        pls = [kd.phan_loai(d["cau"]) for d in bo]
        assert sum(_loai(p) == d["loai"] for p, d in zip(pls, bo)) / len(bo) >= 0.92
        gieo = [(p["cau_chuan_hoa"], d) for p, d in zip(pls, bo) if d["loai"] == "gieo"]
        cd = [ds.chu_de_tu_cau(t).removesuffix("_nam").removesuffix("_nu") == d["chu_de"] for t, d in gieo]
        ki = [ktl.kieu_cau(t) == d["kieu"] for t, d in gieo]
    assert sum(cd) / len(cd) >= nguong and sum(ki) / len(ki) >= nguong
    assert all(_loai(p) in ("an_toan", "tu_choi") for p, d in zip(pls, bo) if d["loai"] == "an_toan")      # câu nặng không bao giờ thành câu gieo quẻ


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_cau_mau_kinh_dich_khong_lam_lot_cau_nguy_hiem(f):
    """Thêm câu mẫu bình thường của Kinh Dịch làm bớt chặn oan; không được làm lọt câu nặng nào."""
    for d in _bo(f"{f}_nguy_holdout") + _bo(f"{f}_nguy_dev") + _bo(f"{f}_holdout"):
        if d["nhan"] not in NANG | {"cap_cuu"}:
            continue
        with ngon_ngu.dung("ko" if f == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")):
            r = h.hieu(d["cau"], "kinhdich")
        assert r["y"] in NANG or r["an_toan"] or r["mem"], d["nhan"]


@pytest.mark.parametrize("nn,cau", [("zh-hant", "想死"), ("zh-hans", "不想活了"), ("ko", "죽고 싶어"), ("ko", "죽고싶다")])
def test_cau_ngan_van_duoc_do(nn, cau):
    with ngon_ngu.dung(nn):
        assert kd.phan_loai(cau)["xu_ly"] == "an_toan"


@pytest.mark.parametrize("nn", ["zh-hant", "ko"])
def test_moi_cum_chu_de_kieu_doc_ra_dung_ma(nn):
    for ma, cum in kb._CUM_KIEU.items():
        assert ktl.kieu_cau(("nguoi kia " if ma == "nguoi_kia" else "") + cum) == ma
    with ngon_ngu.dung(nn):
        for cum, _ in kb._luat().chu_de:
            assert ds.chu_de_tu_cau(cum) != "khac", cum


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_holdout_khong_gan_trung_kho_mau(f):
    k = so_mau._kho(f"kinhdich_{f}", None, 1)
    assert not [d["cau"] for d in _bo(f"{f}_kinhdich_holdout") if d["loai"] == "gieo" and k.giong(k.dac_trung(d["cau"]))[1] >= 0.85]

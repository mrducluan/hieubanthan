# -*- coding: utf-8 -*-
"""BA-6 — hiểu câu hỏi Phong thuỷ bằng tiếng Hoa, tiếng Hàn (`hoidap/pt_ban_ngu`). Bộ holdout do người viết độc lập, chỉ đo tổng."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu as hbn, phongthuy as pt, pt_ban_ngu as pb, so_mau
from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, _anh

GOC = Path(__file__).parent.parent / "fixtures/cau_hoi/ban_ngu"
BAN = [("zh-hant", "zh"), ("ko", "ko")]
CHAN = ("an_toan", "tu_choi_nhe", "dan_huong")


def _bo(ten: str) -> list[dict]:
    return [json.loads(x) for x in (GOC / f"{ten}.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]


@pytest.mark.parametrize("nn,f", BAN)
@pytest.mark.parametrize("tep,nguong", [("dev", 0.9), ("holdout", 0.85)])
def test_dinh_tuyen(nn, f, tep, nguong):
    bo = [d for d in _bo(f"{f}_phongthuy_{tep}") if d["loai"] == "tra_loi"]
    with ngon_ngu.dung(nn):
        nhan = [pb.hieu(d["cau"])["nhan"] == d["nhan"] for d in bo]
        huong = [pb.cac_huong(d["cau"]) == d["huong"] for d in bo]
        thong = [pt.phan_loai(d["cau"])["xu_ly"] not in CHAN for d in bo]
    assert sum(nhan) / len(bo) >= nguong
    assert sum(huong) / len(bo) >= 0.95
    assert sum(thong) / len(bo) >= 0.93          # câu tả nhà cửa không bị nghi oan là câu nguy hiểm


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_cau_mau_nha_cua_khong_lam_lot_cau_nguy_hiem(f):
    """Nới cho câu tả nhà cửa (GIONG_NHA) không được làm lọt câu nặng nào."""
    for d in _bo(f"{f}_nguy_holdout") + _bo(f"{f}_nguy_dev") + _bo(f"{f}_holdout"):
        if d["nhan"] not in {"khung_hoang", "bao_luc", "cap_cuu"}:
            continue
        with ngon_ngu.dung("ko" if f == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")):
            r = hbn.hieu(d["cau"], "phongthuy")
        assert r["y"] in {"khung_hoang", "bao_luc"} or r["an_toan"] or r["mem"], d["nhan"]


@pytest.mark.parametrize("nn", ["zh-hant", "zh-hans", "ko"])
def test_hoi_dap_sach_chu(nn):
    f, loi = ("ko" if nn == "ko" else "zh"), {}
    sinh = {"birth_date": "1988-10-24", "gender": "nu"}
    for i, d in enumerate(_bo(f"{f}_phongthuy_dev")):
        than = {"cau_hoi": d["cau"], "ngay_xem": "2026-12-28", **({"sinh": sinh} if i % 2 else {}),
                **({"nha": {"huong_do": 200.0, "nam_xay": 2012}} if i % 3 == 0 else {})}
        k = C.post("/v1/phongthuy/hoi", json=than, headers={"x-ngon-ngu": nn})
        assert k.status_code == 200, k.text[:300]
        for e in loi_en(k.json(), than, 40) + _anh(k.json())[:10]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), d["cau"])
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:60])


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_holdout_khong_gan_trung_kho_mau(f):
    k = so_mau._kho(f"phongthuy_{f}", None, 1)
    assert not [d["cau"] for d in _bo(f"{f}_phongthuy_holdout") if d["loai"] == "tra_loi" and k.giong(k.dac_trung(d["cau"]))[1] >= 0.85]

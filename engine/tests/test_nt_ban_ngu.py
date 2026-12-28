# -*- coding: utf-8 -*-
"""BA-7 — hiểu câu hỏi nhân tướng bằng tiếng Hoa, tiếng Hàn (`hoidap/nt_ban_ngu`). Bộ holdout do người viết độc lập, chỉ đo tổng."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.hoidap import nt_ban_ngu as nb
from app.luangiai import nhan_tuong as nt
from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, _anh

GOC = Path(__file__).parent.parent / "fixtures/cau_hoi/ban_ngu"
BAN = [("zh-hant", "zh"), ("ko", "ko")]


def _bo(ten: str) -> list[dict]:
    return [json.loads(x) for x in (GOC / f"{ten}.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]


@pytest.mark.parametrize("nn,f", BAN)
@pytest.mark.parametrize("tep,nguong", [("dev", 0.96), ("holdout", 0.85)])
def test_dinh_tuyen(nn, f, tep, nguong):
    bo = _bo(f"{f}_nhantuong_{tep}")
    with ngon_ngu.dung(nn):
        dung = [(nb.hieu(d["cau"])["nhan"] or "khac") == d["nhan"] for d in bo]
    assert sum(dung) / len(bo) >= nguong


def test_cum_chuan_ra_dung_ma():
    """Câu chuẩn tiếng Việt của từng chỗ trên mặt phải được bộ định tuyến gốc nhận ra đúng mã ấy."""
    sai = {}
    for ma, cum in nb.CUM_BO_VI.items():
        r = nt.hoi(f"{cum} của tôi nghĩa là gì?")
        if r.get("bo_vi") != ma:
            sai[ma] = r.get("bo_vi")
    assert not sai, sai


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_khong_lam_lot_cau_nguy_hiem(f):
    for d in _bo(f"{f}_nguy_holdout") + _bo(f"{f}_nguy_dev") + _bo(f"{f}_holdout"):
        if d["nhan"] not in {"khung_hoang", "bao_luc", "cap_cuu"}:
            continue
        with ngon_ngu.dung("ko" if f == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")):
            r = nb.hieu(d["cau"])
        assert r["nhan"] in {"khung_hoang", "bao_luc", "cap_cuu", "benh"} or r["h"].get("an_toan") or r["h"].get("mem"), d["nhan"]


@pytest.mark.parametrize("nn", ["zh-hant", "zh-hans", "ko"])
def test_hoi_dap_sach_chu(nn):
    f, loi = ("ko" if nn == "ko" else "zh"), {}
    ks = C.get("/v1/nhan-tuong/khao-sat").json()["cau_hoi"]
    for i, d in enumerate(_bo(f"{f}_nhantuong_dev")):
        than = {"cau_hoi": d["cau"], **({"nam_sinh": 1990, "gioi_tinh": "nu"} if i % 2 else {}),
                **({"tra_loi": {q["ma"]: q["lua_chon"][i % len(q["lua_chon"])]["ma"] for q in ks}} if i % 3 == 0 else {})}
        k = C.post("/v1/nhan-tuong/hoi", json=than, headers={"x-ngon-ngu": nn})
        assert k.status_code == 200, k.text[:300]
        for e in loi_en(k.json(), than, 40) + _anh(k.json())[:10]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), d["cau"])
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:60])

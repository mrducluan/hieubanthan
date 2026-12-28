# -*- coding: utf-8 -*-
"""BA-8 — Chỉ tay cho ba bản /ko, /zh-hant, /zh-hans: thư viện, mọi lựa chọn (vân, cung, đường chỉ, phái phương Tây) và phép đo không lẫn chữ
Việt / chữ Anh, cùng câu và cùng nhóm với bản Việt (ngôn ngữ chỉ đổi chữ); tên vân nặng không hiện lại bằng chữ Hán."""
import re

import pytest

from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, NOI, _anh

# câu trích + tên sách phương Tây giữ nguyên tiếng Anh (nguồn dẫn, trang gắn lang="en")
BO = ("trich", "nguon_hien_thi", "nguon", "tep", "duong")


def _goi(duong, than, nn):
    r = C.post(duong, json=than, headers={"x-ngon-ngu": nn}) if than is not None else C.get(duong, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, (duong, than, r.text[:200])
    return r.json()


def _bo(x, tay):
    if isinstance(x, dict):
        return {k: _bo(v, tay) for k, v in x.items() if not (tay and k in BO)}
    return [_bo(v, tay) for v in x] if isinstance(x, list) else x


def _luot():
    vi, tay = _goi("/v1/chi-tay", None, "vi"), _goi("/v1/chi-tay?phai=tay", None, "vi")
    from app.kb import chi_tay_kb as kb
    ra = [("/v1/chi-tay", None), ("/v1/chi-tay?phai=tay", None)]
    van, D = [v["ma"] for v in vi["van"]], "/v1/chi-tay/doc"
    for ns in ("1988-05-15", "2014-05-15", None):
        t = {"ngay_sinh": ns} if ns else {}
        ra += [(D, {"van": van[i:i + 6], **t}) for i in range(0, len(van), 6)]
        ra += [(D, {"duong": {c["ma"]: l["ma"]}, **t}) for c in vi["duong_chi"]["cau"] for l in c["lua_chon"]]
        ra += [(D, {"cung": {ma: l["ma"]}, **t}) for ma, c in kb.cung_tay().items() for l in c["lua_chon"]]
    ra += [(D, {"phai": "tay", "dang_tay": d["ma"]}) for d in tay["dang_tay"]["lua_chon"]]
    ra += [(D, {"phai": "tay", "go": {g["ma"]: l["ma"]}}) for g in tay["go"]["muc"] for l in tay["go"]["lua_chon"]]
    ra += [(D, {"phai": "tay", "duong": {c["ma"]: l["ma"][len(c["ma"]) + 1:]}}) for d in tay["duong"] for c in d["cau"] for l in c["lua_chon"]]
    return ra


@pytest.mark.parametrize("nn", list(NOI))
def test_moi_lua_chon_sach_chu_va_cung_cau(nn):
    loi = {}
    for duong, than in _luot():
        k, v = _goi(duong, than, nn), _goi(duong, than, "vi")
        tay = "tay" in duong.split("?")[-1] or (than or {}).get("phai") == "tay"
        sach = _bo(k, tay)
        for e in loi_en(sach, than or {}, 40) + _anh(sach)[:20]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), (duong, than))
        ma = lambda x: [(m["ma"], m.get("nhom")) for khoa in ("muc_duong", "muc_cung", "muc", "van") for m in x.get(khoa) or []]
        if ma(k) != ma(v) or k.get("bo_nhom_c") != v.get("bo_nhom_c"):
            loi.setdefault("KHÁC CÂU với bản Việt", (duong, than))
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:60])


@pytest.mark.parametrize("nn", list(NOI))
def test_ten_van_nang_khong_hien_lai_bang_chu_han(nn):
    for m in _goi("/v1/chi-tay", None, nn)["van"]:
        if m["nhom"] == "C" or nn != "ko":
            assert not m["ten_han"], m["ma"]
        assert not re.search(r"剋|克父|克母|色慾|色欲", m["ten"]), m["ten"]

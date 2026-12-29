# -*- coding: utf-8 -*-
"""BA-10b — đo gương mặt / bàn tay trên ảnh mở ở ba bản /ko, /zh-hant, /zh-hans: cùng phép đo với bản Việt, mọi lời trả ra là chữ của chính bản."""
from __future__ import annotations

import json
import re

import pytest

from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, _anh
from tests.test_chi_tay_do import _anh as _anh_tay, _tay
from tests.test_nhan_tuong_do import mau

BA_BAN = ("ko", "zh-hant", "zh-hans")
DAC_TRUNG = {"mui_nho": 0.9, "go_ma_noi": 0.9}


def _goi(duong, than, nn, ma=200):
    r = C.post(duong, json=than, headers={"x-ngon-ngu": nn})
    assert r.status_code == ma, (duong, nn, r.text[:300])
    return r.json()


def _sach(x, than=None):
    assert not loi_en(x, than or {}, 60) + _anh(x), (loi_en(x, than or {}, 5), _anh(x)[:5])


def _so(x):
    return json.dumps([(g["cau"], g["lua_chon"]) for g in x["goi_y"]])


@pytest.mark.parametrize("nn", BA_BAN)
def test_do_mat(nn):
    d = {k: {"x": x, "y": y} for k, (x, y) in mau().items()}
    for ti_le in (0.7, 0.85, 1.0, 1.2):       # đổi tỉ lệ khung = mặt dài / ngắn khác nhau → đủ các hình tướng
        than = {"diem": d, "ti_le": ti_le, "dong_y": True}
        k, vi = _goi("/v1/nhan-tuong/do-mat", than, nn), _goi("/v1/nhan-tuong/do-mat", than, "vi")
        assert _so(k) == _so(vi) and k["so_do"] == vi["so_do"]
        assert k["fuzzy_bridge"]["ngu_hanh_bridges"]["hanh"] == vi["fuzzy_bridge"]["ngu_hanh_bridges"]["hanh"]
        _sach(k, than)
    r = C.post("/v1/nhan-tuong/do-mat", json={"diem": {**d, "chan_toc": {"x": 0.5, "y": 0.95}}, "ti_le": 1.0, "dong_y": True}, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200 or not _anh(r.json()) + loi_en(r.json(), {}, 5)


def _mot(ngon, ngang, tay):
    diem = _anh_tay(_tay(ngon, ngang), tay)
    return {"diem": diem, "ty_le": 0.75, "diem_3d": [[x, y, 0.0] for x, y in diem],
            "duong_chi_goi_y": {m: {"do_ro": 0.8, "do_dai": 0.7, "do_cong": 0.3} for m in ("tam_dao", "tri_dao", "sinh_dao", "dinh_menh", "thai_duong", "vong_co_tay")}}


@pytest.mark.parametrize("nn", BA_BAN)
def test_do_tay(nn):
    ma = set()
    for ngon, ngang in ((1.0, 1.0), (0.8, 1.0), (1.0, 0.8), (0.8, 0.8), (1.2, 1.2), (1.2, 0.8), (0.8, 1.25)):
        mot = {**_mot(ngon, ngang, "phai"), "phai": "hop_nhat", "tay": "phai", "dong_y": True, "ngay_sinh": "1990-05-01"}
        k, vi = _goi("/v1/chi-tay/do-tay", mot, nn), _goi("/v1/chi-tay/do-tay", mot, "vi")
        assert k["hop_le"] == vi["hop_le"] and k["so_do"] == vi["so_do"]
        _sach(k, mot)
        hai = {"dong_y": True, "trai": _mot(1.0, 1.0, "trai"), "phai": _mot(ngon, ngang, "phai"), "ngay_sinh": "1990-05-01"}
        k, vi = _goi("/v1/chi-tay/luan-giai-hai-tay", hai, nn), _goi("/v1/chi-tay/luan-giai-hai-tay", hai, "vi")
        _sach(k, hai)
        ma |= {m for x in (k, vi) for m in re.findall(r'"dang_ban_tay": \{"ma": "(\w+)"', json.dumps(x))}
    assert len(ma) >= 3, ma


@pytest.mark.parametrize("nn", BA_BAN)
def test_kho_uoc_luong_du_o_moi_ngon_ngu(nn):
    from app import ngon_ngu
    from app.calc import tuong_fuzzy as f
    with ngon_ngu.dung(nn):
        kho = f.loi()
    assert set(kho["mat"]) == {"kim", "moc", "thuy", "hoa", "tho"} and set(kho["tay"]) == {"tho", "khi", "hoa", "thuy"}
    _sach(kho)


def test_ban_han_ten_cheiro_khong_dinh_vao_chu_phim():
    """"키로" vừa là tên Cheiro cũ vừa là "bằng phím": đổi tên hàng loạt từng biến "탭 키로" (bằng phím Tab) thành "탭 카이로"."""
    import re
    from pathlib import Path
    goc = Path(__file__).resolve().parents[2]
    for p in [*goc.glob("web/lib/ban/phu/*ko.json"), *goc.glob("engine/app/kb/data/ko/**/*.json")]:
        assert not re.search(r"(삭제|화살표|Esc|엔터|탭) 카이로", p.read_text("utf-8")), p.name

# -*- coding: utf-8 -*-
"""ĐO-4 / ĐO-5 — sổ ý định chung phủ đủ chín bộ phân loại; sổ thực thể đủ trang kiến thức + thuật ngữ, đường dẫn khớp web."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.kb import do_tin, nap, so_thuc_the as stt, y_dinh_chung as kb
from app.main import app

client = TestClient(app)
WEB = Path(__file__).resolve().parents[2] / "web" / "lib" / "chuyen-huong.json"


def _ma_bo_phan_loai() -> dict[str, set[str]]:
    from app.hoidap.mo_dau import DIEU_HOI
    from app.hoidap.tuvi import Y_DINH_KW
    from app.kb import kinhdich_doi_song_kb
    from app.luangiai.co_van_hieu import _VIEC
    from app.luangiai.hom_nay import TU_KHOA_Y_DINH
    from app.luangiai.tarot_cau_hoi import VIEC
    return {
        "kinhdich": set(kinhdich_doi_song_kb.chu_de_tat_ca()), "tuvi": set(Y_DINH_KW),
        "thanso": set(nap.doc("thanso_noi_dau.json")["tru"]), "hom_nay": set(TU_KHOA_Y_DINH),
        "hoi_dap": {x[2] for x in DIEU_HOI}, "tarot": {x[0] for x in VIEC}, "co_van": {x[0] for x in _VIEC},
        "ke_hoach": set(nap.doc("ke_hoach_thang_kb.json")["viec"]), "kymon": set(nap.doc("ky_mon_kb.json")["viec"]),
    }


def test_moi_bo_phan_loai_co_trong_so():
    assert set(_ma_bo_phan_loai()) == set(kb.BO_PHAN_LOAI)


@pytest.mark.parametrize("bo", sorted(kb.BO_PHAN_LOAI))
def test_moi_ma_rieng_anh_xa_va_ma_trong_so_co_that(bo):
    co_that = _ma_bo_phan_loai()[bo]
    trong_so = {m for y in kb.tat_ca().values() for m in (y.get("rieng") or {}).get(bo) or []}
    assert co_that - trong_so == set(), f"{bo}: mã chưa vào sổ"
    assert trong_so - co_that == set(), f"{bo}: sổ trỏ tới mã không có"


@pytest.mark.parametrize("bo", ["hoi_dap", "tarot", "co_van", "ke_hoach", "kymon"])
def test_bo_moi_moi_ma_mot_y_dinh(bo):
    dem: dict[str, int] = {}
    for y in kb.tat_ca().values():
        for m in (y.get("rieng") or {}).get(bo) or []:
            dem[m] = dem.get(m, 0) + 1
    assert all(n == 1 for n in dem.values()), {m: n for m, n in dem.items() if n > 1}


def test_cung_tu_vi_dung_ten_trong_kb():
    cung = set(nap.doc("tuvi_kb.json")["cung"])
    for ma, y in kb.tat_ca().items():
        c = (y.get("rieng") or {}).get("tuvi_cung")
        assert c is None or c in cung, (ma, c)


def test_mot_cau_doi_viec_ve_mot_y_dinh():
    assert {kb.tu_ma_rieng("tarot", "doi_viec"), kb.tu_ma_rieng("co_van", "chuyen_viec"),
            kb.tu_ma_rieng("ke_hoach", "doi_viec"), kb.tu_ma_rieng("kinhdich", "chuyen_viec")} == {"cong_viec"}


def test_so_thuc_the_du_va_duong_khop_web():
    from app.kb import trang
    tt = stt.tat_ca()
    so_trang = sum(1 for t in trang.danh_sach() if t["loai"] in stt.LOAI)
    assert so_trang == len(trang.danh_sach())       # loại trang mới phải vào bảng LOAI
    assert len([t for t in tt.values() if t["loai"] != "thuat_ngu"]) == so_trang
    assert len([t for t in tt.values() if t["loai"] == "thuat_ngu"]) == len(nap.doc("tu_dien.json")["muc"])
    for _, tep, _ in stt.LOAI.values():
        assert tep in do_tin.SO, tep
    if WEB.exists():
        goc_web = set(json.loads(WEB.read_text("utf-8"))["chu_de"].values())
        assert {g for _, _, g in stt.LOAI.values()} <= goc_web


def test_tim_va_api():
    kq = stt.tim("thien co", mon="tuvi", loai="sao")
    assert kq and kq[0]["ma"] == "sao-thien-co" and kq[0]["duong"] == "/tu-vi/chinh-tinh/sao-thien-co"
    r = client.get("/v1/thuc-the", params={"q": "nhật chủ giáp"})
    assert r.status_code == 200 and r.json()["ket_qua"]
    tid = r.json()["ket_qua"][0]["id"]
    assert client.get(f"/v1/thuc-the/{tid}").json()["id"] == tid
    assert client.get("/v1/thuc-the/khong:co:gi").status_code == 404
    r = client.get("/v1/y-dinh/so")
    assert r.status_code == 200 and len(r.json()["y_dinh"]) == len(kb.tat_ca())
    assert r.json()["y_dinh"][0]["ma_rieng"]["tarot"]

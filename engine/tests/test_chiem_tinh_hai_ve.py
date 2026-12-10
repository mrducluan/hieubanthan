"""Quy tắc chủ dự án (2026-12-10): lời luận chiêm tinh không chung chung — mỗi lời nêu rõ cả ĐIỂM TỐT và ĐIỀU NÊN
ĐỂ Ý. Test khoá: KB có đủ hai vế, engine trả đủ hai vế, giai đoạn transit đọc đúng ngày chạm đúng đã tính."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import pytest

from app import ngon_ngu
from app.luangiai import chiem_tinh as ct
from app.luangiai import chiem_tinh_cap_goc as cg
from tests.test_chiem_tinh_noi_bat import cum_cam_chung, tim_cum_cam

_KB = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"


def _chuoi(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for k, v in x.items():
            if not k.startswith("_"):
                yield from _chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v)


def test_moi_kb_chiem_tinh_khong_cum_cam():
    ds = cum_cam_chung()
    for f in sorted(_KB.glob("chiem_tinh*.json")):
        loi = [(c, s[:80]) for s in _chuoi(json.loads(f.read_text("utf-8"))) for c in tim_cum_cam(s, ds)]
        assert not loi, (f.name, loi[:3])


@pytest.mark.parametrize("ten", ["chiem_tinh_cap_goc_kb.json", "en/chiem_tinh_cap_goc_kb.json"])
def test_cap_goc_du_hai_ve(ten):
    d = json.loads((_KB / ten).read_text("utf-8"))
    for cap, nhom in d["cap"].items():
        assert set(nhom) == {"trung", "thuan", "cang"}, cap
        assert nhom["trung"].get("nen_de_y") and nhom["thuan"].get("nen_de_y"), cap
        assert nhom["cang"].get("diem_sang"), cap


@pytest.mark.parametrize("ten", ["chiem_tinh_goc_chieu_kb.json", "en/chiem_tinh_goc_chieu_kb.json"])
def test_loai_goc_chung_du_hai_ve(ten):
    for k, v in json.loads((_KB / ten).read_text("utf-8"))["loai_goc"].items():
        assert v.get("diem_sang") and v.get("nen_de_y"), k


def test_loi_cap_tra_hai_ve_khac_nhau():
    for a, b in ((x.split("|")) for x in cg._kb()["cap"]):
        for loai in ("trung_hop", "tam_hop", "vuong_goc"):
            r = cg.loi_cap(a, b, loai)
            assert r and r["diem_sang"] and r["nen_de_y"] and r["diem_sang"] != r["nen_de_y"], (a, b, loai)


@pytest.mark.parametrize("ten,nhan", [("chiem_tinh_du_bao_kb.json", "Nên để ý"),
                                      ("en/chiem_tinh_du_bao_kb.json", "Watch for")])
def test_moc_tho_qua_nha_co_hai_ve(ten, nhan):
    d = json.loads((_KB / ten).read_text("utf-8"))
    for k in ("moc_nha", "tho_nha"):
        for n, s in d[k].items():
            assert nhan in s, (k, n)


@pytest.mark.parametrize("ten,tot,y", [("chiem_tinh_van_han_kb.json", "Điểm tốt", "Nên để ý"),
                                       ("en/chiem_tinh_van_han_kb.json", "upside", "Watch for")])
def test_chu_ky_doi_co_hai_ve(ten, tot, y):
    for k, v in json.loads((_KB / ten).read_text("utf-8"))["moc_chu_ky_doi"].items():
        assert tot in v["y_nghia"] and y in v["y_nghia"], k


@pytest.mark.parametrize("gio", ["08:30", None])
def test_noi_bat_va_goc_chieu_ra_du_hai_ve(gio):
    r = ct.doc_ban_do_chiem_tinh(ngay_sinh=dt.date(1990, 5, 15), gio_sinh=gio, noi_sinh="ha-noi",
                                 ngay_xem=dt.date(2026, 12, 10))
    for m in r["noi_bat"]["muc"]:
        assert m["diem_sang"] or m["nen_de_y"], m["loai"]
    assert r["goc_chieu"]
    for g in r["goc_chieu"]:
        assert g.get("diem_sang") and g.get("nen_de_y"), (g["diem_1"], g["diem_2"])


# --- Giai đoạn của đợt transit (đọc ngày chạm đúng đã tính, không đổi xếp hạng) ---------------------------------
_HN = dt.date(2026, 12, 10)


def _k(lan, den="2027-06-01", mo_cuoi=False):
    return {"tu_ngay": "2026-01-01", "den_ngay": den, "mo_dau": False, "mo_cuoi": mo_cuoi, "lan_dinh": lan,
            "loai_dinh": "ap_sat_khong_cham" if not lan else ("mot_lan" if len(lan) == 1 else "nhieu_lan")}


@pytest.mark.parametrize("lan,ma", [
    ([], "ap_sat"),
    (["2027-02-01"], "sap_cham"),
    (["2026-12-14"], "dang_cham"),
    (["2026-10-01", "2027-02-01"], "giua"),
    (["2026-05-01", "2026-09-01", "2027-03-01"], "giua"),
    (["2026-05-01"], "tach_ra"),
])
def test_giai_doan(lan, ma):
    g = ct._giai_doan(_k(lan), _HN)
    assert g["ma"] == ma and "{" not in g["loi"]


def test_giai_doan_tach_ra_khong_biet_ngay_ra_thi_im():
    assert ct._giai_doan(_k(["2026-05-01"], mo_cuoi=True), _HN) is None


def test_giai_doan_hai_lan_khong_noi_lan_giua():
    g = ct._giai_doan(_k(["2026-10-01", "2027-02-01"]), _HN)
    assert "giữa" not in g["loi"] and "hai lần" in g["loi"]


def test_transit_noi_bat_co_giai_doan_va_noi_dien_ra_ban_en():
    tok = ngon_ngu.HIEN_TAI.set("en")
    try:
        r = ct.doc_ban_do_chiem_tinh(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi",
                                     ngay_xem=_HN)
    finally:
        ngon_ngu.HIEN_TAI.reset(tok)
    tr = r["van_han"]["transit_noi_bat"]
    assert any(t["giai_doan"] for t in tr) and all(t["noi_dien_ra"] for t in tr)
    for t in tr:
        for s in (t["giai_doan"] or {}).get("loi", ""), t["noi_dien_ra"]["loi"]:
            assert not any(ord(c) > 0x2000 and c not in "–—’" for c in s), s

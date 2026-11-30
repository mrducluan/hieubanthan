# -*- coding: utf-8 -*-
"""Phương án C (2026-11-30) — khối "Các cách đọc" của báo cáo Tử vi + Bát tự đời sống.

Bất biến: thêm khối KHÔNG đổi mức chương, hộp, mã kiểm chứng, cốt lõi; mỗi thẻ có nguồn + mã `ds.*` hợp regex phiếu;
không lặp câu Toàn Thư đã gắn vào hộp; một đường bay một lần trong cả bài và không trùng chương đường bay; thẻ đúng lĩnh
vực chương; câu ghép chỉ ghép nhãn; chỉ bản Việt; báo cáo vẫn dưới ngân sách dung lượng."""
from __future__ import annotations

import datetime as dt
import json
import random
import re

import pytest

from app import ngon_ngu
from app.kb import tuvi_phai_kb
from app.luangiai import battu_cach_doc as bcd
from app.luangiai import battu_doi_song as bt
from app.luangiai import tuvi_cach_doc as tcd
from app.luangiai import tuvi_doi_song as tv

MA_RE = re.compile(r"^ds\.[a-z0-9_]+(\.[a-z0-9_+-]+)+$")
PHAI_RE = re.compile(r"^[a-z0-9_]{2,32}$")
NGAY_XEM = dt.date(2026, 11, 30)


def _mau_tv(n: int, hat: int = 7) -> list[dict]:
    r = random.Random(hat)
    return [{"ngay": dt.date(1950, 1, 1) + dt.timedelta(days=r.randrange(25000)), "ti": r.randrange(12),
             "gioi_tinh": r.choice(["nam", "nu"])} for _ in range(n)]


def _mau_bt(n: int, hat: int = 11) -> list[dict]:
    r = random.Random(hat)
    return [{"lich": dt.datetime(1940, 1, 1) + dt.timedelta(days=r.randrange(30000), hours=r.randrange(24)),
             "gioi_tinh": r.choice(["nam", "nu"])} for _ in range(n)]


def _bo_cach_doc(bc: dict) -> dict:
    return {**bc, "chuong": [{k: v for k, v in c.items() if k != "cach_doc"} for c in bc["chuong"]]}


@pytest.mark.parametrize("sinh", _mau_tv(12), ids=lambda s: f"{s['ngay']}-{s['ti']}")
def test_tuvi_them_khoi_khong_doi_gi_khac(sinh):
    co = tv.lap(sinh, NGAY_XEM)
    khong = tv.lap(sinh, NGAY_XEM, cach_doc=False)
    assert _bo_cach_doc(co) == khong


@pytest.mark.parametrize("sinh", _mau_bt(12), ids=lambda s: s["lich"].isoformat())
def test_battu_them_khoi_khong_doi_gi_khac(sinh):
    co = bt.lap(sinh, NGAY_XEM)
    khong = bt.lap(sinh, NGAY_XEM, cach_doc=False)
    assert _bo_cach_doc(co) == khong


def _the_tv(bc: dict):
    for c in bc["chuong"]:
        for t in (c.get("cach_doc") or {}).get("the", []):
            yield c, t


def test_tuvi_the_hop_le_tren_60_la():
    co_phai = set()
    for sinh in _mau_tv(60):
        bc = tv.lap(sinh, NGAY_XEM)
        assert len(json.dumps(bc, ensure_ascii=False).encode()) < 205_000
        da_sach = {s["han"] for c in bc["chuong"] for h in c.get("hop") or [] for s in h.get("sach") or [] if s.get("han")}
        duong, ma = [], []
        for c, t in _the_tv(bc):
            co_phai.add(t["phai"])
            assert c["ma"] in tcd.CUNG_CHUONG
            assert MA_RE.match(t["ma_mau"]) and len(t["ma_mau"]) <= 60 and t["ma_mau"].startswith(f"ds.{c['ma']}.cd.")
            assert PHAI_RE.match(t["phai_phieu"]) and t["nguon"] and t["loi"] and t["tieu_de"]
            assert t["so_voi_muc"] == tcd.so_voi_muc(t.get("huong"), c.get("muc"))
            if t["phai"] == "sach_xua":
                assert t["sach"]["han"] not in da_sach, "không lặp câu Toàn Thư đã gắn vào hộp"
                da_sach.add(t["sach"]["han"])
            if t["phai"] == "duong_bay":
                duong.append(t["ma_mau"].split(".cd.pt.")[1])
            ma.append(t["ma_mau"])
        assert len(duong) == len(set(duong)), "một đường bay một lần trong cả bài"
        assert len(ma) == len(set(ma))
        bay = next(c for c in bc["chuong"] if c["ma"] == "duong_bay")
        assert "cach_doc" not in bay
    assert co_phai == {"sach_xua", "to_hop", "duong_bay"}


def test_tuvi_the_dung_linh_vuc_chuong():
    for sinh in _mau_tv(30, hat=3):
        bc = tv.lap(sinh, NGAY_XEM)
        for c, t in _the_tv(bc):
            if t["phai"] == "duong_bay":
                cung, hoa, den = t["ma_mau"].split(".cd.pt.")[1].split(".")
                lp = next(x for x in tuvi_phai_kb._luong()["tuong"].values() if x["tu_cung"] == {
                    tcd.slug(k): k for k in tcd.CUNG_CHUONG[c["ma"]]}[cung] and tcd.slug(x["hoa"]) == hoa
                    and tcd.slug(x["den_cung"]) == den)
                assert set(lp["linh_vuc"]) & tcd.LINH_VUC_CHUONG[c["ma"]]


def test_gap_nhau_chi_ghep_nhan():
    a = {"phai": "sach_xua", "huong": "thuan"}
    b = {"phai": "duong_bay", "huong": "thuan"}
    k = {"phai": "to_hop", "huong": "can_chu_y"}
    assert tcd.gap_nhau([a]) is None
    assert tcd.gap_nhau([a, b]) == "Các cách đọc ở đây cùng thấy thuận."
    s = tcd.gap_nhau([a, k])
    assert "Sách xưa thấy thuận" in s and "Tổ hợp sao dặn chú ý" in s and "phép chấm chung" in s
    assert tcd.so_voi_muc("thuan", "thuan") == "cung_chieu"
    assert tcd.so_voi_muc("can_chu_y", "thuan") == "dan_ky_hon"
    assert tcd.so_voi_muc("thuan", "can_chu_dong") == "nhe_hon"
    assert tcd.so_voi_muc("thuan", "can_bang") is None and tcd.so_voi_muc("trung_tinh", "thuan") is None


def test_trung_chau_cung_rong_va_tra_duoc_khi_co(monkeypatch):
    assert tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Dần") is None
    kho = {"tinh_he_cung": [{"ma": "TCC_QL_01", "cung": "Quan Lộc", "chinh_tinh": ["Tham Lang"], "cung_chi": ["Dần", "Thân"],
                             "ten": "Tham Lang ở Dần, Thân, cung Quan Lộc", "y_chinh": "Lời thử.", "linh_vuc": ["cong_viec"],
                             "huong": "trung_tinh", "trang": "tr. 1"}]}
    monkeypatch.setattr(tuvi_phai_kb, "_trung_chau_cung", lambda: kho)
    th = tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Dần")
    assert th and th["ma"] == "TCC_QL_01"
    assert tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Tý") is None
    assert tuvi_phai_kb.tra_trung_chau_cung("Tài Bạch", ["Tham Lang"], "Dần") is None


def test_battu_ba_the_va_gap_nhau_tren_200_la():
    dem = {}
    for sinh in _mau_bt(200):
        bc = bt.lap(sinh, NGAY_XEM)
        cd = next(c for c in bc["chuong"] if c["ma"] == "ngu_hanh")["cach_doc"]
        assert [t["phai"] for t in cd["the"]] == ["can_suc", "thang_sinh", "theo_mua"]
        assert cd["cach_phai"] == {"cach_1": "can_suc", "cach_2": "thang_sinh"}
        for t in cd["the"]:
            assert MA_RE.match(t["ma_mau"]) and t["ma_mau"].startswith("ds.bt.ngu_hanh.cd.") and PHAI_RE.match(t["phai_phieu"])
        tm = cd["the"][2]
        assert tm["trich"]["han"] and tm["trich"]["sach"] == "Cùng Thông Bảo Giám"
        assert sum(c["ma"] == "ngu_hanh" for c in bc["chuong"]) == 1
        assert all("cach_doc" not in c for c in bc["chuong"] if c["ma"] != "ngu_hanh")
        dem[cd["gap_nhau"][:12]] = dem.get(cd["gap_nhau"][:12], 0) + 1
    assert len(dem) >= 2, dem


def test_battu_the_theo_mua_dung_thu_tu_can_cua_sach():
    from app.kb import battu_kb
    ls = bt._la_so({"lich": dt.datetime(1990, 3, 15, 9, 30), "gioi_tinh": "nu"})
    t = bcd.the_theo_mua(ls)
    can = battu_kb.dieu_hau("Kỷ", "Mão")["can"]
    vt = [t["loi"].index(f"{c} (") for c in can]
    assert vt == sorted(vt) and t["trich"]["han"] == battu_kb.dieu_hau("Kỷ", "Mão")["trich"]


def test_ban_anh_khong_co_khoi():
    sinh = _mau_tv(1)[0]
    with ngon_ngu.dung("en"):
        assert not any(c.get("cach_doc") for c in tv.lap(sinh, NGAY_XEM)["chuong"])
        assert not any(c.get("cach_doc") for c in bt.lap(_mau_bt(1)[0], NGAY_XEM)["chuong"])

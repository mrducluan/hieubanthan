# -*- coding: utf-8 -*-
"""CT-NB đợt 3 — khung thời gian của một góc transit: vào / ra sai số, các lần chạm đúng (nghịch hành), ngày giờ VN.
Ý lấy từ PR #495 (đóng), viết lại trên `_lan_di_qua` có sẵn."""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import chiem_tinh_lich as ctl, chiem_tinh_natal as ctn, chiem_tinh_transit as ctt

XEM = dt.date(2026, 12, 10)


def _lech(ma: str, ngay: dt.date, dich: float) -> float:
    lon, _ = ctl.vi_tri_hanh_tinh(ma, dt.datetime(ngay.year, ngay.month, ngay.day, 12))
    return abs(((lon - dich + 180.0) % 360.0) - 180.0)


def test_diem_dat_dung_vi_tri_tho_tinh_giua_vong_nghich_hanh_cho_ba_lan_cham():
    lon, _ = ctl.vi_tri_hanh_tinh("tho_tinh", dt.datetime(2026, 9, 15, 12))
    n = {"thien_the": {"mat_troi": {"kinh_do": lon}}, "truc": None}
    k = ctt.khung_thoi_gian_transit(n, "tho_tinh", "trung_hop", "mat_troi", dt.date(2026, 9, 15))
    assert k["loai_dinh"] == "nhieu_lan" and len(k["lan_dinh"]) == 3
    assert "2026-09-15" in k["lan_dinh"]
    assert k["tu_ngay"] < k["lan_dinh"][0] and k["lan_dinh"][-1] < k["den_ngay"]


def test_bien_vao_ra_dung_sai_so_va_ngay_xem_nam_trong_khung():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi")
    ds = ctt.tinh_transit(n, XEM)["goc_chieu_transit"]
    assert ds
    for g in ds:
        k = ctt.khung_thoi_gian_transit(n, g["transit"], g["loai"], g["natal"], XEM)
        assert k is not None, g
        assert k["tu_ngay"] <= XEM.isoformat() <= k["den_ngay"]
        assert k["lan_dinh"] == sorted(k["lan_dinh"])
        assert all(k["tu_ngay"] <= x <= k["den_ngay"] for x in k["lan_dinh"])
        assert k["loai_dinh"] == ("ap_sat_khong_cham" if not k["lan_dinh"] else
                                  "mot_lan" if len(k["lan_dinh"]) == 1 else "nhieu_lan")


def test_ngoai_sai_so_va_hanh_tinh_nhanh_tra_none():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi")
    assert ctt.khung_thoi_gian_transit(n, "kim_tinh", "trung_hop", "mat_troi", XEM) is None
    lon_tt, _ = ctl.vi_tri_hanh_tinh("tho_tinh", dt.datetime(2026, 12, 10, 12))
    n2 = {"thien_the": {"mat_troi": {"kinh_do": (lon_tt + 30) % 360}}, "truc": None}
    assert ctt.khung_thoi_gian_transit(n2, "tho_tinh", "trung_hop", "mat_troi", XEM) is None
    khong_gio = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), noi_sinh="ha-noi")
    assert ctt.khung_thoi_gian_transit(khong_gio, "tho_tinh", "vuong_goc", "asc", XEM) is None


@pytest.mark.parametrize("ma", ["tho_tinh", "hai_vuong"])
def test_lan_cham_la_ngay_vn_cua_thoi_diem_that(ma):
    lon, _ = ctl.vi_tri_hanh_tinh(ma, dt.datetime(2026, 6, 1, 12))
    n = {"thien_the": {"mat_troi": {"kinh_do": lon}}, "truc": None}
    k = ctt.khung_thoi_gian_transit(n, ma, "trung_hop", "mat_troi", dt.date(2026, 6, 1))
    for x in k["lan_dinh"]:
        d = dt.date.fromisoformat(x)
        assert min(_lech(ma, d + dt.timedelta(days=i), lon) for i in (-1, 0, 1)) < 0.1


# --- Kho transit viết lại (724 mục) ----------------------------------------------------------------------------------
import json as _json
import re as _re
from pathlib import Path as _Path

from app.kb.tuvi_doi_song_kb import tim_cum_cam
from app.luangiai.doi_song_khuon import cum_cam_chung

_KB = _Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
_VIET = _re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", _re.I)
_SEC = ("tong_quan", "nha", "goc_chieu")
# Lời sức khoẻ chỉ ở mức nhịp sinh hoạt: không gắn bộ phận cơ thể / thuốc với một transit (SK-1).
_BO_PHAN = _re.compile(r"tim mạch|xương khớp|huyết áp|tiêu hóa|tiêu hoá|nội tiết|hệ thần kinh|thuốc men|viêm nhiễm|"
                       r"cardiovascular|blood pressure|digestive|hormonal|medication|infection", _re.I)


def _kb(tien: str = "") -> dict:
    return _json.loads((_KB / tien / "chiem_tinh_transit_kb.json").read_text("utf-8"))


def _chuoi(d):
    return [s for sec in _SEC for o in d[sec].values() for s in o.values() if isinstance(s, str)]


def test_kho_transit_du_724_muc_va_hai_ban_cung_khoa():
    vi, en = _kb(), _kb("en")
    assert (len(vi["tong_quan"]), len(vi["nha"]), len(vi["goc_chieu"])) == (10, 120, 594)
    for sec in _SEC:
        assert set(vi[sec]) == set(en[sec])
        for k in vi[sec]:
            assert set(vi[sec][k]) == set(en[sec][k]), (sec, k)
    assert vi["source_id"] and vi["school_id"]


def test_kho_transit_khong_cum_cam_khong_gan_bo_phan_co_the():
    ds = cum_cam_chung()
    loi = [(c, s[:80]) for s in _chuoi(_kb()) for c in tim_cum_cam(s, ds)]
    assert not loi, loi[:5]
    for tien in ("", "en"):
        bad = [s[:80] for s in _chuoi(_kb(tien)) if _BO_PHAN.search(s)]
        assert not bad, bad[:5]
    assert not [s for s in _chuoi(_kb("en")) if _VIET.search(s)]


def test_bai_doc_gan_loi_transit_va_qua_nha():
    from fastapi.testclient import TestClient

    from app.main import app

    c = TestClient(app)
    b = {"ngay_sinh": "1990-05-15", "gio_sinh": "08:30", "noi_sinh": "ha-noi", "kem_cau_noi_dong_tay": False,
         "ngay_xem": "2026-12-10"}
    vh = c.post("/v1/chiem-tinh/ban-do", json=b).json()["van_han"]
    t = vh["transit_noi_bat"][0]
    assert t["top"] and t["doc"] == _kb()["goc_chieu"][f"{t['transit']}:{t['loai']}:{t['natal']}"]
    assert [q["hanh_tinh"] for q in vh["qua_nha"]] == ["moc_tinh", "tho_tinh", "thien_vuong", "hai_vuong", "diem_vuong"]
    assert all(q["doc"] for q in vh["qua_nha"])
    b.pop("gio_sinh")
    assert c.post("/v1/chiem-tinh/ban-do", json=b).json()["van_han"]["qua_nha"] == []


def test_qua_nha_co_ten_mang_cua_nha_ca_hai_ngon_ngu():
    """UI-CT4 ý 4: mỗi dòng "hành tinh chậm đi qua nhà nào" mang tên mảng ngắn của nhà (KB nha_ngan, một nguồn với lịch
    12 tháng) để đọc lướt là hiểu, không phải mở từng dòng."""
    import re
    from fastapi.testclient import TestClient

    from app.main import app

    c = TestClient(app)
    b = {"ngay_sinh": "1990-05-15", "gio_sinh": "08:30", "noi_sinh": "ha-noi", "kem_cau_noi_dong_tay": False,
         "ngay_xem": "2026-12-10"}
    vi = c.post("/v1/chiem-tinh/ban-do", json=b).json()["van_han"]["qua_nha"]
    kb_vi = _json.loads((_KB / "chiem_tinh_nhip_thang_kb.json").read_text("utf-8"))["nha_ngan"]
    assert vi and all(q["nha_ngan"] == kb_vi[str(q["nha"])] for q in vi)
    en = c.post("/v1/chiem-tinh/ban-do", json=b, headers={"x-ngon-ngu": "en"}).json()["van_han"]["qua_nha"]
    assert all(q["nha_ngan"] and not re.search(r"[À-ỹđĐ]", q["nha_ngan"]) for q in en)


def test_giai_doan_co_dong_ngan_khop_kho():
    """UI-CT4 ý 2: mỗi giai đoạn có một dòng tóm tắt (`ngan`) dựng từ cùng số ngày với lời đầy đủ."""
    from app.luangiai import chiem_tinh as ct

    khung = {"lan_dinh": ["2026-04-04", "2026-10-21", "2027-02-02"], "den_ngay": "2028-03-12", "mo_cuoi": False}
    g = ct._giai_doan(khung, dt.date(2026, 12, 10))
    assert g["ma"] == "giua" and g["ngan"] == "Đã qua lần chạm 2/3 · lần tới 02/02/2027"
    assert ct._giai_doan({"lan_dinh": [], "den_ngay": "2028-01-01"}, dt.date(2026, 12, 10))["ngan"]
    for k, v in _kb()["doc_them"]["giai_doan"].items():
        assert k in _kb()["doc_them"]["giai_doan_ngan"], k

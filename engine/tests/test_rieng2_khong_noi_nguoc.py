# -*- coding: utf-8 -*-
"""RIÊNG-2 — bài Luận giải Tử vi không tự nói ngược ở tình duyên, tiền, năm tới; bài của trẻ giữ hộp "Ba việc nên làm".

Các ca dưới đây rút từ lượt đọc thử ngày 24/12/2026 (ba lá số mẫu, không phải người thật)."""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import tuvi_an_sao as az
from app.luangiai import toan_bo
from app.luangiai import tuvi_doi_song as ds

XEM = dt.date(2026, 12, 24)


def _bai(ngay: dt.date, gio: tuple[int, int], gt: str, xem: dt.date = XEM) -> dict:
    sinh = {"ngay": ngay, "ti": az.time_index(*gio), "gioi_tinh": gt, "tz_lich": 7.0}
    return toan_bo.tuvi(sinh, ngay_xem=xem)


@pytest.fixture(scope="module")
def lon() -> dict:
    return _bai(dt.date(1992, 9, 14), (8, 0), "nu")


def _ch(b: dict, ma: str) -> dict:
    return next(c for c in b["chuong"] if c["ma"] == ma)


def test_hon_nhan_thuan_ma_lan_dan_thi_noi_ca_hai_mat(lon):
    tl = {t["ma"]: t for t in _ch(lon, "tinh_cam")["luan_hoi"]["tra_loi"]}
    assert tl["som_muon"]["nhan"] == "lan_dan"          # lá số mẫu: đường tình nhiều khúc quanh
    assert tl["hanh_phuc"]["nhan"] == "hai_mat"         # nên câu "có hạnh phúc không" không còn chỉ nói "là chỗ dựa"
    assert "khúc quanh" in tl["hanh_phuc"]["tra_loi"] and "dựa được" in tl["hanh_phuc"]["tra_loi"]


def test_nam_da_dan_giu_tien_thi_mang_tien_khong_goi_la_nam_thuan(lon):
    vh = _ch(lon, "van_han")
    nam_giu = {h["nam"] for h in vh["hop"] if "yb.sao.khong_kiep_nam_kinh_doanh" in h["ma_mau"]}
    assert 2027 in nam_giu
    tb = _ch(lon, "tien_bac")["luan_hoi"]
    thuan = {x["nam"] for x in tb["dong_mang"] if x["muc"] == "thuan"}
    assert not (thuan & nam_giu)
    assert all("2027" not in c for c in tb["hoa_giai"]["phat_huy"])


def test_loi_cuoi_sau_hai_muoi_tam_khong_toi_nguoi_da_qua_tuoi_ay(lon):
    dg = " ".join(d["loi"] for d in _ch(lon, "tinh_cam")["luan_hoi"]["hoa_giai"]["dan_gian"])
    assert "hai mươi tám" not in dg


def test_cuoi_nam_am_lich_chuong_nam_nay_mo_bang_nam_toi(lon):
    h = _ch(lon, "nam_nay")["hop"][0]
    assert h["ma_mau"].startswith("ds.nam_nay.nam_toi.") and h["nam"] == 2027
    dong = {g["nam"]: g for g in _ch(lon, "van_han")["dong_nam"]}
    assert h["muc"] == dong[2027]["muc"]                # một nguồn với dòng Mười năm tới
    assert "giai đoạn mười năm mới" in h["noi_dung"]    # tuổi mụ 36: đổi đại hạn
    giua_nam = _bai(dt.date(1992, 9, 14), (8, 0), "nu", dt.date(2026, 8, 1))
    assert not any(".nam_toi." in x["ma_mau"] for x in _ch(giua_nam, "nam_nay")["hop"])


def test_hai_chinh_tinh_dong_cung_hop_nen_de_y_noi_ro_hai_net(lon):
    hop = _ch(lon, "tien_bac")["hop"]
    vap = next(h for h in hop if h["ma_mau"] == "ds.tien_bac.thai_duong+tai_bach.sang.vap")
    assert any(h["ma_mau"] == "ds.tien_bac.thai_am+tai_bach.sang.manh" for h in hop)
    assert "nét này đi cùng điểm mạnh nói ở trên" in vap["noi_dung"]
    assert sum("đi cùng điểm mạnh nói ở trên" in (h.get("noi_dung") or "") for h in hop) == 1


def test_noi_hai_net_khong_dung_hop_mot_sao():
    hop = [{"ma_mau": "ds.tien_bac.thai_am+tai_bach.sang.manh", "noi_dung": "a"},
           {"ma_mau": "ds.tien_bac.thai_am+tai_bach.sang.vap", "noi_dung": "b"}]
    ds._noi_hai_net(hop, ["Tài Bạch"])
    assert hop[1]["noi_dung"] == "b"


def test_bai_tre_giu_hop_ba_viec_va_bo_cau_noi_ve_sep():
    b = _bai(dt.date(2014, 7, 9), (10, 15), "nu")
    hop = {h["ma_mau"]: h for h in _ch(b, "loi_khuyen")["hop"]}
    viec = hop["ds.loi_khuyen.tong_hop.ba.khuyen"]
    assert not viec.get("it_lien_quan") and "sếp" not in viec["noi_dung"] and "phương án dự phòng" in viec["noi_dung"]
    assert not hop["ds.loi_khuyen.tong_hop.ba.manh"].get("it_lien_quan")
    assert "đồng nghiệp" not in hop["ds.loi_khuyen.tong_hop.ba.manh"]["noi_dung"]

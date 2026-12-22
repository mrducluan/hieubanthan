# -*- coding: utf-8 -*-
"""DUYET-12 — phần còn lại của Tử vi + Bát tự: lỗi ở cách GHÉP lời (bản đồ của trẻ, câu bù khuyết sai hành, hai câu trái
nhau về cùng một mảng, câu sách dành cho nam, nguồn nội bộ lộ ra API, tên mục gọi "cách đọc truyền thống" là lời sách)."""
from __future__ import annotations

import datetime as dt
import re

import pytest

from app import config
from app.calc import doanh_chu
from app.kb import trang
from app.luangiai import battu_ban_do, doanh_chu_gop_von, doanh_chu_quan_ly, loi_tre, sach_ghi_mon, tuvi_ban_do, tuvi_hai_nguoi

X = dt.date(2026, 11, 10)
TRE = [(dt.date(2016, 6, 3), 5, "nu"), (dt.date(2013, 1, 20), 0, "nam"), (dt.date(2012, 5, 31), 9, "nam"),
       (dt.date(2019, 8, 15), 3, "nam")]
_NGUOI_LON = re.compile(r"tài sản|làm ra tiền|khách hàng|hai người khó chịu|vợ chồng|sự nghiệp")


def _tu_vi(d, ti, gt):
    return tuvi_ban_do.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, d, X)


def _bat_tu(d, ti, gt):
    return battu_ban_do.lap({"lich": dt.datetime(d.year, d.month, d.day, ti * 2), "gioi_tinh": gt, "co_gio": True}, X)


def _hien(o, nam_sinh: int, ra: list[str]) -> list[str]:
    """Chuỗi hiện trên bản đồ, bỏ thuật ngữ và phần của năm / quãng tuổi khi đã đủ 16 tuổi."""
    if isinstance(o, str):
        ra.append(o)
    elif isinstance(o, dict):
        if isinstance(o.get("nam"), int) and o["nam"] - nam_sinh >= config.TUOI_NGUOI_LON:
            return ra
        if max(o.get("tu_tuoi") or 0, o.get("tuoi_tu") or 0) + 9 >= config.TUOI_NGUOI_LON:
            return ra
        for k, v in o.items():
            if k not in ("vi_sao", "can_cu", "trich", "loi_vai_doc"):
                _hien(v, nam_sinh, ra)
    elif isinstance(o, list):
        for v in o:
            _hien(v, nam_sinh, ra)
    return ra


@pytest.mark.parametrize("d,ti,gt", TRE)
@pytest.mark.parametrize("lap", [_tu_vi, _bat_tu])
def test_ban_do_tre_khong_loi_nguoi_lon(lap, d, ti, gt):
    b = lap(d, ti, gt)
    assert b["nguoi_lon"] is False
    sai = [s for s in _hien(b, d.year, []) if loi_tre.con_nguoi_lon(s) or _NGUOI_LON.search(s)]
    assert sai == []


def test_ban_do_nguoi_lon_giu_loi_duong_bay():
    b = _tu_vi(dt.date(1990, 6, 3), 5, "nu")
    cau = [x["cau"] for o in b["o"] for x in o["bay_cung"]]
    assert cau and not any(" truyền " in c for c in cau)           # mẫu "Từ … truyền …" chỉ cho bản đồ của trẻ


def test_ban_do_bat_tu_moi_chu_kia_toi_da_hai_mat():
    for y in range(1970, 2000, 3):
        for o in _bat_tu(dt.date(y, 5, 12), 4, "nam")["o"]:
            theo: dict[str, list[str]] = {}
            for n in o["noi_voi"]:
                theo.setdefault(n["o"], []).append("hop" if n["loai"] == "hop" else "siet")
            assert all(len(v) == len(set(v)) for v in theo.values()), (y, o["ma"], theo)


def _nguoi(ngay, thang, nam, ten):
    return {"ngay": ngay, "thang": thang, "nam": nam, "gioi_tinh": "nam", "ten": ten}


def test_doi_ngu_bu_khuyet_neu_dung_hanh():
    """Câu "người này mạnh hành bạn cần" phải nêu hành MẠNH của chính người ấy, không phải hành mỏng nhất của chủ."""
    n = 0
    for y in range(1960, 1996):
        kq = doanh_chu.ban_do_doi_ngu(_nguoi(4, 7, y, "Chủ"), [_nguoi(9, m, 1990, f"N{m}") for m in range(1, 9)], nam_xem=2026)
        theo = {x["ten"]: x["chi_so"]["hanh_manh"] for x in kq["ma_tran_phoi_hop"]}
        for v in doanh_chu_quan_ly.ke_hoach_30_ngay(kq):
            if v["ma"] == "bu_khuyet":
                n += 1
                assert all(f"{theo[t]}" in v["viec"] for t in v["ai"]), v
    assert n


def test_gop_von_khong_lo_nguon_noi_bo():
    kq = doanh_chu_gop_von.phan_tich([_nguoi(1, 2, 1990, "A"), _nguoi(3, 4, 1988, "B")], 2026)
    assert "nguon" not in kq and "PR #" not in str(kq)


def test_hai_nguoi_khong_goi_mot_mang_vua_ro_nhat_vua_can_de_y():
    dem = 0
    for y in range(1960, 2005):
        vao = [{"hoa": "Lộc", "sao": None, "den_cung": "Phu Thê", "xung_cung": "Quan Lộc"},
               {"hoa": "Kỵ", "sao": None, "den_cung": "Phu Thê", "xung_cung": "Quan Lộc"}]
        kq = tuvi_hai_nguoi.cham_diem({"nam_am": 1990, "gioi_tinh": "nam"}, {"nam_am": y, "gioi_tinh": "nu"}, "nguoi_yeu", vao)
        s = next(t for t in kq["tieu_chi"] if t["ma"] == "tu_vi")["giai_thich"]
        dem += "vừa có chỗ người ấy đỡ được" in s
        assert not ("Chỗ cần để ý là mảng quan hệ đôi lứa" in s and s.count("mảng quan hệ đôi lứa") > 1)
    assert dem


def test_bai_ca_ngay_gio_noi_ve_vo_chi_cho_nam():
    from app.calc import battu
    from app.kb import nap
    muc = nap.doc("battu_ngay_gio.json")["muc"]
    co = {k for k, m in muc.items() if "妻" in (m.get("han") or "") and not m.get("bo")}
    assert co
    thay = 0
    for i in range(0, 720):
        ls = battu.la_so(dt.datetime(1990, 1, 1, 0, 30) + dt.timedelta(hours=2 * i), "nu")
        ra = sach_ghi_mon.battu_ngay_gio(ls, "nu")
        assert not any("妻" in m["han"] for m, _ in ra)
        thay += any("妻" in m["han"] for m, _ in sach_ghi_mon.battu_ngay_gio(ls, "nam"))
    assert thay


def test_trang_tu_hoa_goi_dung_cach_doc_truyen_thong():
    """48 trang tứ hoá: chỉ trang có ý thật trong Toàn Thư mới mang nhãn "Sách xưa nói gì"."""
    la_sach = []
    for t in trang.danh_sach():
        if t["loai"] == "hoa_cung":
            td = [m["tieu_de"] for m in trang.lay("hoa_cung", t["slug"])["muc"]]
            if not any(x.startswith("Cách đọc truyền thống") for x in td):
                la_sach.append(t["slug"])
    assert la_sach == ["hoa-khoa-cung-menh"]


def test_mo_ta_trang_khong_ket_bang_cham_ba_cham():
    assert not [t["slug"] for t in trang.danh_sach() if ".…" in (trang.lay(t["loai"], t["slug"])["mo_ta"] or "")]

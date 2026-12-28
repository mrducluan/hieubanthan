# -*- coding: utf-8 -*-
"""CD-3 — "Chân dung theo nét" (luangiai/chan_dung_net + KB chan_dung_net_kb): mỗi nét phải truy được về CÂU CÓ THẬT của từng cách
xem (không gán nghĩa mới), tỉ lệ hiếm – phổ biến khớp bảng đã đo, phép chọn tất định, người khác nhau nhận bài khác nhau."""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.kb import nap
from app.luangiai import chan_dung_net as net
from app.luangiai import chan_dung_tong_hop as cd
from app.luangiai import doi_song_khuon as kh
from app.main import app

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "scripts"))
C = TestClient(app)
_VI = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)
LA = {"birth_date": "1988-10-24", "birth_time": "08:30", "gender": "nam", "noi_sinh": "ha-noi"}
NGUOI = [("Trần Minh Khang", "1988-10-24", "08:30", "nam"), ("Nguyễn Thu Hà", "1992-03-11", "21:15", "nu"), ("Lê Quốc Bảo", "1979-07-02", "05:40", "nam"),
         ("Phạm Ngọc Lan", "2001-12-19", "13:05", "nu"), ("Võ Hoài An", "1985-05-28", "17:50", "nu"), ("Đỗ Đức Sơn", "1996-08-08", "10:20", "nam"),
         ("Bùi Thanh Trang", "1973-01-30", "02:10", "nu"), ("Hồ Gia Linh", "1999-06-15", "19:45", "nu"), ("Đặng Hữu Quân", "1990-11-05", "07:00", "nam"),
         ("Ngô Kim Yến", "1982-09-21", "15:30", "nu"), ("Vũ Anh Dũng", "1994-02-17", "23:20", "nam"), ("Dương Bảo Vy", "2004-04-04", "12:00", "nu")]


def _bai(ten=None, la=None, nn="vi", **them) -> dict:
    r = C.post("/v1/chan-dung", json={"la_so": la or LA, "ho_ten": ten, "quy_uoc_duong_doi": "tung_phan", "ngay_xem": "2026-12-28", **them}, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture(scope="module")
def ds_bai() -> list[dict]:
    return [_bai(t, {"birth_date": n, "birth_time": g, "gender": gt, "noi_sinh": "ha-noi"}) for t, n, g, gt in NGUOI]


# ------------------------------------------------------------------ KB: bằng chứng có thật
def test_the_la_cum_tu_co_that_trong_kho_goc():
    n = 0
    for goc, theo in net.kb()["_the"].items():
        assert goc in net.LOP_CUA
        for khoa, cac_net in theo.items():
            cau = net.nguon_cau(goc, khoa)
            for x, (truong, cum) in cac_net.items():
                assert x in net.truc_cua(), x
                assert cum.lower() in cau[truong].lower(), (goc, khoa, x, cum)
                n += 1
    assert n >= 250


def test_mot_cau_khong_mang_ca_hai_net_doi_nhau():
    """Trừ câu mà chính kho gốc nói cả hai (Thất Sát ở Mệnh: "xắn tay làm ngay" nhưng "với việc lớn lại hay đắn đo tới lui")."""
    d = net.doi()
    hai = {(goc, khoa) for goc, theo in net.kb()["_the"].items() for khoa, cac_net in theo.items() if any(d[x] in cac_net for x in cac_net)}
    assert hai == {("tuvi.menh", "Thất Sát.sang")}, hai


def test_kho_phu_du_moi_du_kien():
    the = net.kb()["_the"]
    can = [c for c in "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split()]
    assert set(the["battu.nhat_chu"]) == set(can)
    assert set(the["battu.cach"]) == set(nap.doc("battu_doi_song_kb.json")["cach"])
    for g in ("tuvi.menh", "tuvi.thien_di", "tuvi.phuc_duc"):
        assert len(the[g]) == 28, g
    for g in ("chiemtinh.mat_troi", "chiemtinh.mat_trang", "chiemtinh.cung_moc"):
        assert len(the[g]) == 12, g
    for g in ("thanso.duong_doi", "thanso.linh_hon", "thanso.nhan_cach"):
        assert {str(i) for i in range(1, 10)} | {"11", "22", "33"} == set(the[g]), g


def test_bang_ty_le_khop_the():
    """Đổi thẻ bằng chứng mà quên đo lại → câu "cứ 100 người…" sai. Chạy: scripts/chan_dung_net_ty_le.py"""
    from chan_dung_net_ty_le import van_tay_the
    d = net.ty_le()
    assert d["the"] == van_tay_the(net.kb()["_the"]) and d["n"] >= 2000
    for o in d["bang"].values():
        for ds in o.values():
            assert ds == sorted(ds, reverse=True) and all(0 <= x <= 1 for x in ds)


# ------------------------------------------------------------------ phép chọn
def test_chon_tat_dinh_va_khong_dung_chung_cap(ds_bai):
    tc = net.truc_cua()
    for bc in ds_bai:
        k = bc["chan_dung_net"]
        truc = [tc[x["ma"]] for x in k["net"]] + k["hai_mat"]
        assert len(truc) == len(set(truc)) and 1 <= len(k["net"]) <= net.TOI_DA_NET and len(k["hai_mat"]) <= net.TOI_DA_HAI_MAT
        assert 1 <= len(k["cau"]) <= 3
        for x in k["net"]:
            assert x["so_cach"] == len([m for m in x["mon"] if m != "nhantuong"]) and (x["phan_tram"] is None) == (x["so_cach"] < 2)
    assert _bai(*NGUOI[0][:1]) == _bai(*NGUOI[0][:1])


def test_dem_cach_xem_khong_dem_cau():
    """Tử vi có ba cung cùng nhắc một nét vẫn chỉ là MỘT cách xem."""
    khoa = [(g, kh_) for g in ("tuvi.menh", "tuvi.thien_di", "tuvi.phuc_duc") for kh_, n in net.kb()["_the"][g].items() if "dan" in n]
    assert len(khoa) >= 3 and net.dem_mon(khoa)["dan"] == ["tuvi"]


def test_cau_do_hiem_noi_dung_so_do():
    x = {"ma": "thang", "mon": ["battu", "chiemtinh", "thanso"], "ti_le": 0.025}
    assert "khoảng 2 người" in net.cau_do_hiem(x) or "khoảng 3 người" in net.cau_do_hiem(x)
    assert "khá riêng" in net.cau_do_hiem(x)
    assert "nhiều người có" in net.cau_do_hiem({**x, "ti_le": 0.6}) and "khá riêng" not in net.cau_do_hiem({**x, "ti_le": 0.6})
    assert "100" not in net.cau_do_hiem({"ma": "thang", "mon": ["battu"], "ti_le": 0.4})        # một cách xem: không nêu số


def test_nguoi_khac_nhau_nhan_bai_khac_nhau(ds_bai):
    """Bản cũ: 17 người chỉ có 10 tiêu đề mở đầu khác nhau. Nay câu chân dung của 12 người mẫu phải khác nhau gần hết."""
    cau = [" ".join(b["chan_dung_net"]["cau"]) for b in ds_bai]
    assert len(set(cau)) >= 11, cau


# ------------------------------------------------------------------ thiếu dữ kiện
def test_khong_gio_sinh_bo_tuvi_va_cung_moc():
    bc = _bai("Trần Minh Khang", {**LA, "do_tin_gio": "unknown"})
    assert "tuvi" not in [c["ma"] for c in bc["chan_dung_net"]["cach"]] and bc.get("gio_tam")
    lop = [x["ma"] for h in bc["chuong"][1]["hop"] for x in h["lop"]]
    assert not [x for x in lop if x.startswith("tuvi") or x == "chiemtinh.cung_moc"]
    assert any("giờ sinh" in d for d in bc["chuong"][0]["doan"])


def test_khong_ho_ten_va_ten_khong_ra_dau_ra():
    a, b = _bai(None), _bai("Trần Minh Khang")
    goc = lambda bc: {x["ma"] for h in bc["chuong"][1]["hop"] for x in h["lop"]}      # noqa: E731
    assert "thanso.linh_hon" not in goc(a) and {"thanso.linh_hon", "thanso.nhan_cach", "thanso.duong_doi"} <= goc(b)
    assert "Khang" not in json.dumps(b, ensure_ascii=False)


def test_noi_sinh_nuoc_ngoai_va_ngoai_lich_thien_van():
    bc = _bai("Trần Minh Khang", {**LA, "noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose"})
    assert "chiemtinh" in [c["ma"] for c in bc["chan_dung_net"]["cach"]]
    assert cd._natal(dt.date(1905, 3, 1), {"gio_sinh": "08:00", "noi_sinh": "ha-noi"}) is None


def test_tre_va_cao_tuoi():
    tre = _bai("Trần Minh Khang", {**LA, "birth_date": "2014-10-24"})
    ma = [c["ma"] for c in tre["chuong"]]
    assert not set(ma) & {"cong_viec_tien", "tinh_cam_gia_dinh"} and not [c for c in tre["chuong"] if c.get("hai_tra_loi")]
    cao = [c["ma"] for c in _bai("Trần Minh Khang", {**LA, "birth_date": "1955-10-24"})["chuong"]]
    assert "cong_viec_tien" not in cao and "tinh_cam_gia_dinh" in cao


# ------------------------------------------------------------------ lời
def test_giong_van_ca_loat(ds_bai):
    for bc in ds_bai:
        assert kh.kiem_giong_van(bc) == []


def test_kho_loi_du_va_khong_trung():
    k = net.kb()
    assert set(k["net"]) == set(net.truc_cua()) and len(k["net"]) == 12 and set(k["hai_mat"]) == set(k["truc"])
    td = [o[f]["tieu_de"] for o in k["net"].values() for f in ("viec", "nha", "met")] + [o["tieu_de"] for o in k["net"].values()]
    lam = [o[f]["lam"] for o in k["net"].values() for f in ("viec", "nha", "met")] + [o["dung"] for o in k["net"].values()]
    assert len(set(td)) == len(td) and len(set(lam)) == len(lam)
    for ma, (a, b) in k["truc"].items():
        assert {f"{a}>{b}", f"{b}>{a}"} <= set(k["hai_mat"][ma])


def test_loi_net_khong_bi_bo_loc_tuoi_cat_oan():
    """Bài từ 60 tuổi / dưới 16 tuổi bỏ câu nói chuyện đi làm, lứa đôi. Lời nét (trừ chương làm việc) phải dùng được cho cả hai."""
    from app.luangiai import loi_cao_tuoi, loi_tre
    k = net.kb()
    bo = [(o["tieu_de"], o["mo_ta"], o["dung"]) for o in k["net"].values()] + [tuple(o["met"][f] for f in ("tieu_de", "noi_dung", "lam")) for o in k["net"].values()]
    bo += [(o["v21"], k["viec21"], "") for o in k["net"].values()]
    bo += [(q["tieu_de"], q["noi_dung"], o["lam"]) for o in k["hai_mat"].values() for q in (o, *[v for x, v in o.items() if ">" in x])]
    cao = bo + [tuple(o["nha"][f] for f in ("tieu_de", "noi_dung", "lam")) for o in k["net"].values()]
    for ds, loc in ((cao, lambda b: loi_cao_tuoi.ap(b, 70, "cd")), (bo, lambda b: loi_tre.ap(b, 10))):
        for t in ds:
            h = {"loai": "diem_manh", "tieu_de": t[0], "noi_dung": t[1], "huong_xu_ly": t[2], "ma_mau": "ds.x", "can_cu": []}
            ra = loc({"cot_loi": [], "chuong": [{"ma": "khi_met", "tieu_de": "x", "doan": ["a"], "hop": [h]}]})["chuong"][0]["hop"]
            assert ra and (ra[0]["tieu_de"], ra[0]["noi_dung"], ra[0].get("huong_xu_ly") or "") == t, t


def test_ban_anh_sach_va_cung_quyet_dinh(ds_bai):
    for (t, n, g, gt), vi in zip(NGUOI[:6], ds_bai):
        en = _bai(t, {"birth_date": n, "birth_time": g, "gender": gt, "noi_sinh": "ha-noi"}, "en")
        assert [h["ma_mau"] for c in en["chuong"] for h in c["hop"]] == [h["ma_mau"] for c in vi["chuong"] for h in c["hop"]]
        chu = [*en["chan_dung_net"]["cau"], *[x for c in en["chuong"] for x in (c["tieu_de"], *c["doan"], c["cau_tu_soi"])]]
        chu += [x for c in en["chuong"] for h in c["hop"] for x in (h["nhan"], h["tieu_de"], h["noi_dung"], h.get("huong_xu_ly") or "", *(h.get("can_cu") or []))]
        chu += [x[f] for h in en["chuong"][1]["hop"] for x in h["lop"] for f in ("nhan", "tieu", "loi")]
        assert not [x for x in chu if _VI.search(x)], [x for x in chu if _VI.search(x)][:3]
    with ngon_ngu.dung("en"):
        assert net.kb()["mon"]["thanso"] == "Numerology"


def test_phieu_chan_dung_o_giao_thoa_la_con_nguoi():
    """Bấm "Đúng" ở hộp "Khi bạn làm việc" là xác nhận một NÉT, không phải xác nhận mảng công việc thuận hay không."""
    from app.luangiai import giao_thoa as gt
    for ma in ("ds.chan_dung.cong_viec_tien.nhanh", "ds.chan_dung.tinh_cam_gia_dinh.do", "ds.chan_dung.net.nhanh.3"):
        assert gt.phan_tich_ma(ma)["mang"] == "con_nguoi", ma

# -*- coding: utf-8 -*-
"""DUYET-13 — ghép lời ở Chân dung tổng hợp, Điểm giao thoa, thông báo đầu tháng, gợi ý chéo: mỗi lỗi một ca (viết TRƯỚC khi sửa)."""
from __future__ import annotations

import datetime as dt
import json
import re
from collections import Counter
from pathlib import Path

import pytest

from app import ngon_ngu
from app.kb import nap
from app.luangiai import chan_dung_tong_hop as cd
from app.luangiai import giao_thoa as gt
from app.luangiai import goi_y_cheo as gy
from app.luangiai import thang_hai_la_so as thls
from tests.test_nhan_tuong import TL_DAY

GOC = Path(__file__).parents[2]
XEM = dt.date(2026, 11, 6)
PHA = {"khuon_mat": "vuong"}                                     # 1 điểm → hình pha
KIM = {"khuon_mat": "vuong", "sac_tong": "trang_bech"}
_G = json.loads((Path(__file__).parents[1] / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"]
_VI = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)
D = lambda ma: {"ma": ma, "ket_qua": "dung"}          # noqa: E731
C = lambda ma: {"ma": ma, "ket_qua": "chua_dung"}     # noqa: E731


def _sinh(ca: dict) -> tuple[dict, dict]:
    ngay = dt.date.fromisoformat(ca["ngay"])
    gio = min(max(0, ca["ti"] * 2 - 1), 23)
    return ({"ngay": ngay, "ti": ca["ti"], "gioi_tinh": ca["gioi_tinh"]},
            {"lich": dt.datetime.combine(ngay, dt.time(gio, 30)), "gioi_tinh": ca["gioi_tinh"], "gio_ty": "da_ty"})


@pytest.fixture(scope="module")
def bai() -> list[tuple[dict, dict]]:
    """48 bài: không khảo sát · khảo sát đủ · hình pha · hình Kim, chia đều."""
    ra = []
    for i, ca in enumerate(_G[:48]):
        tv, bt = _sinh(ca)
        tl = ({}, TL_DAY, PHA, KIM)[i % 4]
        ra.append((tl, cd.lap(tv, bt, tl, XEM)))
    return ra


def _hop(bc: dict) -> list[dict]:
    return [h for c in bc["chuong"] for h in c.get("hop", [])]


# ------------------------------------------------------------------ Chân dung: quét cả loạt bài
def test_khong_viec_nen_lam_nao_lap_nguyen_trong_mot_bai(bai):
    for _, bc in bai:
        viec = [h["huong_xu_ly"] for h in _hop(bc) if h.get("huong_xu_ly")]
        viec += [h["tieu_de"] for h in _hop(bc) if h["ma_mau"].startswith("ds.chan_dung.loi_khuyen.")]
        lap = [v for v, n in Counter(x.strip().rstrip(".") for x in viec).items() if n > 1]
        assert not lap, lap


def test_so_cach_xem_noi_dung(bai):
    """Câu mở đếm đúng số cách xem đã dùng (không khảo sát, không họ tên vẫn có Thần số từ ngày sinh)."""
    for _, bc in bai:
        n = len(bc["chan_dung_net"]["cach"])
        assert f"ghép {n} cách xem" in bc["chuong"][0]["doan"][0]


def test_khong_ma_noi_bo_va_so_thap_phan_kieu_anh(bai):
    for _, bc in bai:
        cu = [x for h in _hop(bc) for x in h.get("can_cu") or []]
        assert not [x for x in cu if re.search(r"\d\.\d|_[a-z]+", x)], [x for x in cu if re.search(r"\d\.\d|_[a-z]+", x)][:2]


# ------------------------------------------------------------------ Điểm giao thoa
def test_giao_thoa_chi_noi_cung_muc_khi_moi_cach_co_muc():
    h = gt.lap([D("ds.su_nghiep.that_sat.sang.manh"), D("ds.bt.su_nghiep.x.thuan")])["hop"][0]
    assert h["ma_mau"] == "ds.giao_thoa.cong_viec.mon.khong_ro.2" and "muc" not in h
    h = gt.lap([D("ds.su_nghiep.a.thuan"), D("ds.su_nghiep.b.can_chu_dong"), D("ds.bt.su_nghiep.x")])["hop"][0]
    assert ".khong_ro." in h["ma_mau"]                             # hai mức cùng từ một môn: không phải "mỗi cách một mặt"
    h = gt.lap([D("ds.su_nghiep.a.thuan"), D("ds.su_nghiep.b.can_chu_dong"), D("ds.bt.su_nghiep.x.thuan")])["hop"][0]
    assert ".hon_hop." in h["ma_mau"] and h["noi_dung"].count("Tử vi") == 1
    h = gt.lap([D("ds.su_nghiep.a.thuan"), D("ds.bt.su_nghiep.x.thuan")])["hop"][0]
    assert h["ma_mau"] == "ds.giao_thoa.cong_viec.mon.thuan.2"      # đủ mức thì như cũ


def test_giao_thoa_khong_dem_bai_ghep_la_mot_cach():
    kq = gt.lap([D("ds.tien_bac.a.thuan"), D("ds.chan_dung.tien_bac.cung.thuan.2")])
    assert not [h for h in kq["hop"] if ".mon." in h["ma_mau"]]
    kq = gt.lap([D("ds.nam_nay.a.thuan"), D("ds.tgt.nhat_quan.nam.cung.thuan"), D("ds.bt.nam_nay.b.thuan")])
    h = next(h for h in kq["hop"] if ".mon." in h["ma_mau"])
    assert h["ma_mau"].endswith(".2") and "Thời gian tới" not in h["tieu_de"]
    kq = gt.lap([D("ds.chan_dung.tien_bac.cung.thuan.2"), D("ds.su_nghiep.a"), C("ds.tien_bac.b")])
    assert [h for h in kq["hop"] if h["ma_mau"] == "ds.giao_thoa.tien_bac.lech"]      # luật C vẫn dùng


def test_giao_thoa_lech_mot_mon_va_can_cu_khong_in_ma():
    kq = gt.lap([D("ds.bt.tien_bac.a.thuan"), D("ds.bt.su_nghiep.a"), C("ds.bt.tien_bac.b")])
    h = next(h for h in kq["hop"] if h["ma_mau"].endswith(".lech"))
    assert h["noi_dung"].count("Bát tự") == 1 and "1 hộp" in h["noi_dung"]
    kq = gt.lap([D("ds.bt.tien_bac.a.thuan"), D("ds.tien_bac.a.thuan"), D("ds.bt.su_nghiep.c.thuan"), C("ds.tien_bac.b")])
    assert len(kq["hop"]) >= 3
    for h in kq["hop"]:
        assert "ds." not in " ".join(h["can_cu"])
    assert "Tử vi: Tiền bạc — thấy thuận lợi" in kq["hop"][0]["can_cu"][0]


def test_giao_thoa_viec_hon_hop_dung_ca_khi_khong_co_mat_can_luu_y():
    h = gt.lap([D("ds.tien_bac.a.thuan"), D("ds.bt.tien_bac.b.can_bang")])["hop"][0]
    assert h["huong_xu_ly"] == "Theo mặt dè dặt hơn trước; mặt nhẹ hơn thì cứ giữ nhịp như đang làm."


# ------------------------------------------------------------------ thông báo đầu tháng
@pytest.mark.parametrize("nn", ["vi", "en"])
def test_thong_bao_thang_ngan_va_dung_muc_tieu_de(nn):
    muc = Counter()
    with ngon_ngu.dung(nn):
        tom = nap.doc("push_sang_nay.json")["mau"]["thang_hai_cung_tom"]
        for ca in _G[:24]:
            tv, bt = _sinh(ca)
            for ngay in (dt.date(2026, 12, 1), dt.date(2027, 3, 1), dt.date(2027, 6, 1)):
                r = thls.lap(tv["ngay"], ngay, tv["gioi_tinh"], {**tv, "tz_lich": 7.0}, bt)
                if not r:
                    continue
                nd = r["noi_dung"]
                assert len(nd) <= 200, (len(nd), nd)
                assert "Tóm lại" not in nd and "In short" not in nd
                if r["muc"]:
                    muc[r["muc"]] += 1
                    assert nd.startswith(tom[r["muc"]]), (r["tieu_de"], nd)
                if r["muc"] == "can_chu_dong":
                    assert "Dành tháng này" not in nd and "Việc quan trọng nhất tháng" not in nd
                if nn == "en":
                    assert not _VI.search(r["tieu_de"] + nd), nd
    assert len(muc) == 3, muc


def test_hoi_lai_hom_qua_khong_goi_ten_y_dinh_rieng_tu():
    for nn in ("vi", "en"):
        with ngon_ngu.dung(nn):
            h = nap.doc("push_sang_nay.json")["hoi_hom_qua"]
        assert "{ten}" not in h["cau_rieng"] and "{nhip}" in h["cau_rieng"]
    sw = (GOC / "web" / "public" / "sw.js").read_text("utf-8")
    m = re.search(r"Y_DINH_RIENG = \[([^\]]+)\]", sw)
    assert m and {"tinh_cam", "chi_tieu", "gia_dinh"} == set(re.findall(r'"([a-z_]+)"', m.group(1))) and "hoi.cau_rieng" in sw
    # câu trên trang và câu trong thông báo cùng một khuôn
    chu = (GOC / "web" / "lib" / "chu" / "cong-cu.ts").read_text("utf-8")
    assert nap.doc("push_sang_nay.json")["hoi_hom_qua"]["cau"] in chu


# ------------------------------------------------------------------ gợi ý chéo
def test_the_bat_tu_thieu_noi_sinh_moi_them_noi_sinh(monkeypatch):
    h = gy.HoSo(ngay=5, thang=3, nam=1968, gio="08:30", gioi_tinh="nam")
    monkeypatch.setattr(gy, "_bat_tu", lambda _h: {"can": "Giáp", "hanh": "Mộc", "than": None, "thieu": "noi_sinh"})
    t = gy._the_bat_tu(h, 0)
    assert "Thêm nơi sinh" in t["cau"] and "giờ sinh" not in t["cau"] and t["can_them"] == "noi_sinh"
    monkeypatch.setattr(gy, "_bat_tu", lambda _h: {"can": "Giáp", "hanh": "Mộc", "than": None, "thieu": "gio"})
    assert "Thêm giờ sinh" in gy._the_bat_tu(h, 0)["cau"]


def test_the_hop_doi_khong_goi_ban_la_ho():
    """Nét "hợp kiểu người" của KB nói về người số ấy ở ngôi ba ("chờ họ mở lòng") → câu dẫn cũng ở ngôi ba."""
    co_ho = 0
    for d in range(1, 29):
        t = gy._the_hop_doi(gy.HoSo(ngay=d, thang=6, nam=1990), 1)
        if re.search(r"\bhọ\b", t["cau"]):
            co_ho += 1
            assert not re.search(r"\bbạn\b", t["cau"]), t["cau"]
    assert co_ho


def test_link_hop_doi_mang_quan_he_duoc_trang_doc():
    s = (GOC / "web" / "app" / "hop-doi" / "HopDoi.tsx").read_text("utf-8")
    duong = {l["duong"] for y in nap.doc("y_dinh_chung.json")["y_dinh"].values() for l in y.get("lien_ket", []) if "quan_he=" in l.get("duong", "")}
    assert duong and 'get("quan_he")' in s
    for d in duong:
        assert f'ma: "{d.split("quan_he=")[1]}"' in s


# ------------------------------------------------------------------ bản Anh
def test_ban_anh_sach():
    with ngon_ngu.dung("en"):
        for i in (0, 5, 10, 15, 20, 25):
            tv, bt = _sinh(_G[i])
            tl = ({}, PHA, {})[i // 5 % 3]
            bc = cd.lap(tv, bt, tl, XEM)
            chu = [x for c in bc["chuong"] for x in (c["tieu_de"], *c["doan"], c.get("cau_tu_soi") or "")]
            chu += [h.get(k) or "" for h in _hop(bc) for k in ("tieu_de", "noi_dung", "huong_xu_ly")]
            chu += [x for h in _hop(bc) if h["ma_mau"].startswith("ds.chan_dung") for x in h.get("can_cu") or []]
            assert not [x for x in chu if _VI.search(x)], [x for x in chu if _VI.search(x)][:3]

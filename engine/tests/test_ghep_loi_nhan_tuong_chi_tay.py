# -*- coding: utf-8 -*-
"""Lỗi GHÉP LỜI Nhân tướng + Chỉ tay (không phải lỗi KB): nhãn lặp đầu đoạn, tên lưu niên lặp, hộp lặp giữa các chương,
nhãn "Sách:" gắn vào lời biên tập, "nghĩa là: Sách ghi:" ở khuôn SX-C, bài người chưa đủ 16 tuổi (TUOI-16 / CUA-TRE)."""
from __future__ import annotations

import datetime as dt
import random
import re

import pytest

from app import config
from app.calc import nhan_tuong as calc
from app.kb import chi_tay_kb as ctk
from app.kb import nhan_tuong_kb as kb
from app.kb import sach_ghi
from app.luangiai import loi_tre
from app.luangiai import nhan_tuong as nt

X = dt.date(2026, 12, 16)


def _tl(seed: int, ty_le: float = 0.9) -> dict:
    r = random.Random(seed)
    return {c["ma"]: r.choice([x["ma"] for x in c["lua_chon"]]) for c in kb.cau_hoi() if r.random() < ty_le}


BAI = [(nt.bao_cao(_tl(i), nam_sinh=1950 + i, gioi_tinh=("nam", "nu")[i % 2], ngay_xem=X)) for i in range(40)]
_NHAN = re.compile(r"^([^:.;—]{2,40}):\s")


def _chu_dau(s: str) -> str:
    return s.split()[0].lower() if s.split() else ""


# 7 — nhãn lặp ---------------------------------------------------------------------------------------------------------
def test_doan_khong_lap_nhan():
    for bc in BAI:
        for c in bc["chuong"]:
            for d in c["doan"]:
                m = _NHAN.match(d)
                if not m:
                    continue
                m2 = _NHAN.match(d[m.end():])
                assert not (m2 and _chu_dau(m2.group(1)) == _chu_dau(m.group(1))), d


def test_hop_dac_diem_khong_mo_bang_nhan_trung_tieu_de():
    for bc in BAI:
        for c in bc["chuong"]:
            for h in c["hop"]:
                m = _NHAN.match(h["noi_dung"])
                nhan = m and not re.search(r" là |\(", m.group(1))      # vế có "là" / ngoặc là câu có nội dung, không phải nhãn
                assert not (nhan and _chu_dau(m.group(1)) == _chu_dau(h["tieu_de"])), (h["tieu_de"], h["noi_dung"])


# 8 — hộp thiếu tiêu đề rơi về tên ------------------------------------------------------------------------------------------
def test_hop_thieu_tieu_de_dung_ten():
    dd = {**kb.dac_diem()["cam_che"]}
    dd.pop("tieu_de")
    h = nt._hop_tu_dac_diem("cam_che", dd, "con_nguoi", {"cam": "che_doi"})
    assert h["tieu_de"] == dd["ten"]


# 9 — lưu niên ---------------------------------------------------------------------------------------------------------------
def _nam_nay(bc):
    return next(c for c in bc["chuong"] if c["ma"] == "nam_nay")


def test_luu_nien_ten_khong_lap():
    for ns in (1956, 1957, 2011, 1946):
        bc = nt.bao_cao({}, nam_sinh=ns, gioi_tinh="nu", ngay_xem=X)
        c = _nam_nay(bc)
        for s in c["doan"] + [h["noi_dung"] for h in c["hop"]]:
            assert not re.search(r"([A-ZÀ-Ỹ][^—.:;()]{1,30}?) — (vùng )?\1(?![^ .(])", s), s


def test_luu_nien_gop_nam_lien_tiep_cung_vi_tri():
    bc = nt.bao_cao({}, nam_sinh=1982, gioi_tinh="nam", ngay_xem=X)     # tuổi mụ 45 → 46, 47 cùng Quyền
    ba = _nam_nay(bc)["doan"][-1]
    assert ba.count("Quyền") == 1 and "2027–2028" in ba, ba


# 10 — tóm tắt chương khớp hộp -------------------------------------------------------------------------------------------
def test_tom_tat_khop_muc_cua_hop():
    trung_tinh = kb.mau("khong_dau_hieu")
    for bc in BAI:
        for c in bc["chuong"]:
            muc = [h.get("muc") for h in c["hop"] if h.get("muc") in calc.MUC]
            if muc:
                assert c.get("tom_tat") != trung_tinh, (c["ma"], muc)


# 11 — không lặp hộp giữa các chương ------------------------------------------------------------------------------------------
def test_dac_diem_chi_mot_cho():
    for bc in BAI:
        thay: dict[str, str] = {}
        for c in bc["chuong"]:
            if c["ma"] in ("loi_khuyen", "nam_nay", "tuong_va_la_so"):
                continue
            for h in c["hop"]:
                ma = (h.get("ma_mau") or "").rsplit(".", 1)[-1]
                if h.get("ma_mau", "").count(".") == 3 and ma in kb.dac_diem():
                    assert ma not in thay, (ma, thay.get(ma), c["ma"])
                    thay[ma] = c["ma"]
            for d in c["doan"]:
                assert d not in thay, d
                thay[d] = c["ma"]
        td = [h["tieu_de"] for h in bc["cot_loi"]]
        assert len(td) == len(set(td)), td


# 13 — "Sách:" chỉ đứng trước câu trích ---------------------------------------------------------------------------------------
def test_nhan_sach_chi_cho_cau_trich():
    for bc in BAI:
        for c in bc["chuong"]:
            for h in c["hop"]:
                for cc in h.get("can_cu") or []:
                    if cc.startswith("Sách:"):
                        assert "“" in cc or "«" in cc, cc


# 14 — "nghĩa là: Sách ghi:" -----------------------------------------------------------------------------------------------------
def test_sach_ghi_loi_khong_lap_tien_to():
    m = {"han": "此宮低陷", "am": "Thử cung đê hãm", "y": "Sách ghi: gò Khảm trũng thì vất vả.", "nhom": "B",
         "chu_de": "tong_quan", "nguon": "than_tuong_toan_bien", "ham_y": "Nên chú ý giữ sức.", "sat": True}
    for nhom in ("A", "B", "C"):
        s = sach_ghi.loi({**m, "nhom": nhom})
        assert "Sách ghi:" not in s, s
    s = sach_ghi.loi({**m, "sat": False})
    assert "Sách ghi:" not in s and "gò Khảm trũng" in s


def test_sach_ghi_loi_khong_lap_loi_dan():
    m = {"han": "此宮低陷", "am": "Thử cung đê hãm", "y": "Sách ghi: hao sức. Nên khám sức khoẻ định kỳ.", "nhom": "C",
         "chu_de": "suc_ben", "nguon": "than_tuong_toan_bien", "ham_y": "Nên khám sức khoẻ định kỳ.", "sat": True}
    assert sach_ghi.loi(m).count("Nên khám sức khoẻ định kỳ") == 1


def test_chi_tay_khong_nghia_la_sach_ghi():
    r = ctk.doc([x["ma"] for x in ctk.ds_van()], 40, {k: v["lua_chon"][0]["ma"] for k, v in ctk.cung_tay().items()})
    for m in r["muc"] + r["muc_cung"]:
        assert "nghĩa là: Sách ghi" not in m["loi"], m["loi"]


# 15 — TUOI-16 -------------------------------------------------------------------------------------------------------------------
_BO = ("can_cu", "ma_mau", "sach", "nguon", "han", "am")


def _hien(o, ra):
    if isinstance(o, str):
        ra.append(o)
    elif isinstance(o, dict):
        if o.get("it_lien_quan"):
            return
        for k, v in o.items():
            if k not in _BO:
                _hien(v, ra)
    elif isinstance(o, list):
        for v in o:
            _hien(v, ra)


@pytest.mark.parametrize("i", range(6))
def test_nhan_tuong_tre(i):
    ns = dt.date(2013 + i % 3, 3, 10)
    bc = nt.bao_cao(_tl(100 + i, 1.0), nam_sinh=ns, gioi_tinh=("nam", "nu")[i % 2], ngay_xem=X)
    assert bc.get("vai_doc") == "cha_me"
    assert "cong_viec_tien" not in [c["ma"] for c in bc["chuong"]]
    ra: list[str] = []
    _hien({k: v for k, v in bc.items() if k != "sach_ghi"}, ra)
    assert [s for s in ra if loi_tre.con_nguoi_lon(s)] == []
    for n in (bc.get("sach_ghi") or {}).get("nhom", []):
        for m in n["muc"]:
            assert not loi_tre.muc_nguoi_lon(m), m


def test_nhan_tuong_nguoi_lon_giu_chuong():
    bc = nt.bao_cao(_tl(7), nam_sinh=dt.date(1990, 3, 10), gioi_tinh="nam", ngay_xem=X)
    assert "cong_viec_tien" in [c["ma"] for c in bc["chuong"]] and bc.get("vai_doc") != "cha_me"


def test_chi_tay_tre_khong_chuyen_nguoi_lon():
    van = [x["ma"] for x in ctk.ds_van()]
    cung = {k: v["lua_chon"][0]["ma"] for k, v in ctk.cung_tay().items()}
    for j in range(3):
        cung_j = {k: v["lua_chon"][min(j, len(v["lua_chon"]) - 1)]["ma"] for k, v in ctk.cung_tay().items()}
        tre = ctk.doc(van, 12, cung_j)
        for m in tre["muc"] + tre["muc_cung"] + tre["muc_duong"]:
            assert not loi_tre.muc_nguoi_lon(m), m
    lon = ctk.doc(van, 30, cung)
    tre = ctk.doc(van, 12, cung)
    assert len(tre["muc"]) < len(lon["muc"]) and tre["bo_nhom_c"] > lon["bo_nhom_c"]


def test_chi_tay_chu_thich_16():
    import inspect
    assert "chưa đủ 18" not in inspect.getsource(ctk)
    assert config.TUOI_NGUOI_LON == 16

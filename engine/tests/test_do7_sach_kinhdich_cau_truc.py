# -*- coding: utf-8 -*-
"""ĐO-7 / việc 6 — câu sách Kinh Dịch gắn theo CẤU TRÚC quẻ (Hoàng Kim Sách + Tăng San Bốc Dịch).

Khoá từng câu:
  1. câu Hán là chuỗi con kho nguồn, nằm đúng chương ghi kèm (không vượt sang chương sau), không lẫn lời người gõ thời nay;
  2. điều kiện viết đúng từ vựng; mỗi hào trong điều kiện có chữ của nó trong CHÍNH câu Hán (hoặc trong câu dẫn của chương
     ngay trước, khi câu sách nói ngầm) — câu nói hào này thì điều kiện không được xem hào khác;
  3. hào chính của câu là hào chính / phụ của việc theo `dung_than_viec` hoặc hào nguyên, kỵ, cừu của chúng — câu sách xem
     đúng hào mà lời đọc của engine xem (luật rút từ lỗi RS-5: câu sách xem Tử Tôn còn lời đọc xem Phụ Mẫu);
  4. lời Việt theo khuôn: hai sách khớp → "Hai sách cùng ghi", lệch → nói cả hai + "Hệ thống không chọn thay", lời nhắc có việc làm;
  5. engine chọn đúng theo quẻ: hai người hỏi cùng việc, quẻ khác nhau, nhận câu khác nhau; bản Anh cùng số câu, không chữ Việt."""
from __future__ import annotations

import datetime as dt
import json
import random
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.calc import kinhdich as kd, luc_hao as lh, vuong_suy as vs
from app.kb import kinhdich_tra_loi_kb as kbt
from app.kb.sach_ghi import chuan, kiem_loi
from app.luangiai import kinhdich_sach_cau_truc as sct, sach_xua

NGUON = Path(__file__).parent.parent / "fixtures" / "nguon"
_HKS = {t["ten"]: chuan(t["van"]) for t in json.loads((NGUON / "hoang_kim_sach.json").read_text("utf-8"))["thien"]}
_TSBD = chuan("".join(t["van"] for t in json.loads((NGUON / "tang_san_boc_dich.json").read_text("utf-8"))["thien"]))
MUC = kbt._lay("sach_cau_truc", "muc")
DTV = kbt._lay("dung_than_viec")
VIET = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.I)
LOI_CHEN = ("註記", "請讀者", "術家", "學者當", "新增", "野鶴曰", "覺子曰")


def _vi_tri(n: dict) -> tuple[str, int]:
    """(văn của chương, vị trí câu trong đó) — câu phải nằm trong đúng chương."""
    h = chuan(n["han"])
    if n["sach"] == "hks":
        van = _HKS[n["chuong"]]
        return van, van.find(h)
    i = _TSBD.find(chuan(n["chuong"]))
    assert i >= 0, n["chuong"]
    j = _TSBD.find(h, i)
    # ranh giới chương: "…章第N" hoặc đề mục từ chương 100 không có chữ 章 ("蓋造買宅賃宅第一百零六")
    if j < 0 or re.search(r"章第[一二三四五六七八九十百零又]+|第一百[一二三四五六七八九十零]+", _TSBD[i + len(chuan(n["chuong"])):j]):
        return _TSBD, -1
    return _TSBD, j


@pytest.mark.parametrize("ma", sorted(MUC))
def test_cau_la_nguyen_van_trong_dung_chuong(ma):
    m = MUC[ma]
    assert 1 <= len(m["nguon"]) <= 2
    for n in m["nguon"]:
        _, j = _vi_tri(n)
        assert j >= 0, (ma, n["sach"], n["han"])
        assert not any(x in n["han"] for x in LOI_CHEN), (ma, "lời người chú / người gõ")
        assert n["am"].strip() and len(n["han"]) >= 4


@pytest.mark.parametrize("ma", sorted(MUC))
def test_dieu_kien_dung_chu_cua_cau(ma):
    m = MUC[ma]
    assert m["dieu_kien"] and all(sct.hop_le(d) for d in m["dieu_kien"]), m["dieu_kien"]
    can = {x for d in m["dieu_kien"] for x in sct.hao_cua(d)}
    assert can <= set(m["hao"]), (ma, can, m["hao"])
    for n in m["nguon"]:
        van, j = _vi_tri(n)
        truoc = van[max(0, j - 60):j]                     # câu dẫn của chương khi câu sách nói ngầm hào
        for x in can:
            chu = sct.CHU_HAO[x]
            trong_cau = any(c in n["han"] for c in chu)
            assert trong_cau or (m.get("chu_ngam") and any(c in truoc for c in chu)), (ma, n["sach"], x, n["han"])


def _duoc_phep(viec: str) -> set[str]:
    d = DTV[viec]
    ra = {"the", "ung"}
    for k in ("chinh", "phu", "ky"):
        t = d.get(k)
        if t in sct.MA_LT:
            ra.add(sct.MA_LT[t])
            if t not in ("Thế", "Ứng"):
                ra |= {sct.MA_LT[f(t)] for f in (lh.nguyen_than, lh.ky_than, lh.cuu_than)}
    return ra


@pytest.mark.parametrize("ma", sorted(MUC))
def test_hao_chinh_cung_hao_voi_loi_doc(ma):
    m = MUC[ma]
    hc = m["hao_chinh"]
    if hc is None:
        assert all(d in ("luc_hop", "luc_xung") for d in m["dieu_kien"]), ma
        return
    assert hc in {x for d in m["dieu_kien"] for x in sct.hao_cua(d)}, (ma, hc)
    for v in m["viec"]:
        assert v in DTV, v
        assert hc in _duoc_phep(v), (ma, v, hc, DTV[v])


@pytest.mark.parametrize("ma", sorted(MUC))
def test_loi_viet_theo_khuon(ma):
    m = MUC[ma]
    y = m["y"]
    assert y.strip() and not kiem_loi(y), (ma, kiem_loi(y))
    assert m["nghieng"] in ("thuan", "luu_y", "trung")
    qh = m.get("quan_he")
    assert (qh is None) == (len(m["nguon"]) == 1)
    if qh == "khop":
        assert "Hai sách cùng ghi" in y and len({n["sach"] for n in m["nguon"]}) == 2
    if qh == "lech":
        assert "Hai sách nói khác nhau" in y and "Hệ thống không chọn thay" in y
    if m["nghieng"] == "luu_y" and qh != "lech":
        assert "Nên chú ý" in y or "nên" in y.lower(), ma


def test_ban_anh_du_loi_khong_chu_viet():
    with ngon_ngu.dung("en"):
        muc_en = kbt._lay("sach_cau_truc", "muc")
        ten = kbt._lay("sach_cau_truc", "sach")
    assert set(muc_en) == set(MUC)
    for ma, m in muc_en.items():
        assert not VIET.search(m["y"]), ma
        assert all(not n.get("am") for n in m["nguon"])
        assert [n["han"] for n in m["nguon"]] == [n["han"] for n in MUC[ma]["nguon"]]
    assert not any(VIET.search(v) for v in ten.values())


# ------------------------------------------------------------------------------------------------ luật chọn theo quẻ
def _hao(vi, **k):
    return {"vi_tri": vi, "am_duong": "Dương", "dia_chi": "Tý", "ngu_hanh": "Thủy", "luc_than": "Phụ Mẫu",
            "the_ung": None, "dong": False, "tong": "suy", "tuan_khong": False, "nguyet_pha": False, "nhap_mo": False,
            "hoa": None, **k}


def test_dieu_kien_tren_que_dung_tay():
    que = {"quai_ban": {"bat_cung": {"cung_ngu_hanh": "Thủy"}, "hao": []}}
    pt = {"hao": [_hao(1, luc_than="Thê Tài", ngu_hanh="Hỏa", dia_chi="Ngọ", the_ung="Thế", tong="vượng"),
                  _hao(2, luc_than="Tử Tôn", ngu_hanh="Mộc", dia_chi="Dần", dong=True, tong="vượng",
                       hoa={"dia_chi": "Tỵ", "ngu_hanh": "Hỏa", "loai": "hồi đầu sinh"}),
                  _hao(3, luc_than="Huynh Đệ", dia_chi="Hợi"),
                  _hao(4, luc_than="Quan Quỷ", ngu_hanh="Thổ", dia_chi="Tuất", the_ung="Ứng", tuan_khong=True),
                  _hao(5, luc_than="Huynh Đệ", dia_chi="Tý"), _hao(6)]}
    d = lambda x: sct.dung(x, pt, que)   # noqa: E731
    assert d("vuong:tai") and d("vuong:tu") and d("the_la:tai") and d("den_the:tai")
    assert d("hoa:tu>tai")                              # Mộc hoá Hỏa: cung Thủy → Hỏa là Thê Tài
    assert d("dong:tu") and not d("dong:huynh") and d("tinh:huynh") and not d("nhieu_dong:huynh")
    assert d("khong:ung") and not d("khong:the") and d("vang:ung") is False
    assert d("ung_khac_the") is False and d("the_khac_ung") is False   # Hỏa với Thổ: Thế sinh Ứng
    assert d("the_ung_khong") and d("khong_tk:quan") and not d("khong_tk:tai")
    assert d("khong_khac_the:tu") and not d("khong_khac_the:huynh")    # Thủy (Huynh) khắc Hỏa (Thế)
    assert not d("vang:tai") and d("yeu:quan")


def _que(vals, ngay):
    q = kd.khoi_que(vals)
    return q, lh.phan_tich(q, vs.thoi_gian(ngay), "Ứng", ngay)


def test_hai_nguoi_cung_viec_nhan_cau_khac_nhau():
    random.seed(7)
    gap: dict[str, set[tuple]] = {}
    for _ in range(200):
        vals = [random.choice([6, 7, 7, 8, 8, 9]) for _ in range(6)]
        ngay = dt.datetime(2026, 1, 1, 8) + dt.timedelta(days=random.randint(0, 700))
        q, pt = _que(vals, ngay)
        for v in ("kinh_doanh", "tinh_cam", "di_xa", "mat_do"):
            gap.setdefault(v, set()).add(tuple(x.get("ma") for x in sach_xua.kinhdich(v, pt, q)[1:]))
    for v, s in gap.items():
        assert len(s) >= 6, (v, s)                      # nhiều tổ hợp câu khác nhau, không phải một câu chung


def test_moi_cau_deu_co_que_lam_hien():
    random.seed(11)
    da = set()
    for _ in range(800):
        vals = [random.choice([6, 7, 7, 8, 8, 9]) for _ in range(6)]
        ngay = dt.datetime(2026, 1, 1, 8) + dt.timedelta(days=random.randint(0, 700), hours=random.randint(0, 15))
        q, pt = _que(vals, ngay)
        for ma, m in MUC.items():
            if ma not in da and all(sct.dung(x, pt, q) for x in m["dieu_kien"]):
                da.add(ma)
    assert da == set(MUC), set(MUC) - da                 # câu không quẻ nào chạm tới = điều kiện viết sai


def test_toi_da_hai_cau_lech_dung_dau_va_khong_lap_cau_chung():
    random.seed(3)
    for _ in range(300):
        vals = [random.choice([6, 7, 8, 9]) for _ in range(6)]
        q, pt = _que(vals, dt.datetime(2026, 5, 5, 9))
        for v in ("kinh_doanh", "hop_tac", "tien_no", "hon_nhan"):
            r = sach_xua.kinhdich(v, pt, q)
            ct = [x for x in r if x["loai"] == "cau_truc"]
            assert len(ct) <= sct.TOI_DA
            hang = [sct.UU_TIEN.get(x["quan_he"] or "", 2) for x in ct]
            assert hang == sorted(hang)
            assert all(x["han"] not in r[0]["han"] for x in ct)


def test_khong_co_que_thi_chi_cau_chung():
    assert [x["loai"] for x in sach_xua.kinhdich("kinh_doanh")] == ["viec"]
    assert [x["loai"] for x in sach_xua.kinhdich("mat_do")] == ["viec"]
    assert sach_xua.kinhdich("suc_khoe", {"hao": [{}]}, {}) == []


def test_ban_anh_cung_so_cau():
    random.seed(5)
    for _ in range(40):
        vals = [random.choice([6, 7, 8, 9]) for _ in range(6)]
        q, pt = _que(vals, dt.datetime(2026, 3, 3, 9))
        vi = sach_xua.kinhdich("kinh_doanh", pt, q)
        with ngon_ngu.dung("en"):
            en = sach_xua.kinhdich("kinh_doanh", pt, q)
        assert [x["han"] for x in en] == [x["han"] for x in vi]
        assert not any(VIET.search(x["ve"] + x["y"] + x["sach"]) for x in en)


def test_bai_doc_que_qua_api_mang_cau_theo_que():
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    ra = set()
    for vals in ([9, 7, 8, 8, 7, 6], [7, 8, 9, 7, 8, 8], [6, 6, 7, 8, 9, 7], [8, 9, 7, 6, 8, 7]):
        j = c.post("/v1/kinhdich/hoi", json={"cau_hoi": "Tôi mở quán cà phê năm nay có lời không", "chu_de": "kinh_doanh",
                                             "cach_ra_que": "gieo_tay", "gia_tri_hao": vals,
                                             "thoi_diem": "2026-12-15T09:00:00"}).json()
        sx = (j.get("doc_que") or {}).get("sach_xua") or []
        assert sx and sx[0]["loai"] == "viec"
        ra.add(tuple(x.get("ma") for x in sx if x["loai"] == "cau_truc"))
    assert len(ra) >= 2, ra

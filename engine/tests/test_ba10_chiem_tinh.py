# -*- coding: utf-8 -*-
"""BA-10 — Chiêm tinh cho ba bản /ko, /zh-hant, /zh-hans: bản đồ sao, báo cáo 12 tháng, cầu nối, hợp đôi không lẫn chữ Việt / chữ Anh, cùng
cung – nhà – mức với bản Việt; không khoảng trắng / dấu câu kiểu Latin lọt vào giữa câu tiếng Hoa."""
from __future__ import annotations

import json
import random
import re
from pathlib import Path

import pytest

from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, _anh

BA_BAN = ("ko", "zh-hant", "zh-hans")
NOI = {"ko": "gn-1835848", "zh-hant": "gn-1668341", "zh-hans": "gn-1735161"}
XEM = "2026-12-28"
HAN_LOI = re.compile(r"[，。；：、！？」] |[\u4e00-\u9fff] [\u4e00-\u9fff]|[\u4e00-\u9fff][,;:?!]|，，|。。|。，|[\u4e00-\u9fff]\. ")
MA = ("ma", "cung", "cung_ma", "nha", "muc", "nhip", "quan_he", "loai", "chieu", "tu_ngay", "den_ngay", "lan_dinh", "ma_mau", "kinh_do", "sai_so")


def _goi(duong, than, nn):
    r = C.post(f"/v1/chiem-tinh/{duong}", json=than, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, (duong, than, r.text[:300])
    return r.json()


def _chuoi(x):
    if isinstance(x, dict):
        for v in x.values():
            yield from _chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v)
    elif isinstance(x, str):
        yield x


def _ma(x):
    """Chỉ phần MÃ và con số: ngôn ngữ chỉ đổi chữ."""
    if isinstance(x, dict):
        return {k: (v if k in MA and not isinstance(v, (dict, list)) else _ma(v)) for k, v in x.items() if k != "doc" and (k in MA or isinstance(v, (dict, list)))}
    return [_ma(v) for v in x] if isinstance(x, list) else None


def _nguoi(r, nn, i):
    return {"ngay_sinh": f"{r.randint(1945, 2005)}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", "gio_sinh": None if i % 4 == 3 else f"{r.randint(0, 23):02d}:{r.randint(0, 59):02d}",
            "gioi_tinh": ("nam", "nu")[i % 2], "noi_sinh": NOI[nn]}


@pytest.mark.parametrize("nn", BA_BAN)
def test_bai_doc_sach_chu_va_cung_so(nn):
    r, loi = random.Random(10), {}
    for i in range(12):
        ng = _nguoi(r, nn, i)
        for duong in ("ban-do", "du-bao", "cau-noi"):
            than = {**ng, "ngay_xem": XEM}
            k = _goi(duong, than, nn)
            for e in loi_en(k, than, 60) + _anh(k)[:20]:
                loi.setdefault(re.sub(r"\[\d+\]", "[]", e), ng)
            for s in _chuoi(k):
                if (nn != "ko" and HAN_LOI.search(s)) or re.search(r"\{\w*\}|\bNone\b|\.\.|\([가-힣]+/[가-힣]+\)", s):
                    loi.setdefault(s[:120], ng)
            if i < 3 and duong != "cau-noi":
                assert _ma(k) == _ma(_goi(duong, than, "vi")), (duong, ng)
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])


@pytest.mark.parametrize("nn", BA_BAN)
def test_cau_noi_noi_ve_dung_la_so_tu_vi_dang_hien(nn):
    """Trang Tử vi của ba bản mặc định lịch + Hoả Linh phái Trung: mức phía Đông của cầu nối phải bằng mức bài luận trên trang ấy."""
    r = random.Random(3)
    for i in range(3):
        ng = _nguoi(r, nn, i)
        k = _goi("cau-noi", {**ng, "ngay_xem": XEM}, nn)
        bai = C.post("/v1/tuvi/luan-giai", json={"la_so": {"birth_date": ng["ngay_sinh"], "birth_time": ng["gio_sinh"], "gender": ng["gioi_tinh"], "noi_sinh": "nuoc_ngoai",
                     "mui_gio": ng["noi_sinh"], "lich": "trung", "hoa_linh": "trung"}, "ngay_xem": XEM}, headers={"x-ngon-ngu": nn})
        assert bai.status_code == 200, bai.text[:300]
        muc = {c["ma"]: c.get("muc") for c in bai.json()["chuong"]}
        co = {t["ma"]: next(d["muc"] for d in t["dong"] if d["he"] == "tuvi") for t in k["truc"] if t["dong"]}
        for m in ("cong_viec", "tien_bac", "tinh_cam"):
            assert m not in muc or co[m] == muc[m], (ng, m, co, muc)      # từ 60 tuổi bài luận bỏ chương việc (RIÊNG-1)


@pytest.mark.parametrize("nn", BA_BAN)
def test_hop_doi_tre_em_va_loi(nn):
    r = random.Random(4)
    bo = lambda x: {k: v for k, v in x.items() if k != "gioi_tinh"}  # noqa: E731
    a, b = bo(_nguoi(r, nn, 0)), bo(_nguoi(r, nn, 1))
    k = _goi("hop-doi", {"nguoi_a": a, "nguoi_b": b, "dong_y_tu_nguyen": True}, nn)
    assert not loi_en(k, a, 60) + _anh(k)
    assert "điểm" not in json.dumps(k, ensure_ascii=False) and k["khong_cham_diem"] is True
    tre = _goi("ban-do", {**_nguoi(r, nn, 0), "ngay_sinh": "2016-09-19", "ngay_xem": XEM}, nn)
    assert "16" in tre["chuyen_huong_tuoi"]["thong_bao"] and "hanh_tinh" not in tre
    # chưa đồng ý, năm ngoài khoảng, nơi lạ: lời báo cũng là chữ của bản
    for duong, than in (("hop-doi", {"nguoi_a": a, "nguoi_b": b, "dong_y_tu_nguyen": False}), ("ban-do", {**_nguoi(r, nn, 0), "ngay_sinh": "1900-01-01"}),
                        ("ban-do", {**_nguoi(r, nn, 0), "noi_sinh": "gn-1"})):
        x = C.post(f"/v1/chiem-tinh/{duong}", json=than, headers={"x-ngon-ngu": nn})
        assert x.status_code == 422, (duong, x.text[:200])
        d = x.json()["detail"]
        if isinstance(d, str):
            assert not loi_en({"x": d}, {}, 5) + _anh({"x": d}), d


@pytest.mark.parametrize("nn", BA_BAN)
def test_kho_transit_du_muc_dang_hien(nn):
    """BA-10b: mọi mục vận hạn có thể hiện (5 hành tinh chậm × 12 nhà, × 5 góc × 12 điểm gốc) có lời của chính ngôn ngữ, đủ năm
    câu, không trùng câu, không lẫn chữ Việt / Anh. Mục của hành tinh nhanh chưa trang nào hiện nên không cần bản phủ."""
    from app.calc.chiem_tinh_transit import HANH_TINH_NGOAI
    vi, phu = (json.loads((Path(__file__).resolve().parents[1] / "app/kb/data" / t / "chiem_tinh_transit_kb.json").read_text("utf-8")) for t in ("", nn))
    can = {(s, k) for s in ("nha", "goc_chieu") for k in vi[s] if k.split(":")[0] in HANH_TINH_NGOAI}
    assert len(can) == 60 + 300
    assert not [x for x in can if set(phu[x[0]].get(x[1], ())) != set(vi[x[0]][x[1]])]
    cau = [c for s in ("nha", "goc_chieu") for m in phu[s].values() for c in m.values()]
    assert len(cau) == len(set(cau))
    assert not re.search(r"[A-Za-zÀ-ỹ]{3,}", " ".join(cau))
    k = _goi("ban-do", {**_nguoi(random.Random(1), nn, 0), "ngay_xem": XEM}, nn)
    ds = k["van_han"]["transit_noi_bat"] + k["van_han"]["qua_nha"]
    assert ds and all(t["doc"] for t in ds)


def test_cham_dinh_khong_dem_mot_ngay_hai_lan():
    """Góc 0° / 180°: hai phía của điểm gốc là một điểm; trước đây sai số số thực làm mỗi ngày chạm in hai lần ở mọi ngôn ngữ."""
    r = random.Random(7)
    for i in range(6):
        k = _goi("du-bao", {**_nguoi(r, "ko", i), "ngay_xem": XEM}, "vi")
        for c in k["nam_toi"]["cham"]:
            assert len(c["ngay"]) == len(set(c["ngay"])), c


def test_trang_tron_theo_gio_noi_doc():
    from app.calc import chiem_tinh_du_bao as cdb
    import datetime as dt
    vn, han = cdb.tuan_trang(dt.date(2026, 1, 1), 24), cdb.tuan_trang(dt.date(2026, 1, 1), 24, gio_lech=9)
    khac = [(a["ngay"], b["ngay"]) for a, b in zip(vn, han) if a["ngay"] != b["ngay"]]
    assert [a["thoi_diem_utc"] for a in vn] == [b["thoi_diem_utc"] for b in han] and khac
    for a, b in khac:
        assert dt.date.fromisoformat(b) - dt.date.fromisoformat(a) == dt.timedelta(days=1)


@pytest.mark.parametrize("nn", ("vi", "en", *BA_BAN))
def test_hai_nguoi_loi_theo_goc_sat_nhat(nn):
    """Lời từng mặt chọn theo loại góc sát nhất của CHÍNH cặp này; mặt không có góc thì không có lời riêng; không ai có giờ sinh thì không nói Cung Mọc."""
    r, thay = random.Random(8), set()
    bo = lambda x: {k: v for k, v in x.items() if k != "gioi_tinh"}  # noqa: E731
    for i in range(6):
        a, b = bo(_nguoi(r, "ko", 0)), bo(_nguoi(r, "ko", 0))
        if i == 5:
            a["gio_sinh"] = b["gio_sinh"] = None
        k = _goi("hop-doi", {"nguoi_a": a, "nguoi_b": b, "dong_y_tu_nguyen": True}, nn)
        for c in k["cac_chieu_tuong_tac"]:
            assert bool(c["theo_goc"]) == bool(c["goc_chieu"]), c
            thay.add((c["ma"], c["theo_goc"]))
        if i == 5:
            assert "asc_an_tuong_dau" not in [c["ma"] for c in k["cac_chieu_tuong_tac"]]
    assert len({x for x in thay if x[1]}) >= 8      # không còn một bộ lời cho mọi cặp

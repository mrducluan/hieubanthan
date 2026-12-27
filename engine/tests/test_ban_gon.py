# -*- coding: utf-8 -*-
"""ZH-1 — bản thử một ngôn ngữ: kho lời đủ, đúng chữ, không lọt tiếng Việt; bài đọc gọn khớp đúng bộ tính."""
from __future__ import annotations

import datetime as dt
import json
import random
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import tuvi_api
from app.kb import ban_gon as kho
from app.main import app
from app.tuvi_api import TuanTrietInput

C = TestClient(app)
GOC = Path(__file__).resolve().parents[1]
MA = kho.cac_ma()
CUNG = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"]
HAN = re.compile(r"[^\u3400-\u9fff]")
# Khoá mang mã Việt có chủ đích (web dùng để đặt ô / tô màu), không phải chữ cho người đọc.
KHOA_MA = {"ma", "chi_ma", "menh", "hanh_can", "slug"}


def _lam(ngay="1992-09-14", gio="08:00", gt="nu", noi="tw-taipei") -> dict:
    return {"ngay_sinh": ngay, "gio_sinh": gio, "gioi_tinh": gt, "noi_sinh": noi}


def _chu(x, khoa=""):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from _chu(v, k)
    elif isinstance(x, list):
        for v in x:
            yield from _chu(v, khoa)
    elif isinstance(x, str):
        yield khoa, x


@pytest.mark.parametrize("ma", MA)
def test_kho_du_muc(ma):
    s = set(kho.doc(ma, "ten")["chinh_tinh"])
    assert len(s) == 14 and set(kho.muc(ma, "sao")) == s and set(kho.muc(ma, "cung")) == set(CUNG)
    assert set(kho.muc(ma, "sao_cung")) == {f"{a}|{b}" for a in s for b in CUNG}
    assert set(kho.muc(ma, "hoa_cung")) == {f"{h}|{b}" for h in ("Lộc", "Quyền", "Khoa", "Kỵ") for b in CUNG}
    assert set(kho.muc(ma, "thap_than")) == set(kho.doc(ma, "ten")["thap_than"]) - {"Nhật chủ"}
    assert set(kho.muc(ma, "nhat_chu")) == set(kho.doc(ma, "ten")["can"])
    for cum in kho.CUM:
        slug = [v["slug"] for v in kho.muc(ma, cum).values()]
        assert len(set(slug)) == len(slug) and all(re.fullmatch(r"[a-z-]+", x) for x in slug)


def test_ban_thu_khong_qua_60_trang():
    for ma in MA:
        # trang đầu, 2 công cụ, 4 cụm, giới thiệu, riêng tư + trang con
        assert 9 + sum(len(kho.muc(ma, c)) for c in kho.CUM) <= 60


@pytest.mark.parametrize("tep", [t for t in kho.TEP if t not in ("ten", "chung")])
def test_chu_phon_the_dung_luat(tep):
    kiem = kho.doc("zh-hant", "_kiem")
    loi = [f"{k}{d}: {e}" for k, v in kho.muc("zh-hant", tep).items() for d, s in kho.chuoi(v) for e in kho.kiem_chu(s, kiem, d.endswith("/han"))]
    assert not loi, loi[:10]


def test_bo_kiem_bat_duoc_loi():
    k = kho.doc("zh-hant", "_kiem")
    for s in ("这是紫微", "必定發財", "看視頻學命理", "天機star", "天機,太陰"):
        assert kho.kiem_chu(s, k), s
    assert not kho.kiem_chu("天機星在命宮，反應快。", k)


def test_cau_sach_la_chuoi_con_kho_nguon():
    dem = 0
    for cum in kho.CUM:
        for k, v in kho.muc("zh-hant", cum).items():
            if v.get("sach"):
                n = v["sach"]["nguon"]
                p = GOC / ("app/kb/data/tuvi_co_thu.json" if n == "cot_tuy_phu" else f"fixtures/nguon/{n}")
                assert HAN.sub("", v["sach"]["han"]) in HAN.sub("", p.read_text(encoding="utf-8")), k
                dem += 1
    assert dem >= 30


def test_khong_cau_nao_lap_giua_cac_trang():
    thay: dict[str, str] = {}
    for tep in kho.CUM + ("sao_cung", "hoa_cung"):
        for k, v in kho.muc("zh-hant", tep).items():
            for d, s in kho.chuoi(v):
                for c in re.split(r"[。？！]", s):
                    if len(c) >= 14:
                        cho = f"{tep}/{k}{d}"
                        assert c not in thay, (cho, thay[c], c)
                        thay[c] = cho


def test_trang_va_muc_luc():
    ml = C.get("/v1/ban-gon/zh-hant").json()
    assert {k: len(v) for k, v in ml["cum"].items()} == {"sao": 14, "cung": 12, "thap_than": 10, "nhat_chu": 10}
    for cum, ds in ml["cum"].items():
        for m in ds:
            t = C.get(f"/v1/ban-gon/zh-hant/trang/{cum}/{m['slug']}").json()
            assert len(t["muc"]) >= 5 and len(t["hoi_dap"]) == 4 and len(t.get("bang") or []) == {"sao": 12, "cung": 14}.get(cum, 0)
            for k, s in _chu(t):
                assert k in KHOA_MA or not re.search(r"[A-Za-zÀ-ỹ]", s), (cum, m["slug"], k, s)
    assert C.get("/v1/ban-gon/zh-hant/trang/sao/khong-co").status_code == 404
    assert C.get("/v1/ban-gon/vi").status_code == 404 and C.get("/v1/ban-gon/../vi").status_code == 404


@pytest.mark.parametrize("ma,tep", [("../../data", "ten_en"), ("zh-hant/..", "ten"), ("zh-hant", "../../../ngon_ngu"), ("", "sao")])
def test_khong_doc_tep_ngoai_kho(ma, tep):
    with pytest.raises(KeyError):
        kho.doc(ma, tep)
    assert C.get(f"/v1/ban-gon/zh-hant/trang/{tep}/x").status_code == 404


def test_hai_cong_cu_khong_lot_chu_viet_tren_nhieu_la():
    rd = random.Random(20261227)
    noi = [n["ma"] for n in kho.doc("zh-hant", "chung")["noi_sinh"]]
    for i in range(120):
        d = dt.date(1925, 1, 1) + dt.timedelta(days=rd.randrange(36_900))
        v = _lam(d.isoformat(), f"{rd.randrange(24):02d}:{rd.randrange(60):02d}", rd.choice(["nam", "nu"]), rd.choice(noi))
        for mon in ("tu-vi", "bat-tu"):
            r = C.post(f"/v1/ban-gon/zh-hant/{mon}", json=v)
            assert r.status_code == 200, (v, r.text)
            for k, s in _chu(r.json()):
                assert k in KHOA_MA or k == "chi" and mon == "tu-vi" or not re.search(r"[A-Za-zÀ-ỹ{}]", s), (v, k, s)


def test_tu_vi_khop_bo_tinh_chung():
    a = tuvi_api.api_an_sao(TuanTrietInput(birth_date=dt.date(1992, 9, 14), birth_time="08:00", gender="nu", noi_sinh="nuoc_ngoai", mui_gio="tw-taipei", lich="trung", hoa_linh="trung"))
    b = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam()).json()
    ten = kho.doc("zh-hant", "ten")["chinh_tinh"]
    for x, y in zip(a["cung"], b["cung"]):
        assert x["chi"] == y["chi"] and (y["muon"] is not None) == (not x["chinh_tinh"])
        if x["chinh_tinh"]:
            assert [ten[s["ten"]] for s in x["chinh_tinh"]] == [s["ten"] for s in y["sao"]]
    # Lá này: Thiên Lương thủ Mệnh ở Tỵ, năm Nhâm → Thiên Lương hoá Lộc, Vũ Khúc hoá Kỵ.
    if dt.date.today() < dt.date(2027, 2, 6):   # đại hạn 2017–2026 (Phu Thê) → 2027–2036 (Tử Nữ)
        assert [h["slug"] for h in b["han"]] == ["fu-qi", "zi-nv"]
    assert b["chinh"][0]["ten"] == "天梁" and b["menh"] == "Tỵ" and b["am_lich"] == {"nam": 1992, "thang": 8, "ngay": 18, "nhuan": False}


def test_bat_tu_khop_tay():
    b = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam()).json()
    assert [t["can"] + t["chi"] for t in b["tru"]] == ["壬申", "己酉", "癸巳", "丙辰"]
    assert [t["thap_than"] for t in b["tru"]] == ["劫財", "七殺", "日主", "正財"] and b["nhat_chu"]["ten"] == "癸水"
    assert 98 <= sum(h["pt"] for h in b["hanh"]) <= 102


def test_gio_mua_he_dai_loan_duoc_tru():
    # Đài Loan có giờ mùa hè năm 1975 (tháng 4 → 9): 07:20 theo đồng hồ là 06:20 → giờ Mão, không phải giờ Thìn.
    b = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam("1975-07-01", "07:20")).json()
    assert b["tru"][3]["chi"] == "卯" and any("夏令" in g for g in b["ghi_chu"])


def test_loi_theo_nam_khong_noi_nam_nay():
    # Cùng một câu hiện ở thẻ năm nay VÀ thẻ năm sau.
    for tep in ("cung", "thap_than"):
        for k, v in kho.muc("zh-hant", tep).items():
            assert "今年" not in v["tom"]["nam"] and "明年" not in v["tom"]["nam"], k


def test_theo_tuoi():
    nay = dt.date.today()
    tre = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam(f"{nay.year - 8}-03-05")).json()
    an = {c["ma"] for c in tre["cung"] if c["an"]}
    assert {"Phu Thê", "Tử Nữ", "Tài Bạch", "Quan Lộc"} <= an and not tre["nam"] and tre["han"] == [] and "家長" in tre["nguoi"]["loi"]
    assert all("hay" not in s for c in tre["cung"] if c["an"] for s in c["sao"])
    tre_bt = C.post("/v1/ban-gon/zh-hant/bat-tu", json=_lam(f"{nay.year - 8}-03-05")).json()
    assert not tre_bt["nam"] and not tre_bt["noi_bat"] and not tre_bt["van"].get("loi")
    gia = C.post("/v1/ban-gon/zh-hant/tu-vi", json=_lam("1950-03-05")).json()
    assert {c["ma"] for c in gia["cung"] if c["an"]} == {"Quan Lộc"} and len(gia["nam"]) == 2


def test_dau_vao_sai_tra_loi_chu_han():
    for v in (_lam("1890-01-01"), _lam("2999-01-01"), _lam(noi="xx-khong_co")):
        r = C.post("/v1/ban-gon/zh-hant/tu-vi", json=v)
        assert r.status_code == 422 and re.search(r"[\u4e00-\u9fff]", r.json()["detail"])
    assert C.post("/v1/ban-gon/zh-hant/tu-vi", json={**_lam(), "ten": "王"}).status_code == 422


def test_mo_ban_thu_khong_mo_ca_ngon_ngu():
    from app import ngon_ngu
    assert not ngon_ngu.SO["zh-hant"]["mo"]
    assert json.dumps(C.get("/v1/tuvi/la-so-mau", headers={"x-ngon-ngu": "zh-hant"}).json()) == json.dumps(C.get("/v1/tuvi/la-so-mau").json())

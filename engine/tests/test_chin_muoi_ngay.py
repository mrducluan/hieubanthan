# -*- coding: utf-8 -*-
"""90N — thẻ "90 ngày tới" (RULES, tất định): chỉ ghép mức + ngày ĐÃ TÍNH của Tử vi, Bát tự, Chiêm tinh. Viết trước hàm.

Khoá: đoạn / mức của từng hàng trùng đúng hàm tháng của Thời gian tới (một bộ tính); đoạn "hai lá số cùng …" chỉ khi MỌI ngày
trong đoạn cùng mức; không gộp mức với chiêm tinh, không điểm số; thiếu giờ → không đọc hai lá số theo giờ tạm; dưới 16 tuổi
không có chiêm tinh; hai ngôn ngữ cùng cấu trúc."""
from __future__ import annotations

import datetime as dt
import json
import re

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.luangiai import thoi_gian_toi as T
from app.luangiai.ke_hoach_thang import sinh_tu_la_so
from app.main import app
from app.tuvi_api import TuanTrietInput

HN = dt.date(2026, 12, 26)
MAU = [("1992-09-14", "08:00", "nu", {"noi_sinh": "ha-noi"}), ("1988-10-24", "14:20", "nam", {"noi_sinh": "da-nang"}),
       ("1979-03-02", "05:10", "nu", {"noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose"}),
       ("1960-07-19", "21:40", "nam", {"noi_sinh": "can-tho"}), ("2001-01-30", "11:05", "nam", {"noi_sinh": "hai-phong"}),
       ("1944-05-05", "06:20", "nu", {"noi_sinh": "ha-noi"}), ("1948-12-12", "17:00", "nam", {"noi_sinh": "ha-noi"})]
CAM = re.compile(r"chắc chắn|bạn sẽ|đại kỵ|tai hoạ|\d+ ?/ ?100|điểm số|will definitely|doomed", re.I)
VIET = re.compile(r"[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]")


def _than(ns, gio, gt, them, **k):
    return {"ngay_sinh": ns, "gioi_tinh": gt, "ngay_xem": HN.isoformat(),
            "la_so": {"birth_date": ns, "birth_time": gio, "gender": gt, **them, **k}}


def _goi(than, nn="vi"):
    r = TestClient(app).post("/v1/thoi-gian-toi/90-ngay", json=than, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, r.text
    return r.json()


@pytest.mark.parametrize("m", MAU, ids=[x[0] for x in MAU])
def test_hang_phu_kin_90_ngay_va_mot_bo_tinh(m):
    kq = _goi(_than(*m))
    tu, den = HN, HN + dt.timedelta(days=89)
    assert (kq["tu"], kq["den"], kq["so_ngay"]) == (tu.isoformat(), den.isoformat(), 90)
    s = sinh_tu_la_so(TuanTrietInput(**_than(*m)["la_so"]))
    goc = {"tuvi": T._tv_thang(s["tv_sinh"], HN, 2, None), "battu": T._bt_thang(s["bt_sinh"], HN, 5)}
    assert [d["ma"] for d in kq["hang"]] == ["tuvi", "battu"]
    muc = {}
    for h in kq["hang"]:
        assert h["doan"][0]["tu"] == kq["tu"] and h["doan"][-1]["den"] == kq["den"]
        for a, b in zip(h["doan"], h["doan"][1:]):
            assert dt.date.fromisoformat(a["den"]) + dt.timedelta(days=1) == dt.date.fromisoformat(b["tu"])
        for i in range(90):
            ng = (tu + dt.timedelta(days=i)).isoformat()
            o = next(d for d in h["doan"] if d["tu"] <= ng <= d["den"])
            assert o["muc"] == next(x["muc"] for x in goc[h["ma"]] if x["tu"] <= ng <= x["den"])
            muc.setdefault(ng, {})[h["ma"]] = o["muc"]
    KIEU = {("thuan", "thuan"): "cung_thuan", ("can_chu_dong", "can_chu_dong"): "cung_cham",
            ("thuan", "can_chu_dong"): "khac", ("can_chu_dong", "thuan"): "khac",
            ("thuan", "can_bang"): "mot_thuan", ("can_bang", "thuan"): "mot_thuan",
            ("can_chu_dong", "can_bang"): "mot_cham", ("can_bang", "can_chu_dong"): "mot_cham"}
    for d in kq["dang_de_y"]:
        so = (dt.date.fromisoformat(d["den"]) - dt.date.fromisoformat(d["tu"])).days + 1
        assert so >= 5 and d["viec"]
        assert {KIEU.get((v["tuvi"], v["battu"])) for k, v in muc.items() if d["tu"] <= k <= d["den"]} == {d["kieu"]}
        assert all(d["tu"] <= x["ngay"] <= d["den"] for x in d["moc"])
    ds = [d["kieu"] for d in kq["dang_de_y"]]
    for mot, cung in (("mot_thuan", "cung_thuan"), ("mot_cham", "cung_cham")):      # chỉ nêu khi không có quãng "cùng"
        assert ds.count(mot) <= (0 if cung in ds else 1)
    assert [d["tu"] for d in kq["dang_de_y"]] == sorted(d["tu"] for d in kq["dang_de_y"])


@pytest.mark.parametrize("m", MAU, ids=[x[0] for x in MAU])
def test_moc_chiem_tinh_dung_bao_cao(m):
    than = _than(*m)
    kq = _goi(than)
    noi = m[3].get("mui_gio") or m[3]["noi_sinh"]
    db = TestClient(app).post("/v1/chiem-tinh/du-bao", json={"ngay_sinh": m[0], "gio_sinh": m[1], "noi_sinh": noi, "ngay_xem": HN.isoformat()}).json()
    co = {(c["transit"], c["natal"], c["loai"], n) for c in db["nam_toi"]["cham"] for n in c["ngay"]}
    assert all((x["transit"], x["natal"], x["loai"], x["ngay"]) in co for x in kq["moc"])
    assert all(kq["tu"] <= x["ngay"] <= kq["den"] and x["loi"] and x["huong"] in ("em", "cang", "hoi_tu") for x in kq["moc"])
    khoa = [(x["transit"], x["natal"], x["loai"], x["ngay"]) for x in kq["moc"]]
    assert len(khoa) == len(set(khoa)) and [k[3] for k in khoa] == sorted(k[3] for k in khoa)


def test_thieu_gio_khong_doc_theo_gio_tam():
    kq = _goi(_than(*MAU[0], do_tin_gio="unknown"))
    assert kq["hang"] == [] and kq["dang_de_y"] == [] and "gio_sinh" in kq["thieu"]
    assert not {x["natal"] for x in kq["moc"]} & {"asc", "mc", "mat_trang"}
    assert kq["tom"]


def test_khong_co_la_so_tra_422_loi_theo_ngon_ngu():
    r = TestClient(app).post("/v1/thoi-gian-toi/90-ngay", json={"ngay_sinh": "1992-09-14"})
    assert r.status_code == 422


def test_duoi_16_khong_chiem_tinh():
    kq = _goi(_than("2015-05-10", "09:00", "nam", {"noi_sinh": "ha-noi"}))
    assert kq["moc"] == [] and kq["vai_doc"] == "cha_me" and len(kq["hang"]) == 2


def test_mui_gio_iana_khong_toa_do_thi_bo_chiem_tinh():
    kq = _goi(_than("1992-09-14", "08:00", "nu", {"noi_sinh": "nuoc_ngoai", "mui_gio": "America/Los_Angeles"}))
    assert kq["moc"] == [] and "noi_sinh" in kq["thieu"] and len(kq["hang"]) == 2


@pytest.mark.parametrize("m", MAU, ids=[x[0] for x in MAU])
def test_hai_ngon_ngu_cung_cau_truc_va_khong_phan(m):
    vi, en = _goi(_than(*m)), _goi(_than(*m), "en")
    for k in ("tu", "den", "thieu"):
        assert vi[k] == en[k]
    rut = lambda q: ([(h["ma"], [(d["tu"], d["den"], d["muc"], bool(d["y"]), bool(d["viec"])) for d in h["doan"]]) for h in q["hang"]],  # noqa: E731
                     [(d["kieu"], d["tu"], d["den"]) for d in q["dang_de_y"]], [(x["ngay"], x["natal"]) for x in q["moc"]])
    assert rut(vi) == rut(en)
    assert not VIET.search(json.dumps(en, ensure_ascii=False))
    assert not CAM.search(json.dumps([vi, en], ensure_ascii=False))
    with ngon_ngu.dung("vi"):
        assert m[0] not in json.dumps(vi)          # không trả lại ngày sinh


@pytest.mark.parametrize("m", MAU, ids=[x[0] for x in MAU])
def test_loi_tu_vi_khong_noi_nguoc_muc(m):
    for d in _goi(_than(*m))["hang"][0]["doan"]:
        assert d["muc"] == "can_bang" or "đều nhịp" not in (d["y"] or ""), d


def test_tu_60_tuoi_khong_loi_cong_viec():
    from app.luangiai import loi_cao_tuoi
    kq = _goi(_than(*MAU[3]))
    ds = [d.get(t) for t in ("y", "viec") for h in kq["hang"] for d in h["doan"]] + [d["viec"] for d in kq["dang_de_y"]]
    assert not [x for x in ds if x and loi_cao_tuoi.con_viec(x)]

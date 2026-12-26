# -*- coding: utf-8 -*-
"""NLTV — "Nhìn lại những năm đã qua" ở Tử vi: một nguồn với chương Mười năm tới, không lộ năm tới, chọn năm cân, vi = en."""
import datetime as dt
import random
import re
from collections import Counter

import pytest
from fastapi.testclient import TestClient

from app.main import app
from tests import _dau_ra as dr

C = TestClient(app)
XEM = "2026-12-26"
_VIET = re.compile(r"[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]", re.I)
LS = {"birth_date": "1992-09-14", "birth_time": "08:00", "gender": "nu", "vung": "north"}


def _ls(ngay, gio="08:00", gt="nu"):
    return {**LS, "birth_date": ngay, "birth_time": gio, "gender": gt}


def _goi(ls, nn="vi", xem=XEM):
    r = C.post("/v1/tuvi/nhin-lai", json={"la_so": ls, "ngay_xem": xem}, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, r.text
    return r.json()


def _ngau(n, a=1960, b=2004):
    r = random.Random(9)
    return [_ls(f"{r.randint(a, b)}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", f"{r.randint(0, 22):02d}:30", r.choice(["nam", "nu"])) for _ in range(n)]


def test_cung_muc_voi_ban_do_khi_nam_ay_la_nam_xem():
    """Mức của năm đã qua = mức mà Bản đồ 12 cung / chương Mười năm tới đã nói vào chính năm ấy (xem ở giữa năm đó)."""
    for ls in _ngau(8):
        for c in _goi(ls)["cau"]:
            cu = C.post("/v1/tuvi/ban-do", json={"la_so": ls, "ngay_xem": f"{c['nam']}-07-01"}).json()["thoi_gian"]
            nam = next(x for x in cu["nam"] if x["nam"] == c["nam"])
            assert nam["muc"] == c["muc"], (ls, c)


def test_nam_hoi_da_qua_du_16_can_ba_muc():
    co = 0
    for ls in _ngau(60):
        k = _goi(ls)
        if not k["co_cau_hoi"]:
            assert k["loi_ly_do"] and not k["cau"]
            continue
        co += 1
        nam = [c["nam"] for c in k["cau"]]
        assert nam == sorted(nam, reverse=True) and len(set(nam)) == len(nam) and 4 <= len(nam) <= 6
        assert max(nam) < 2026 and min(nam) >= 2011 and min(nam) - int(ls["birth_date"][:4]) >= 15
        dem = Counter(c["muc"] for c in k["cau"])
        assert len(dem) >= 2 and max(dem.values()) <= 2      # trả lời một kiểu không trúng quá 2 năm
        assert all(c["loi"].startswith("Một năm ") and "{" not in c["loi"] for c in k["cau"])
    assert co >= 45


def test_khong_lo_nam_toi_va_tre_khong_hoi():
    s = C.post("/v1/tuvi/nhin-lai", json={"la_so": LS, "ngay_xem": XEM}).text
    assert not re.search(r"20(2[6-9]|3\d)(?!-12-26)", s.replace('"ngay_xem":"2026-12-26"', ""))
    k = _goi(_ls("2009-05-20"))
    assert not k["co_cau_hoi"] and "16 tuổi" in k["loi_ly_do"]
    # dưới một năm trước Tết: năm âm đang đi vẫn là năm trước → chưa hỏi năm ấy
    assert all(c["nam"] < 2026 for c in _goi(LS, xem="2027-01-20")["cau"])


def test_khong_biet_gio_422():
    for nn in ("vi", "en"):
        assert C.post("/v1/tuvi/nhin-lai", json={"la_so": {**LS, "do_tin_gio": "unknown"}}, headers={"x-ngon-ngu": nn}).status_code == 422


@pytest.mark.parametrize("ls", _ngau(12))
def test_ban_anh_cung_khung(ls):
    v, e = _goi(ls), _goi(ls, "en")
    assert [(c["nam"], c["muc"]) for c in v["cau"]] == [(c["nam"], c["muc"]) for c in e["cau"]]
    assert dr.khung(v) == dr.khung(e)
    for c in [*e["cau"], e["ket_luan"], *e["lua_chon"], e["cach_tinh"], e["loi_ly_do"]]:
        assert not _VIET.search(repr(c)), c


def test_ke_bua_hiem_khi_duoc_goi_la_khop():
    """Luật kết luận (web `lib/nhin-lai-tuvi.ts` dùng y hệt): người kể bừa chỉ khoảng 1/10 được gọi là khớp — con số nói ra ở `cach_tinh`."""
    r, dem, tong = random.Random(4), Counter(), 0
    for ls in _ngau(60):
        cau = _goi(ls)["cau"]
        for _ in range(60 if cau else 0):
            t = [r.choice(["thuan", "can_bang", "can_chu_dong"]) for _ in cau]
            n, dung = len(t), sum(a == c["muc"] for a, c in zip(t, cau))
            nguoc = sum({a, c["muc"]} == {"thuan", "can_chu_dong"} for a, c in zip(t, cau))
            dem["mot_kieu" if len(set(t)) < 2 else "khop" if 3 * dung >= 2 * n else ("lech" if nguoc >= 3 else "it_khop") if 3 * dung <= n else "nua_nua"] += 1
            tong += 1
    assert 0.06 <= dem["khop"] / tong <= 0.14, dem
    assert dem["lech"] / tong <= 0.2, dem

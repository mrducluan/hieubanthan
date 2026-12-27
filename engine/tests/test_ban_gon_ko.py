# -*- coding: utf-8 -*-
"""KO-1 — bản thử tiếng Hàn (chỉ Bát tự): kho lời đúng luật, bài không lọt chữ khác, chỉnh giờ theo kinh độ đúng, trợ từ đúng âm cuối."""
import datetime as dt
import json
import random
import re

import pytest
from fastapi.testclient import TestClient

from app.kb import ban_gon as kho
from app.luangiai.ban_gon import _CAU, josa
from app.main import app

C = TestClient(app)
G = "/v1/ban-gon/ko"
KHOA_MA = {"ma", "hanh_can", "slug"}


def _lam(ngay="1992-09-14", gio="08:00", gt="nu", noi="kr-seoul") -> dict:
    return {"ngay_sinh": ngay, "gio_sinh": gio, "gioi_tinh": gt, "noi_sinh": noi}


def _bai(**k) -> dict:
    r = C.post(f"{G}/bat-tu", json=_lam(**k))
    assert r.status_code == 200, r.text
    return r.json()


def _chu(x, khoa=""):
    if isinstance(x, dict):
        for a, b in x.items():
            yield from _chu(b, a)
    elif isinstance(x, list):
        for b in x:
            yield from _chu(b, khoa)
    elif isinstance(x, str):
        yield khoa, x


@pytest.mark.parametrize("tep", ["nhat_chu", "thap_than"])
def test_loi_dung_luat(tep):
    kiem, loi, thay, H = kho.doc("ko", "_kiem"), [], {}, kho.muc("zh-hant", tep)
    for k, v in kho.muc("ko", tep).items():
        assert len(v["muc"]) == 6 and len(v["hoi_dap"]) == 4 and set(v["tom"]) == set(H[k]["tom"])
        assert v["sach"]["han"] == H[k]["sach"]["han"] and v["sach"]["nguon"] == H[k]["sach"]["nguon"]      # câu Hán đã khớp kho nguồn ở bản phồn thể
        assert len(v["tieu_de"]) <= 40 and 60 <= len(v["mo_ta"]) <= 125, (k, len(v["tieu_de"]), len(v["mo_ta"]))
        for d, s in kho.chuoi(v):
            loi += [f"{k}{d}: {e}" for e in kho.kiem_chu(s, kiem, d.endswith("/han"))]
            for c in re.split(r"[.!?]\s*", s):
                if len(c) >= 14:
                    assert c not in thay, (k + d, thay[c], c)
                    thay[c] = k + d
        assert "올해" not in v["tom"].get("nam", "") and "내년" not in v["tom"].get("nam", "")
    assert not loi, loi[:20]


@pytest.mark.parametrize("s,ra", [("정재(이/가)", "정재가"), ("식신(이/가)", "식신이"), ("금(으로/로)", "금으로"), ("물(으로/로)", "물로"), ("목·화(으로/로)", "목·화로"), ("비견(은/는)", "비견은"), ("수(와/과)", "수와"), ("금(와/과)", "금과"), ("겁재(이에요/예요)", "겁재예요"), ("식신(이에요/예요)", "식신이에요"), ("편재(이고/고)", "편재고")])
def test_tro_tu_theo_am_cuoi(s, ra):
    assert josa(s) == ra


def test_tach_cau_giu_so_thap_phan():
    assert _CAU.findall("힘이 3.5예요. “그래요.” 하고 말해요! 끝") == ["힘이 3.5예요. ", "“그래요.” ", "하고 말해요! ", "끝"]


def test_chinh_gio_theo_kinh_do_noi_sinh():
    # Seoul 126,98°Đ, giờ chuẩn UTC+9 → sớm 32 phút: 09:20 còn là giờ Thìn (07–09), tắt chỉnh thì là giờ Tỵ.
    a, b = _bai(gio="09:20"), C.post(f"{G}/bat-tu", json={**_lam(gio="09:20"), "gio": "dong_ho"}).json()
    assert a["tru"][3]["chi"] == "진" and b["tru"][3]["chi"] == "사"
    assert any("32분 당겨 08:48" in g for g in a["ghi_chu"]) and not any("경도" in g for g in b["ghi_chu"])
    assert a["tru"][:3] == b["tru"][:3] and a["van"] == b["van"]          # thời điểm tuyệt đối không đổi
    # 1954–1961 Hàn dùng UTC+8:30 → chỉ còn lệch 2 phút.
    assert any(re.search(r"시각을 2분 당겨", g) for g in _bai(ngay="1958-01-20", gio="10:00")["ghi_chu"])
    # Giờ mùa hè 1988 trừ 1 giờ rồi mới chỉnh kinh độ: 09:10 → 08:10 → 07:38.
    c = _bai(ngay="1988-07-07", gio="09:10")
    assert c["tru"][3]["chi"] == "진" and any("서머타임" in g for g in c["ghi_chu"]) and any("07:38" in g for g in c["ghi_chu"])


def test_bon_tru_khop_tay():
    b = _bai()
    assert [t["can_han"] + t["chi_han"] for t in b["tru"]] == ["壬申", "己酉", "癸巳", "丙辰"] and b["nhat_chu"]["ten"] == "계수"
    assert [t["thap_than"] for t in b["tru"]] == ["겁재", "편관", "일간", "정재"]


def test_nhieu_la_khong_lot_chu_la_va_khuon():
    rnd, noi, c = random.Random(9), [n["ma"] for n in kho.doc("ko", "chung")["noi_sinh"]], kho.doc("ko", "chung")
    for _ in range(150):
        d = dt.date(1930, 1, 1) + dt.timedelta(days=rnd.randrange(34_000))
        b = _bai(ngay=d.isoformat(), gio=f"{rnd.randrange(24):02d}:{rnd.randrange(60):02d}", gt=rnd.choice(["nam", "nu"]), noi=rnd.choice(noi))
        b.pop("la_so"), b.pop("luu_nien")   # mã Việt có chủ đích: test_ban_gon.test_la_so_day_du_moi_ma_co_ten
        for k, s in _chu(b):
            assert k in KHOA_MA or k in ("can_han", "chi_han") or not re.search(r"[A-Za-zÀ-ỹ{}]|\((이|은|을|과|와|으로)/", s), (d, k, s)
        bo = {"cha_me": c["nguoi_lon"], "cao_tuoi": c["viec_lam"]}.get(b["nguoi"]["ma"], [])
        loi = json.dumps([b["nhat_chu"], b["suc"], b["noi_bat"], b["van"], b["nam"]], ensure_ascii=False)
        assert not [w for w in bo if w in loi], (d, [w for w in bo if w in loi])
        assert b["nhat_chu"].get("manh") and b["nhat_chu"].get("luu_y") and b["nhat_chu"].get("viec"), d       # lọc theo tuổi không làm khuyết ô


def test_chi_co_bat_tu():
    ml = C.get(G).json()
    assert {k: len(v) for k, v in ml["cum"].items()} == {"thap_than": 10, "nhat_chu": 10}
    assert C.post(f"{G}/tu-vi", json=_lam()).status_code == 404 and C.get(f"{G}/trang/sao/zi-wei").status_code == 404
    for cum, ds in ml["cum"].items():
        for m in ds:
            assert C.get(f"{G}/trang/{cum}/{m['slug']}").json()["ten"] == m["ten"]
    r = C.post(f"{G}/bat-tu", json=_lam(ngay="1890-01-01"))
    assert r.status_code == 422 and re.search("[가-힣]", r.json()["detail"])

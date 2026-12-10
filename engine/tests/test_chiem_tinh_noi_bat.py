# -*- coding: utf-8 -*-
"""CT-NB (đợt 1): lớp "Điều nổi bật nhất của bản đồ sao" — CALC tất định chọn chủ tinh bản đồ, cụm sao, nguyên tố /
phẩm chất trội – thiếu, góc chiếu sát nhất (bỏ cặp hai hành tinh chậm — nét cả thế hệ) và hành tinh mạnh ở góc nhà.
Test viết TRƯỚC hàm (CLAUDE.md). Ca tay dựng bản đồ giả để biết đúng đáp án; ca thật dùng 15/05/1990 08:30 Hà Nội."""
from __future__ import annotations

import datetime as dt

import pytest

from app.calc import chiem_tinh_natal as ctn
from app.calc import chiem_tinh_noi_bat as nb


def _tt(cung: str, lon: float, nha: int | None, pg: str | None = None) -> dict:
    return {"cung": cung, "kinh_do": lon, "nha": nha, "pham_gia_ma": pg, "do_cung": lon % 30, "nghich_hanh": False}


def _gia(co_gio: bool = True) -> dict:
    """Bản đồ giả: ASC Bạch Dương → chủ tinh Hoả tinh ở Sư Tử nhà 5; ba hành tinh cá nhân dồn Song Tử nhà 3."""
    n = 1 if co_gio else None
    tt = {
        "mat_troi": _tt("song_tu", 70.0, 3 if co_gio else None),
        "mat_trang": _tt("song_tu", 75.0, 3 if co_gio else None),
        "thuy_tinh": _tt("song_tu", 80.0, 3 if co_gio else None),
        "kim_tinh": _tt("cu_giai", 100.0, 4 if co_gio else None),
        "hoa_tinh": _tt("su_tu", 130.0, 5 if co_gio else None),
        "moc_tinh": _tt("nhan_ma", 250.0, 9 if co_gio else None, "vuong_dia"),
        "tho_tinh": _tt("thien_binh", 190.0, 7 if co_gio else None, "vuong_ton"),
        "thien_vuong": _tt("song_tu", 82.0, 3 if co_gio else None),
        "hai_vuong": _tt("bach_duong", 10.0, n),
        "diem_vuong": _tt("bao_binh", 310.0, 11 if co_gio else None),
        "la_hau": _tt("bach_duong", 5.0, n),
        "ke_do": _tt("thien_binh", 185.0, 7 if co_gio else None),
        "chiron": _tt("song_tu", 85.0, 3 if co_gio else None),
    }
    goc = [
        {"diem_1": "thien_vuong", "diem_2": "hai_vuong", "loai": "luc_hop", "sai_so": 0.1},   # hai hành tinh chậm: bỏ
        {"diem_1": "kim_tinh", "diem_2": "chiron", "loai": "vuong_goc", "sai_so": 0.2},       # Chiron: bỏ
        {"diem_1": "mat_troi", "diem_2": "hoa_tinh", "loai": "luc_hop", "sai_so": 0.5},
        {"diem_1": "mat_trang", "diem_2": "tho_tinh", "loai": "tam_hop", "sai_so": 1.5},
        {"diem_1": "thuy_tinh", "diem_2": "moc_tinh", "loai": "doi_xung", "sai_so": 2.5},     # quá 2°: không còn "sát"
    ]
    return {
        "co_gio_sinh": co_gio,
        "truc": {"asc": {"cung": "bach_duong", "kinh_do": 5.0}, "mc": {"cung": "ma_ket", "kinh_do": 275.0}} if co_gio else None,
        "nha": [{"so": i} for i in range(1, 13)] if co_gio else None,
        "thien_the": tt,
        "goc_chieu": goc,
        "phan_bo_nguyen_to": {"lua": 3, "dat": 0, "khi": 6, "nuoc": 1},
        "phan_bo_pham_chat": {"thong_linh": 3, "kien_dinh": 2, "linh_hoat": 5},
    }


def test_chu_tinh_ban_do_theo_cung_moc():
    c = nb.chu_tinh_ban_do(_gia())
    assert c == {"ma": "hoa_tinh", "cung_moc": "bach_duong", "cung": "su_tu", "nha": 5, "pham_gia": None}
    assert nb.chu_tinh_ban_do(_gia(co_gio=False)) is None          # không giờ sinh → không có Cung Mọc


def test_cum_sao_can_ba_hanh_tinh_va_mot_hanh_tinh_ca_nhan():
    cum = nb.cum_sao(_gia())
    assert cum == [{"cung": "song_tu", "hanh_tinh": ["mat_troi", "mat_trang", "thuy_tinh", "thien_vuong"], "nha": 3}]
    # Ba hành tinh chậm cùng cung (nét cả lứa sinh) không phải cụm sao riêng.
    g = _gia()
    for m in ("mat_troi", "mat_trang", "thuy_tinh"):
        g["thien_the"][m] = _tt("cu_giai", 100.0, 4)
    g["thien_the"]["moc_tinh"] = _tt("song_tu", 81.0, 3)
    g["thien_the"]["tho_tinh"] = _tt("song_tu", 83.0, 3)
    cum2 = nb.cum_sao(g)
    assert [x["cung"] for x in cum2] == ["cu_giai"]


def test_nguyen_to_va_pham_chat_troi_thieu():
    assert nb.nguyen_to(_gia()) == {"troi": ["khi"], "thieu": ["dat"]}
    assert nb.pham_chat(_gia()) == {"troi": ["linh_hoat"], "thieu": []}
    can = dict(_gia(), phan_bo_nguyen_to={"lua": 3, "dat": 3, "khi": 2, "nuoc": 2})
    assert nb.nguyen_to(can) == {"troi": [], "thieu": []}


def test_goc_sat_bo_cap_hanh_tinh_cham_va_diem_phu():
    ds = nb.goc_sat(_gia())
    assert [(g["diem_1"], g["diem_2"]) for g in ds] == [("mat_troi", "hoa_tinh"), ("mat_trang", "tho_tinh")]
    assert len(nb.goc_sat(_gia(), toi_da=1)) == 1


def test_hanh_tinh_manh_can_pham_gia_tot_va_goc_nha():
    # Thổ tinh vượng tôn ở nhà 7 (góc nhà) → mạnh; Mộc tinh vượng địa ở nhà 9 → không ở góc nhà.
    assert [x["ma"] for x in nb.hanh_tinh_manh(_gia())] == ["tho_tinh"]
    # Không giờ sinh: không có nhà → chỉ xét phẩm giá.
    assert [x["ma"] for x in nb.hanh_tinh_manh(_gia(co_gio=False))] == ["moc_tinh", "tho_tinh"]


def test_tong_hop_ban_do_that():
    natal = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1990, 5, 15), gio_sinh="08:30", noi_sinh="ha-noi")
    th = nb.tong_hop(natal)
    assert th["chu_tinh"]["ma"] == "mat_trang" and th["chu_tinh"]["nha"] == 7 and th["chu_tinh"]["pham_gia"] == "tu_dia"
    assert th["cum_sao"][0]["cung"] == "ma_ket" and "mat_trang" in th["cum_sao"][0]["hanh_tinh"]
    assert th["nguyen_to"] == {"troi": ["dat"], "thieu": ["khi"]}
    assert th["goc_sat"][0]["diem_1"] == "moc_tinh" and th["goc_sat"][0]["diem_2"] == "asc"
    assert {"moc_tinh", "tho_tinh"} <= {x["ma"] for x in th["hanh_tinh_manh"]}
    # Không có cặp hai hành tinh chậm nào (Mộc tinh đối xung Thiên Vương tinh là nét cả lứa sinh).
    cham = set(nb.HANH_TINH_CHAM)
    assert all(not {g["diem_1"], g["diem_2"]} <= cham for g in th["goc_sat"])


def test_khong_gio_sinh_khong_dua_so_lech_cua_mat_trang():
    g = _gia(co_gio=False)
    assert all("mat_trang" not in (x["diem_1"], x["diem_2"]) for x in nb.goc_sat(g))
    g["mat_trang_bien_do_ngay"] = {"doi_cung_trong_ngay": True}
    # Mặt Trăng đổi cung trong ngày: bỏ khỏi cụm sao (Song Tử vẫn đủ Mặt Trời, Thuỷ tinh, Thiên Vương tinh).
    assert nb.cum_sao(g) == [{"cung": "song_tu", "hanh_tinh": ["mat_troi", "thuy_tinh", "thien_vuong"], "nha": None}]


# --- KB hành tinh × nhà + khối nổi bật trong bài đọc ---------------------------------------------------------------
import json as _json
import re as _re
from itertools import combinations as _comb
from pathlib import Path as _Path

from app.kb.tuvi_doi_song_kb import tim_cum_cam
from app.luangiai.doi_song_khuon import cum_cam_chung

_KB = _Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
_T = ("diem_sang", "nen_de_y", "viec_ung_dung")
_VIET = _re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", _re.I)


def _htn(tien: str = "") -> dict:
    return _json.loads((_KB / tien / "chiem_tinh_hanh_tinh_nha_kb.json").read_text("utf-8"))


def _chuoi(d: dict) -> list[str]:
    if "hanh_tinh" in d:
        return [o[t] for h in d["hanh_tinh"].values() for o in h["theo_nha"].values() for t in _T]
    ra = []
    def di(x):
        if isinstance(x, str):
            ra.append(x)
        elif isinstance(x, dict):
            for k, v in x.items():
                if not k.startswith("_") and k not in ("source_id", "school_id"):
                    di(v)
    di(d)
    return ra


@pytest.mark.parametrize("tien", ["", "en"])
def test_hanh_tinh_nha_du_10_x_12_viet_rieng(tien):
    d = _htn(tien)
    assert set(d["hanh_tinh"]) == set(nb.HANH_TINH_10)
    for ma, h in d["hanh_tinh"].items():
        assert set(h["theo_nha"]) == {str(i) for i in range(1, 13)}, ma
        for t in _T:
            ds = [h["theo_nha"][str(i)][t] for i in range(1, 13)]
            assert all(s.strip() for s in ds) and len(set(ds)) == 12, (ma, t)


@pytest.mark.parametrize("tien", ["", "en"])
def test_cung_nha_khong_lap_loi_khuyen_giua_hanh_tinh(tien):
    d = _htn(tien)["hanh_tinh"]

    def g(s):
        w = _re.findall(r"\w+", s.lower())
        return {" ".join(w[i:i + 3]) for i in range(len(w) - 2)}

    for k in map(str, range(1, 13)):
        for t in ("nen_de_y", "viec_ung_dung"):
            for a, b in _comb(d, 2):
                ga, gb = g(d[a]["theo_nha"][k][t]), g(d[b]["theo_nha"][k][t])
                assert not (ga and gb and len(ga & gb) / min(len(ga), len(gb)) >= 0.34), (k, t, a, b)


def test_ban_viet_khong_cum_cam():
    ds = cum_cam_chung()
    for ten in ("chiem_tinh_hanh_tinh_nha_kb.json", "chiem_tinh_noi_bat_kb.json"):
        d = _json.loads((_KB / ten).read_text("utf-8"))
        loi = [(c, s) for s in _chuoi(d) for c in tim_cum_cam(s, ds)]
        assert not loi, loi[:5]


def test_ban_anh_khong_chu_viet_va_cum_cam_en():
    mau = [_re.compile(x, _re.I) for x in _json.loads((_KB / "thuat_ngu_en.json").read_text("utf-8"))["cum_cam_en"]]
    for ten in ("chiem_tinh_hanh_tinh_nha_kb.json", "chiem_tinh_noi_bat_kb.json"):
        d = _json.loads((_KB / "en" / ten).read_text("utf-8"))
        for s in _chuoi(d):
            assert not _VIET.search(s), s
            assert not any(m.search(s) for m in mau), s


@pytest.mark.parametrize("ngon_ngu", ["vi", "en"])
def test_bai_doc_co_noi_bat_va_loi_theo_nha(ngon_ngu):
    from fastapi.testclient import TestClient

    from app.main import app

    c = TestClient(app)
    b = {"ngay_sinh": "1990-05-15", "gio_sinh": "08:30", "noi_sinh": "ha-noi", "kem_cau_noi_dong_tay": False}
    d = c.post("/v1/chiem-tinh/ban-do", json=b, headers={"x-ngon-ngu": ngon_ngu}).json()
    muc = d["noi_bat"]["muc"]
    assert 3 <= len(muc) <= 6 and muc[0]["loai"] == "chu_tinh"
    assert all(m["tieu_de"] and m["loi"] and m["viec"] and m["can_cu"] for m in muc)
    ht = {p["ma"]: p for p in d["hanh_tinh"]}
    assert ht["mat_trang"]["theo_nha"]["diem_sang"] == _htn("" if ngon_ngu == "vi" else "en")["hanh_tinh"]["mat_trang"]["theo_nha"]["7"]["diem_sang"]
    assert ht["la_hau"]["theo_nha"] is None                # Nút Bắc không có lời theo nhà (chỉ 10 hành tinh chính)
    if ngon_ngu == "en":
        assert not _VIET.search(_json.dumps(d["noi_bat"], ensure_ascii=False))
    # Không giờ sinh: không chủ tinh bản đồ, không lời theo nhà.
    b.pop("gio_sinh")
    d2 = c.post("/v1/chiem-tinh/ban-do", json=b, headers={"x-ngon-ngu": ngon_ngu}).json()
    assert all(m["loai"] != "chu_tinh" for m in d2["noi_bat"]["muc"])
    assert all(p["theo_nha"] is None for p in d2["hanh_tinh"])


# --- Đợt 2: lời riêng từng cặp hành tinh theo nhóm góc ---------------------------------------------------------------
from app.luangiai import chiem_tinh_cap_goc as cg


def test_cap_goc_du_35_cap_x_3_nhom_va_bo_cap_hai_sao_cham():
    for tien in ("", "en"):
        d = _json.loads((_KB / tien / "chiem_tinh_cap_goc_kb.json").read_text("utf-8"))
        mong = {f"{a}|{b}" for a, b in _comb(nb.HANH_TINH_10, 2)
                if not (a in nb.HANH_TINH_CHAM and b in nb.HANH_TINH_CHAM)}
        assert set(d["cap"]) == mong and len(mong) == 35
        for o in d["cap"].values():
            assert set(o) == {"trung", "thuan", "cang"}
            assert len({o[g]["y"] for g in o}) == 3 and len({o[g]["viec"] for g in o}) == 3


def test_loi_cap_khong_phu_thuoc_thu_tu_va_bo_diem_phu():
    a = cg.loi_cap("mat_trang", "mat_troi", "tam_hop")
    assert a == cg.loi_cap("mat_troi", "mat_trang", "luc_hop") and a["y"]
    assert cg.loi_cap("mat_troi", "mat_trang", "vuong_goc") != a
    assert cg.loi_cap("moc_tinh", "tho_tinh", "trung_hop") is None      # hai sao chậm
    assert cg.loi_cap("mat_troi", "asc", "trung_hop") is None
    assert cg.loi_cap("mat_troi", "chiron", "trung_hop") is None


def test_cap_goc_khong_cum_cam_va_ban_anh_sach():
    ds = cum_cam_chung()
    vi = _json.loads((_KB / "chiem_tinh_cap_goc_kb.json").read_text("utf-8"))
    assert not [(c, s) for s in _chuoi(vi) for c in tim_cum_cam(s, ds)]
    mau = [_re.compile(x, _re.I) for x in _json.loads((_KB / "thuat_ngu_en.json").read_text("utf-8"))["cum_cam_en"]]
    for s in _chuoi(_json.loads((_KB / "en" / "chiem_tinh_cap_goc_kb.json").read_text("utf-8"))):
        assert not _VIET.search(s) and not any(m.search(s) for m in mau), s


def test_ban_do_goc_dung_loi_cap_con_ban_do_chung_giu_loi_chung():
    from fastapi.testclient import TestClient

    from app.main import app

    c = TestClient(app)
    b = {"ngay_sinh": "1990-05-15", "gio_sinh": "08:30", "noi_sinh": "ha-noi", "kem_cau_noi_dong_tay": False}
    d = c.post("/v1/chiem-tinh/ban-do", json=b).json()
    g = next(x for x in d["tat_ca_goc_chieu"] if {x["diem_1"], x["diem_2"]} == {"mat_troi", "tho_tinh"})
    assert g["cach_doc"] == cg.loi_cap("mat_troi", "tho_tinh", g["loai"])["y"] and g["viec"]
    assert g["cach_doc_chung"] != g["cach_doc"]
    asc = next(x for x in d["tat_ca_goc_chieu"] if "asc" in (x["diem_1"], x["diem_2"]))
    assert asc["viec"] is None and asc["cach_doc"] == asc["cach_doc_chung"]


# --- Đợt 4: mã kiểm chứng "Đúng với mình" -----------------------------------------------------------------------------
def test_ma_mau_qua_regex_0017_va_khong_mang_ngay_sinh():
    import re

    from fastapi.testclient import TestClient

    from app.main import app

    mau = re.compile(r"^ds\.[a-z0-9_]+(\.[a-z0-9_+-]+)+$")
    c = TestClient(app)
    d = c.post("/v1/chiem-tinh/ban-do", json={"ngay_sinh": "1990-05-15", "gio_sinh": "08:30", "noi_sinh": "ha-noi",
                                              "kem_cau_noi_dong_tay": False}).json()
    ma = [m["ma_mau"] for m in d["noi_bat"]["muc"]] + [p["theo_nha"]["ma_mau"] for p in d["hanh_tinh"] if p["theo_nha"]]
    assert ma and len(set(ma)) == len(ma)
    for x in ma:
        assert mau.match(x) and len(x) <= 60 and "1990" not in x, x
    assert all(m["phai"] == "chiem_tinh_tay" for m in d["noi_bat"]["muc"])
    assert d["noi_bat"]["muc"][0]["ma_mau"] == "ds.chiem_tinh.noi_bat.chu_tinh.mat_trang"

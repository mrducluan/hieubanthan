# -*- coding: utf-8 -*-
"""GHÉP-LỜI Phong thuỷ ("Nhà của bạn") — lỗi ở chỗ engine ghép lời, không phải lỗi KB.

1. Trạng thái sao (vượng / sinh / suy / tử) + Thành Môn đọc theo VẬN HIỆN TẠI (như CN-BV của Cẩm nang); bàn sao vẫn lập
   theo vận xây.
2. Lời "Không đặt bếp, bàn ăn." của cặp sao không đứng một mình — luôn kèm phía ("Ở phía …").
3. Không nhắc cùng việc hai lần trong một câu; hai dòng "Tránh" cùng phía gộp thành một.
4. Đoạn của chương Ngôi nhà không chép lại lời lĩnh vực đã có trong hộp "Phía cửa".
5. Hộp năm nên chú ý in năm theo thứ tự.
6. Nhãn câu diễn giải nguyên tắc 1933 không tự xưng là nguyên văn.
"""
from __future__ import annotations

import datetime as dt
import re

import pytest

from app.calc import huyen_khong as hk
from app.kb import phongthuy_kb as kbp
from app.luangiai import chu_y_nam as cyn
from app.luangiai import phongthuy_doi_song as ds

NGAY = dt.date(2026, 6, 1)
SINH = {"nam": 1979, "gioi_tinh": "nam", "ngay": dt.date(1979, 4, 15), "moc_nam": "lap_xuan"}
BO_CUC = {"vi_tri": {"cua_chinh": "Bắc", "phong_ngu_chinh": "Nam", "bep": "Đông"}}


def _nha(do: float, nam: int, bo_cuc: bool = False) -> dict:
    n = {"huong_do": do, "nam_xay": nam}
    if bo_cuc:
        n["bo_cuc"] = BO_CUC
    return n


def _cac_bai():
    """Một lưới nhà đủ rộng: 8 hướng × 4 năm xây (vận 6, 7, 8, 9), có / không bố cục."""
    for do in range(0, 360, 45):
        for nam in (1973, 1990, 2010, 2025):
            for bc in (False, True):
                yield do, nam, bc, ds.luan_giai(SINH, _nha(do, nam, bc), ngay_xem=NGAY)


_BAI = list(_cac_bai())
_LUU_Y_KB = {m["luu_y"].strip() for m in kbp.huyen_khong()["to_hop_81"].values() if m.get("luu_y")}


# ----------------------------------------------------------------------------- 1. vận hiện tại
def test_trang_thai_sao_theo_van_hien_tai_ban_theo_van_xay():
    van_nay = hk.van_cua_nam(2026)
    for _do, nam, _bc, r in _BAI:
        h = r["da_tinh"]["huyen_khong"]
        assert h["van"] == hk.van_cua_nam(nam)            # bàn vẫn lập theo vận xây
        for k in ("cap_huong", "cap_toa"):
            c = h[k]
            assert c["trang_thai_son"] == hk.trang_thai(c["son"], van_nay)
            assert c["trang_thai_huong"] == hk.trang_thai(c["huong"], van_nay)


def test_ung_dung_co_dien_trang_thai_theo_van_hien_tai():
    for _do, nam, _bc, r in _BAI:
        if hk.van_cua_nam(nam) == 9:
            continue
        ud = r.get("ung_dung_co_dien") or {}
        for kv in ud.get("khu_vuc_van_9") or []:
            son, huong = (int(x) for x in kv["cap_sao"].split("-"))
            assert hk.trang_thai(son, 9) in kv["ngu_hanh_dieu_hoa"]
            assert hk.trang_thai(huong, 9) in kv["ngu_hanh_dieu_hoa"]


def test_thanh_mon_hoc_thuat_doc_theo_van_hien_tai(monkeypatch):
    from app.luangiai import phongthuy_tham_thi_trach_van as pttv
    goi = []
    goc = hk.thanh_mon

    def ghi(van, toa):
        goi.append(van)
        return goc(van, toa)

    monkeypatch.setattr(pttv.hk, "thanh_mon", ghi)
    b = hk.trach_ban(1973, "Tý")
    b["van_nay"] = 9
    pttv.phat_hien_ngoi_nha({**b, "to_hop": []}, None)
    assert goi and set(goi) == {9}


def test_api_huyen_khong_y_cap_theo_van_hien_tai():
    from fastapi.testclient import TestClient

    from app.main import app
    r = TestClient(app).post("/v1/phongthuy/huyen-khong", json={"nam_xay": 1990, "toa": "Tý", "nam_xem": 2026})
    assert r.status_code == 200, r.text
    j = r.json()
    assert j["van"] == 7
    for c in j["cung"]:
        yc = c.get("y_cap") or {}
        if yc:
            assert yc["trang_thai_huong"] == hk.trang_thai(c["huong"], 9)
    assert j.get("thanh_mon_hien_tai", {}).get("van") == 9


# ----------------------------------------------------------------------------- 2. lời cặp sao kèm phía
def _moi_viec(r: dict):
    for c in r["chuong"]:
        for h in c.get("hop", []):
            yield h.get("noi_dung", "")
            yield h.get("huong_xu_ly", "")
        for g in (c.get("hanh_dong") or []) + (c.get("hanh_dong_chi_phi") or []):
            yield from g["viec"]
    for h in r.get("cot_loi") or []:
        yield h.get("noi_dung", "")
        yield h.get("huong_xu_ly", "")


def test_loi_cap_sao_khong_dung_mot_minh():
    co_cap_kem = False
    for _do, _nam, _bc, r in _BAI:
        for x in _moi_viec(r):
            assert (x or "").strip() not in _LUU_Y_KB, x
        c2 = r["chuong"][1]
        for h in c2["hop"]:
            if h["tieu_de"].startswith("Phía cửa theo") and h.get("huong_xu_ly"):
                co_cap_kem = True
                assert h["huong_xu_ly"].startswith("Ở phía "), h["huong_xu_ly"]
    assert co_cap_kem


# ----------------------------------------------------------------------------- 3. không lặp việc
def test_tranh_gop_theo_phia_va_khong_lap_viec():
    co_gop = False
    for _do, _nam, _bc, r in _BAI:
        c5 = r["chuong"][4]
        for g in c5["hanh_dong"]:
            for v in g["viec"]:
                assert len(re.findall(r"kê đầu giường", v, flags=re.I)) <= 1, v
        tranh = next(g for g in c5["hanh_dong"] if g["ma"] == "tranh")["viec"]
        phia = [m.group(1) for v in tranh if (m := re.search(r"phía (Bắc|Nam|Đông Bắc|Đông Nam|Tây Bắc|Tây Nam|Đông|Tây)\b", v))]
        assert len(phia) == len(set(phia)), tranh
        co_gop = co_gop or any(" và " in v and "năm nay có" in v for v in tranh)
    assert co_gop


# ----------------------------------------------------------------------------- 4. đoạn không chép lại hộp
def test_doan_chuong_ngoi_nha_khong_chep_lai_hop_phia_cua():
    kiem = 0
    for _do, _nam, _bc, r in _BAI:
        c2 = r["chuong"][1]
        hop = next((h for h in c2["hop"] if h["tieu_de"].startswith("Phía cửa theo")), None)
        if not hop:
            continue
        lv = r["da_tinh"]["huyen_khong"]["cap_huong"].get("linh_vuc") or {}
        for k in ("tien_bac", "gia_dao"):
            if lv.get(k) and lv[k] in hop["noi_dung"]:
                kiem += 1
                assert not any(lv[k] in d for d in c2["doan"]), (k, lv[k])
    assert kiem


# ----------------------------------------------------------------------------- 5. năm theo thứ tự
def test_hop_nhieu_mang_nam_theo_thu_tu():
    theo = {"tien_bac": [{"nam": 2028, "can_cu": ["a"]}], "giay_to": [{"nam": 2032, "can_cu": ["b"]}],
            "nha_cua": [{"nam": 2030, "can_cu": ["c"]}]}
    h = cyn.hop_chuong(theo, "ma", lambda loai, td, nd, cu, ma, w, **k: {"noi_dung": nd})
    nam = [int(x) for x in re.findall(r"\b20\d\d\b", h["noi_dung"])]
    assert nam == sorted(nam), h["noi_dung"]


def test_bai_phong_thuy_nam_chu_y_theo_thu_tu():
    for _do, _nam, _bc, r in _BAI:
        for c in r["chuong"]:
            for h in c["hop"]:
                if h.get("chu_y"):
                    nam = [int(x) for x in re.findall(r"Năm (20\d\d)", h["noi_dung"])]
                    assert nam == sorted(nam), h["noi_dung"]


# ----------------------------------------------------------------------------- 6. nhãn 1933
def test_nhan_1933_khong_xung_la_nguyen_van():
    for _do, _nam, _bc, r in _BAI:
        for m in (r.get("ung_dung_co_dien") or {}).get("diem_hoc_thuat") or []:
            assert "Bản 1933 ghi:" not in m["noi_dung"]
            if "1933" in m["noi_dung"]:
                assert "tóm ý" in m["noi_dung"]


@pytest.mark.parametrize("nam", [1973, 1990, 2010])
def test_thang_nay_van_chay(nam):
    r = ds.thang_nay(_nha(90, nam), NGAY)
    assert r["huyen_khong"]["van"] == hk.van_cua_nam(nam)

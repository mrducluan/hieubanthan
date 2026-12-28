# -*- coding: utf-8 -*-
"""DUYET-13 — Kỳ Môn: lời ghép không nói ngược mức của hướng, không báo "đang vướng" khi không vướng, Quỷ Độn đúng câu sách."""
import datetime as dt
import json
import re
from functools import lru_cache
from pathlib import Path

import pytest

from app.calc import ky_mon as km
from app.calc import ky_mon_cach as kc
from app.kb import chuyen_nghia as cn
from app.kb import ky_mon_kb as kb
from app.kb import sach_ghi as sg
from app.kb import tuong_hoc_dot4_kb as d4
from app.luangiai import ky_mon as doc

_GOC = Path(__file__).resolve().parents[2]


def _cac_ban(n=600):
    goc = dt.datetime(2024, 12, 20, 0, 30)
    return [km.lap_ban(goc + dt.timedelta(hours=26 * i)) for i in range(n)]


@lru_cache(maxsize=1)
def _bai():
    return [doc.doc_gio(b) for b in _cac_ban()]


def _hung(h):
    return [c for c in h["cach"] if c["loai"] == "hung"]


def _cham(d):
    return [c for c in d["cach_gio"] if c["ma"] in doc.GIO_CHAM]


def test_huong_khong_thuan_khong_in_loi_khen_cua_the_tot():
    """ghep 0: trước đây "Việc quan trọng nhất trong giờ nên hướng về phía này" vẫn in ở hướng đã bị hạ mức."""
    goc, thay, giu = kb.phan("cach"), 0, 0
    for d in _bai():
        for h in d["huong"]:
            for c in (x for x in h["cach"] if x["loai"] == "cat"):
                g = goc[c["ma"]]
                assert c["ten"] == g["ten"] and c["loi"] and c["nen"]
                if h["muc"] == "thuan":
                    giu += 1
                    assert (c["loi"], c["nen"]) == (g["loi"], g["nen"])
                else:
                    thay += 1
                    assert c["loi"] != g["loi"] and c["nen"] != g["nen"], (h["phuong"], c["ma"])
                    # nêu đúng nguyên nhân: thế vướng của hướng → cửa → thế của cả giờ
                    if _hung(h):
                        assert f"«{_hung(h)[0]['ten']}»" in c["loi"] and "cả giờ" not in c["loi"]
                    elif h["cua"]["loai"] != "cat":
                        assert f"cửa {h['cua']['ten']}" in c["loi"] and "vướng" not in c["loi"]
                    else:
                        assert "cả giờ" in c["loi"] and f"«{_cham(d)[0]['ten']}»" in c["loi"]
    assert thay > 100 and giu > 50


def test_cuu_don_cung_khong_khen_khi_huong_bi_ha_muc():
    goc, thay, giu = d4.kymon_cuu_don()["cuu_don"], 0, 0
    for d in _bai():
        for h in d["huong"]:
            for c in h.get("cuu_don", []):
                g = goc[c["ma"]]
                if _hung(h) or _cham(d):
                    thay += 1
                    assert c["mat_tich_cuc"] == c["nghia_doi_thuong"] and c["nghia_doi_thuong"] != g["nghia_doi_thuong"]
                    assert c["mat_tieu_cuc_can_chu_y"] == g["mat_tieu_cuc_can_chu_y"]
                else:
                    giu += 1
                    assert (c["mat_tich_cuc"], c["nghia_doi_thuong"]) == (g["mat_tich_cuc"], g["nghia_doi_thuong"])
    assert thay and giu


def test_cau_viec_neu_dung_nguyen_nhan():
    """ghep 1 + 2: hướng không vướng thì không báo vướng; thế của cả giờ thì nói "cả giờ"."""
    dem = {"huong": 0, "gio": 0, "vua": 0}
    for d in _bai():
        for viec in kb.phan("viec"):
            v = doc._doc_viec(d, viec)
            if v.get("muc") != "binh" or v.get("gio_sach"):      # KM-KV: giờ đứng yên × việc sách ghi → lời riêng
                continue
            h = next(x for x in d["huong"] if x["phuong"] == v["phuong"])
            loi = v["loi"]
            if _hung(h):
                dem["huong"] += 1
                assert f"phía ấy đang vướng «{_hung(h)[0]['ten']}»" in loi
            elif _cham(d):
                dem["gio"] += 1
                assert f"cả giờ đang ở thế «{_cham(d)[0]['ten']}»" in loi and "phía ấy" not in loi
            else:
                dem["vua"] += 1
                assert "vướng" not in loi and "«" not in loi and "vừa phải" in loi
    assert all(dem.values()), dem


def test_quy_don_theo_dung_cau_sach():
    """ghep 4: cửa Đỗ đi với Ất (bài ca), Đinh đi với Hưu / Khai — không có câu nào ghi Đinh + Đỗ."""
    def co(can, cua, than="Cửu Địa"):
        return "quy_don" in {x["ma"] for x in d4.tra_cuu_don_cung(can, "Mậu", cua, than, 3)}
    assert co("Đinh", "Hưu") and co("Đinh", "Khai") and co("Ất", "Đỗ")
    assert not co("Đinh", "Đỗ") and not co("Ất", "Hưu") and not co("Ất", "Đỗ", "Thái Âm")

    muc = d4.kymon_cuu_don()["cuu_don"]["quy_don"]
    dk = muc["dieu_kien"]
    assert re.search(r"Đinh Kỳ \+ Hưu Môn \(hoặc Khai Môn\)", dk) and re.search(r"Ất Kỳ \+ Đỗ Môn", dk)

    def nguon(ten):
        return sg.chuan((_GOC / f"engine/fixtures/nguon/{ten}.json").read_text(encoding="utf-8").replace("\\n", ""))
    assert sg.chuan(muc["sach_ghi_khac"]["han"]) in nguon("don_giap_dien_nghia")
    assert "六乙合九地臨於杜門" in sg.chuan(muc["sach_ghi_khac"]["han"])
    assert "丁奇與開門休合上臨九地爲鬼遁" in nguon("ky_mon_phu_ung_tong_tong")


def test_ngay_canh_chi_mot_the():
    """ghep 6: ngày Canh, Canh trên Canh vừa là Phục Can vừa là Phi Can → chỉ giữ Phục Can."""
    so = 0
    for b in _cac_ban():
        can = b["can_chi"]["ngay"].split(" ")[0]
        ds = kc.nhan_dien(b, can_ngay=can)
        for k in range(1, 10):
            ma = [c["ma"] for c in ds if c.get("cung") == k]
            assert not {"phuc_can_cach", "phi_can_cach"} <= set(ma)
            so += can == "Canh" and "phuc_can_cach" in ma
    assert so


def test_danh_muc_co_cau_ranh_gioi_suc_khoe():
    """SK-1: trang /ky-mon in dòng "Sức khoẻ: …" nên phải có câu không thay lời bác sĩ."""
    assert doc.danh_muc()["ranh_gioi_suc_khoe"] == cn.ranh_gioi("suc_khoe")
    assert "bác sĩ" in cn.ranh_gioi("suc_khoe")
    trang = (_GOC / "web/components/ky-mon/GiaiNghiaKM.tsx").read_text(encoding="utf-8")
    assert "dm.ranh_gioi_suc_khoe" in trang


@pytest.mark.parametrize("ma", ["viec_binh_gio", "viec_vua", "the_tot_vuong", "the_tot_gio", "the_tot_cua", "the_tot_nen", "the_tot_nen_cua"])
def test_mau_moi_co_ban_anh(ma):
    def o(ten):
        return json.loads((_GOC / "engine/app/kb/data" / ten).read_text(encoding="utf-8"))["mau"][ma]
    vi, en = o("ky_mon_kb.json"), o("en/ky_mon_kb.json")
    assert set(re.findall(r"{\w+}", vi)) == set(re.findall(r"{\w+}", en))
    assert not re.search(r"[À-ỹĐđ]", en)

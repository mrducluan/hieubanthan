# -*- coding: utf-8 -*-
"""DUYET-13 — lỗi GHÉP CÂU ở nhóm lịch · tuổi · năm (mỗi lỗi một ca, bản Việt + bản Anh, quét cả năm 2026–2027 và mọi
trang tuổi 1960–2005). Không đổi phép tính, không đổi mức."""
from __future__ import annotations

import datetime as dt
import re

import pytest

from app import ngon_ngu
from app.calc import tuoi_dan_gian as t
from app.luangiai import hoang_lich as hl, lich_hien, lich_trang_hien as lth, nam_tong_quan as ntq
from app.luangiai import nam_tuoi_hien as nth, trang_tuoi as tt, tuoi_dan_gian as tdg

NGAY = [dt.date(2026, 1, 1) + dt.timedelta(days=i) for i in range(730)]
TUOI = range(1960, 2006)
HOAN = ("馀事勿取", "诸事不宜")


@pytest.fixture(scope="module")
def ngay_vi():
    return [hl.ngay_xem(d) for d in NGAY]


@pytest.fixture(scope="module")
def ngay_en(ngay_vi):
    with ngon_ngu.dung("en"):
        return [lth.ngay_xem(k) for k in ngay_vi]


def _hai_ban(ham_vi, ham_hien):
    """(bản Việt, bản Anh) của mọi trang tuổi năm 2026–2027."""
    ra = []
    for nam in (2026, 2027):
        for ns in TUOI:
            vi = ham_vi(nam, ns)
            with ngon_ngu.dung("en"):
                ra.append((vi, ham_hien(vi)))
    return ra


@pytest.fixture(scope="module")
def trang_nam_tuoi():
    return _hai_ban(tt.nam_tuoi, nth.theo_tuoi)


# ---- 1. thiên can: ai sinh / khắc ai ------------------------------------------------------------------------------
_QH_CAN = {"bi_khac": ("{s} khắc can năm {n}", "your stem {s} checks the year's stem {n}"),
           "khac": ("can năm {n} khắc can tuổi {s}", "the year's stem {n} checks your stem {s}"),
           "bi_sinh": ("{s} sinh can năm {n}", "your stem {s} nourishes the year's stem {n}"),
           "sinh": ("can năm {n} sinh can tuổi {s}", "the year's stem {n} nourishes your stem {s}")}


def test_can_neu_dung_chieu_o_tieu_de_va_hoi_dap(trang_nam_tuoi):
    from app.kb import ten as T
    gap = set()
    for vi, en in trang_nam_tuoi:
        n, s = vi["can_chi_nam"].split()[0], vi["nguoi"]["can_chi"].split()[0]
        i = next(i for i, x in enumerate(vi["diem_nhan"]) if x["can_cu"].startswith("Thiên can"))
        hd = next(h for h in vi["hoi_dap"] if "hợp, kỵ gì" in h["hoi"])["dap"]
        hd_en = en["hoi_dap"][vi["hoi_dap"].index(next(h for h in vi["hoi_dap"] if "hợp, kỵ gì" in h["hoi"]))]["dap"]
        assert "bị bạn" not in str(vi["diem_nhan"]) + hd and "được bạn sinh" not in str(vi["diem_nhan"]) + hd
        q = vi["quan_he"]["can"]
        if q not in _QH_CAN:
            continue
        gap.add(q)
        cau, cau_en = _QH_CAN[q]
        with ngon_ngu.dung("en"):
            cau_en = cau_en.format(n=T.ten("can", n), s=T.ten("can", s))
        for van in (vi["diem_nhan"][i]["tieu_de"], hd):
            assert cau.format(n=n, s=s).lower() in van.lower(), van
        for van in (en["diem_nhan"][i]["tieu_de"], hd_en):
            assert cau_en.lower() in van.lower(), van
    assert gap == set(_QH_CAN)


def test_moi_quan_he_can_deu_la_cau_du():
    """100 cặp can: tiêu đề nêu đủ hai can (hoặc «trùng»), không câu cụt."""
    k = ntq.KB["theo_tuoi"]["cau_can"]
    assert set(k) == {"trung", "ngu_hop", "sinh", "bi_sinh", "khac", "bi_khac", "binh_hoa"}
    with ngon_ngu.dung("en"):
        en = nth._kb("nam_tong_quan_kb.json")["theo_tuoi"]["cau_can"]
        assert set(en) == set(k)
        for m in k:
            assert "{s}" in k[m] and "{s}" in en[m] and (m == "trung" or ("{n}" in k[m] and "{n}" in en[m]))


# ---- 2. trực nói chung ≠ xét riêng ngày này -----------------------------------------------------------------------
def test_truc_khong_noi_nguoc_viec_lon(ngay_vi, ngay_en):
    for vi, en in zip(ngay_vi, ngay_en):
        a, b = vi["tra_loi_nhanh"], en["tra_loi_nhanh"]
        assert f"— hợp {vi['truc']['hop']}" not in a
        assert f"Trực này nói chung hợp {vi['truc']['hop']}." in a, a
        assert f"good for {en['truc']['hop']}" not in b and f"generally linked with {en['truc']['hop']}." in b, b
        if any(v["danh_gia"] != "binh" for v in vi["viec_lon"]):
            assert " Xét riêng ngày này, theo cách chọn ngày của trang" in a
            assert " For this particular day, by this site's date rules" in b


def test_truc_khong_tra_danh_sach_tranh(ngay_vi, ngay_en):
    """Bn2: `truc.tranh` ngược luật chọn ngày (`tranh_truc`) → không trả ra API."""
    assert all("tranh" not in x["truc"] for x in ngay_vi + ngay_en)


# ---- 3. «việc khác nên hoãn» không phải một việc nên làm ----------------------------------------------------------
def test_viec_khac_nen_hoan_khong_nam_o_muc_nen(ngay_vi, ngay_en):
    co = 0
    for d, vi, en in zip(NGAY, ngay_vi, ngay_en):
        c = hl._calc(d)
        for k in (vi, en):
            assert not {x["ma"] for x in k["nghi"]} & set(HOAN)
            ma_ky = [x["ma"] for x in k["ky"]]
            assert len(ma_ky) == len(set(ma_ky)) and not set(HOAN) <= set(ma_ky)
        assert "việc khác nên hoãn" not in vi["tra_loi_nhanh"].lower()
        assert "postpone everything else" not in en["tra_loi_nhanh"].lower()
        if set(HOAN) & set(c["nghi"] + c["ky"]):
            assert {x["ma"] for x in vi["ky"]} & set(HOAN)
        if "馀事勿取" in c["nghi"] and "诸事不宜" not in c["nghi"] + c["ky"] and vi["nghi"]:
            co += 1
            assert "Sách khuyên chỉ làm các việc ở mục Nên, việc khác để ngày khác." in vi["tra_loi_nhanh"]
            assert "advises doing only what is listed as favorable" in en["tra_loi_nhanh"]
        # không việc nào khác bị rơi mất
        assert [x["ma"] for x in vi["nghi"]] == [m for m in c["nghi"] if m not in HOAN]
        assert [x["ma"] for x in vi["ky"] if x["ma"] not in HOAN] == [m for m in c["ky"] if m not in HOAN]
    assert co == 141


# ---- 4. xông đất: mỗi tuổi một lần --------------------------------------------------------------------------------
_CHI = "|".join(t.CHI)


def _dem_chi(ds: list[str]) -> list[str]:
    return [c for x in ds for c in re.findall(_CHI, x.split(" (")[0])]


def test_xong_dat_moi_tuoi_mot_lan():
    from app.kb import ten as T
    for nam in range(2026, 2032):
        trang_nam = tdg.xong_dat_nam(nam)
        ca = [tt.xong_dat(nam, ns) for ns in TUOI] + [tdg.xong_dat_luan(nam, 1946), trang_nam]
        chi_n = t.can_chi_nam(nam)[1]
        tam_tai = {c for c in t.CHI if t.pham_tam_tai(c, chi_n)}
        for d in ca:
            con = _dem_chi(d["nen_tranh"])
            assert len(con) == len(set(con)), d["nen_tranh"]
            assert tam_tai <= set(con)
            for c in tam_tai:       # tuổi vừa xung vừa Tam tai vẫn ghi đủ hai lý do
                assert "Tam tai" in next(x for x in d["nen_tranh"] if c in x.split(" (")[0])
            cau = re.search(r"[Nn]ên tránh (.+?)\.", re.sub(r" \([^)]*\)", "", d["tra_loi_nhanh"])).group(1)
            trong_cau = re.findall(_CHI, cau)
            assert len(trong_cau) == len(set(trong_cau)) and set(trong_cau) == set(con), cau
            with ngon_ngu.dung("en"):
                en = (nth.xong_dat_nam if d is trang_nam else nth.xong_dat)(d)
                ten = [T.muc("chi", c)["nghia"] for c in t.CHI]
            assert len(en["nen_tranh"]) == len(d["nen_tranh"])
            for van in ("; ".join(x.split(" (")[0] for x in en["nen_tranh"]),
                        re.search(r"(?:Avoid|should not be born) (.+?)\.", re.sub(r" \([^)]*\)", "", en["tra_loi_nhanh"].replace("(xong dat) ", ""))).group(1)):
                dem = re.findall("|".join(ten), van)
                assert len(dem) == len(set(dem)) == len(con), van
            assert not re.search("[À-ỹ]", en["tra_loi_nhanh"] + "".join(en["nen_tranh"]))


def test_xong_dat_xung_nam_trung_xung_chu():
    """Gia chủ cùng con giáp với năm: xung năm = xung gia chủ → một mục, đủ hai lý do."""
    d = tdg.xong_dat_luan(2026, 1966)                      # Bính Ngọ × Bính Ngọ
    assert d["nen_tranh"][0] == "Tuổi Tý (xung năm Ngọ, xung tuổi gia chủ Ngọ)"
    assert "tuổi Tý, tuổi Tý" not in d["tra_loi_nhanh"]


# ---- 5. thai thần ở giữa buồng -------------------------------------------------------------------------------------
def test_thai_than_giua_buong(ngay_vi, ngay_en):
    co = 0
    for d, vi, en in zip(NGAY, ngay_vi, ngay_en):
        assert "Trung cung" not in vi["thai_than"] and "Center" not in en["thai_than"]
        if hl._calc(d)["thai_than"].endswith("房内中"):
            co += 1
            assert vi["thai_than"].endswith("ở giữa buồng") and en["thai_than"].endswith("in the middle of the bedroom")
    assert co == 36


# ---- 6. câu trả lời nhanh trang tuổi --------------------------------------------------------------------------------
def test_tra_loi_nhanh_trang_tuoi_khong_chong_hai_cham(trang_nam_tuoi):
    for vi, en in trang_nam_tuoi:
        for van in (vi["tra_loi_nhanh"], en["tra_loi_nhanh"]):
            for cau in re.split(r"(?<=[.!?])\s+", van):
                assert cau.count(":") <= 1, cau
        assert not re.search(r": (Điểm|Điều)", vi["tra_loi_nhanh"])
        assert len(vi["tra_loi_nhanh"].split()) <= 90
        for x in vi["diem_nhan"] + en["diem_nhan"]:
            if x["loai"] != "trung":
                assert ":" not in x["tieu_de"], x["tieu_de"]


def test_thu_tu_diem_nhan_giu_nguyen(trang_nam_tuoi):
    """Đổi chữ tiêu đề không được đổi thứ tự: địa chi → Tam tai → làm nhà → can → mệnh trong cùng nhóm."""
    hang = {"Địa chi": 0, "Tam tai": 1, "Tuổi mụ": 2, "Thiên can": 3, "Nạp âm": 4, "Cửu Diệu": 5}
    nhom = {"thuan": 0, "luu_y": 1, "trung": 2}
    for vi, _ in trang_nam_tuoi:
        k = [(nhom[x["loai"]], next(v for m, v in hang.items() if x["can_cu"].startswith(m))) for x in vi["diem_nhan"]]
        assert k == sorted(k)


# ---- 7. mua xe (Bn4): bảng ngày không có mục riêng -----------------------------------------------------------------
def test_mua_xe_noi_ro_bang_ngay_khong_co_muc_rieng():
    v = hl._VIEC["mua_xe"]
    nen = kieng = 0
    for d in NGAY:
        c = hl._calc(d)
        ly = hl._ly_do(c, v)
        assert not any("ghi việc này trong mục" in x for x in ly)
        for ma, dau, dau_en in (("nghi", "nên mua nhà đất", "favorable for buying"), ("ky", "kiêng mua nhà đất", "under Avoid for buying")):
            if "置产" in c[ma]:
                nen, kieng = nen + (ma == "nghi"), kieng + (ma == "ky")
                x = next(x for x in ly if dau in x)
                assert "không có mục riêng cho mua xe" in x
                with ngon_ngu.dung("en"):
                    e = lich_hien.ly_do(x)
                assert dau_en in e and "no separate entry for buying a vehicle" in e
    assert nen
    # việc khác giữ câu cũ
    assert any("sách lịch ghi việc này trong mục Nên" in hl._ly_do(hl._calc(d), hl._VIEC["cuoi_hoi"]) for d in NGAY)


# ---- 8. câu Việt đã đổi nghĩa → bản Anh theo -----------------------------------------------------------------------
def test_ban_anh_theo_cau_viet_da_doi():
    with ngon_ngu.dung("en"):
        lich, dg, nam = (nth._kb(x) for x in ("hoang_lich_kb.json", "tuoi_dan_gian_kb.json", "nam_tong_quan_kb.json"))
    assert "goal" not in lich["truc"]["执"]["hop"] and "pest" in lich["truc"]["执"]["hop"]
    assert "stove" not in str(lich["nghi_ky"]["出火"]) and "altar" in lich["nghi_ky"]["出火"]["ten"]
    assert "three mountains" not in dg["han_nam"]["tam_sat"]["nghia"]
    assert "opening a business" in dg["tam_tai"]["nghia"] and "opening a business" in nam["tam_tai_loi"]
    assert dg["can_voi_chu"]["sinh_chu"].startswith("this person's") and dg["nap_am"]["sinh"].startswith("this person's")


def test_khong_lap_chu_ngay_o_ngay_kieng(ngay_vi):
    for vi in ngay_vi:
        assert not re.search(r"ngày [^,.;()]*(kỵ nhật|\bngày\b)", " ".join([vi["tra_loi_nhanh"].split("vì là", 1)[-1] if "vì là" in vi["tra_loi_nhanh"] else ""]
                                                                      + [x["ten"] for x in vi["ky_dan_gian"]]).split(" Xung tuổi")[0])


def test_khong_vua_khuyen_lam_viec_o_muc_nen_vua_kieng_moi_viec():
    """35 / 730 ngày: câu trả lời nói "chỉ làm các việc ở mục Nên" trong khi mục Kiêng ghi "Mọi việc nên hoãn"."""
    import datetime as dt
    from app.luangiai import hoang_lich as hl
    d = dt.date(2026, 1, 1)
    for i in range(730):
        x = hl.ngay_xem(d + dt.timedelta(i), None, None, None)
        if "Sách khuyên chỉ làm các việc ở mục Nên" in x["tra_loi_nhanh"]:
            assert all("Mọi việc" not in k["ten"] for k in x["ky"]), x["ngay"]

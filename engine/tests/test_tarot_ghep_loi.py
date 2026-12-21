# -*- coding: utf-8 -*-
"""Soát vòng 2 (DUYET-9, Tarot) — lỗi GHÉP LỜI của bài đọc: engine nối lời KB sai chỗ / lặp / lộ mã thô.

Mỗi test khoá một lỗi hai vòng soát tìm ra (viết trước khi sửa, đỏ trên mã cũ)."""
from __future__ import annotations

import datetime as dt
import re

import pytest

from app import ngon_ngu
from app.kb import tarot_kb as kb
from app.luangiai import tarot as tr

XEM = dt.date(2026, 12, 21)
# Quá khứ – Hiện tại – Sắp tới: Vua Cốc · 7 Tiền · Ngôi Sao ngược (7 Tiền và Ngôi Sao xung nhau, cả hai bị kìm).
BA_LA = [{"id": "coc_vua"}, {"id": "tien_7"}, {"id": "dai_17", "nguoc": True}]
CAU_TC = "Chuyện tình cảm của tôi có thành không?"


def _chuoi(o, p=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from _chuoi(v, f"{p}/{k}")
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from _chuoi(v, f"{p}/{i}")
    elif isinstance(o, str):
        yield p, o


def _chuong(bc: dict, ma: str) -> dict:
    return next(c for c in bc["chuong"] if c["ma"] == ma)


def _bc(trai_bai="ba_la_thoi_gian", la=BA_LA, **kw):
    kw.setdefault("cau_hoi", CAU_TC)
    kw.setdefault("chu_de", "tinh_cam")
    return tr.bao_cao(trai_bai, la, ngay_xem=XEM, **kw)


# ------------------------------------------------------------------ 1. "Theo lá lời khuyên" chỉ khi có vị trí Lời khuyên
def test_khong_goi_la_loi_khuyen_khi_trai_bai_khong_co_vi_tri_ay():
    bc = _bc()
    h = next(x for x in _chuong(bc, "tra_loi")["hop"] if x["loai"] == "loi_khuyen")
    assert not h["huong_xu_ly"].startswith("Theo lá lời khuyên")
    viec = kb.mot_la("dai_17")["viec_lv"]["n"]["tinh_cam"]
    assert h["huong_xu_ly"] == f"Từ lá Ngôi Sao (ngược) (Sắp tới): {viec}"     # câu VIỆC, không phải câu mô tả lĩnh vực
    assert "advice" not in " ".join(h["can_cu"]) and "vị trí lời khuyên" not in " ".join(h["can_cu"])


def test_trai_bai_co_vi_tri_loi_khuyen_van_ghi_theo_la_loi_khuyen():
    bc = _bc("ba_la_loi_khuyen")
    h = next(x for x in _chuong(bc, "tra_loi")["hop"] if x["loai"] == "loi_khuyen")
    viec = kb.mot_la("dai_17")["viec_lv"]["n"]["tinh_cam"]
    assert h["huong_xu_ly"] == f"Theo lá lời khuyên (Ngôi Sao (ngược)): {viec}"


# ------------------------------------------------------------------ 2. hai lá xung nhau, không lá nào được tiếp sức
def test_hop_xung_khong_bao_lam_viec_cua_la_duoc_tiep_suc():
    bc = _bc()
    xung = [h for h in _chuong(bc, "dong_chay")["hop"] if h.get("quan_he") == "xung"]
    assert xung
    for h in xung:
        assert "tiếp sức trước" not in h["huong_xu_ly"]
        assert h["huong_xu_ly"] == "Chọn một hướng làm trước, xong rồi mới tới hướng kia."


# ------------------------------------------------------------------ 3. không lộ mã thô hop / xung
def test_khong_lo_ma_quan_he_tho():
    bc = _bc()
    for p, s in _chuoi(bc):
        assert not re.search(r"→ (hop|manh|trung)\b", s), (p, s)
    assert any("Nước × Đất → hợp" in s for _p, s in _chuoi(bc))


# ------------------------------------------------------------------ 4. số thập phân theo kiểu Việt
def test_diem_nghieng_dinh_dang_so_viet():
    bc = _bc()
    cc = _chuong(bc, "tra_loi")["hop"][0]["can_cu"][0]
    assert "Điểm −0,25 " in cc, cc
    assert not re.search(r"-\d\.\d", cc)


def test_diem_nghieng_ban_anh_dung_dau_cham():
    with ngon_ngu.dung("en"):
        bc = tr.bao_cao("ba_la_thoi_gian", BA_LA, cau_hoi="Will my relationship work out?", chu_de="tinh_cam", ngay_xem=XEM)
    cc = _chuong(bc, "tra_loi")["hop"][0]["can_cu"][0]
    assert "−0.25" in cc and "−0,25" not in cc, cc


# ------------------------------------------------------------------ 5. "Waite (RWS): Waite:"
def test_khong_lap_chu_waite():
    bc = _bc()
    for p, s in _chuoi(bc):
        assert "Waite (RWS): Waite:" not in s, (p, s)
    assert any(s.startswith("Waite (RWS): người nhìn cây tiền") for _p, s in _chuoi(bc))


# ------------------------------------------------------------------ 6. nhãn Marseille của lá ẩn phụ
def test_nhan_marseille_an_phu_la_mathers_papus():
    bc = _bc()
    cc = [c for h in _chuong(bc, "viec_nen_lam")["hop"] for c in h.get("can_cu", [])]
    assert any(c.startswith("Marseille (Mathers 1888, Papus 1892): Sept de Denier") for c in cc), cc
    assert not any("Jodorowsky" in c and "Denier" in c for c in cc)
    assert any(c.startswith("Marseille (Jodorowsky, tóm ý): L'Étoile") for c in cc), cc     # ẩn chính giữ nhãn cũ


# ------------------------------------------------------------------ 7. câu căn cứ lá ngược nói đúng nguồn
def test_can_cu_la_nguoc_noi_dung_nguon():
    bc = _bc(la=[{"id": "coc_vua"}, {"id": "tien_7", "nguoc": True}, {"id": "dai_17"}])
    tat = [s for _p, s in _chuoi(bc)]
    assert not any("lối Waite (tính chất bị chặn" in s for s in tat)
    assert any("nghĩa ngược Waite 1910 (Mathers 1888 phụ)" in s for s in tat)


# ------------------------------------------------------------------ 8. hướng nhìn: căn cứ in hướng GỐC của hình
def test_huong_nhin_can_cu_in_huong_goc():
    bc = _bc()
    h = next(x for x in _chuong(bc, "dong_chay")["hop"] if x["tieu_de"] == "Hướng nhìn: Ngôi Sao")
    assert "nhân vật trên lá Ngôi Sao nhìn sang phải (lá ngược nên quay về phía kia)" in h["can_cu"][0], h["can_cu"]
    h2 = next(x for x in _chuong(bc, "dong_chay")["hop"] if x["tieu_de"] == "Hướng nhìn: Vua Cốc")
    assert "nhìn sang trái;" in h2["can_cu"][0]


# ------------------------------------------------------------------ 9. không lặp ý trong hộp / giữa các chương
def test_hop_vi_tri_khong_lap_cau_viec():
    la = [{"id": "coc_vua"}, {"id": "tien_7"}, {"id": "tien_2"}]
    bc = _bc(la=la, cau_hoi="Chuyện tiền bạc của tôi có ổn không?", chu_de="tien_bac")
    for c in bc["chuong"]:
        for h in c["hop"]:
            hx = h.get("huong_xu_ly")
            if not hx:
                continue
            for cau in re.split(r"(?<=[.!?;])\s+", h["noi_dung"]):
                assert tr._giong(cau, hx) <= 0.7, (c["ma"], h["tieu_de"], cau, hx)


def test_chuong_viec_khong_lap_cau_da_noi():
    bc = _bc()
    # câu việc theo lĩnh vực đã nói ở chương Câu chuyện / hộp lời khuyên của Câu trả lời (câu việc chung của lá có ở mọi
    # hộp từng vị trí theo thiết kế nên không tính)
    da = [h.get("huong_xu_ly") or "" for h in _chuong(bc, "cau_chuyen")["hop"]]
    da += [h["huong_xu_ly"] for h in _chuong(bc, "tra_loi")["hop"] if h["loai"] == "loi_khuyen"]
    viec_tc = kb.mot_la("tien_7")["viec_lv"]["x"]["tinh_cam"]
    assert viec_tc in da                                     # chỗ cần canh của câu chuyện đã nói câu này
    noi = [h["noi_dung"] for h in _chuong(bc, "viec_nen_lam")["hop"]]
    assert viec_tc not in noi and len(noi) >= 2
    for h in _chuong(bc, "viec_nen_lam")["hop"]:
        for x in da:
            assert tr._giong(h["noi_dung"], x) <= 0.7, (h["noi_dung"], x)


def test_an_chinh_nguoc_greer_toi_da_mot_cau():
    bc = _bc(nam_sinh=1990)
    h = next(x for x in _chuong(bc, "tung_la")["hop"] if (x.get("la") or {}).get("id") == "dai_17")
    gr = h["greer_nguoc"]
    assert gr["mat_tieu_cuc_can_chu_y"] not in h["noi_dung"]
    assert "mat_tich_cuc" not in gr          # tệp Greer không có khoá này — không trả trường rỗng


# ------------------------------------------------------------------ 10. chủ đề "Bản thân" không đọc theo lĩnh vực công việc
def test_chu_de_ban_than_khong_thanh_cong_viec():
    bc = _bc(cau_hoi="Tôi đang là người thế nào?", chu_de="ban_than")
    assert bc["linh_vuc"] is None
    assert not any("Trong chuyện công việc" in s for _p, s in _chuoi(bc))


def test_chu_de_ban_than_van_theo_linh_vuc_cau_neu_ro():
    bc = _bc(cau_hoi="Tôi có nên đổi việc không?", chu_de="ban_than")
    assert bc["linh_vuc"] == "cong_viec"


# ------------------------------------------------------------------ 11. TUOI-16
_NGUOI_LON = re.compile(r"người ấy|người yêu|tình cảm|hẹn hò|tỏ tình|cưới", re.IGNORECASE)


@pytest.mark.parametrize("nam_sinh", [2013, dt.date(2011, 6, 1)])
def test_tre_duoi_16_khong_loi_yeu_duong(nam_sinh):
    bc = _bc(nam_sinh=nam_sinh)
    bo_qua = ("/hieu_cau/", "/chu_de", "/linh_vuc", "/da_tinh/")
    for p, s in _chuoi(bc):
        if p.startswith(bo_qua) or p.endswith("/ma_mau"):
            continue
        assert not _NGUOI_LON.search(s), (p, s)
        assert "/greer_nguoc/" not in p, p


def test_du_16_tuoi_van_doc_nhu_nguoi_lon():
    bc = _bc(nam_sinh=dt.date(2010, 12, 21))          # tròn 16 tuổi đúng ngày xem
    assert bc["linh_vuc"] == "tinh_cam"
    assert any("/greer_nguoc/" in p for p, _s in _chuoi(bc))


def test_khong_biet_tuoi_nhu_cu():
    bc = _bc()
    assert bc["linh_vuc"] == "tinh_cam"

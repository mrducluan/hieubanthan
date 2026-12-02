# -*- coding: utf-8 -*-
"""Kiểm định #399 (Phong Thủy Vận 9 — Thẩm Thị & Trạch Vận Tân Án):
- 2–5 trùng điệp so sao năm với cặp sao gốc của ĐÚNG cung có cửa (không phải cung hướng nhà).
- Cửa chính đọc từ `bo_cuc` trước hướng nhà; năm theo Lập Xuân; Nguyệt Hoàng táo bếp.
- Học thuật dùng đúng mã tổ hợp của `huyen_khong._to_hop` (Hợp Thập trước đây không bao giờ khớp).
- Tách Đời sống (`can_cu_sach`) vs Học thuật (`ung_dung_co_dien.diem_hoc_thuat`), song ngữ VI ↔ EN."""
from __future__ import annotations

import datetime as dt
import json
import re

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.kb import phongthuy_tham_thi_kb as pt_kb
from app.luangiai import phongthuy_doi_song as ptd, phongthuy_tham_thi_trach_van as pttv

VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")


def _b_cua(phuong_cua: str, son: int, huong: int) -> dict:
    """Bàn sao giả: chỉ cung ở `phuong_cua` mang cặp (son, huong); các cung khác 1-1."""
    return {"van": 9, "cuc": "song_tinh_dao_huong",
            "cung": [{"phuong": p, "son": son if p == phuong_cua else 1, "huong": huong if p == phuong_cua else 1}
                     for p in pttv._HUONG_CUNG]}


def test_trung_diep_doc_dung_cap_sao_cua_cung_co_cua():
    # Năm 2026: sao 5 tới cung Ly (Nam). Cửa ở Nam, cung Nam có sao 2 → trùng điệp.
    m = pttv.phat_hien_trung_diep_2_5(_b_cua("Nam", 2, 6), "Đông", dt.date(2026, 6, 1), bo_cuc_in={"vi_tri": {"cua_chinh": "Nam"}})
    assert m is not None and m["trang"] == "tr. 390" and "Nam" in m["su_kien"]
    # Cặp 2–5 nằm ở cung hướng nhà (Đông) nhưng cửa ở Nam (cung Nam 1-1) → KHÔNG trùng điệp (lỗi cũ của #405)
    assert pttv.phat_hien_trung_diep_2_5(_b_cua("Đông", 2, 5), "Đông", dt.date(2026, 6, 1),
                                         bo_cuc_in={"vi_tri": {"cua_chinh": "Nam"}}) is None
    with ngon_ngu.dung("en"):
        en = pttv.phat_hien_trung_diep_2_5(_b_cua("Nam", 2, 6), "Đông", dt.date(2026, 6, 1), bo_cuc_in={"vi_tri": {"cua_chinh": "Nam"}})
    assert en is not None and not VIET.search(json.dumps(en, ensure_ascii=False))


def test_hoc_thuat_khop_ma_to_hop_that_va_bon_cuc():
    gap = {"hop_thap": 0, "tam_ban_quai": 0, "thanh_mon": 0, "linh_chinh": 0}
    for nam_xay in (1995, 2010, 2025):
        for son in hk.THE_TINH:
            ma, m = pttv.phat_hien_ngoi_nha(hk.trach_ban(nam_xay, son), None)
            assert ma in gap and m is not None
            gap[ma] += 1
            assert "_" not in m["su_kien"], m["su_kien"]
    assert all(gap.values()), gap


def test_nguyet_hoang_tao_bep_va_song_ngu_vi_en():
    ln_th = hk.luu_nguyet_tai(dt.date(2026, 11, 29))
    cung_5 = next(c for c, s in ln_th["cung"].items() if s == 5)
    phuong_5 = next(h for h, c in pttv._HUONG_CUNG.items() if c == cung_5)
    m = pttv.phat_hien_bep_thang({"vi_tri": {"bep": phuong_5}}, None, dt.date(2026, 11, 29))
    assert m is not None and m["trang"] == "tr. 390" and "Hợi" in m["su_kien"]
    with ngon_ngu.dung("en"):
        en = pttv.phat_hien_bep_thang({"vi_tri": {"bep": phuong_5}}, None, dt.date(2026, 11, 29))
    assert en is not None and not VIET.search(json.dumps(en, ensure_ascii=False))


def test_tich_hop_bao_cao_phongthuy_tach_hoc_thuat_va_vi_en_doi_xung():
    sinh = {"nam": 1990, "gioi_tinh": "nam"}
    nha = {"huong": "Nam", "nam_xay": 2025, "bo_cuc": {"vi_tri": {"bep": "Tây Nam", "cua_chinh": "Nam"}}}
    ngay = dt.date(2026, 11, 29)
    vi = ptd.luan_giai(sinh, nha, ngay_xem=ngay)
    assert vi.get("ung_dung_co_dien", {}).get("diem_hoc_thuat")
    with ngon_ngu.dung("en"):
        en = ptd.luan_giai(sinh, nha, ngay_xem=ngay)
    for a, b in zip(vi["chuong"], en["chuong"]):
        assert len(a["can_cu"]) == len(b["can_cu"])
        assert len(a.get("can_cu_sach", [])) == len(b.get("can_cu_sach", []))
        assert not VIET.search(json.dumps(b.get("can_cu_sach", []), ensure_ascii=False))
    assert len(pt_kb.tai().get("quy_tac") or []) == 6


def test_cua_va_bep_doc_tu_ket_qua_luan_bo_cuc():
    """`phongthuy_bo_cuc.luan().da_tinh.vi_tri` để phương ở khoá "cung" — vị trí chỉ có trên sơ đồ phải được đọc."""
    bc_luan = {"da_tinh": {"vi_tri": [{"phong": "cua_chinh", "cung": "Nam"}, {"phong": "bep", "cung": "Tây"}]}}
    assert pttv._phuong_phong(None, bc_luan, "cua_chinh") == "Nam"
    m = pttv.phat_hien_trung_diep_2_5(_b_cua("Nam", 2, 6), "Đông", dt.date(2026, 6, 1), bc_luan=bc_luan)
    assert m is not None and "Nam" in m["su_kien"]


def test_the_quai_nhan_tu_khoa_phep_cua_trach_ban():
    """`huyen_khong.trach_ban(the_quai=True)` trả `phep == "the_quai"` (không có khoá `the_quai`) → phải bắt đúng nhánh thế quái."""
    from app.calc import huyen_khong as hk
    b_tq = hk.trach_ban(2024, "Tý", the_quai=True)
    ma_1933, muc = pttv.phat_hien_ngoi_nha(b_tq, do=None)
    assert ma_1933 == "the_quai" and muc is not None and muc["ten"]



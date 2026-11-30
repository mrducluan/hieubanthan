# -*- coding: utf-8 -*-
"""Đợt 3A — Khoá tính đúng nguyên văn (SX-C) & chuẩn BM-1 cho `ky_mon_kb.json` và `ky_mon_phu_ung_tong_tong.json`."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi

ROOT = Path(__file__).resolve().parents[1]
KM_KB = ROOT / "app" / "kb" / "data" / "ky_mon_kb.json"
PU_NGUON = ROOT / "fixtures" / "nguon" / "ky_mon_phu_ung_tong_tong.json"

VIEC_CO_THU = {"gap_go", "giay_to", "hoa_giai", "thu_no", "ky_ket", "tinh_tam"}
VIEC_HIEN_DAI = {"mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu"}


def test_ky_mon_kb_sx_c_va_khong_trung_cua_khai():
    n, loi = sach_ghi.kiem_tep(KM_KB)
    assert n >= 59
    assert not loi, f"ky_mon_kb.json vi phạm SX-C: {loi}"

    d = json.loads(KM_KB.read_text(encoding="utf-8"))
    # Trực Phù có nguyên văn Phù Ứng Kinh; 3 thần xa/tran/tuoc giữ biên tập
    assert d["than"]["phu"]["sach"]["han"] == "六甲六儀互為直符天之貴神也"
    for ma in ("xa", "tran", "tuoc"):
        assert "sach" not in d["than"][ma]

    # 6 việc cổ thư khớp nguồn (hoa_giai dùng chữ 集 chuẩn Cổ Kim Đồ Thư, không phải chữ OCR sai 築)
    assert d["viec"]["hoa_giai"]["sach"]["han"] == "休門宜和集萬事"
    assert d["viec"]["hoa_giai"]["sach"]["nguon"] == "ky_mon_co_kim_do_thu"
    assert "sach" not in d["viec"]["di_xa"]  # tránh trùng câu cửa Khai trên UI
    for ma in VIEC_CO_THU:
        assert "sach" in d["viec"][ma] and sach_ghi.loi(d["viec"][ma]["sach"])
    for ma in VIEC_HIEN_DAI:
        assert "sach" not in d["viec"][ma]


def test_kho_nguon_phu_ung_dat_bm1():
    raw = PU_NGUON.read_text(encoding="utf-8")
    meta = json.loads(raw)
    assert meta.get("school_id") == "ky_mon_chuyen_ban"
    assert meta.get("ban")
    assert meta.get("can_doi_chieu") is True
    for cam in ("qimen-fuying-kb", "qimen-tongzong-kb", "qimen_fuying_kb", "qimen_tongzong_kb"):
        assert cam not in raw, f"Lọt tên kho cục bộ `{cam}` trong {PU_NGUON.name}"

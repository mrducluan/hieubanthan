# -*- coding: utf-8 -*-
"""PR 3A — Khoá nguyên văn Kỳ Môn Độn Giáp từ Cảnh Hựu Độn Giáp Phù Ứng Kinh (Tống, 1035)
và Kỳ Môn Độn Giáp Thống Tông (1925) trong `ky_mon_kb.json`.

- 8 mục mới (`than.phu` + 7 việc cổ thư `di_xa`, `gap_go`, `ky_ket`, `giay_to`, `hoa_giai`, `thu_no`, `tinh_tam`)
  phải khớp từng ký tự với `fixtures/nguon/ky_mon_phu_ung_tong_tong.json` và vượt qua bộ kiểm SX-C (`sach_ghi.kiem_tep`).
- 4 việc quản trị hiện đại (`mo_thi_truong`, `ra_mat`, `canh_tranh`, `chinh_doi_ngu`) và 3 thần chưa có câu định nghĩa
  độc lập (`xa`, `tran`, `tuoc`) giữ trung thực không ép gán sách."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import ky_mon_kb, sach_ghi

ROOT = Path(__file__).resolve().parents[1]
KM_KB = ROOT / "app" / "kb" / "data" / "ky_mon_kb.json"

VIEC_CO_THU = ("di_xa", "gap_go", "ky_ket", "giay_to", "hoa_giai", "thu_no", "tinh_tam")
VIEC_HIEN_DAI = ("mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu")
THAN_KHONG_EP = ("xa", "tran", "tuoc")


def test_moi_cau_phu_ung_thong_tong_khop_nguyen_van():
    n, loi = sach_ghi.kiem_tep(KM_KB)
    assert n >= 60
    assert not loi, f"ky_mon_kb.json vi phạm khuôn SX-C: {loi}"

    van = sach_ghi.van_nguon("ky_mon_phu_ung_tong_tong")
    d = json.loads(KM_KB.read_text(encoding="utf-8"))

    # 1. Trực Phù (than.phu)
    s_phu = d["than"]["phu"].get("sach")
    assert s_phu and s_phu["nguon"] == "ky_mon_phu_ung_tong_tong"
    assert sach_ghi.chuan(s_phu["han"]) in van
    assert ky_mon_kb.loi_sach(s_phu)

    # 2. 7/11 Việc cổ thư nói trực tiếp
    for ma in VIEC_CO_THU:
        s = d["viec"][ma].get("sach")
        assert s and s["nguon"] == "ky_mon_phu_ung_tong_tong", f"Thiếu sach cho viec.{ma}"
        assert sach_ghi.chuan(s["han"]) in van, f"viec.{ma}.han không khớp kho nguồn Phù Ứng / Thống Tông"
        assert ky_mon_kb.loi_sach(s)


def test_giu_trung_thuc_khong_ep_gan_sach_cho_viec_hien_dai_va_3_than():
    d = json.loads(KM_KB.read_text(encoding="utf-8"))
    for ma in VIEC_HIEN_DAI:
        assert "sach" not in d["viec"][ma], f"Không ép gán nguyên văn cho việc quản trị hiện đại: {ma}"
    for ma in THAN_KHONG_EP:
        assert "sach" not in d["than"][ma], f"Không ép gán câu bùa chú/cách cục cho thần: {ma}"

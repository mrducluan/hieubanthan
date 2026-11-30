# -*- coding: utf-8 -*-
"""Đợt 3B — Khoá 7/20 nguyên tắc có trường phụ `cau_goc` trong `phongthuy_tam_yeu.json`
khớp kho nguồn `fixtures/nguon/duong_trach_tam_yeu.json` (OCR `can_doi_chieu=true`, mức `tom_y_co_thu`).

- Giữ nguyên `tom_y: true` và lời tóm ý `y` gốc của cả 20 nguyên tắc (không gộp lẫn câu Hán với lời tóm ý khác vế).
- 7 nguyên tắc có `cau_goc` phải khớp từng ký tự với `duong_trach_tam_yeu.json`, có `am` và `y` dịch sát riêng."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi

ROOT = Path(__file__).resolve().parents[1]
TY_KB = ROOT / "app" / "kb" / "data" / "phongthuy_tam_yeu.json"

CO_CAU_GOC = {
    "tam_yeu", "chu_o_dau", "bep_nuoi_nguoi", "bon_loai_nha",
    "hai_nhom_dong_tay", "bon_du_nien_tot", "sao_tot_dung_cho",
}


def test_7_nguyen_tac_cau_goc_khop_kho_nguon_va_giu_tom_y():
    n, loi = sach_ghi.kiem_tep(TY_KB)
    assert n == 217
    assert not loi, f"phongthuy_tam_yeu.json vi phạm SX-C: {loi}"

    van = sach_ghi.van_nguon("duong_trach_tam_yeu")
    d = json.loads(TY_KB.read_text(encoding="utf-8"))
    theo_ma = {x["ma"]: x for x in d["nguyen_tac"]}
    assert len(theo_ma) == 20

    for ma, m in theo_ma.items():
        assert m.get("tom_y") is True, f"{ma} phải giữ tom_y=true cho lời tóm ý"
        if ma in CO_CAU_GOC:
            cg = m.get("cau_goc")
            assert isinstance(cg, dict) and cg.get("han") and cg.get("am") and cg.get("y")
            assert sach_ghi.chuan(cg["han"]) in van, f"{ma}.cau_goc.han không khớp kho nguồn"
        else:
            assert "cau_goc" not in m

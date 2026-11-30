# -*- coding: utf-8 -*-
"""PR 3B — Khoá 12/20 nguyên tắc cốt lõi của `phongthuy_tam_yeu.json` khớp kho nguồn
`fixtures/nguon/duong_trach_tam_yeu.json` (khối 【原文】 OCR RapidOCR, `can_doi_chieu=true`, mức `tom_y_co_thu`).

- 12 nguyên tắc đã đối chiếu phải khớp từng ký tự với kho nguồn, có phiên âm `am`, không còn `tom_y`,
  và toàn tệp vượt qua `sach_ghi.kiem_tep()`.
- 8 nguyên tắc còn lại giữ trung thực `tom_y: true` (không ép gán câu không tương ứng trực diện)."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi
from app.luangiai import phongthuy_tam_yeu as pty

ROOT = Path(__file__).resolve().parents[1]
TY_KB = ROOT / "app" / "kb" / "data" / "phongthuy_tam_yeu.json"

DA_DOI_CHIEU = {
    "tam_yeu", "cua_la_goc", "chu_o_dau", "bep_nuoi_nguoi", "bon_loai_nha",
    "hai_nhom_dong_tay", "bep_cung_nhom", "bon_du_nien_tot", "bon_du_nien_xau",
    "sao_tot_dung_cho", "du_nien_hop_nhom", "bep_theo_dieu_can",
}


def test_12_nguyen_tac_khop_nguyen_van_can_long_1787():
    n, loi = sach_ghi.kiem_tep(TY_KB)
    assert n == 217
    assert not loi, f"phongthuy_tam_yeu.json vi phạm SX-C: {loi}"

    van = sach_ghi.van_nguon("duong_trach_tam_yeu")
    d = json.loads(TY_KB.read_text(encoding="utf-8"))
    theo_ma = {x["ma"]: x for x in d["nguyen_tac"]}
    assert len(theo_ma) == 20

    for ma in DA_DOI_CHIEU:
        m = theo_ma[ma]
        assert not m.get("tom_y"), f"{ma} đã có nguyên văn không nên còn tom_y=true"
        assert m.get("han") and m.get("am"), f"{ma} thiếu han hoặc am"
        assert sach_ghi.chuan(m["han"]) in van, f"{ma}.han không khớp bản khắc gỗ 1787"
        assert sach_ghi.loi(m)

    for ma, m in theo_ma.items():
        if ma not in DA_DOI_CHIEU:
            assert m.get("tom_y") is True, f"{ma} chưa đối chiếu nguyên văn phải giữ tom_y=true"


def test_cong_cu_so_do_chay_sach_sau_nang_cap_1787():
    kq = pty.so_do("Khảm", "Ly", "Tốn", tuoi=35)
    assert kq and kq.get("cap") and len(kq["cap"]) == 3

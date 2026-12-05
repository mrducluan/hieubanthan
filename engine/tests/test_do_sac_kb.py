# -*- coding: utf-8 -*-
"""NL-1 — bộ đo `scripts/do_sac_kb.py` (chỉ báo cáo) chạy được và đo ĐÚNG điều nó nói: câu tóm tắt dựng từ hộp (pilot
Bát tự) riêng theo lá số hơn câu KB theo mức. Bộ đo không chặn gì — test chỉ giữ cho nó không hỏng âm thầm."""
from __future__ import annotations

import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location("do_sac_kb", Path(__file__).parents[1] / "scripts" / "do_sac_kb.py")
ds = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ds)


def test_do_tren_nhieu_la_va_phan_biet_hai_kieu_tom_tat():
    hs = ds.ho_so(12)
    assert len(hs) == 12
    kb, hop = ds.do("battu", hs, "kb"), ds.do("battu", hs, "hop")
    assert kb["so_la"] == hop["so_la"] == 12 and kb["chuong"] and set(kb["chuong"]) == set(hop["chuong"])
    # câu KB theo mức: mỗi chương nhiều nhất 3 câu khác nhau (3 mức); câu từ hộp phải riêng hơn ở ít nhất một chương
    pilot = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "hoc_tap", "quan_he")      # sáu chương của pilot NL-1
    for ma in pilot:
        assert kb["chuong"][ma]["cau_khac_nhau"] <= 3, (ma, kb["chuong"][ma])
    assert any(hop["chuong"][ma]["cau_khac_nhau"] > kb["chuong"][ma]["cau_khac_nhau"] for ma in pilot)
    assert kb["tang_2_sai"] == hop["tang_2_sai"] == 0


def test_tre_duoi_16_va_tu_vi_khong_co_tang_2_sai_cho():
    assert ds.do("battu", ds.TRE, "hop")["tang_2_sai"] == 0
    tv = ds.do("tuvi", ds.ho_so(4))
    assert tv["so_la"] == 4 and tv["chuong"] and tv["tang_2_sai"] == 0


def test_in_bang_khong_loi(capsys):
    ds._in("thử", ds.do("battu", ds.ho_so(2), "kb"))
    assert "câu tóm tắt riêng" in capsys.readouterr().out

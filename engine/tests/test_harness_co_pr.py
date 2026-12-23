# -*- coding: utf-8 -*-
"""Ý 6 — cửa cỡ PR lời (`scripts/harness/kiem_co_pr.py`)."""
import importlib.util
import json
from pathlib import Path

_P = Path(__file__).resolve().parents[2] / "scripts" / "harness" / "kiem_co_pr.py"
_s = importlib.util.spec_from_file_location("kiem_co_pr", _P)
m = importlib.util.module_from_spec(_s)
_s.loader.exec_module(m)

A, B, C = "một câu lời đủ dài để tính", "câu thứ hai cũng đủ dài để tính", "câu thứ ba hoàn toàn mới viết hôm nay"


def _j(*c):
    return json.dumps({"muc": list(c)}, ensure_ascii=False)


def test_dem_cau_moi_va_doi_khong_dem_cau_doi_cho():
    assert m.doi_cau({"a": _j(A, B)}, {"a": _j(B, A)}) == {}                                   # đổi thứ tự
    assert m.doi_cau({"a": _j(A, B), "b": _j()}, {"a": _j(A), "b": _j(B)}) == {}                 # dời sang tệp khác
    assert m.doi_cau({"a": _j(A)}, {"a": _j(A + " thêm", C)}) == {"a": 2}
    assert m.doi_cau({"a": None}, {"a": _j(A, A)}) == {"a": 2}                                   # tệp mới
    assert m.doi_cau({"a": _j(A, B)}, {"a": None}) == {}                                         # xoá lời thì không tính


def test_khong_tinh_khoa_ky_thuat_va_nhan_ngan():
    assert m.cau({"han": "一 二 三 四 五 六 七", "am": "nhất nhị tam tứ ngũ lục thất", "y": A, "ten": "Tên ngắn", "_ghi": A}) == [A]


def test_tran_va_ngoai_le():
    assert not m.kiem(100, 0, "") and not m.kiem(20, 5000, "") and not m.kiem(90, 60, "")
    assert len(m.kiem(101, 0, "")) == 1 and len(m.kiem(150, 61, "")) == 2
    assert not m.kiem(500, 900, "x\nNgoại lệ cỡ PR: đổi tên một trường ở cả kho, câu chữ không đổi nghĩa\n")
    assert m.kiem(500, 0, "Ngoại lệ cỡ PR: gấp")

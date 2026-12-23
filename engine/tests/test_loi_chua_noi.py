# -*- coding: utf-8 -*-
"""Ý 4 — thước đo "lời chưa nối": bộ theo dõi ghi đúng chỗ được đọc, kể cả khi mã chép dict hay trả thẳng danh sách."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import loi_chua_noi as l  # noqa: E402


def _moi():
    l._DOC.clear()
    return l._boc({"a": {"x": "một", "y": "hai"}, "ds": ["ba", "bốn"], "bang": [["c1", "c2"]], "muc": [{"t": "năm"}]}, ("t.json",))


def test_doc_mot_truong_khong_tinh_truong_ben_canh():
    d = _moi()
    assert d["a"].get("x") == "một"
    assert ("t.json", "a", "x") in l._DOC and ("t.json", "a", "y") not in l._DOC


def test_chep_dict_va_danh_sach_chuoi_deu_tinh():
    d = _moi()
    assert {**d["a"]} == {"x": "một", "y": "hai"} and ("t.json", "a", "y") in l._DOC
    d["ds"], d["bang"], d["muc"]
    assert ("t.json", "ds", "1") in l._DOC and ("t.json", "bang", "0", "1") in l._DOC
    assert ("t.json", "muc", "0", "t") not in l._DOC          # danh sách mục: chưa mở mục thì chưa tính


def test_truong():
    assert l.truong(("t.json", "muc", "3", "loi", "0")) == "loi"

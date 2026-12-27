# -*- coding: utf-8 -*-
"""NN-1 — sổ ngôn ngữ `app/ngon_ngu.json` là một nguồn; mã không thêm nhánh "Việt / không phải Việt" mới.

`la_viet()` chỉ biết hai ngôn ngữ: ngôn ngữ thứ ba rơi vào nhánh "không phải Việt" và nhận chữ tiếng Anh. Sổ nợ
`fixtures/golden/nhanh_ngon_ngu.json` đếm theo tệp, CHỈ GIẢM. Thay bằng: lời → `kb.loi.L` · tên → `kb.ten` · ngày, số →
`kb.dinh_dang` · nối danh sách → `kb.loi.danh_sach` · lỗi HTTP → `loi_http.loi`.
Hạ sổ sau khi gỡ bớt:  GHI_SO_NHANH=1 python -m pytest tests/test_so_ngon_ngu.py
"""
import ast
import json
import os
from pathlib import Path

import pytest

from app import ngon_ngu
from app.kb import dinh_dang as dd
from app.kb.loi import danh_sach

GOC = Path(__file__).resolve().parents[1]
SO = GOC / "fixtures" / "golden" / "nhanh_ngon_ngu.json"


def _dem() -> dict[str, int]:
    ra = {}
    for p in sorted((GOC / "app").rglob("*.py")):
        n = sum(1 for x in ast.walk(ast.parse(p.read_text(encoding="utf-8"))) if isinstance(x, ast.Call)
                and getattr(x.func, "attr", getattr(x.func, "id", "")).lstrip("_") == "la_viet")
        if n:
            ra[p.relative_to(GOC).as_posix()] = n
    return ra


def test_nhanh_viet_khong_viet_chi_giam():
    thuc = _dem()
    so = json.loads(SO.read_text(encoding="utf-8")) if SO.exists() else None
    tang = {k: (so.get(k, 0), v) for k, v in thuc.items() if v > so.get(k, 0)} if so is not None else {}
    assert not tang, f"Thêm nhánh la_viet() (sổ → hiện): {tang}. {__doc__.split('Thay bằng: ')[1].split('.')[0]}."
    if os.environ.get("GHI_SO_NHANH") == "1" or so is None:
        SO.write_text(json.dumps(thuc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        return
    giam = {k: (v, thuc.get(k, 0)) for k, v in so.items() if thuc.get(k, 0) < v}
    assert not giam, f"Đã gỡ bớt, hạ sổ bằng GHI_SO_NHANH=1: {giam}"


def test_moi_ngon_ngu_khai_du_cach_viet():
    khoa = set(ngon_ngu.SO["en"])
    for ma, s in ngon_ngu.SO.items():
        assert khoa <= set(s), (ma, khoa - set(s))
        assert ma == ma.lower() and ngon_ngu.chuan(ma) == ma


@pytest.mark.parametrize("nn,ra", [
    ("vi", ("7/11", "07/02/2027", "11/2026", "T8/2027", "1.234.567", "0,6", "A, B và C")),
    ("en", ("Nov 7", "Feb 7, 2027", "Nov 2026", "Aug 2027", "1,234,567", "0.6", "A, B and C")),
    ("zh-hant", ("11月7日", "2027年2月7日", "2026年11月", "2027年8月", "1,234,567", "0.6", "A、B和C")),
])
def test_ngay_so_danh_sach_theo_so(nn, ra):
    with ngon_ngu.dung(nn):
        assert (dd.ngay_thang(7, 11), dd.ngay(7, 2, 2027, hai_so=True), dd.thang_nam(11, 2026), dd.thang_nam_ngan(8, 2027),
                dd.so(1234567, ","), dd.so(0.6), danh_sach(["A", "B", "C"])) == ra


def test_ngon_ngu_chua_mo_khong_phuc_vu_nguoi_ngoai(monkeypatch):
    monkeypatch.delenv("NGON_NGU_THU", raising=False)
    assert ngon_ngu.tu_yeu_cau("zh-TW") is None and ngon_ngu.tu_yeu_cau("en-US") == "en-US"
    monkeypatch.setenv("NGON_NGU_THU", "zh-Hant")
    assert ngon_ngu.tu_yeu_cau("zh-TW") == "zh-TW"


@pytest.mark.parametrize("nn,ra", [
    ("vi", ("tháng 11/2026", "T8–T9/2027", "T12/2026–T1/2027", "T8/2027", "7/2/2027", "07/02/2027", "7/2", "A; B")),
    ("en", ("November 2026", "Aug–Sep 2027", "Dec 2026–Jan 2027", "Aug 2027", "Feb 7, 2027", "Feb 7, 2027", "Feb 7", "A and B")),
    ("zh-hant", ("2026年11月", "2027年8–9月", "2026年12月–2027年1月", "2027年8月", "2027年2月7日", "2027年2月7日", "2月7日", "A；B")),
])
def test_khoang_thang_ngay_iso_noi_ve(nn, ra):
    with ngon_ngu.dung(nn):
        assert (dd.thang_nam_dai(11, 2026), dd.khoang_thang(8, 2027, 9, 2027), dd.khoang_thang(12, 2026, 1, 2027),
                dd.khoang_thang(8, 2027, 8, 2027), dd.iso("2027-02-07"), dd.iso("2027-02-07T10:00:00Z", hai_so=True),
                dd.iso("2027-02-07", nam=False), dd.noi_ve(["A", "B"])) == ra


def test_khong_viet_cung_ten_thang_tieng_anh_trong_luan_giai():
    """Bảng tên tháng chỉ có ở sổ ngôn ngữ. Ngoại lệ: nơi ĐỌC câu tiếng Anh người dùng gõ, bộ hỏi đáp chỉ dành cho tiếng Anh, bộ lọc."""
    duoc = {"cong_khai.py", "hoidap/kinhdich.py", "luangiai/hoi_en.py", "luangiai/co_van_hieu.py", "luangiai/doi_song_khuon.py"}
    co = {p.relative_to(GOC / "app").as_posix() for p in (GOC / "app").rglob("*.py")
          if '"Oct"' in (t := p.read_text(encoding="utf-8")) or '"October"' in t}
    assert co <= duoc, co - duoc

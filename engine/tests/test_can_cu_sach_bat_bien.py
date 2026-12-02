# -*- coding: utf-8 -*-
"""Bất biến chung của khuôn `can_cu_sach.py` (PR #405):
1. BD-1b: chương / năm chấm `thuan` không nhận vế lưu ý; sự kiện không có vế hợp mức → chỉ nêu sự kiện, không lời dặn.
2. Lớp sách chỉ thêm trường `can_cu_sach` — `can_cu` (chuỗi) không còn dòng sách, web không phải tách chuỗi.
3. Mã sự kiện câu `ccs.*` trong mã nguồn đều có mẫu tiếng Anh (`kb/data/en/loi/can_cu_sach.json`)."""
from __future__ import annotations

import json
import re
from pathlib import Path

from app.luangiai import can_cu_sach as ccs

_APP = Path(__file__).resolve().parents[1] / "app"


def test_chuan_hoa_mat_chong_nguoc_muc_bd1b():
    assert ccs.chuan_hoa_mat(("tieu_cuc",), "thuan") == ()
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), "thuan") == ("tich_cuc",)
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), "can_chu_dong") == ("tieu_cuc",)
    assert ccs.chuan_hoa_mat(("tich_cuc",), "can_chu_dong") == ()
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), "cham") == ("tieu_cuc",)
    assert ccs.chuan_hoa_mat(("tich_cuc",), "cham") == ()
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), "can_bang") == ("tich_cuc", "tieu_cuc")


def test_khong_co_ve_hop_muc_thi_chi_neu_su_kien():
    q = {"ten": "T", "nghia_doi_thuong": "nghia", "mat_tich_cuc": "tot", "mat_tieu_cuc_can_chu_y": "luu y"}
    m = ccs.muc_can_cu("Sách", "S", q, "Sự kiện.", ("tieu_cuc",), muc_tham_chieu="thuan", trang="tr. 1")
    assert m == {"nguon": "Sách", "nguon_ngan": "S", "trang": "tr. 1", "ten": "T", "su_kien": "Sự kiện", "loi": ""}
    m = ccs.muc_can_cu("Sách", "S", q, "Sự kiện", ("tich_cuc", "tieu_cuc"), muc_tham_chieu="can_chu_dong")
    assert m["loi"] == "nghia luu y" and m["trang"] is None


def test_ghep_theo_chuong_mot_chuong_mot_muc_va_tran():
    ds = [ccs.SuKienSach("a", "x", "1"), ccs.SuKienSach("b", "x", "2"), ccs.SuKienSach("c", "y", "3"), ccs.SuKienSach("d", "z", "4")]
    ra = ccs.ghep_theo_chuong(ds, lambda sk: {"ma": sk.ma}, gioi_han=2)
    assert ra == {"x": [{"ma": "a"}], "y": [{"ma": "c"}]}


def test_ma_cau_su_kien_deu_co_mau_tieng_anh():
    mau = json.loads((_APP / "kb/data/en/loi/can_cu_sach.json").read_text("utf-8"))
    ma = set()
    for f in ("battu_bo_chu", "tuvi_tan_bien", "phongthuy_tham_thi_trach_van", "kinhdich_luc_hao_dong"):
        src = (_APP / "luangiai" / f"{f}.py").read_text("utf-8")
        ma |= set(re.findall(r'L\(\s*"(ccs\.[a-z0-9_.]+)"', src))
    assert len(ma) >= 40
    thieu = sorted(m for m in ma if m not in mau)
    assert not thieu, f"thiếu mẫu tiếng Anh: {thieu}"
    for k, v in mau.items():
        if not k.startswith("_"):
            assert not re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", v, re.I), k


def test_mo_dun_khong_viet_cung_cau_tieng_anh():
    """Lời tiếng Anh nằm ở KB / loi, không nằm trong mã (lỗi của #405: su_kien_en f-string)."""
    for f in ("battu_bo_chu", "tuvi_tan_bien", "phongthuy_tham_thi_trach_van", "kinhdich_luc_hao_dong", "can_cu_sach"):
        src = (_APP / "luangiai" / f"{f}.py").read_text("utf-8")
        assert "su_kien_en" not in src and "_EN =" not in src, f

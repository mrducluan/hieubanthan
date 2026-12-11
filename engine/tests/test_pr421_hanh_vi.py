# -*- coding: utf-8 -*-
"""Bộ kiểm thử đơn vị khoá các hành vi cốt lõi của PR #421 (RS-5 PR 3):
1. `luan_giai_van.gan_thuat_ngu`: tách từ điển chung `thuat_ngu_bai`, giữ đúng thứ tự mã ở từng chương,
   gộp biến thể hoa/thường vào `khop`, và hoạt động sạch cả bản tiếng Anh (`x-ngon-ngu: en`).
2. `phongthuy_api._gon_phong`: bỏ trường `kb` của phòng, rút gọn `cap_sao` chỉ còn `ten`/`y`/`muc`,
   không mutate đầu vào và giữ nguyên chương không có `phong`.
3. `tuvi_ban_do.lap` vs `battu_ban_do.lap`: Tử vi lược `cham` khỏi `thoi_gian["nam"]` để gọn payload,
   trong khi Bát tự giữ `cham` để web tô ô.
4. `battu_ban_do.lap`: `trich` (Tam Mệnh Thông Hội) lọc câu chứa `"妻"` cho trẻ dưới 16 tuổi và giữ lại từ 16 tuổi trở lên.
"""
from __future__ import annotations

import copy
import datetime as dt

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.luangiai import battu_ban_do, battu_doi_song, tuvi_ban_do
from app.main import app
from app.narrative import luan_giai_van as lgv
from app.phongthuy_api import _gon_phong

_CLIENT = TestClient(app)


def test_gan_thuat_ngu_tach_tu_dien_va_gop_khop_hoa_thuong(monkeypatch):
    """Thuật ngữ xuất hiện ở nhiều chương chỉ nằm MỘT lần trong `thuat_ngu_bai`, chương giữ danh sách mã theo đúng thứ tự
    và `khop` gộp đủ biến thể chữ hoa/thường không trùng lặp."""
    from app.kb import tu_dien

    def _gia_nhan_dien(van: str, mo_dun: str):
        if "C1" in van:
            return [
                {"ma": "chinh_tai", "ten": "Chính Tài", "de_hieu": "Tiền ổn định", "khop": ["Chính Tài", "chính tài"]},
                {"ma": "dung_than", "ten": "Dụng Thần", "de_hieu": "Hành trợ thân", "khop": ["Dụng Thần"]},
            ]
        return [
            {"ma": "chinh_tai", "ten": "Chính Tài", "de_hieu": "Tiền ổn định", "khop": ["CHÍNH TÀI", "chính tài"]},
        ]

    monkeypatch.setattr(tu_dien, "nhan_dien", _gia_nhan_dien)
    bc = {
        "mo_dun": "battu",
        "chuong": [
            {"ma": "a", "doan": ["C1 nói về Chính Tài và Dụng Thần."]},
            {"ma": "b", "doan": ["C2 nhắc lại CHÍNH TÀI."]},
        ],
    }
    kq = lgv.gan_thuat_ngu(bc)
    assert kq["chuong"][0]["thuat_ngu"] == ["chinh_tai", "dung_than"]
    assert kq["chuong"][1]["thuat_ngu"] == ["chinh_tai"]
    assert set(kq["thuat_ngu_bai"].keys()) == {"chinh_tai", "dung_than"}
    assert kq["thuat_ngu_bai"]["chinh_tai"]["khop"] == ["Chính Tài", "chính tài", "CHÍNH TÀI"]
    assert kq["thuat_ngu_bai"]["dung_than"]["khop"] == ["Dụng Thần"]


def test_gan_thuat_ngu_ban_en_khong_lot_dau_viet():
    """Bản EN (`/v1/battu/luan-giai` với `x-ngon-ngu: en`) phải trả `thuat_ngu_bai` dạng dict, chương giữ danh sách mã string
    khớp 1-1 với khóa `thuat_ngu_bai`, và phần giải nghĩa tiếng Anh không lọt dấu tiếng Việt."""
    import re
    re_viet = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ"
                         r"ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")
    r = _CLIENT.post(
        "/v1/battu/luan-giai",
        json={"la_so": {"birth_date": "1990-05-15", "birth_time": "09:00", "gender": "nam"}, "ngay_xem": "2026-06-01"},
        headers={"x-ngon-ngu": "en"},
    )
    assert r.status_code == 200
    d = r.json()
    bai = d.get("thuat_ngu_bai")
    assert isinstance(bai, dict) and len(bai) >= 3
    for ch in d["chuong"]:
        for ma in ch.get("thuat_ngu") or []:
            assert isinstance(ma, str) and ma in bai
    for ma, muc in bai.items():
        for k in ("ten", "de_hieu"):
            if isinstance(muc.get(k), str):
                assert not re_viet.search(muc[k]), (ma, k, muc[k])


def test_gon_phong_bo_kb_rut_cap_sao_va_khong_mutate():
    """`_gon_phong` bỏ `kb`, chỉ giữ `ten`/`y`/`muc` trong `cap_sao`, giữ nguyên chương không có `phong` và không mutate đầu vào."""
    goc = {
        "mo_dun": "phongthuy",
        "chuong": [
            {"ma": "tong_quan", "doan": ["Đoạn tổng quan."]},
            {
                "ma": "bo_tri_phong",
                "phong": [
                    {
                        "ten": "Phòng ngủ",
                        "kb": {"loi": "Lời KB dài không cần gửi web"},
                        "cap_sao": {"ten": "1–6", "y": "Thuận", "muc": "thuan", "du_thua": "bỏ", "sach": "bỏ"},
                    },
                    {"ten": "Bếp", "kb": "nội bộ", "cap_sao": None},
                ],
            },
        ],
    }
    ban_sao = copy.deepcopy(goc)
    kq = _gon_phong(goc)
    assert goc == ban_sao  # không mutate đầu vào
    assert kq["chuong"][0] == goc["chuong"][0]
    p0, p1 = kq["chuong"][1]["phong"]
    assert "kb" not in p0 and "kb" not in p1
    assert p0["cap_sao"] == {"ten": "1–6", "y": "Thuận", "muc": "thuan"}
    assert p1["cap_sao"] is None


def test_tuvi_ban_do_bo_cham_nhung_battu_ban_do_giu_cham():
    """Tử vi lược `cham` khỏi `thoi_gian["nam"]` (~10 KB), còn Bát tự giữ `cham` vì web dùng tô ô."""
    from pathlib import Path
    nx = dt.date(2026, 6, 1)
    bt = battu_ban_do.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}, ngay_xem=nx)
    assert bt["thoi_gian"]["nam"] and all("cham" in x for x in bt["thoi_gian"]["nam"])

    if not (Path(__file__).resolve().parents[1] / "ziwei" / "node_modules").exists():
        pytest.skip("thiếu engine/ziwei/node_modules (iztro)")
    tv = tuvi_ban_do.lap(
        {"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"},
        ngay_duong_sinh=dt.date(1990, 5, 15),
        ngay_xem=nx,
    )
    assert tv["thoi_gian"]["nam"] and all("cham" not in x for x in tv["thoi_gian"]["nam"])


def test_battu_ban_do_trich_loc_chu_the_cho_tre_duoi_16():
    """TUOI-16 trên `trich` Tam Mệnh Thông Hội: trẻ 15 tuổi không nhận câu có chữ `"妻"` (vợ), từ 16 tuổi trở lên giữ nguyên."""
    nx = dt.date(2026, 6, 1)
    tre = battu_ban_do.lap({"lich": dt.datetime(2010, 12, 20, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}, ngay_xem=nx)
    lon = battu_ban_do.lap({"lich": dt.datetime(2010, 5, 1, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}, ngay_xem=nx)
    assert tre["nguoi_lon"] is False
    assert all("妻" not in t.get("han", "") for t in tre["trich"])
    assert lon["nguoi_lon"] is True
    assert any("妻" in t.get("han", "") for t in lon["trich"])

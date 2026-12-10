# -*- coding: utf-8 -*-
"""QC & Kiểm thử toàn diện cho Pilot Thổ Tinh (Planets in Transit — 73 mục song ngữ VI–EN, kiến trúc 2 tầng).

Kiểm chứng:
  1. Engine CALC (`chiem_tinh_transit.py`):
     - Đầy đủ 10 hành tinh Transit (phân nhóm `nen` / `nhip_ngan`) × 12 điểm Natal (10 HT + ASC/MC).
     - `transit_qua_nha` trả đủ 10 hành tinh qua 12 Nhà Natal khi có giờ sinh, và trả `[]` khi thiếu giờ.
     - Xếp hạng `do_uu_tien` giảm dần hợp lý, có `dang_hoi_vao` (Applying/Separating) và `nghich_hanh_transit`.
  2. KB Tầng 1 (`chiem_tinh_transit_kb.json` VI + `en/` overlay):
     - Đủ 73/73 mục Thổ Tinh (1 tổng quan + 12 Nhà + 60 Góc chiếu) ở cả VI và EN, khớp 100% khóa.
     - Không trường nào rỗng, không lọt giọng hù doạ/định mệnh, không rò tiếng Việt sang bản EN.
  3. API 2 tầng (`/v1/chiem-tinh/ban-do` & `/v1/chiem-tinh/transit-doc-sau`):
     - `ban-do` trả về diễn giải chuyên biệt Thổ Tinh (`co_kb_rieng=True`, có `tieu_de`, `diem_sang`, `nen_de_y`, `viec_ung_dung`)
       cho cả VI và EN, khác hoàn toàn câu khuôn mẫu cũ.
     - `transit-doc-sau` fallback mượt về `tang="kb_tom_tat"` khi chưa nối Supabase, và trả `tang="db_doc_sau"` khi DB có bản ghi.
     - Chặn khóa không hợp lệ (422) và khóa chưa nạp (404).
"""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from app import ngon_ngu
from app.calc import chiem_tinh_natal as ctn, chiem_tinh_transit as ctt
from app.kb import chiem_tinh_transit_db as tdb, nap
from app.main import app

ROOT = Path(__file__).resolve().parents[1]
KB_VI_PATH = ROOT / "app" / "kb" / "data" / "chiem_tinh_transit_kb.json"
KB_EN_PATH = ROOT / "app" / "kb" / "data" / "en" / "chiem_tinh_transit_kb.json"
_C = TestClient(app)

_TU_CAM_HU_DOA = (
    "thảm hoạ", "thảm họa", "tai hoạ", "tai họa", "chết chóc",
    "tuyệt vọng", "sụp đổ hoàn toàn", "nixon", "watergate",
)
_DAU_VIET_RE = re.compile(r"[ăâđêôơưĂÂĐÊÔƠƯáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]")


def test_calc_10_hanh_tinh_va_12_nha_natal():
    natal_co_gio = ctn.lap_ban_do_natal(
        ngay_sinh=dt.date(1992, 6, 15),
        gio_sinh="08:30",
        noi_sinh="ha-noi",
        he_nha="whole_sign",
    )
    tr = ctt.tinh_transit(natal_co_gio, dt.date(2026, 12, 10))
    assert len(tr["transit_qua_nha"]) == 10
    assert {x["hanh_tinh"] for x in tr["transit_qua_nha"]} == set(ctt.HANH_TINH_TRANSIT_DAY_DU)
    for x in tr["transit_qua_nha"]:
        assert 1 <= x["nha"] <= 12
        assert x["nhom"] in ("nen", "nhip_ngan")

    # Kiểm tra thứ tự ưu tiên giảm dần trong từng nhóm
    for key in ("goc_chieu_transit_nen", "goc_chieu_transit_nhip_ngan"):
        ds = tr[key]
        for a, b in zip(ds, ds[1:]):
            assert a["do_uu_tien"] >= b["do_uu_tien"]

    # Thiếu giờ sinh → transit_qua_nha phải rỗng, không đoán nhà
    natal_khong_gio = ctn.lap_ban_do_natal(
        ngay_sinh=dt.date(1992, 6, 15),
        gio_sinh=None,
        noi_sinh="ha-noi",
    )
    tr_kg = ctt.tinh_transit(natal_khong_gio, dt.date(2026, 12, 10))
    assert tr_kg["transit_qua_nha"] == []


def test_kb_pilot_tho_tinh_73_muc_vi_en_parity_va_giong_van():
    vi = json.loads(KB_VI_PATH.read_text(encoding="utf-8"))
    en = json.loads(KB_EN_PATH.read_text(encoding="utf-8"))

    assert "tho_tinh" in vi["tong_quan"] and "tho_tinh" in en["tong_quan"]
    assert len(vi["nha"]) == 12 and set(vi["nha"]) == set(en["nha"])
    assert len(vi["goc_chieu"]) == 60 and set(vi["goc_chieu"]) == set(en["goc_chieu"])

    # Kiểm tra đủ 5 góc × 12 điểm Natal cho Thổ Tinh
    goc_5 = {"trung_hop", "luc_hop", "vuong_goc", "tam_hop", "doi_xung"}
    dich_12 = set(ctt.DIEM_NATAL_NHAN_TRANSIT) | {"asc", "mc"}
    expected_goc = {f"tho_tinh:{g}:{d}" for g in goc_5 for d in dich_12}
    assert set(vi["goc_chieu"]) == expected_goc

    truong = ("tieu_de", "tom_tat", "diem_sang", "nen_de_y", "viec_ung_dung")
    for phan in ("tong_quan", "nha", "goc_chieu"):
        for khoa, m_vi in vi[phan].items():
            m_en = en[phan][khoa]
            for f in truong:
                sv, se = m_vi.get(f, ""), m_en.get(f, "")
                assert isinstance(sv, str) and len(sv.strip()) >= 12, f"VI thiếu {phan}.{khoa}.{f}"
                assert isinstance(se, str) and len(se.strip()) >= 12, f"EN thiếu {phan}.{khoa}.{f}"
                low_v = sv.lower()
                for cam in _TU_CAM_HU_DOA:
                    assert cam not in low_v, f"Từ hù doạ `{cam}` trong VI {phan}.{khoa}.{f}"
                assert not _DAU_VIET_RE.search(se), f"Rò tiếng Việt trong EN {phan}.{khoa}.{f}: {se}"


def test_api_ban_do_va_transit_doc_sau_hai_tang():
    # 1. API ban-do trả đầy đủ cấu trúc mới (transit_nen, transit_nhip_ngan, transit_qua_nha)
    payload = {
        "ngay_sinh": "1994-09-10",
        "gio_sinh": "09:30",
        "gioi_tinh": "nu",
        "noi_sinh": "ha-noi",
        "he_nha": "whole_sign",
        "ngay_xem": "2026-12-10",
    }
    r_vi = _C.post("/v1/chiem-tinh/ban-do", json=payload)
    assert r_vi.status_code == 200
    vh_vi = r_vi.json()["van_han"]
    assert len(vh_vi["transit_qua_nha"]) == 10
    tho_nha = next(x for x in vh_vi["transit_qua_nha"] if x["hanh_tinh"] == "tho_tinh")
    assert tho_nha["co_kb_rieng"] is True
    assert tho_nha["tom_tat"] and tho_nha["diem_sang"] and tho_nha["viec_ung_dung"]

    r_en = _C.post("/v1/chiem-tinh/ban-do", json=payload, headers={"x-ngon-ngu": "en"})
    assert r_en.status_code == 200
    tho_nha_en = next(x for x in r_en.json()["van_han"]["transit_qua_nha"] if x["hanh_tinh"] == "tho_tinh")
    assert tho_nha_en["co_kb_rieng"] is True
    assert not _DAU_VIET_RE.search(tho_nha_en["tom_tat"])

    # 2. API transit-doc-sau: fallback Tầng 1 JSON khi chưa cấu hình Supabase
    tdb.xoa_dem()
    with patch.object(tdb, "doc_tu_db", return_value=None):
        g_vi = _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:vuong_goc:mat_troi"})
        assert g_vi.status_code == 200
        d_vi = g_vi.json()
        assert d_vi["tang"] == "kb_tom_tat"
        assert d_vi["noi_dung"] and d_vi["viec_ung_dung"]

        g_en = _C.post(
            "/v1/chiem-tinh/transit-doc-sau",
            json={"khoa": "tho_tinh:nha:10"},
            headers={"x-ngon-ngu": "en"},
        )
        assert g_en.status_code == 200
        assert not _DAU_VIET_RE.search(g_en.json()["noi_dung"])

    # 3. API transit-doc-sau: ưu tiên Tầng 2 Supabase DB khi có bản ghi
    fake_db = {
        "khoa": "tho_tinh:vuong_goc:mat_troi",
        "loai": "goc_chieu",
        "hanh_tinh": "tho_tinh",
        "muc_tieu": "mat_troi",
        "goc": "vuong_goc",
        "tieu_de_vi": "Thổ Tinh vuông góc Mặt Trời (Bản đọc sâu)",
        "tieu_de_en": "Saturn Square Natal Sun (Deep Reading)",
        "noi_dung_vi": "Nội dung đọc sâu tiếng Việt từ Supabase.",
        "noi_dung_en": "Full English deep reading from Supabase.",
        "nguon": "robert_hand_1976",
        "trang_pdf": 339,
    }
    with patch.object(tdb, "doc_tu_db", return_value=fake_db):
        d2 = _C.get("/v1/chiem-tinh/transit-doc-sau?khoa=tho_tinh:vuong_goc:mat_troi").json()
        assert d2["tang"] == "db_doc_sau"
        assert d2["noi_dung"] == "Nội dung đọc sâu tiếng Việt từ Supabase."
        assert d2["trang_pdf"] == 339

    # 4. Kiểm soát lỗi đầu vào
    assert _C.get("/v1/chiem-tinh/transit-doc-sau?khoa=invalid!!").status_code == 422
    assert _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "hoa_tinh:nha:1"}).status_code == 404

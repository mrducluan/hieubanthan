# -*- coding: utf-8 -*-
"""Kiểm thử Chặng 5 — Phẩm giá Ptolemy, Ma trận 4×3, Bi-Wheel Transit, Cột mốc Đời & Lá số Composite."""
from __future__ import annotations

import re

from fastapi.testclient import TestClient

from app.calc import chiem_tinh_natal as ctn, chiem_tinh_synastry as cts
from app.main import app
from tests import _dau_ra as dr

_VIET = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)
_C = TestClient(app)


def test_pham_gia_ptolemy_7_hanh_tinh_co_dien_va_khong_gan_hanh_tinh_ngoai():
    assert ctn.tra_pham_gia_ptolemy("mat_troi", "su_tu") == "vuong_dia"
    assert ctn.tra_pham_gia_ptolemy("mat_troi", "bach_duong") == "vuong_ton"
    assert ctn.tra_pham_gia_ptolemy("mat_troi", "bao_binh") == "tu_dia"
    assert ctn.tra_pham_gia_ptolemy("mat_troi", "thien_binh") == "suy_dia"
    assert ctn.tra_pham_gia_ptolemy("mat_troi", "song_tu") is None
    # Thuỷ tinh tại Xử Nữ vừa Vượng địa vừa Vượng tôn; tại Song Ngư vừa Tù địa vừa Suy địa
    assert ctn.tra_pham_gia_ptolemy("thuy_tinh", "xu_nu") == "vuong_dia_kiem_vuong_ton"
    assert ctn.tra_pham_gia_ptolemy("thuy_tinh", "song_ngu") == "tu_dia_kiem_suy_dia"
    # Hành tinh ngoài, nút Mặt Trăng và Chiron tuyệt đối không gán phẩm giá Ptolemy
    for ngoai in ("thien_vuong", "hai_vuong", "diem_vuong", "la_hau", "ke_do", "chiron"):
        for cung in ("bach_duong", "bao_binh", "bo_cap", "song_ngu"):
            assert ctn.tra_pham_gia_ptolemy(ngoai, cung) is None


def test_diem_giua_vong_tron_composite_qua_moc_0_360_va_giao_hoan():
    # Qua vạch 0° Bạch Dương: 355° (Song Ngư) và 5° (Bạch Dương) -> 0.0°, KHÔNG phải 180.0°
    assert cts.diem_giua_vong_tron(355.0, 5.0) == 0.0
    assert cts.diem_giua_vong_tron(5.0, 355.0) == 0.0
    assert cts.diem_giua_vong_tron(350.0, 20.0) == 5.0
    assert cts.diem_giua_vong_tron(20.0, 350.0) == 5.0
    # Cung thường & đối xung đúng 180° phải giao hoán tuyệt đối
    assert cts.diem_giua_vong_tron(30.0, 90.0) == 60.0
    assert cts.diem_giua_vong_tron(90.0, 30.0) == 60.0
    assert cts.diem_giua_vong_tron(15.0, 195.0) == cts.diem_giua_vong_tron(195.0, 15.0) == 105.0


def test_api_ban_do_va_composite_song_ngu_day_du_du_lieu_bieu_do():
    p = {
        "ngay_sinh": "1994-09-10",  # Mặt Trời Xử Nữ, xem thêm Thuỷ tinh / hành tinh khác
        "gio_sinh": "09:30",
        "gioi_tinh": "nu",
        "noi_sinh": "ha-noi",
        "he_nha": "placidus",
        "ngay_xem": "2026-11-27",
    }
    vi = _C.post("/v1/chiem-tinh/ban-do", json=p).json()
    en = _C.post("/v1/chiem-tinh/ban-do", json=p, headers={"X-Ngon-Ngu": "en"}).json()

    assert len(vi["ma_tran_nguyen_to_pham_chat"]) == 4
    assert sum(len(o["hanh_tinh"]) for hang in vi["ma_tran_nguyen_to_pham_chat"] for o in hang) == 10
    assert len(vi["van_han"]["hanh_tinh_transit"]) == 13
    assert len(vi["van_han"]["moc_chu_ky_doi"]) >= 4
    assert len(vi["tat_ca_goc_chieu"]) >= len(vi["goc_chieu"])
    assert dr.khung(vi) == dr.khung(en)
    assert not _VIET.search(str(en))

    # Hợp đôi: có cả vòng Synastry & Bản đồ điểm giữa Composite, 0% chấm điểm, 0% rò ngày sinh
    body_hd = {
        "nguoi_a": {"ngay_sinh": "1992-03-28", "gio_sinh": "08:15", "noi_sinh": "ha-noi"},
        "nguoi_b": {"ngay_sinh": "1994-09-25", "gio_sinh": "18:45", "noi_sinh": "tp-ho-chi-minh"},
        "dong_y_tu_nguyen": True,
        "ngay_xem": "2026-11-27",
    }
    hd_vi = _C.post("/v1/chiem-tinh/hop-doi", json=body_hd).json()
    hd_en = _C.post("/v1/chiem-tinh/hop-doi", json=body_hd, headers={"X-Ngon-Ngu": "en"}).json()
    assert hd_vi["khong_cham_diem"] is True
    assert hd_vi["ban_do_composite"]["khong_cham_diem"] is True
    assert hd_vi["ban_do_composite"]["co_du_gio_hai_nguoi"] is True
    assert hd_vi["ban_do_composite"]["mat_trang_khuyet_gio"] is False
    assert len(hd_vi["ban_do_composite"]["hanh_tinh"]) == 10
    assert len(hd_vi["ban_do_composite"]["nha"]) == 12
    assert len(hd_vi["vong_synastry"]["hanh_tinh_a"]) == 10
    assert "1992-03-28" not in str(hd_vi) and "1994-09-25" not in str(hd_vi)
    assert dr.khung(hd_vi) == dr.khung(hd_en)
    assert not _VIET.search(str(hd_en))


def test_loi_422_chiem_tinh_ban_anh_khong_ro_tieng_viet_va_ho_tro_vung_vn_hop_doi():
    h_en = {"X-Ngon-Ngu": "en"}
    cases = [
        ("/v1/chiem-tinh/ban-do", {"ngay_sinh": "1920-01-01", "noi_sinh": "ha-noi"}),
        ("/v1/chiem-tinh/ban-do", {"ngay_sinh": "1994-09-10", "noi_sinh": "ha-noi", "ngay_xem": "2055-01-01"}),
        (
            "/v1/chiem-tinh/hop-doi",
            {
                "nguoi_a": {"ngay_sinh": "1992-03-18", "noi_sinh": "ha-noi"},
                "nguoi_b": {"ngay_sinh": "1994-09-25", "noi_sinh": "tp-ho-chi-minh"},
                "dong_y_tu_nguyen": False,
            },
        ),
        (
            "/v1/chiem-tinh/hop-doi",
            {
                "nguoi_a": {"ngay_sinh": "1992-03-18", "noi_sinh": "ha-noi"},
                "nguoi_b": {"ngay_sinh": "2015-09-25", "noi_sinh": "tp-ho-chi-minh"},
                "dong_y_tu_nguyen": True,
            },
        ),
        (
            "/v1/chiem-tinh/hop-doi",
            {
                "nguoi_a": {"ngay_sinh": "1992-03-18", "noi_sinh": "ha-noi"},
                "nguoi_b": {"ngay_sinh": "1994-09-25", "noi_sinh": "tp-ho-chi-minh"},
                "dong_y_tu_nguyen": True,
                "ngay_xem": "2055-01-01",
            },
        ),
    ]
    for url, body in cases:
        r = _C.post(url, json=body, headers=h_en)
        assert r.status_code == 422, (url, r.status_code, r.text)
        assert not _VIET.search(r.text), f"Rò chữ Việt trong lỗi 422 EN tại {url}: {r.text}"

    # Hỗ trợ vung_vn="south" cho hồ sơ miền Nam trước 1975 trong Hợp đôi / Composite
    r_70 = _C.post(
        "/v1/chiem-tinh/hop-doi",
        json={
            "nguoi_a": {"ngay_sinh": "1970-06-15", "gio_sinh": "08:00", "noi_sinh": "tp-ho-chi-minh", "vung_vn": "south"},
            "nguoi_b": {"ngay_sinh": "1972-04-20", "gio_sinh": "14:30", "noi_sinh": "ha-noi", "vung_vn": "north"},
            "dong_y_tu_nguyen": True,
            "ngay_xem": "2026-11-29",
        },
        headers=h_en,
    )
    assert r_70.status_code == 200 and not _VIET.search(r_70.text)


def test_kb_chiem_tinh_va_su_vu_sach_cum_cam_chung():
    import json
    from pathlib import Path
    from app.luangiai import doi_song_khuon

    cam = sorted(doi_song_khuon.cum_cam_chung())
    kb_dir = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
    ds_tep = [
        "su_vu_chien_thuat_kb.json",
        "chiem_tinh_hanh_tinh_cung_kb.json",
        "chiem_tinh_nha_kb.json",
        "chiem_tinh_goc_chieu_kb.json",
        "chiem_tinh_van_han_kb.json",
        "chiem_tinh_hop_doi_kb.json",
        "astro_east_west_bridge_kb.json",
    ]
    vi_pham: list[tuple[str, str, str]] = []

    def quet(tep: str, obj: object, path: str = "") -> None:
        if isinstance(obj, dict):
            for k, v in obj.items():
                if not k.startswith("_") and k not in ("source_id", "school_id", "trang_thai", "trich_nguyen_van", "sach_ghi"):
                    quet(tep, v, f"{path}.{k}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                quet(tep, v, f"{path}[{i}]")
        elif isinstance(obj, str):
            low = obj.lower()
            for w in cam:
                if re.search(rf"(?<!\w){re.escape(w.lower())}(?!\w)", low):
                    vi_pham.append((tep, w, f"{path}: {obj[:70]}"))

    for tep in ds_tep:
        quet(tep, json.loads((kb_dir / tep).read_text(encoding="utf-8")))
    assert not vi_pham, f"Từ cấm trong KB Chặng 3–5: {vi_pham}"

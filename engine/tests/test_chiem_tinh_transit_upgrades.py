# -*- coding: utf-8 -*-
"""Kiểm thử 4 nâng cấp Chiêm tinh Transit:
1. Dòng thời gian Transit (Exact date, 3-pass Retrograde, station áp sát, thiếu giờ sinh, API /transit-lich).
2. Cầu nối Vận Hạn Đông–Tây (CD-1 song song, không chấm điểm, VI/EN).
3. Chống cào Tầng 2 (rate-limit 2 tầng phút/giờ cho /transit-doc-sau).
"""
from __future__ import annotations

import datetime as dt
import time
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.calc import chiem_tinh_natal as ctn, chiem_tinh_transit as ctt
from app.main import app

_C = TestClient(app)


def test_transit_lich_mot_lan_chinh_xac_mat_troi():
    """Mặt Trời đi qua đúng vị trí Mặt Trời gốc mỗi năm 1 lần duy nhất (không nghịch hành)."""
    natal = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1994, 9, 10), gio_sinh="09:30", noi_sinh="ha-noi")
    lich = ctt.tinh_dong_thoi_gian_transit(natal, "mat_troi", "trung_hop", "mat_troi", dt.date(2026, 9, 10))
    assert lich["dang_trong_orb"] is True
    assert lich["loai_dinh"] == "mot_lan_chinh_xac"
    assert lich["so_lan_di_qua"] == 1
    assert len(lich["cac_lan_dinh"]) == 1
    dinh = lich["cac_lan_dinh"][0]
    assert dinh["nghich_hanh"] is False
    assert dinh["ngay"].startswith("2026-09-")
    assert lich["tu_ngay"] <= dinh["ngay"] <= lich["den_ngay"]
    assert lich["canh_bao_gio_sinh"] is False


def test_transit_lich_nhieu_lan_nghich_hanh_tho_tinh():
    """Thổ Tinh đi qua điểm nằm trong vòng nghịch hành 2026 (~14° Bạch Dương → lùi về ~7° Bạch Dương) cho đúng 3 lần đạt đỉnh."""
    natal = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1994, 9, 10), gio_sinh="09:30", noi_sinh="ha-noi")
    # Đặt tạm Mặt Trời gốc tại 11° Bạch Dương (kinh độ 11.0°) — nằm giữa dải nghịch hành Thổ Tinh 2026 (~7.9°–14.4°)
    natal_3pass = {
        **natal,
        "thien_the": {
            **natal["thien_the"],
            "mat_troi": {**natal["thien_the"]["mat_troi"], "kinh_do": 11.0},
        },
    }
    lich = ctt.tinh_dong_thoi_gian_transit(natal_3pass, "tho_tinh", "trung_hop", "mat_troi", dt.date(2026, 9, 15))
    assert lich["loai_dinh"] == "nhieu_lan_nghich_hanh"
    assert lich["so_lan_di_qua"] == 3
    assert [x["nghich_hanh"] for x in lich["cac_lan_dinh"]] == [False, True, False]
    assert lich["tu_ngay"] < lich["cac_lan_dinh"][0]["ngay"] < lich["cac_lan_dinh"][1]["ngay"] < lich["cac_lan_dinh"][2]["ngay"] < lich["den_ngay"]


def test_transit_lich_station_ap_sat_khong_cham():
    """Nếu hành tinh tiến vào orb rồi quay đầu mà không cắt qua 0° (station grazing), phải báo `ap_sat_khong_cham`."""
    natal = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1994, 9, 10), gio_sinh="09:30", noi_sinh="ha-noi")
    natal_graze = {
        **natal,
        "thien_the": {
            **natal["thien_the"],
            "mat_troi": {**natal["thien_the"]["mat_troi"], "kinh_do": 100.0},
        },
    }
    base_ord = dt.date(2026, 7, 1).toordinal()

    # Quỹ đạo parabol tiến tới 98.8° (cách đích 100.0° đúng 1.2°, trong orb 2.0°) rồi lùi hẳn ra ngoài
    def fake_lon(_ht: str, d_ord: int) -> float:
        delta = d_ord - base_ord
        return 98.8 - 0.04 * (delta * delta)

    with patch.object(ctt, "_kinh_do_ngay", side_effect=fake_lon):
        lich = ctt.tinh_dong_thoi_gian_transit(natal_graze, "thuy_tinh", "trung_hop", "mat_troi", dt.date(2026, 7, 1))
    assert lich["loai_dinh"] == "ap_sat_khong_cham"
    assert lich["so_lan_di_qua"] == 0
    assert len(lich["cac_lan_dinh"]) == 1
    assert lich["cac_lan_dinh"][0]["loai"] == "ap_sat_khong_cham"
    assert lich["cac_lan_dinh"][0]["ngay"] == "2026-07-01"
    assert lich["cac_lan_dinh"][0]["sai_so"] == 1.2


def test_transit_lich_thieu_gio_sinh_va_api():
    """Thiếu giờ sinh: Mặt Trăng gắn `canh_bao_gio_sinh=True`; ASC/MC trả 422; API /transit-lich nhanh & đúng định dạng."""
    t0 = time.perf_counter()
    r_ok = _C.post(
        "/v1/chiem-tinh/transit-lich",
        json={
            "ngay_sinh": "1994-09-10",
            "ngay_xem": "2026-09-10",
            "khoa": "mat_troi:trung_hop:mat_trang",
        },
    )
    elapsed_ms = (time.perf_counter() - t0) * 1000
    assert r_ok.status_code == 200
    data = r_ok.json()
    assert data["canh_bao_gio_sinh"] is True
    assert data["mui_gio_tinh"] == "UTC"
    assert elapsed_ms < 500

    # Thiếu giờ sinh mà hỏi ASC → 422
    r_asc = _C.post(
        "/v1/chiem-tinh/transit-lich",
        json={"ngay_sinh": "1994-09-10", "ngay_xem": "2026-09-10", "khoa": "tho_tinh:vuong_goc:asc"},
    )
    assert r_asc.status_code == 422

    # Hỏi khóa nhà → 422
    r_nha = _C.post(
        "/v1/chiem-tinh/transit-lich",
        json={"ngay_sinh": "1994-09-10", "ngay_xem": "2026-09-10", "khoa": "tho_tinh:nha:10"},
    )
    assert r_nha.status_code == 422


def test_cau_noi_van_han_dong_tay_song_ngu_cd1():
    """Ý tưởng 2: Cầu nối Vận Hạn Đông–Tây đặt song song Lưu Niên/Đại Vận vs Transit nền, sạch dấu Việt ở EN, không chấm điểm."""
    import re

    dau_viet = re.compile(
        r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]"
    )
    payload = {
        "ngay_sinh": "1994-09-10",
        "gio_sinh": "09:30",
        "gioi_tinh": "nu",
        "noi_sinh": "ha-noi",
        "ngay_xem": "2026-12-10",
    }
    vi = _C.post("/v1/chiem-tinh/ban-do", json=payload).json()
    tv_vi = vi["cau_noi_dong_tay"]["nhip_thoi_van_hien_tai"]
    assert tv_vi["nam_xem"] == 2026
    assert "Bính Ngọ" in tv_vi["phuong_dong"]["luu_nien"]
    assert tv_vi["phuong_dong"]["dai_van"] and "Kỷ Tỵ" in tv_vi["phuong_dong"]["dai_van"]
    assert tv_vi["phuong_tay"]["nha_trong_tam"]
    assert "diem" not in tv_vi and "score" not in tv_vi

    en = _C.post("/v1/chiem-tinh/ban-do", json=payload, headers={"x-ngon-ngu": "en"}).json()
    tv_en = en["cau_noi_dong_tay"]["nhip_thoi_van_hien_tai"]
    assert tv_en["nam_xem"] == 2026
    assert "Bing Wu" in tv_en["phuong_dong"]["luu_nien"]
    for text in (
        tv_en["tieu_de"],
        tv_en["goi_y_doc_song_song"],
        tv_en["phuong_dong"]["luu_nien"],
        tv_en["phuong_dong"]["dai_van"] or "",
        tv_en["phuong_dong"]["tom_tat"],
        tv_en["phuong_tay"]["tom_tat"],
    ):
        assert not dau_viet.search(text), f"Rò rỉ dấu Việt ở EN: {text}"

    # Ranh giới Lập Xuân (~4/2/2026): ngày 15/01/2026 vẫn là Lưu Niên Ất Tỵ (2025), 10/02/2026 là Bính Ngọ (2026)
    truoc_lx = _C.post("/v1/chiem-tinh/ban-do", json={**payload, "ngay_xem": "2026-01-15"}).json()
    assert "Ất Tỵ (2025)" in truoc_lx["cau_noi_dong_tay"]["nhip_thoi_van_hien_tai"]["phuong_dong"]["luu_nien"]
    sau_lx = _C.post("/v1/chiem-tinh/ban-do", json={**payload, "ngay_xem": "2026-02-10"}).json()
    assert "Bính Ngọ (2026)" in sau_lx["cau_noi_dong_tay"]["nhip_thoi_van_hien_tai"]["phuong_dong"]["luu_nien"]


def test_chong_cao_transit_doc_sau_429():
    """Ý tưởng 3: Vượt ngưỡng phút hoặc ngưỡng giờ trên `/v1/chiem-tinh/transit-doc-sau` trả 429 + Retry-After, song ngữ."""
    from app import gioi_han

    gioi_han.dat_lai_transit_doc_sau()
    with patch.object(gioi_han, "_transit_doc_sau_phut", gioi_han.HanMuc(2, cua_so_giay=60.0)), \
         patch.object(gioi_han, "_transit_doc_sau_gio", gioi_han.HanMuc(5, cua_so_giay=3600.0)):
        hdr = {"x-nguoi-goi": "crawl-bot-test-ip"}
        assert _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:nha:1"}, headers=hdr).status_code == 200
        assert _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:nha:2"}, headers=hdr).status_code == 200
        r_429_vi = _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:nha:3"}, headers=hdr)
        assert r_429_vi.status_code == 429
        assert r_429_vi.headers.get("retry-after") == "60"
        assert "1 phút" in r_429_vi.json()["detail"]

        r_429_en = _C.post(
            "/v1/chiem-tinh/transit-doc-sau",
            json={"khoa": "tho_tinh:nha:4"},
            headers={**hdr, "x-ngon-ngu": "en"},
        )
        assert r_429_en.status_code == 429
        assert "too many deep readings" in r_429_en.json()["detail"].lower()

        # Người gọi khác không bị ảnh hưởng
        assert _C.post(
            "/v1/chiem-tinh/transit-doc-sau",
            json={"khoa": "tho_tinh:nha:1"},
            headers={"x-nguoi-goi": "normal-user-ip"},
        ).status_code == 200

    # Kiểm tra chế độ production (thiếu x-nguoi-goi vẫn bị gom vào bucket __an_danh__)
    with patch.object(gioi_han, "_transit_doc_sau_phut", gioi_han.HanMuc(1, cua_so_giay=60.0)), \
         patch.object(gioi_han, "_transit_doc_sau_gio", gioi_han.HanMuc(5, cua_so_giay=3600.0)), \
         patch.dict("os.environ", {"TRANSIT_DOC_SAU_BAT_BUOC": "1"}):
        assert _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:nha:1"}).status_code == 200
        assert _C.post("/v1/chiem-tinh/transit-doc-sau", json={"khoa": "tho_tinh:nha:2"}).status_code == 429
    gioi_han.dat_lai_transit_doc_sau()

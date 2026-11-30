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
                for m in re.finditer(rf"(?<!\w){re.escape(w.lower())}(?!\w)", low):
                    # Cụm cấm trong vế PHỦ ĐỊNH ("không phải lời hẹn chắc chắn") là lời rào đúng, không phải giọng phán.
                    if re.search(r"(?<!\w)(không|chẳng|chưa|đừng|not|never)(?!\w)", low[max(0, m.start() - 30): m.start()]):
                        continue
                    vi_pham.append((tep, w, f"{path}: {obj[:70]}"))

    for tep in ds_tep:
        quet(tep, json.loads((kb_dir / tep).read_text(encoding="utf-8")))
    assert not vi_pham, f"Từ cấm trong KB Chặng 3–5: {vi_pham}"


# ---------------------------------------------------------------- QC sau review PR #383
import datetime as _dt  # noqa: E402

from app.calc import chiem_tinh_lich as _ctl, chiem_tinh_transit as _ctt  # noqa: E402


def _natal(y: int, m: int, d: int, gio: str | None = "09:30") -> dict:
    return ctn.lap_ban_do_natal(ngay_sinh=_dt.date(y, m, d), gio_sinh=gio, noi_sinh="ha-noi")


def test_moc_chu_ky_doi_la_lan_di_qua_that_khong_phai_mau_gan_nhat():
    """Bản cũ lấy mẫu 4 điểm/năm và nhận mọi năm lệch ≤ 18° → Thiên Vương đối xung của người sinh 10/9/1994 báo 2037,
    Thổ tinh hồi quy lần 2 của người sinh 1991 báo 2049 dù còn lệch ~9°. Nay mỗi mốc là thời điểm đi qua thật."""
    nat = _natal(1994, 9, 10)
    moc = {m["ma"]: m for m in _ctt.tinh_moc_chu_ky_doi(nat, _dt.date(2026, 11, 30))}
    u = moc["uranus_doi_xung"]
    assert u["so_lan_di_qua"] == 3 and u["tu_ngay"].startswith("2037-") and u["den_ngay"].startswith("2038-")
    for ma, m in moc.items():
        goc = nat["thien_the"][m["hanh_tinh"]]["kinh_do"] + (180.0 if ma == "uranus_doi_xung" else 0.0)
        for ngay in {m["tu_ngay"], m["den_ngay"]}:
            t = _dt.datetime.fromisoformat(ngay).replace(hour=12)
            lon, _ = _ctl.vi_tri_hanh_tinh(m["hanh_tinh"], t)
            lech = abs(((lon - goc + 180.0) % 360.0) - 180.0)
            assert lech < 1.0, (ma, ngay, lech)   # Chiron/Mộc tinh đi < 0,25°/ngày; lệch giờ trong ngày chỉ vài phần độ
        assert m["tuoi"] == _dt.date.fromisoformat(m["tu_ngay"]).year - 1994 - (
            (_dt.date.fromisoformat(m["tu_ngay"]).month, _dt.date.fromisoformat(m["tu_ngay"]).day) < (9, 10))
    # Sinh 1991: Thổ tinh chưa về điểm gốc trước hết năm 2049 → không có mốc (không đoán năm 2049).
    moc_91 = {m["ma"] for m in _ctt.tinh_moc_chu_ky_doi(_natal(1991, 6, 15), _dt.date(2026, 11, 30))}
    assert "saturn_2" not in moc_91
    # Sinh 1990: có lần đi qua năm 2049 nhưng cửa sổ tìm bị phạm vi lịch cắt → gắn cờ.
    s2 = {m["ma"]: m for m in _ctt.tinh_moc_chu_ky_doi(_natal(1990, 6, 15), _dt.date(2026, 11, 30))}["saturn_2"]
    assert s2["cat_pham_vi"] is True and s2["nam"] == 2049


def test_composite_mat_trang_khong_chac_cung_khi_thieu_gio_va_co_quy_uoc_nha():
    a = {"ngay_sinh": "1992-03-28", "noi_sinh": "ha-noi"}           # không giờ: Mặt Trăng ~294,7° → 306,5° (Ma Kết → Bảo Bình)
    b = {"ngay_sinh": "1994-09-25", "gio_sinh": "18:45", "noi_sinh": "tp-ho-chi-minh"}
    bd = _C.post("/v1/chiem-tinh/hop-doi", json={"nguoi_a": a, "nguoi_b": b, "dong_y_tu_nguyen": True}).json()["ban_do_composite"]
    mt = next(x for x in bd["hanh_tinh"] if x["ma"] == "mat_trang")
    k0, k1 = mt["khoang_kinh_do"]
    assert 5.0 < ((k1 - k0) % 360.0) < 7.0                         # nửa vệt một ngày của A
    if mt["cung_chac"]:
        assert mt["cung_ma"] and not mt["ghi_chu"]
    else:
        assert mt["cung_ma"] is None and " hoặc " in mt["cung_ten"] and mt["ghi_chu"]
    assert bd["he_nha"] is None and bd["quy_uoc"] is None and bd["nha"] is None
    # Đủ giờ hai người: nhà Whole Sign từ điểm giữa Cung Mọc, có lời quy ước
    a2 = {**a, "gio_sinh": "08:15"}
    bd2 = _C.post("/v1/chiem-tinh/hop-doi", json={"nguoi_a": a2, "nguoi_b": b, "dong_y_tu_nguyen": True}).json()["ban_do_composite"]
    assert bd2["he_nha"] == "whole_sign" and bd2["quy_uoc"] and len(bd2["nha"]) == 12
    assert all(x["cung_chac"] for x in bd2["hanh_tinh"])


def test_composite_canh_bao_diem_gan_doi_xung():
    assert cts.gan_doi_xung(10.0, 190.5) and cts.gan_doi_xung(359.0, 178.0)
    assert not cts.gan_doi_xung(10.0, 185.0)
    # Hai bên lệch 0,2° quanh 180° cho điểm giữa nhảy hẳn sang phía đối diện — đúng lý do cần cờ.
    assert abs(cts.diem_giua_vong_tron(10.0, 189.9) - cts.diem_giua_vong_tron(10.0, 190.1)) > 170.0


def test_hop_doi_khong_tra_ngay_gio_sinh_cua_ai():
    """Ý 5 (review): toạ độ hành tinh người kia chỉ về máy người nhập; đầu ra không mang ngày / giờ / nơi sinh của ai."""
    a = {"ngay_sinh": "1988-10-24", "gio_sinh": "08:30", "noi_sinh": "ha-noi"}
    b = {"ngay_sinh": "1990-05-17", "gio_sinh": "12:10", "noi_sinh": "tp-ho-chi-minh"}
    for h in ({}, {"X-Ngon-Ngu": "en"}):
        r = _C.post("/v1/chiem-tinh/hop-doi", json={"nguoi_a": a, "nguoi_b": b, "dong_y_tu_nguyen": True}, headers=h)
        txt = r.text
        for cam in ("1988-10-24", "1990-05-17", "08:30", "12:10", "ngay_sinh", "gio_sinh", "utc_iso", "vi_do", "noi_sinh"):
            assert cam not in txt, cam

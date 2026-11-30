# -*- coding: utf-8 -*-
"""Kiểm định #397 (Thiên Lý Mệnh Cảo + Tử Vi Đẩu Số Tân Biên 1956):
- Thiên Lý Mệnh Cảo: 10 quy tắc luat_tom_y có trang thật (tr. 26–90).
- Tân Biên: chỉ bốn cách hiếm; Cự Cơ / Tham Hoả đọc từ `ls["cach_cuc"]`, Tài Ấm Giáp Ấn BẮT BUỘC Thiên Lương + Lộc kẹp,
  không nhắc lại ba bộ tam phương (đã có hộp cách cục), không lộ mã nội bộ, song ngữ VI ↔ EN."""
from __future__ import annotations

import datetime as dt
import json
import re

from app import ngon_ngu
from app.kb import tuvi_phai_kb as pkb, tuvi_tan_bien_kb as tb_kb
from app.luangiai import tuvi_doi_song as tvd, tuvi_tan_bien as tvtb

VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")


def _cung_mau(idx_tuong: int = 0, co_loc_ben_kia: bool = False) -> dict:
    cung = [{"ten": f"Cung{i}", "chi": c, "chinh_tinh": [], "phu_tinh": []}
            for i, c in enumerate(("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"))]
    cung[idx_tuong]["ten"] = "Mệnh"
    cung[idx_tuong]["chinh_tinh"] = [{"ten": "Thiên Tướng"}]
    # Thiên Lương luôn kề Thiên Tướng (cung -1)
    cung[(idx_tuong - 1) % 12]["chinh_tinh"] = [{"ten": "Thiên Lương"}]
    if co_loc_ben_kia:
        cung[(idx_tuong + 1) % 12]["phu_tinh"] = [{"ten": "Lộc Tồn"}]
    return {"cung": cung, "cach_cuc": [], "tu_hoa": []}


def test_thien_ly_menh_cao_10_quy_tac_co_trang():
    ds = pkb._thien_ly().get("quy_tac_thap_than_va_cach_cuc") or {}
    assert len(ds) == 10
    for ma, q in ds.items():
        assert re.search(r"tr\.\s*\d+", (q.get("sach_ghi") or {}).get("trang", "")), ma


def test_tai_am_giap_an_khong_ban_khi_thieu_hoa_loc_hoac_loc_ton():
    # Chỉ có Thiên Lương kề Thiên Tướng (mặc định mọi lá đều có) → KHÔNG ĐƯỢC bắn Tài Ấm Giáp Ấn!
    ls_thieu = _cung_mau(0, co_loc_ben_kia=False)
    assert all(sk.ma != "tai_am_giap_an_phu_cuc" for sk in tvtb.phat_hien_nam_phai(ls_thieu))
    # Có thêm Lộc Tồn kẹp cung bên kia → BẮN chuẩn xác!
    ls_du = _cung_mau(0, co_loc_ben_kia=True)
    assert any(sk.ma == "tai_am_giap_an_phu_cuc" for sk in tvtb.phat_hien_nam_phai(ls_du))


def test_tan_bien_doc_tu_ls_cach_cuc_va_song_ngu_vi_en():
    ls = _cung_mau(0, co_loc_ben_kia=False)
    ls["cung"][0]["chi"] = "Mão"
    ls["cach_cuc"] = [{"ma": "cu_co_dong_lam", "cung": ["Mệnh"]}]
    vi = tvtb.tuvi_dong(ls, gioi_han=1)["su_nghiep"][0]
    assert vi["nguon"] == tb_kb.nguon() and "Cự Môn" in vi["su_kien"] and "Mão" in vi["su_kien"]
    assert "_" not in vi["su_kien"], "không lộ mã cách cục ra lời"
    with ngon_ngu.dung("en"):
        en = tvtb.tuvi_dong(ls, gioi_han=1)["su_nghiep"][0]
    assert not VIET.search(json.dumps(en, ensure_ascii=False))
    # cách ở cung khác Mệnh hoặc sai địa chi → không có dòng
    ls["cach_cuc"] = [{"ma": "cu_co_dong_lam", "cung": ["Quan Lộc"]}]
    assert tvtb.tuvi_dong(ls) == {}


def test_khong_nhac_ba_bo_tam_phuong():
    ls = _cung_mau(5, co_loc_ben_kia=False)
    ls["cach_cuc"] = [{"ma": m, "cung": ["Mệnh"]} for m in ("tu_phu_vu_tuong", "co_nguyet_dong_luong", "sat_pha_tham")]
    assert tvtb.tuvi_dong(ls) == {}


def test_tich_hop_tuvi_doi_song_khong_doi_gi_ngoai_can_cu_sach_va_tan_suat():
    ngay = dt.date(2026, 6, 1)
    co_dong = 0
    for i in range(60):
        sinh = {"ngay": dt.date(1960, 1, 5) + dt.timedelta(days=i * 97), "ti": i % 12, "gioi_tinh": "nam" if i % 2 else "nu"}
        co = tvd.lap(sinh, ngay, tan_bien=True)
        khong = tvd.lap(sinh, ngay, tan_bien=False)
        assert [{k: v for k, v in c.items() if k != "can_cu_sach"} for c in co["chuong"]] == khong["chuong"]
        co_dong += any(c.get("can_cu_sach") for c in co["chuong"])
    assert co_dong <= 6, f"Tân Biên chỉ dành cho cách hiếm, {co_dong}/60 báo cáo có dòng"


def test_mac_dinh_bai_luan_khong_co_tan_bien():
    """2026-11-30: chủ dự án tạm tắt Tân Biên khỏi bài luận Tử vi — mặc định không có căn cứ Tân Biên."""
    for i in range(30):
        sinh = {"ngay": dt.date(1960, 1, 5) + dt.timedelta(days=i * 97), "ti": i % 12, "gioi_tinh": "nam" if i % 2 else "nu"}
        bc = tvd.lap(sinh, dt.date(2026, 6, 1))
        assert not any(m["nguon"] == tb_kb.nguon() for c in bc["chuong"] for m in c.get("can_cu_sach", []))

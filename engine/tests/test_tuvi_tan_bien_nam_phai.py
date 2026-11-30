# -*- coding: utf-8 -*-
"""Kiểm định #397 (Thiên Lý Mệnh Cảo + Tử Vi Đẩu Số Tân Biên 1956):
- Thiên Lý Mệnh Cảo: 10 quy tắc luat_tom_y có trang thật (tr. 26–90).
- Tân Biên: đọc cách cục từ `ls["cach_cuc"]` (không tính lại 3 bộ tam phương),
  Tài Ấm Giáp Ấn BẮT BUỘC có Thiên Lương + Hóa Lộc/Lộc Tồn kẹp 2 bên Thiên Tướng,
  không có lớp ghép mức giả danh tr. 249–250, song ngữ VI ↔ EN qua `nap.doc` + `kb/data/en/`."""
from __future__ import annotations

import datetime as dt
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
    ls["cach_cuc"] = [{"ma": "cu_co_dong_lam", "ten": "Cự Cơ đồng lâm"}]
    vi = tvtb.tuvi_dong(ls, gioi_han=1)
    assert "su_nghiep" in vi and tb_kb.NHAN_TAN_BIEN in vi["su_nghiep"][0]
    with ngon_ngu.dung("en"):
        en = tvtb.tuvi_dong(ls, gioi_han=1)
    assert set(en) == set(vi)
    assert en["su_nghiep"][0].startswith(tb_kb.NHAN_TAN_BIEN_EN)
    assert not VIET.search(en["su_nghiep"][0])


def test_tich_hop_tuvi_doi_song_khong_doi_muc_va_vi_en_doi_xung():
    sinh = {"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}
    ngay = dt.date(2026, 6, 1)
    co = tvd.lap(sinh, ngay, tan_bien=True)
    khong = tvd.lap(sinh, ngay, tan_bien=False)
    assert [c["muc"] for c in co["chuong"]] == [c["muc"] for c in khong["chuong"]]
    with ngon_ngu.dung("en"):
        en = tvd.lap(sinh, ngay, tan_bien=True)
    for a, b in zip(co["chuong"], en["chuong"]):
        assert len(a["can_cu"]) == len(b["can_cu"])

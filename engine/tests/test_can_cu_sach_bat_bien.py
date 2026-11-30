# -*- coding: utf-8 -*-
"""Bộ kiểm định bất biến chung cho khuôn `can_cu_sach.py` trên toàn chuỗi Đợt 2:
1. Chống nói ngược mức chương/năm (BD-1b): chương/năm chấm `thuan` không nhận nhánh cảnh báo thuần túy.
2. Tần suất chọn lọc trên 1.000 lá Bát Tự: MỖI quy tắc Trích Thiên Tủy ≤ 10%.
3. Không có lỗi nuốt ngoại lệ hay hardcode tiếng Anh vi phạm `test_ngon_ngu_nap`."""
from __future__ import annotations

import datetime as dt
from collections import Counter

from app.calc import battu as bt_calc
from app.luangiai import battu_bo_chu as bbc, battu_doi_song as btd, can_cu_sach as ccs


def test_chuan_hoa_mat_chong_nguoc_muc_bd1b():
    assert ccs.chuan_hoa_mat(("tieu_cuc",), muc_tham_chieu="thuan") == ()
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), muc_tham_chieu="thuan") == ("tich_cuc",)
    assert ccs.chuan_hoa_mat(("tich_cuc", "tieu_cuc"), muc_tham_chieu="can_chu_dong") == ("tieu_cuc",)


def test_khong_cau_giu_bien_an_toan_o_nam_thuan_tren_40_la_battu():
    ngay = dt.date(2026, 6, 1)
    for i in range(40):
        d = dt.datetime(1970 + (i % 35), (i % 12) + 1, (i % 27) + 1, (i * 3) % 24, 0)
        bc = btd.lap({"lich": d, "gioi_tinh": "nam" if i % 2 == 0 else "nu"}, ngay)
        for ch in bc["chuong"]:
            if ch.get("muc") == "thuan":
                for line in ch.get("can_cu") or []:
                    if "Trích Thiên Tủy Bổ Chú" in str(line):
                        assert "giữ biên an toàn" not in str(line)


def test_tan_suat_1000_la_moi_luat_bo_chu_duoi_10_phan_tram():
    dem = Counter()
    for i in range(1000):
        d = dt.date(1960, 1, 1) + dt.timedelta(days=i * 23)
        ls = bt_calc.la_so(dt.datetime(d.year, d.month, d.day, (i * 7) % 24, 0), "nam")
        tru = [{"can": ls["tru"][k]["can"], "chi": ls["tru"][k]["chi"]} for k in ("nam", "thang", "ngay", "gio")] if isinstance(ls.get("tru"), dict) else ls["tru"]
        than = (ls.get("than") or {}).get("ket_luan", "can_bang")
        for sk in bbc.phat_hien_quy_tac(tru, than=than):
            dem[sk.ma] += 1
    assert dem
    for ma, so in dem.items():
        assert so <= 100, f"Luật {ma} bắn {so}/1000 lá (>10%)"

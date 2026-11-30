# -*- coding: utf-8 -*-
"""BLOG-14: bảng NGAY_TET chép sẵn ở web/lib/ke-mua.ts (kệ Mùa Tết trên /blog) phải khớp âm lịch Việt (Hồ Ngọc Đức, UTC+7)
— web không tự đổi lịch, nên một nguồn tính vẫn là engine; test này bắt chép sai / thiếu năm."""
import re
from datetime import date
from pathlib import Path

from app.calc.lunar import lunar_to_solar

TEP = Path(__file__).resolve().parents[2] / "web" / "lib" / "ke-mua.ts"


def test_ngay_tet_web_khop_am_lich_viet():
    van = TEP.read_text(encoding="utf-8")
    bang = dict(re.findall(r'(\d{4}): "(\d{4}-\d{2}-\d{2})"', van.split("NGAY_TET", 1)[1].split("};", 1)[0]))
    assert len(bang) >= 5
    for nam, ngay in bang.items():
        d, m, y = lunar_to_solar(1, 1, int(nam), 0, 7.0)
        assert date(y, m, d).isoformat() == ngay, nam

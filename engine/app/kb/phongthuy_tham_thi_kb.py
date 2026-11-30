# -*- coding: utf-8 -*-
"""Tầng KB — Đọc `phongthuy_tham_thi_trach_van.json` (11 quy tắc thực chứng Dương Trạch & Khí Khẩu Động Vận 9
từ Thẩm Thị Huyền Không Học và Trạch Vận Tân Án — mức `luat_tom_y`, có trang in thật)."""
from __future__ import annotations

from app.kb import nap

_TEP = "phongthuy_tham_thi_trach_van.json"

def tai() -> dict:
    return nap.doc(_TEP)


@nap.nho
def theo_ma() -> dict[str, dict]:
    return {q["ma"]: q for q in tai().get("quy_tac", [])}


def quy_tac(ma: str) -> dict | None:
    return theo_ma().get(ma)


def ten_sach(sach: str) -> tuple[str, str]:
    """(tên đầy đủ, tên ngắn) của sách ghi ở quy tắc, theo ngôn ngữ của lượt gọi (KB `ten_sach`)."""
    t = tai()["ten_sach"]["trach_van" if "Trạch Vận" in sach else "tham_thi"]
    return t["day_du"], t["ngan"]

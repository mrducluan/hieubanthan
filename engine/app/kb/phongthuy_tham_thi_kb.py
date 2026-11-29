# -*- coding: utf-8 -*-
"""Tầng KB — Đọc `phongthuy_tham_thi_trach_van.json` (10 quy tắc thực chứng Dương Trạch & Khí Khẩu Động Vận 9
từ Thẩm Thị Huyền Không Học và Trạch Vận Tân Án — mức `luat_tom_y`, có trang in thật)."""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

_DATA = Path(__file__).resolve().parent / "data" / "phongthuy_tham_thi_trach_van.json"

NHAN_THAM_THI_VI = "Theo Thẩm Thị Huyền Không Học (1933) — ban biên tập tóm ý"
NHAN_TRACH_VAN_VI = "Theo Trạch Vận Tân Án (Vưu Tích Âm, 1928) — ban biên tập tóm ý"
NHAN_THAM_THI_EN = "Per Shen's Xuan Kong Studies (1933) — editorial summary"
NHAN_TRACH_VAN_EN = "Per Zhai Yun Xin An (You Xiyin, 1928) — editorial summary"


@lru_cache(maxsize=1)
def tai() -> dict:
    return json.loads(_DATA.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def theo_ma() -> dict[str, dict]:
    return {q["ma"]: q for q in tai().get("quy_tac", [])}


def quy_tac(ma: str) -> dict | None:
    return theo_ma().get(ma)


def nhan_sach(sach: str, viet: bool = True) -> str:
    la_tv = "Trạch Vận" in sach
    if viet:
        return NHAN_TRACH_VAN_VI if la_tv else NHAN_THAM_THI_VI
    return NHAN_TRACH_VAN_EN if la_tv else NHAN_THAM_THI_EN

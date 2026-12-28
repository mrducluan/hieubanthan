# -*- coding: utf-8 -*-
"""BA-5 — chỗ khác CÓ CHỦ Ý giữa engine và bản gốc `gieoque.py`: lục thân của quẻ BIẾN an theo cung của quẻ BẢN, như mọi bảng quẻ
trong Tăng San Bốc Dịch (`tests/test_ba5_kinh_dich.py`); bản gốc an theo cung riêng của quẻ biến. Mọi thứ khác phải trùng khít."""
from __future__ import annotations

import copy

from app.calc import kinhdich_vendor as v


def theo_cung_que_ban(goc: dict) -> dict:
    """Kết quả của bản gốc, với lục thân quẻ biến an lại theo cung quẻ bản."""
    ra = copy.deepcopy(goc)
    for h in (ra.get("quai_bien") or {}).get("hao", []):
        h["luc_than"] = v.luc_than(h["ngu_hanh"], ra["quai_ban"]["bat_cung"]["cung_ngu_hanh"])
    return ra

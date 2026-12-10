# -*- coding: utf-8 -*-
"""CT-NB đợt 2 — lời riêng của từng cặp hành tinh trong bản đồ gốc theo nhóm góc chiếu (trùng / thuận / căng).

KB `chiem_tinh_cap_goc_kb.json` (+ `en/`): 35 cặp trong 10 hành tinh chính, bỏ cặp hai hành tinh chậm (nét cả lứa sinh).
Chỉ dùng cho bản đồ GỐC của một người (lời nói về "bạn"); transit, hợp đôi, bản đồ chung giữ lời chung của loại góc.
"""
from __future__ import annotations

from app.calc import chiem_tinh_lich as ctl
from app.kb import nap

_THU_TU = {m: i for i, m in enumerate(ctl.HANH_TINH_THU_TU)}


def _kb() -> dict:
    return nap.doc("chiem_tinh_cap_goc_kb.json")


def loi_cap(d1: str, d2: str, loai: str) -> dict | None:
    """{"y", "viec"} của cặp (d1, d2) ở nhóm góc của `loai`; None khi cặp không có lời riêng (điểm phụ, hai sao chậm)."""
    if d1 not in _THU_TU or d2 not in _THU_TU:
        return None
    a, b = sorted((d1, d2), key=_THU_TU.__getitem__)
    kb = _kb()
    nhom = kb["nhom_goc"].get(loai)
    o = kb["cap"].get(f"{a}|{b}")
    return o.get(nhom) if o and nhom else None

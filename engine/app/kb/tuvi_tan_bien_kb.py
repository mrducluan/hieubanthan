# -*- coding: utf-8 -*-
"""Tầng KB — Bộ tra cứu tất định cho *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956 — mức `luat_tom_y`)."""
from __future__ import annotations

from app.kb.nap import doc, nho



@nho
def _kb() -> dict:
    return doc("tuvi_tan_bien_nam_phai.json")


def lay_tat_ca_quy_tac() -> dict[str, dict]:
    return dict(_kb().get("quy_tac_nam_phai") or {})


def tra_quy_tac(ma: str) -> dict | None:
    muc = (_kb().get("quy_tac_nam_phai") or {}).get(ma)
    return {"ma": ma, **muc} if muc else None


def meta() -> dict:
    kb = _kb()
    return {
        "source_id": kb.get("source_id"),
        "school_id": kb.get("school_id"),
        "sach_goc": dict(kb.get("sach_goc") or {}),
        "so_quy_tac": len(kb.get("quy_tac_nam_phai") or {}),
    }


def nguon() -> str:
    """Tên sách đầy đủ theo ngôn ngữ của lượt gọi (KB `ten_sach`, bản phủ `en/`)."""
    return _kb()["ten_sach"]["day_du"]


def nguon_ngan() -> str:
    return _kb()["ten_sach"]["ngan"]

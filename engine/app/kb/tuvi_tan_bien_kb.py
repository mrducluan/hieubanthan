# -*- coding: utf-8 -*-
"""Tầng KB — Bộ tra cứu tất định cho *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956 — mức `luat_tom_y`)."""
from __future__ import annotations

from app.kb.nap import doc, nho

NHAN_TAN_BIEN = "Theo Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang, 1956) — ban biên tập tóm ý"
NHAN_TAN_BIEN_EN = "Tu Vi Dau So Tan Bien (Thai Thu Lang, 1956)"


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

# -*- coding: utf-8 -*-
"""Tầng KB — Bộ tra cứu tất định cho *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937 — mức `luat_tom_y`)."""
from __future__ import annotations

from app.kb.nap import doc, nho



@nho
def _kb() -> dict:
    return doc("battu_trich_thien_tuy_bo_chu.json")


def lay_tat_ca_quy_tac() -> dict[str, dict]:
    """Trả bảng {ma_quy_tac: muc} gồm toàn bộ quy tắc 2 chiều có số trang đối chiếu."""
    return dict(_kb().get("quy_tac_bo_chu") or {})


def tra_quy_tac(ma: str) -> dict | None:
    """Tra 1 quy tắc theo mã; trả None nếu không tồn tại."""
    muc = (_kb().get("quy_tac_bo_chu") or {}).get(ma)
    return {"ma": ma, **muc} if muc else None


def lay_ca_mau() -> list[dict]:
    """Trả danh sách các ca mẫu mệnh lệ thực chứng đối chiếu trực tiếp từ bản thạch ấn 1937."""
    return list(_kb().get("ca_mau_thuc_chung") or [])


def meta() -> dict:
    kb = _kb()
    return {
        "source_id": kb.get("source_id"),
        "school_id": kb.get("school_id"),
        "sach_goc": dict(kb.get("sach_goc") or {}),
        "so_quy_tac": len(kb.get("quy_tac_bo_chu") or {}),
        "so_ca_mau": len(kb.get("ca_mau_thuc_chung") or {}),
    }


def nguon() -> str:
    """Tên sách đầy đủ theo ngôn ngữ của lượt gọi (KB `ten_sach`, bản phủ `en/`)."""
    return _kb()["ten_sach"]["day_du"]


def nguon_ngan() -> str:
    return _kb()["ten_sach"]["ngan"]

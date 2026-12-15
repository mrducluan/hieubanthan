# -*- coding: utf-8 -*-
"""ĐO-5 — /v1/thuc-the: sổ thực thể (môn:loại:mã → tên, nghĩa ngắn, độ tin tệp nguồn, đường dẫn trang). Chỉ đọc KB."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app import ngon_ngu
from app.config import ENGINE_VERSION
from app.kb import so_thuc_the as so

router = APIRouter(prefix="/v1/thuc-the", tags=["thuc_the"])


@router.get("")
def api_tim(q: str = Query(min_length=1, max_length=60), mon: str | None = Query(default=None, pattern=r"^[a-z]+$", max_length=20),
            loai: str | None = Query(default=None, pattern=r"^[a-z_]+$", max_length=20),
            toi_da: int = Query(default=10, ge=1, le=30)) -> dict:
    return {"engine_version": ENGINE_VERSION, "ket_qua": so.tim(q, mon, loai, toi_da)}


@router.get("/{tid}")
def api_lay(tid: str) -> dict:
    t = so.lay(tid)
    if not t:
        raise HTTPException(404, detail="Không có thực thể này" if ngon_ngu.la_viet() else "Entity not found.")
    return {"engine_version": ENGINE_VERSION, **t}

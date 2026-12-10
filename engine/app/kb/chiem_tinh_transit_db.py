# -*- coding: utf-8 -*-
"""Tầng 2 — Đọc bài đọc sâu Transit Chiêm tinh bản quyền từ bảng riêng tư `chiem_tinh_transit_doc_sau` trên Supabase.

Nguyên tắc an toàn & kiến trúc 2 tầng:
  - Chỉ đọc bằng `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` phía máy chủ Engine (bảng khoá RLS, không lộ cho anon/client).
  - Dùng bộ đệm TTL đơn giản trong tiến trình theo khóa và tự xoá qua `xoa_dem()`.
  - Khi môi trường dev/CI chưa cấu hình DB hoặc khóa chưa có trong DB, trả về `None` để tầng RULES fallback mượt sang Tầng 1 JSON.
"""
from __future__ import annotations

import json
import logging
import os
import time
import urllib.error
import urllib.parse
import urllib.request

_LOG = logging.getLogger(__name__)
_CACHE: dict[str, tuple[float, dict | None]] = {}
_TTL_GIAY = 300.0


def xoa_dem() -> None:
    """Xoá bộ đệm đọc sâu trong tiến trình (dùng trong kiểm thử hoặc sau khi seed mới)."""
    _CACHE.clear()


def doc_tu_db(khoa: str) -> dict | None:
    """Truy vấn 1 bản ghi theo `khoa` từ `public.chiem_tinh_transit_doc_sau` qua Supabase REST (service_role)."""
    url = os.environ.get("SUPABASE_URL", "").strip()
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not key:
        return None

    bay_gio = time.monotonic()
    hit = _CACHE.get(khoa)
    if hit is not None and bay_gio - hit[0] < _TTL_GIAY:
        return hit[1]

    qs = urllib.parse.urlencode({
        "khoa": f"eq.{khoa}",
        "select": "khoa,loai,hanh_tinh,muc_tieu,goc,tieu_de_vi,tieu_de_en,noi_dung_vi,noi_dung_en,nguon,trang_pdf",
        "limit": "1",
    })
    req = urllib.request.Request(
        f"{url.rstrip('/')}/rest/v1/chiem_tinh_transit_doc_sau?{qs}",
        method="GET",
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=4.0) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
        kq = rows[0] if isinstance(rows, list) and rows else None
        _CACHE[khoa] = (bay_gio, kq)
        return kq
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        _LOG.warning("chiem_tinh_transit_db: không đọc được khóa %s từ Supabase (%s)", khoa, exc)
        return None

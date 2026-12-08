# -*- coding: utf-8 -*-
"""EN-ALL — lời lỗi HTTP (4xx / 413 / 422 / 429 / 503) theo ngôn ngữ lượt gọi.

Tiếng Việt: trả nguyên chuỗi `vi` (giữ 100% tương thích ngược).
Ngôn ngữ khác: tra `kb/data/<ngôn ngữ>/loi/http_loi.json` qua `kb.loi.L("http.<ma>", vi, **slot)`.
"""
from __future__ import annotations

from fastapi import HTTPException

from app import ngon_ngu
from app.kb.loi import L


def chi_tiet(ma: str, vi: str, **slot) -> str:
    """Chuỗi `detail` theo ngôn ngữ hiện tại."""
    return L(f"http.{ma}", vi, **slot)


def loi(status_code: int, ma: str, vi: str, **slot) -> HTTPException:
    """Tạo `HTTPException` có `detail` theo ngôn ngữ hiện tại."""
    return HTTPException(status_code=status_code, detail=chi_tiet(ma, vi, **slot))


def chi_tiet_loi(
    e: Exception,
    ma_mac_dinh: str = "du_lieu_khong_hop_le",
    vi_mac_dinh: str = "Dữ liệu đầu vào không hợp lệ.",
    gioi_han: int | None = None,
) -> str:
    """Nhánh `except ValueError as e`: bản Việt giữ nguyên `str(e)`; bản ngôn ngữ khác thay bằng mẫu tiếng Anh nếu chuỗi lỗi có ký tự ngoài ASCII."""
    s = str(e)
    if gioi_han is not None:
        s = s[:gioi_han]
    if ngon_ngu.la_viet():
        return s
    if any(ord(c) > 127 for c in s):
        return chi_tiet(ma_mac_dinh, vi_mac_dinh)
    return s

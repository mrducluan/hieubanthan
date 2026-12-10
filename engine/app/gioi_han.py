# -*- coding: utf-8 -*-
"""SEC-1 — hạn mức yêu cầu theo người gọi (chống spam làm sập engine), giữ trong bộ nhớ tiến trình.

Khác RL-1 (`narrative/ngan_sach.py`, chỉ đếm lượt gọi AI tốn tiền): đây đếm MỌI yêu cầu /v1 của một người gọi
(IP người dùng web chuyển qua `x-nguoi-goi`, đã băm có muối), cửa sổ trượt 60 giây, mặc định 120 yêu cầu/phút
(env `ENGINE_LUOT_PHUT`). Người dùng thật bấm tay không chạm ngưỡng; công cụ dò/spam bị chặn 429. Yêu cầu không mang
người gọi (trang SEO dựng phía máy chủ web) không bị giới hạn ở đây.
"""
from __future__ import annotations

import os
import threading
import time
from collections import deque

PHUT = 60.0
GIO = 3600.0


class HanMuc:
    def __init__(self, moi_phut: int, dong_ho=time.monotonic, cua_so_giay: float = PHUT):
        self.moi_phut = moi_phut
        self._cua_so = cua_so_giay
        self._dong_ho = dong_ho
        self._khoa = threading.Lock()
        self._nguoi: dict[str, deque[float]] = {}

    def xin(self, ai: str | None) -> bool:
        """True = được phục vụ (đã tính lượt); False = quá hạn mức."""
        if not ai or self.moi_phut <= 0:
            return True
        with self._khoa:
            t = self._dong_ho()
            q = self._nguoi.get(ai)
            if q is None:
                if len(self._nguoi) > 50_000:          # dọn người đã im lặng để bộ nhớ không phình
                    for k in [k for k, v in self._nguoi.items() if not v or v[-1] <= t - self._cua_so]:
                        del self._nguoi[k]
                q = self._nguoi[ai] = deque()
            while q and q[0] <= t - self._cua_so:
                q.popleft()
            if len(q) >= self.moi_phut:
                return False
            q.append(t)
            return True

    def xoa_het(self) -> None:
        with self._khoa:
            self._nguoi.clear()


def _so(ten: str, mac_dinh: int) -> int:
    try:
        return int(os.environ.get(ten, "") or mac_dinh)
    except ValueError:
        return mac_dinh


_chung = HanMuc(_so("ENGINE_LUOT_PHUT", 120))
# Bucket chuyên biệt chống cào hàng loạt 724 khoá đọc sâu Tầng 2 (`transit-doc-sau`):
# 24 lượt/phút (đủ người dùng bấm xem thoải mái) + 120 lượt/giờ (chặn crawl tự động).
_transit_doc_sau_phut = HanMuc(_so("TRANSIT_DOC_SAU_PHUT", 24), cua_so_giay=PHUT)
_transit_doc_sau_gio = HanMuc(_so("TRANSIT_DOC_SAU_GIO", 120), cua_so_giay=GIO)


def xin(ai: str | None) -> bool:
    return _chung.xin(ai)


def xin_transit_doc_sau(ai: str | None) -> bool:
    """Hạn mức 2 tầng (phút + giờ) cho `/v1/chiem-tinh/transit-doc-sau`.
    Trên production (khi `ENGINE_API_KEY` được cấu hình) hoặc khi bật `TRANSIT_DOC_SAU_BAT_BUOC=1`,
    lượt gọi thiếu `x-nguoi-goi` vẫn bị gom vào bucket chung `__an_danh__` để không thể bỏ header lách hạn mức."""
    khoa = (ai or "").strip()
    if not khoa:
        if os.environ.get("ENGINE_API_KEY") or os.environ.get("TRANSIT_DOC_SAU_BAT_BUOC") == "1":
            khoa = "__an_danh__"
        else:
            return True
    if not _transit_doc_sau_phut.xin(khoa):
        return False
    return _transit_doc_sau_gio.xin(khoa)


def dat_lai_transit_doc_sau() -> None:
    """Dùng cho unit test để đặt lại bộ đếm hạn mức."""
    _transit_doc_sau_phut.xoa_het()
    _transit_doc_sau_gio.xoa_het()

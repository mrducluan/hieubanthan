# -*- coding: utf-8 -*-
"""Cách viết NGÀY và SỐ theo ngôn ngữ của lượt gọi — đọc sổ `app/ngon_ngu.json`, không nhánh `if` theo ngôn ngữ.

Trước đây mỗi mô-đun tự giữ một bảng tháng tiếng Anh và một câu "nếu là tiếng Việt thì … không thì tiếng Anh"; thêm ngôn
ngữ thứ ba là phải sửa từng chỗ. Hàm mới viết ngày / số thì gọi ở đây.
"""
from __future__ import annotations

from app import ngon_ngu


def _viet(mau: str, d: int | None, m: int, y: int | None, hai_so: bool = False) -> str:
    s = ngon_ngu.so()
    if hai_so and s.get("hai_so"):       # "07/02" chỉ có nghĩa ở ngôn ngữ viết tháng bằng số
        return s[mau].format(d=f"{d:02d}", m=f"{m:02d}", y=y)
    return s[mau].format(d=d, m=m, y=y, thang=s["thang"][m - 1] if s["thang"] else m)


def ngay_thang(d: int, m: int, *, hai_so: bool = False) -> str:
    """"7/11" · "Nov 7" · "11月7日"."""
    return _viet("ngay_thang", int(d), int(m), None, hai_so)


def ngay(d: int, m: int, y: int, *, hai_so: bool = False) -> str:
    """"7/11/2026" · "Nov 7, 2026" · "2026年11月7日"."""
    return _viet("ngay", int(d), int(m), int(y), hai_so)


def thang_nam(m: int, y: int) -> str:
    """"11/2026" · "Nov 2026" · "2026年11月"."""
    return _viet("thang_nam", None, int(m), int(y))


def thang_nam_ngan(m: int, y: int) -> str:
    """Nhãn hẹp (ô lịch, trục hình): "T11/2026" · "Nov 2026"."""
    return _viet("thang_nam_ngan", None, int(m), int(y))


def so(x: float, mau: str = "g") -> str:
    """Số theo dấu thập phân / hàng nghìn của ngôn ngữ; `mau` là khuôn định dạng của Python ("g", ".1f", ",")."""
    s = ngon_ngu.so()
    return f"{x:{mau}}".translate({ord("."): s["thap_phan"], ord(","): s["nghin"]})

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


def thang_nam_dai(m: int, y: int) -> str:
    """Trong câu văn: "tháng 11/2026" · "November 2026"."""
    s = ngon_ngu.so()
    return s["thang_nam_dai"].format(m=int(m), y=int(y), thang=s["thang_dai"][int(m) - 1] if s["thang_dai"] else m)


def ten_thang(m: int) -> str:
    """Tên riêng của tháng trong câu: "June" · "6월" · "6月"."""
    s = ngon_ngu.so()
    return s["thang_dai"][int(m) - 1] if s["thang_dai"] else s["ngay_thang"].split("{d}")[0].strip().format(m=int(m))


def khoang_thang(m1: int, y1: int, m2: int, y2: int) -> str:
    """Khoảng tháng, nhãn hẹp: "T8–T9/2027" · "Aug–Sep 2027"; khác năm thì viết đủ hai đầu."""
    if (m1, y1) == (m2, y2):
        return thang_nam_ngan(m1, y1)
    if y1 != y2:
        return f"{thang_nam_ngan(m1, y1)}–{thang_nam_ngan(m2, y2)}"
    s = ngon_ngu.so()
    t = s["thang"]
    return s["khoang_thang"].format(m=m1, m2=m2, y=y1, thang=t[m1 - 1] if t else m1, thang2=t[m2 - 1] if t else m2)


def thang_chu() -> bool:
    """Ngôn ngữ viết tháng bằng CHỮ ("Jan 10–19" gộp được hai ngày cùng tháng)."""
    return bool(ngon_ngu.so()["thang"])


def iso(s: str, *, nam: bool = True, hai_so: bool = False) -> str:
    """"2026-11-07…" (ISO) → ngày theo ngôn ngữ; `nam=False` bỏ năm."""
    y, m, d = (int(x) for x in s[:10].split("-"))
    return ngay(d, m, y, hai_so=hai_so) if nam else ngay_thang(d, m)


def ngay_am(d: int, m: int, nhuan: bool = False, *, tien_to: bool = True) -> str | None:
    """Ngày âm lịch theo lối viết của ngôn ngữ ("農曆十月初二" · "음력 10월 2일"); ngôn ngữ chưa khai `am` trong sổ → None (nơi gọi giữ khuôn cũ)."""
    a = ngon_ngu.so().get("am")
    if not a:
        return None
    t = a["mau"].format(nhuan=a["nhuan"] if nhuan else "", thang=a["thang"][m - 1] if a["thang"] else m, ngay=a["ngay"][d - 1] if a["ngay"] else d)
    return (a["tien_to"] if tien_to else "") + t


def ke(ds) -> str:
    """Kê ngang các mục ngắn cùng loại: "A, B, C" · "A、B、C"."""
    return ngon_ngu.so().get("ke", ", ").join(ds)


def so_thang_am(m: int):
    """Số tháng ÂM để ghép vào khuôn "tháng {so}": tiếng Hoa viết chữ ("農曆十二月", "正月"), ngôn ngữ khác giữ số."""
    a = ngon_ngu.so().get("am") or {}
    return a["thang"][int(m) - 1].removesuffix("月") if a.get("thang") else m


def hai_cham() -> str:
    """Dấu mở lời giải thích: ": " · "：" (tiếng Hoa toàn góc, không khoảng trắng)."""
    return ngon_ngu.so().get("hai_cham", ": ")


def noi_ve(ve: list[str]) -> str:
    """Nối các VẾ câu đã có dấu phẩy bên trong: "A; B" · "A and B"."""
    return ngon_ngu.so()["noi_ve"].join(ve)


def so(x: float, mau: str = "g") -> str:
    """Số theo dấu thập phân / hàng nghìn của ngôn ngữ; `mau` là khuôn định dạng của Python ("g", ".1f", ",")."""
    s = ngon_ngu.so()
    return f"{x:{mau}}".translate({ord("."): s["thap_phan"], ord(","): s["nghin"]})

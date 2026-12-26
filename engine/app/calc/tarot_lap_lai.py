# -*- coding: utf-8 -*-
"""LAP — Tarot, tầng CALC: lá, bộ, con số quay lại qua nhiều lần rút, và chuyện quay lại ấy hiếm tới đâu.

Hàm thuần. Mỗi lần rút là một bộ 78 lá xáo lại từ đầu, rút `n` lá không trùng → một lá cụ thể có mặt với xác suất n/78, các
lần rút độc lập. Vì vậy sau vài lần rút, có lá quay lại thường chỉ là chuyện bình thường — hàm trả đúng con số đó để
RULES nói thật với người đọc, không biến sự ngẫu nhiên thành điềm."""
from __future__ import annotations

import math

SO_LA_BO = 78


def _tich_chap(a: list[float], b: list[float]) -> list[float]:
    ra = [0.0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            ra[i + j] += x * y
    return ra


def duoi_nhom(co: list[int], so_la_nhom: int, k: int) -> float:
    """P(tổng số lá thuộc một nhóm `so_la_nhom` lá, cộng qua mọi lần rút, ≥ k). `co` = số lá của từng lần rút."""
    pb = [1.0]
    for n in co:
        mau = math.comb(SO_LA_BO, n)
        pb = _tich_chap(pb, [math.comb(so_la_nhom, j) * math.comb(SO_LA_BO - so_la_nhom, n - j) / mau
                             for j in range(min(n, so_la_nhom) + 1)])
    return min(1.0, sum(pb[k:]))


def co_la_quay_lai(co: list[int], k: int) -> float:
    """P(có ÍT NHẤT một lá, bất kể lá nào, có mặt ở ≥ k lần rút). k = 2: đúng tuyệt đối (1 − xác suất mọi lần rút không
    chung lá nào); k ≥ 3: xấp xỉ Poisson trên 78 lá, lệch dưới 5 điểm phần trăm so với rút bài thật (có test)."""
    if k <= 2:
        khong, da = 1.0, 0
        for n in co:
            khong *= math.comb(SO_LA_BO - da, n) / math.comb(SO_LA_BO, n) if da + n <= SO_LA_BO else 0.0
            da += n
        return 1.0 - khong
    return 1.0 - math.exp(-SO_LA_BO * duoi_nhom(co, 1, k))


def dem(lan: list[list[dict]]) -> dict[str, list[int]]:
    """{mã lá: [chỉ số các lần rút có lá ấy]} theo thứ tự đầu vào (mới nhất trước)."""
    ra: dict[str, list[int]] = {}
    for i, la in enumerate(lan):
        for x in la:
            ra.setdefault(x["id"], []).append(i)
    return ra

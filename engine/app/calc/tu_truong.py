"""Từ trường Trái Đất theo Mô hình Từ trường Thế giới WMM2025 — độ LỆCH TỪ (declination) và góc TỪ KHUYNH (inclination).

Vì sao phong thuỷ cần: la bàn điện thoại (và la kinh truyền thống) chỉ BẮC TỪ; bản đồ / ảnh vệ tinh tính theo BẮC THẬT.
Hai cách đo hướng nhà chỉ so được với nhau khi biết độ lệch từ tại chỗ đứng. Ở Việt Nam lệch dưới 1,5° (không đổi
8 hướng, nhưng đổi được sơn / kiêm hướng khi sát ranh); ở nước ngoài có nơi lệch 5–20° (Almaty ~5°, Seattle ~15°).

Nguồn: hệ số WMM2025 (NOAA NCEI + BGS, công trình của chính phủ Mỹ — phạm vi công cộng), `data/wmm_2025.cof` chép
nguyên tệp WMM.COF, hiệu lực 2025.0–2030.0. Thuật toán theo báo cáo kỹ thuật WMM (khai triển điều hoà cầu bậc 12,
hàm Legendre chuẩn hoá Schmidt, đổi toạ độ trắc địa WGS84 ↔ địa tâm). Mốc đối chiếu: Seattle 47,6205°N 122,3493°W,
2025,25, mặt đất → D = 15,065629638512593° (`fixtures/golden/tu_truong_wmm2025.json`).

Tầng CALC: thuần, tất định, không lưu toạ độ.
"""
from __future__ import annotations

import math
from datetime import date
from functools import lru_cache
from pathlib import Path

_F = Path(__file__).parent / "data" / "wmm_2025.cof"
BAC = 12
A_WGS84 = 6378.137                 # bán trục lớn (km)
F_WGS84 = 1 / 298.257223563        # độ dẹt
E2 = F_WGS84 * (2 - F_WGS84)
R_THAM_CHIEU = 6371.2              # bán kính địa từ tham chiếu (km)
HIEU_LUC = (2025.0, 2030.0)
# Gần cực, độ lệch từ đổi rất nhanh theo vị trí và la bàn mất tác dụng (vùng "blackout" của WMM: H < 2.000 nT).
H_TOI_THIEU_NT = 2000.0


@lru_cache(maxsize=1)
def _he_so() -> tuple[float, list[list[float]], list[list[float]], list[list[float]], list[list[float]]]:
    """(năm gốc, g, h, ġ, ḣ) — ma trận [n][m], n, m ≤ 12."""
    dong = _F.read_text(encoding="ascii").splitlines()
    nam_goc = float(dong[0].split()[0])
    g = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    h = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    gd = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    hd = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    for d in dong[1:]:
        p = d.split()
        if len(p) < 6 or p[0].startswith("9999"):
            break
        n, m = int(p[0]), int(p[1])
        g[n][m], h[n][m], gd[n][m], hd[n][m] = map(float, p[2:6])
    return nam_goc, g, h, gd, hd


@lru_cache(maxsize=1)
def _schmidt() -> list[list[float]]:
    """Hệ số đổi Legendre chuẩn Gauss → chuẩn hoá Schmidt."""
    s = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    s[0][0] = 1.0
    for n in range(1, BAC + 1):
        s[n][0] = s[n - 1][0] * (2 * n - 1) / n
        for m in range(1, n + 1):
            s[n][m] = s[n][m - 1] * math.sqrt((n - m + 1) * (2 if m == 1 else 1) / (n + m))
    return s


def nam_thap_phan(d: date) -> float:
    """Ngày → năm thập phân (1/1 = .0)."""
    dau = date(d.year, 1, 1)
    so_ngay = (date(d.year + 1, 1, 1) - dau).days
    return d.year + (d - dau).days / so_ngay


def tu_truong(vi_do: float, kinh_do: float, nam: float, do_cao_km: float = 0.0) -> dict:
    """Thành phần từ trường tại (vĩ độ, kinh độ trắc địa WGS84, độ, Bắc/Đông dương), năm thập phân, độ cao trên elipxoit.

    Trả: `lech_tu` D (độ, Đông dương — bắc thật = bắc từ + D), `tu_khuynh` I (độ, chúc xuống dương), `cuong_do` F,
    `ngang` H, `x`, `y`, `z` (nT), `ngoai_hieu_luc` (năm ngoài 2025–2030), `gan_cuc_tu` (H < 2.000 nT: la bàn không tin được).
    """
    if not (-90 <= vi_do <= 90 and -180 <= kinh_do <= 360):
        raise ValueError("Toạ độ không hợp lệ")
    nam_goc, g0, h0, gd, hd = _he_so()
    s = _schmidt()
    dt = nam - nam_goc
    # Tránh chia cho cos(vĩ độ địa tâm) = 0 đúng ở cực.
    phi = math.radians(max(-89.99999, min(89.99999, vi_do)))
    lam = math.radians(kinh_do)

    # Trắc địa → địa tâm cầu.
    sp, cp = math.sin(phi), math.cos(phi)
    rc = A_WGS84 / math.sqrt(1 - E2 * sp * sp)
    p = (rc + do_cao_km) * cp
    z = (rc * (1 - E2) + do_cao_km) * sp
    r = math.hypot(p, z)
    phi_c = math.asin(z / r)

    # Legendre chuẩn Gauss theo đối vĩ θ (cos θ = sin φ'), kèm đạo hàm theo θ.
    ct, st = math.sin(phi_c), math.cos(phi_c)
    P = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    dP = [[0.0] * (BAC + 1) for _ in range(BAC + 1)]
    P[0][0] = 1.0
    for n in range(1, BAC + 1):
        for m in range(n + 1):
            if m == n:
                P[n][m] = st * P[n - 1][m - 1]
                dP[n][m] = st * dP[n - 1][m - 1] + ct * P[n - 1][m - 1]
            elif n == 1:
                P[n][m] = ct * P[n - 1][m]
                dP[n][m] = ct * dP[n - 1][m] - st * P[n - 1][m]
            else:
                k = ((n - 1) ** 2 - m * m) / ((2 * n - 1) * (2 * n - 3))
                P[n][m] = ct * P[n - 1][m] - k * P[n - 2][m]
                dP[n][m] = ct * dP[n - 1][m] - st * P[n - 1][m] - k * dP[n - 2][m]

    bx = by = bz = 0.0
    tl = R_THAM_CHIEU / r
    ar = tl * tl
    for n in range(1, BAC + 1):
        ar *= tl                                     # (a/r)^(n+2)
        for m in range(n + 1):
            gnm = (g0[n][m] + dt * gd[n][m]) * s[n][m]
            hnm = (h0[n][m] + dt * hd[n][m]) * s[n][m]
            cm, sm = math.cos(m * lam), math.sin(m * lam)
            t = gnm * cm + hnm * sm
            bx += ar * t * dP[n][m]                  # X' = −∂V/(r∂φ') = +Σ … dP/dθ
            by += ar * m * (gnm * sm - hnm * cm) * P[n][m]
            bz -= ar * (n + 1) * t * P[n][m]
    by /= st

    # Quay từ hệ địa tâm về hệ trắc địa.
    lech = phi_c - phi
    x = bx * math.cos(lech) - bz * math.sin(lech)
    zz = bx * math.sin(lech) + bz * math.cos(lech)
    y = by
    ngang = math.hypot(x, y)
    return {
        "lech_tu": math.degrees(math.atan2(y, x)),
        "tu_khuynh": math.degrees(math.atan2(zz, ngang)),
        "cuong_do": math.hypot(ngang, zz),
        "ngang": ngang, "x": x, "y": y, "z": zz,
        "ngoai_hieu_luc": not (HIEU_LUC[0] <= nam <= HIEU_LUC[1]),
        "gan_cuc_tu": ngang < H_TOI_THIEU_NT,
    }


def bac_tu_sang_bac_that(do_tu: float, lech_tu: float) -> float:
    """Độ theo bắc từ (la bàn) → độ theo bắc thật (bản đồ), trong [0, 360)."""
    return (do_tu + lech_tu) % 360.0


def bac_that_sang_bac_tu(do_that: float, lech_tu: float) -> float:
    """Độ theo bắc thật (bản đồ) → độ theo bắc từ (la bàn), trong [0, 360)."""
    return (do_that - lech_tu) % 360.0

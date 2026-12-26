# -*- coding: utf-8 -*-
"""Chỉ số theo TÊN còn thiếu của thần số Pythagoras hiện đại (TS-TEN) — đam mê ẩn, bảng cường độ, số cân bằng,
tư duy lý trí, tiềm thức, hai số cầu nối.

Tầng CALC: thuần tuý, tất định, không LLM, không DB. Chỉ gọi lại hàm của `thanso.py` (bảng chữ, bỏ dấu, quy tắc Y,
rút gọn) — không chép phép tính. Quy ước từng chỉ số ghi ở đầu `fixtures/golden/thanso_chi_so_ten.json` (đáp án
tính tay). Nghĩa của con số nằm ở KB `thanso_chi_so_ten.json`, không ở đây.

Quy ước riêng cho tên Việt: "tên gọi" của Tư duy lý trí là TÊN THƯỜNG GỌI người dùng tự khai (ô `ten_khac` của hồ sơ,
web gửi làm biến thể thứ hai) — sách phương Tây dùng "first name", tức tên người ta gọi mình hằng ngày. Không khai thì
lấy TIẾNG CUỐI của họ tên Việt / TIẾNG ĐẦU của tên phương Tây (`ho_dung_truoc`, cùng quy ước `tenGoi` của web và phái Chaldea), nên tên kép "Ngọc Ánh" chỉ lấy "Ánh" trừ khi
người dùng khai "Ngọc Ánh".
"""
from __future__ import annotations

import unicodedata

from app.calc import thanso
from app.calc import thanso_mo_rong as mr


def _chu_cai(ho_ten: str) -> list[str]:
    return [c for c in thanso.bo_dau(ho_ten, True).upper() if c.isalpha() and c.isascii()]


def bang_cuong_do(ho_ten: str) -> dict[int, int]:
    """Số lần mỗi chữ số 1–9 xuất hiện trong giá trị chữ cái của họ tên (bỏ chữ số vắng mặt)."""
    dem: dict[int, int] = {}
    for c in _chu_cai(ho_ten):
        v = thanso.gia_tri(c)
        dem[v] = dem.get(v, 0) + 1
    return dict(sorted(dem.items()))


def dam_me_an(ho_ten: str) -> list[int]:
    """Chữ số xuất hiện nhiều nhất (≥ 2 lần); hoà thì trả cả. Không chữ số nào lặp → []."""
    dem = bang_cuong_do(ho_ten)
    if not dem or max(dem.values()) < 2:
        return []
    cao = max(dem.values())
    return [s for s, n in dem.items() if n == cao]


def so_can_bang(ho_ten: str) -> int:
    """Tổng giá trị chữ cái ĐẦU của mỗi tiếng, rút về 1–9."""
    dau = [t[0] for t in thanso.bo_dau(ho_ten, True).upper().split() if t and t[0].isalpha() and t[0].isascii()]
    return thanso.rut_gon(sum(thanso.gia_tri(c) for c in dau), giu_master=False)


# Họ Việt hay gặp (không dấu): người gõ tên không dấu ("Nguyen Van An") vẫn là họ đứng trước.
_HO_VIET = frozenset("nguyen tran le pham huynh hoang phan vu vo dang bui do ho ngo duong ly dinh truong trinh doan "
                     "luong dao luu trieu quach ta thai diep chau tang cao lam mai to ha".split())


def ho_dung_truoc(ho_ten: str) -> bool:
    """Tên viết lối Việt (họ trước, tên gọi cuối)? Có dấu chỉ tiếng Việt có (đ, hỏi, nặng, ơ ư, ă) hoặc tiếng đầu là một họ
    Việt. Còn lại ("Emily Carter", "José García", "Hélène Roux")
    là lối phương Tây: tên gọi đứng ĐẦU. Xét theo cách viết tên, KHÔNG theo ngôn ngữ trang (hai bản ra cùng một số)."""
    s = unicodedata.normalize("NFD", ho_ten.lower())
    if "đ" in s or any(c in s for c in "\u0309\u0323\u0306\u031b"):
        return True
    dau = ho_ten.split()[0].lower() if ho_ten.split() else ""
    return "".join(c for c in unicodedata.normalize("NFD", dau) if not unicodedata.combining(c)) in _HO_VIET


def ten_goi(ho_ten: str, khai: str | None = None) -> str:
    """Tên thường gọi người dùng khai (có chữ cái) thắng; không thì tiếng cuối của họ tên Việt, tiếng đầu của tên phương Tây."""
    if khai and any(c.isalpha() for c in khai):
        return " ".join(khai.split())
    tach = ho_ten.split()
    if not tach:
        return ""
    return tach[-1] if ho_dung_truoc(ho_ten) else tach[0]


def tu_duy_ly_tri(ho_ten: str, d: int, khai: str | None = None) -> int:
    """Tên gọi rút về 1–9 + ngày sinh rút về 1–9; kết quả giữ số cái 11/22."""
    tg = thanso.gia_tri_xac_dinh(ten_goi(ho_ten, khai), "su_menh", giu_master=False)
    return thanso.rut_gon(tg + thanso.rut_gon(d, False), giu_master=True)


def tiem_thuc(ho_ten: str) -> int:
    """9 − số chữ số 1–9 vắng mặt trong tên (bài học nghiệp)."""
    return 9 - len(mr.bai_hoc_nghiep(ho_ten))


def cau_noi(a: int, b: int) -> int:
    """Khoảng cách giữa hai con số (số cái về gốc) — 0..8."""
    return abs(mr.so_goc(a) - mr.so_goc(b))


def chi_so_ten(ho_ten: str, d: int, m: int, y: int, quy_uoc: str = "tong_het", ten_khai: str | None = None) -> dict:
    """Mọi chỉ số TS-TEN cho một người. Bốn chỉ số cốt lõi tính bằng đúng `chi_so_xac_dinh` (một bộ tính)."""
    cot = thanso.chi_so_xac_dinh(ho_ten, d, m, y, quy_uoc)
    return {
        "bang_cuong_do": bang_cuong_do(ho_ten),
        "dam_me_an": dam_me_an(ho_ten),
        "can_bang": so_can_bang(ho_ten),
        "tu_duy": tu_duy_ly_tri(ho_ten, d, ten_khai),
        "ten_goi": ten_goi(ho_ten, ten_khai),
        "ten_goi_khai": bool(ten_khai and any(c.isalpha() for c in ten_khai)),
        "tiem_thuc": tiem_thuc(ho_ten),
        "cau_noi_dd_sm": cau_noi(cot["duong_doi"], cot["su_menh"]),
        "cau_noi_lh_nc": cau_noi(cot["linh_hon"], cot["nhan_cach"]),
        "cot_loi": cot,
    }

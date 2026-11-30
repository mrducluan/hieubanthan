"""Phân số (240) và phân kim (120) của la kinh — theo La Kinh Thấu Giải (Vương Đạo Hanh, 1823), phái Tam Hợp.

Tính thuần, tất định, không lời. Sơn và độ lệch tâm sơn lấy từ `huyen_khong.son_tu_do` (MỘT bộ tính cho mọi khối la bàn).
- Mỗi sơn 15° chia 10 phần (1,5°/phần): «每山之數十分…兼二分為二八加減兼三分為三七加減».
- Mỗi sơn 5 ô phân kim (3°/ô), thứ tự theo chiều kim đồng hồ là năm can của địa chi mà sơn ấy thuộc về (song sơn:
  Nhâm–Tý, Quý–Sửu, Cấn–Dần, Giáp–Mão, Ất–Thìn, Tốn–Tỵ, Bính–Ngọ, Đinh–Mùi, Khôn–Thân, Canh–Dậu, Tân–Tuất, Càn–Hợi),
  nên 60 trụ Giáp Tý dùng hai lần thành 120 ô: «一百二十分金重一六十甲子». Ví dụ của sách: «亥山一宮有乙亥丁亥己亥辛亥癸亥».
- Loại ô theo can: «取丙丁為旺庚辛為相…避甲乙為孤壬癸為虛戊己為煞曜» — 48 ô sách chọn, 72 ô sách dặn tránh khi đặt huyệt.
"""
from __future__ import annotations

import math

from app.calc import huyen_khong as hk

CHI_12 = ("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")
CHI_HAN = "子丑寅卯辰巳午未申酉戌亥"
CAN_DUONG = ("Giáp", "Bính", "Mậu", "Canh", "Nhâm")
CAN_AM = ("Ất", "Đinh", "Kỷ", "Tân", "Quý")
CAN_HAN = {"Giáp": "甲", "Ất": "乙", "Bính": "丙", "Đinh": "丁", "Mậu": "戊",
           "Kỷ": "己", "Canh": "庚", "Tân": "辛", "Nhâm": "壬", "Quý": "癸"}
# Loại ô theo vị trí trong năm can (Giáp/Ất → cô, Bính/Đinh → vượng, Mậu/Kỷ → sát diệu, Canh/Tân → tướng, Nhâm/Quý → hư).
LOAI_O = ("co", "vuong", "sat", "tuong", "hu")
LOAI_HAN = {"co": "孤", "vuong": "旺", "sat": "煞", "tuong": "相", "hu": "虛"}
DO_PHAN = 1.5
DO_O = 3.0


def _chi_cua_son(i_son: int) -> int:
    """Chỉ số địa chi (0 = Tý) của song sơn chứa sơn thứ `i_son` (0 = Tý … 23 = Nhâm, theo `hk.SON_24`)."""
    return ((i_son + 1) // 2) % 12


def _o(son: str, o: int) -> dict:
    i_chi = _chi_cua_son(hk.SON_24.index(son))
    can = (CAN_DUONG if i_chi % 2 == 0 else CAN_AM)[o]
    loai = LOAI_O[o]
    return {"son": son, "o": o, "can": can, "chi": CHI_12[i_chi], "can_han": CAN_HAN[can], "chi_han": CHI_HAN[i_chi],
            "loai": loai, "loai_han": LOAI_HAN[loai], "cat": loai in ("vuong", "tuong")}


def tra(do: float) -> dict:
    """Độ la bàn (0 = chính Bắc, địa bàn chính châm) → sơn, độ lệch tâm sơn, phần thứ (1–10), ô phân kim (0–4)."""
    s = hk.son_tu_do(do)
    trong = s["lech"] + 7.5                                      # [0, 15)
    o = min(4, int(trong // DO_O))
    tam = (hk.SON_24.index(s["son"]) * 15.0) % 360.0
    return {**_o(s["son"], o), "do": s["do"], "lech": s["lech"], "phan": min(10, int(trong // DO_PHAN) + 1),
            "o_tu": round((tam - 7.5 + o * DO_O) % 360, 2), "o_den": round((tam - 7.5 + (o + 1) * DO_O) % 360, 2)}


def cac_o(do: float, sai_so: float) -> list[dict]:
    """Mọi ô phân kim mà khoảng [do − sai_so, do + sai_so] chạm tới (đúng theo biên ô, không lấy mẫu).
    Biên ô nằm ở 1,5° + 3k (tâm sơn Tý ở 0°), nên ô thứ g (toàn vòng) là [1,5 + 3g, 4,5 + 3g)."""
    g0 = math.floor((do - sai_so - 1.5) / DO_O)
    g1 = math.floor((do + sai_so - 1.5) / DO_O)
    return [tra((3.0 + DO_O * g) % 360) for g in range(g0, g1 + 1)][:120]


def vong_120() -> list[dict]:
    """Trọn vòng 120 ô theo thứ tự chiều kim đồng hồ, bắt đầu từ ô đầu của sơn Tý."""
    return [_o(son, o) for son in hk.SON_24 for o in range(5)]

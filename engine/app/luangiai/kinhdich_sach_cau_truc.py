# -*- coding: utf-8 -*-
"""ĐO-7 / việc 6 — câu sách xưa gắn theo CẤU TRÚC quẻ (Hoàng Kim Sách, Tăng San Bốc Dịch).

RULES, tất định, chỉ ĐỌC kết quả Lục Hào đã tính (`calc.luc_hao.phan_tich`) và quẻ đã khởi: mỗi mục KB
`kinhdich_tra_loi.json → sach_cau_truc.muc` mang một danh sách điều kiện; mục chỉ được chọn khi MỌI điều kiện đúng với
quẻ của chính người hỏi. Hai người hỏi cùng một việc nên nhận câu sách khác nhau. Không đổi mức, không đổi hộp.

Điều kiện (mã hào X: tai, huynh, quan, phu, tu, the, ung):
  dong:X · tinh:X · nhieu_dong:X · vuong:X · suy:X · yeu:X · khong:X (tuần không hoặc nguyệt phá) · khong_tk:X (tuần
  không, hoặc hào X động hoá ra tuần không — «自空化空») · vang:X · mo:X · the_la:X · den_the:X · khong_khac_the:X
  hoa:X>Y · hoa_tien:X · hoa_thoai:X · ung_sinh_the · ung_khac_the · the_khac_ung · the_ung_hop · the_ung_khong (một
  trong hai hào Thế / Ứng trống) · luc_hop · luc_xung (quẻ bản lục hợp / lục xung mà KHÔNG biến sang loại kia — sách
  đọc «xung biến hợp», «hợp biến xung» theo cách riêng)
"""
from __future__ import annotations

from app.calc import luc_hao as lh
from app.calc.kinhdich_vendor import KHAC, SINH, luc_than as _luc_than

LT = {"tai": "Thê Tài", "huynh": "Huynh Đệ", "quan": "Quan Quỷ", "phu": "Phụ Mẫu", "tu": "Tử Tôn", "the": "Thế", "ung": "Ứng"}
MA_LT = {v: k for k, v in LT.items()}
# chữ trong câu Hán chỉ từng hào — test dùng để bắt câu nói một hào mà điều kiện xem hào khác
CHU_HAO = {"tai": ("財", "妻"), "huynh": ("兄", "弟", "劫"), "quan": ("官", "鬼"), "phu": ("父", "文書", "宅"),
           "tu": ("子", "福"), "the": ("世", "身", "我", "主人"), "ung": ("應", "他", "對頭")}
DON = {"dong", "tinh", "nhieu_dong", "vuong", "suy", "yeu", "khong", "khong_tk", "vang", "mo", "the_la", "den_the",
       "khong_khac_the", "hoa_tien", "hoa_thoai"}
_TU = ("ung_sinh_the", "ung_khac_the", "the_khac_ung", "the_ung_hop", "the_ung_khong")
TRAN = {*_TU, "luc_hop", "luc_xung"}
UU_TIEN = {"lech": 0, "khop": 1}    # hai sách nói khác nhau → đứng đầu (nói rõ, không chọn thay); hai sách cùng nói → kế
TOI_DA = 2


def hop_le(dk: str) -> bool:
    """Điều kiện viết đúng từ vựng (test KB)."""
    if dk in TRAN:
        return True
    ten, _, x = dk.partition(":")
    if ten == "hoa":
        a, _, b = x.partition(">")
        return a in LT and b in LT and a not in ("the", "ung") and b not in ("the", "ung")
    return ten in DON and x in LT


def hao_cua(dk: str) -> list[str]:
    """Mã hào mà một điều kiện nói tới."""
    if dk in _TU:
        return ["the", "ung"]
    if dk in ("luc_hop", "luc_xung"):
        return []
    ten, _, x = dk.partition(":")
    if ten == "hoa":
        return x.split(">")
    if ten == "den_the":
        return [x, "the"]
    if ten == "the_la":
        return ["the", x]
    return [x]


def _hao(pt: dict, x: str) -> list[dict]:
    ten = LT[x]
    if x in ("the", "ung"):
        return [h for h in pt["hao"] if h.get("the_ung") == ten]
    return [h for h in pt["hao"] if h.get("luc_than") == ten]


def _dai_dien(hs: list[dict]) -> dict | None:
    return next((h for h in hs if h.get("dong")), hs[0] if hs else None)


def _khong(h: dict | None) -> bool:
    return bool(h and (h.get("tuan_khong") or h.get("nguyet_pha")))


def _quan_he(a: dict, b: dict) -> str:
    """Hành của hào a đối với hào b: sinh / khac / ty / bi_sinh / bi_khac."""
    x, y = a["ngu_hanh"], b["ngu_hanh"]
    if x == y:
        return "ty"
    if SINH[x] == y:
        return "sinh"
    if KHAC[x] == y:
        return "khac"
    return "bi_sinh" if SINH[y] == x else "bi_khac"


def dung(dk: str, pt: dict, que: dict) -> bool:
    """Một điều kiện có đúng với quẻ này không."""
    if dk in ("luc_hop", "luc_xung"):
        tc = lh.tinh_chat_que(que)
        return tc["loai"] == dk and tc["bien"] not in ("xung_hoa_hop", "hop_hoa_xung")
    the, ung = _dai_dien(_hao(pt, "the")), _dai_dien(_hao(pt, "ung"))
    if dk in _TU:
        if not (the and ung):
            return False
        if dk == "the_ung_khong":
            return _khong(the) or _khong(ung)
        if dk == "the_ung_hop":
            return lh.hop(the["dia_chi"], ung["dia_chi"])
        return {"ung_sinh_the": _quan_he(ung, the) == "sinh", "ung_khac_the": _quan_he(ung, the) == "khac",
                "the_khac_ung": _quan_he(the, ung) == "khac"}[dk]
    ten, _, x = dk.partition(":")
    if ten == "hoa":
        a, b = x.split(">")
        cung = que["quai_ban"]["bat_cung"]["cung_ngu_hanh"]
        return any(h.get("dong") and h.get("hoa") and _luc_than(h["hoa"]["ngu_hanh"], cung) == LT[b] for h in _hao(pt, a))
    hs = _hao(pt, x)
    h = _dai_dien(hs)
    if ten == "vang":
        return not hs
    if ten == "the_la":
        return bool(the) and the.get("luc_than") == LT[x]
    if not hs:
        return ten == "yeu"
    if ten == "dong":
        return any(k.get("dong") for k in hs)
    if ten == "tinh":
        return not any(k.get("dong") for k in hs)
    if ten == "nhieu_dong":
        return sum(1 for k in hs if k.get("dong")) >= 2
    if ten == "vuong":
        return h.get("tong") == "vượng" and not _khong(h)
    if ten == "suy":
        return h.get("tong") == "suy"
    if ten == "yeu":
        return h.get("tong") != "vượng" or _khong(h)
    if ten == "khong":
        return _khong(h)
    if ten == "khong_tk":
        return bool(h.get("tuan_khong")) or any(k.get("dong") and (k.get("hoa") or {}).get("hoa_khong") for k in hs)
    if ten == "khong_khac_the":
        return not the or all(_quan_he(k, the) != "khac" for k in hs)
    if ten == "mo":
        return bool(h.get("nhap_mo"))
    if ten in ("hoa_tien", "hoa_thoai"):
        loai = "tiến thần" if ten == "hoa_tien" else "thoái thần"
        return any(k.get("dong") and (k.get("hoa") or {}).get("loai") == loai for k in hs)
    if ten == "den_the":
        if not the:
            return False
        if the.get("luc_than") == LT[x]:
            return True                       # «持世»
        return _quan_he(h, the) in ("sinh", "khac") or lh.hop(h["dia_chi"], the["dia_chi"])
    return False


def chon(viec: str | None, pt: dict | None, que: dict | None, muc: dict) -> list[tuple[str, dict]]:
    """[(mã, mục)] ứng với việc + quẻ, tối đa TOI_DA, theo thứ tự: hai sách lệch → hai sách khớp → một sách (giữ thứ tự KB)."""
    if not (viec and pt and que and pt.get("hao")):
        return []
    hop = []
    for i, (ma, m) in enumerate(muc.items()):
        if viec not in (m.get("viec") or []):
            continue
        try:
            if all(dung(dk, pt, que) for dk in m.get("dieu_kien") or []):
                hop.append((UU_TIEN.get(m.get("quan_he") or "", 2), i, ma, m))
        except (KeyError, TypeError, ValueError):     # quẻ thiếu trường → bỏ câu, không làm vỡ bài đọc
            continue
    return [(ma, m) for _, _, ma, m in sorted(hop)[:TOI_DA]]

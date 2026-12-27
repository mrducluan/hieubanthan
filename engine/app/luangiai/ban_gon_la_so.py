# -*- coding: utf-8 -*-
"""UI-5 — lá số ĐẦY ĐỦ cho bản gọn: dữ kiện để web vẽ bằng đúng component của bản Việt / Anh (bảng tứ trụ, bàn 12 cung).

Chỉ chọn trường web cần từ kết quả của bộ tính chung; giá trị vẫn là mã Việt, kèm `ten_hien` {nhóm: {mã: tên}} của ngôn ngữ ấy
(`ban_gon/<mã>/la_so.json`). Câu chữ Việt của engine (giải nghĩa, ghi chú) KHÔNG đi theo. Thiếu tên cho một mã → test đỏ.
"""
from __future__ import annotations

import datetime as dt

from app.calc import battu_mo_rong
from app.kb import ban_gon as kho


def ten_hien(ma: str) -> dict:
    return kho.muc(ma, "la_so")


def _chon(x: dict, *khoa: str) -> dict:
    return {k: x[k] for k in khoa}


def _quan_he(ma: str, ds: list[dict]) -> list[dict]:
    """`mo_ta` "năm – ngày: Thân–Tỵ lục hợp" → "年柱–日柱: 申–巳 " (web cắt theo dấu hai chấm và khoảng trắng)."""
    T = ten_hien(ma)
    ra = []
    for q in ds:
        tru, gia = q["mo_ta"].split(": ", 1)
        cap = gia.split(" ")[0].split("–")
        ra.append({"loai": q["loai"], "tru": q["tru"],
                   "mo_ta": "–".join(T["tru"][t] for t in tru.split(" – ")) + ": " + "–".join(T["can"].get(c) or T["chi"][c] for c in cap)})
    return ra


def bat_tu(ma: str, ls: dict) -> dict:
    m = battu_mo_rong.mo_rong(ls)
    dv = ls["dai_van"]
    return {**_chon(ls, "tru", "nhat_chu", "tang_can", "thap_than_can", "thap_than_chi", "ngu_hanh"), "ten_hien": ten_hien(ma),
            "than": _chon(ls["than"], "ti_le", "ket_luan"),
            "dai_van": {"thuan": dv["thuan"], "khoi_van": _chon(dv["khoi_van"], "nam", "thang", "ngay"),
                        "ds": [_chon(v, "can", "chi", "tu_nam", "den_nam", "tu_tuoi_thuc") for v in dv["ds"]]},
            "mo_rong": {"nap_am": [_chon(n, "ten", "hanh") for n in m["nap_am"]],
                        **_chon(m, "truong_sinh", "tu_toa", "khong_vong", "bang_hanh", "vai_tro_hanh", "dai_van_thap_than"),
                        "than_sat": [{**_chon(t, "ten", "loai", "tru"), "y": ""} for t in m["than_sat"]],
                        "quan_he": _quan_he(ma, m["quan_he"])}}


def luu_nien(ma: str, ls: dict, nam: int) -> dict:
    n = battu_mo_rong.luu_nien(ls, nam)
    dv = n["dai_van"]
    return {**_chon(n, "nam", "can", "chi", "thap_than", "thap_than_chi", "truong_sinh"), "nap_am": _chon(n["nap_am"], "ten", "hanh"),
            "dai_van": _chon(dv, "can", "chi", "tu_nam", "den_nam", "thap_than") if dv else None, "quan_he": _quan_he(ma, n["quan_he"]),
            "luu_nguyet": [_chon(t, "thang", "can", "chi", "thap_than") for t in n["luu_nguyet"]]}


def _can_chi(ma: str, s: str) -> str:
    T = ten_hien(ma)
    can, chi = s.split(" ")
    return T["can"][can] + T["chi"][chi]


def tu_vi(ma: str, ls: dict) -> dict:
    T = ten_hien(ma)
    ad = T["am_duong_nam_nu"]

    def _sao(s: dict) -> dict:
        return {**_chon(s, "ten", "do_sang", "tu_hoa"), **({"loai": s["loai"]} if "loai" in s else {})}
    bs = {"Phi Liêm": "Phi Liêm (Bác Sĩ)"} if "Phi Liêm (Bác Sĩ)" in T["sao"] else {}   # 蜚廉 (tạp diệu) và 飛廉 (vòng Bác Sĩ) trùng tên Việt
    cung = [{**_chon(c, "ten", "can", "chi", "la_menh", "la_than", "tap_dieu", "bac_si", "tue_tien", "tuong_tien", "truong_sinh"), "bac_si": bs.get(c["bac_si"], c["bac_si"]),
             "dai_han": _chon(c["dai_han"], "tu_tuoi", "den_tuoi", "tu_nam", "den_nam"),
             "chinh_tinh": [_sao(s) for s in c["chinh_tinh"]], "phu_tinh": [_sao(s) for s in c["phu_tinh"]]} for c in ls["cung"]]
    return {"ten_hien": T, "cung": cung, "tuan_triet": None, "menh_cuc": None, "am_lich": ls["am_lich"], "gio": T["chi"][_GIO[ls["gio_chi_so"] % 12]],
            **_chon(ls, "duong_lich_goc", "gioi_tinh", "ngu_hanh_cuc", "menh_chu", "than_chu", "can_chi_nam", "menh_nap_am"),
            "menh_nap_am": _chon(ls["menh_nap_am"], "ten", "hanh"), "tu_tru": " - ".join(_can_chi(ma, t) for t in ls["tu_tru"].split(" - ")),
            "am_duong": {"nhan": ad[ls["am_duong"]["nhan"]], "ly": ad[ls["am_duong"]["ly"]]}}


_GIO = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]


def van_han(ma: str, vh: dict) -> dict:
    """`vh` = kết quả `tuvi_api.api_van_han` (chữ Việt làm mã)."""
    return {**_chon(vh, "nam_xem", "tuoi_mu"), "can_chi_nam_xem": _can_chi(ma, vh["can_chi_nam_xem"]),
            "dai_han": {**_chon(vh["dai_han"], "chi_so", "ten_cung", "tu_tuoi", "den_tuoi", "tu_hoa_sao"), "dong_han": bool(vh["dai_han"].get("dong_han"))},
            "luu_nien": _chon(vh["luu_nien"], "chi_so", "ten_cung", "sao", "tu_hoa_sao"), "tieu_han": _chon(vh["tieu_han"], "chi_so")}


def nam_hop_le(nam: int, ngay_sinh: dt.date) -> bool:
    return ngay_sinh.year <= nam <= ngay_sinh.year + 120 and nam <= 2100



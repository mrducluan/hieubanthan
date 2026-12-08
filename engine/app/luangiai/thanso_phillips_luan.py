# -*- coding: utf-8 -*-
"""Đợt 2A — RULES: bài đọc hoàn chỉnh theo trường phái Thần số học David A. Phillips.

Tầng RULES: đọc kết quả thuần từ `calc.thanso_phillips` và ghép với KB `thanso_phillips_kb.json` + chuỗi `L()`.
"""
from __future__ import annotations

import datetime as _dt

from app import ngon_ngu
from app.calc import thanso, thanso_mo_rong, thanso_phillips as calc
from app.kb import nap
from app.kb.loi import L


def _kb() -> dict:
    return nap.doc("thanso_phillips_kb.json")


def luan_phillips(
    ho_ten: list[str],
    d: int,
    m: int,
    y: int,
    quy_uoc_pitago: str = "tung_phan",
    nam_xem: int | None = None,
) -> dict:
    """Bài đọc hoàn chỉnh theo trường phái Phillips (Số Chủ Đạo + 4 Đỉnh Kim Tự Tháp + Biểu đồ ngày sinh + Đối chiếu Pitago)."""
    hom_nay = _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).date()
    nam_hien_tai = nam_xem or hom_nay.year
    ngay_xem = hom_nay if nam_hien_tai == hom_nay.year else _dt.date(nam_hien_tai, 12, 31)
    kb = _kb()
    scd = calc.so_chu_dao(d, m, y)
    ktt = calc.bon_dinh_kim_tu_thap(d, m, y, nam_xem=nam_hien_tai, ngay_xem=ngay_xem)
    bieu_do = thanso_mo_rong.bieu_do_ngay_sinh(d, m, y)
    dd_pitago = thanso.duong_doi(d, m, y, quy_uoc_pitago, giu_master=True)

    khac_pitago = str(dd_pitago) != scd["ma"] and not (dd_pitago == 22 and scd["ma"] == "22/4")
    if scd["ma"] == "10" and dd_pitago == 1:
        ly_do_lech = L("ts.phillips.lech_10", "Phái Phillips dừng ở số 10 (không dùng số 1), còn Pitago rút tiếp 1 + 0 = 1.")
    elif scd["so"] == 6 and dd_pitago == 33:
        ly_do_lech = L("ts.phillips.lech_33", "Phái Phillips không giữ số 33 mà rút tiếp 3 + 3 = 6 (33/6), còn Pitago giữ số bậc thầy 33.")
    elif khac_pitago:
        # UI-TS: không lộ mã quy ước (tong_het / tung_phan) ra lời người đọc.
        cach = (L("ts.phillips.cach_tong_het", "cộng hết từng chữ số") if quy_uoc_pitago == "tong_het"
                else L("ts.phillips.cach_tung_phan", "rút gọn từng phần ngày, tháng, năm"))
        ly_do_lech = L(
            "ts.phillips.lech_khac",
            "Phái Phillips cộng ngang tất cả chữ số ngày sinh ra {scd}, còn Pitago ({cach}) ra {dd}.",
            scd=scd["dang_day_du"], cach=cach, dd=dd_pitago,
        )
    else:
        ly_do_lech = None

    nghia_scd = kb["so_chu_dao"][scd["ma"]]
    cd = ktt["chan_de"]
    p_so = [p["so"] for p in ktt["dinh"]]
    ct_hien = (
        [p["cong_thuc"] for p in ktt["dinh"]] if ngon_ngu.la_viet() else [
            L("ts.phillips.ct.dinh1", "Tháng ({b1}) + Ngày ({b2}) = {p1}", b1=cd["thang"], b2=cd["ngay"], p1=p_so[0]),
            L("ts.phillips.ct.dinh2", "Ngày ({b2}) + Năm ({b3}) = {p2}", b2=cd["ngay"], b3=cd["nam"], p2=p_so[1]),
            L("ts.phillips.ct.dinh3", "Đỉnh 1 ({p1}) + Đỉnh 2 ({p2}) = {p3}", p1=p_so[0], p2=p_so[1], p3=p_so[2]),
            L("ts.phillips.ct.dinh4", "Tháng ({b1}) + Năm ({b3}) = {p4}", b1=cd["thang"], b3=cd["nam"], p4=p_so[3]),
        ]
    )
    dinh_kem_nghia = [
        {**p, "cong_thuc": ct, "nghia": kb["dinh_cao"][str(p["so"])]}
        for p, ct in zip(ktt["dinh"], ct_hien)
    ]

    _THANG_EN = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
    ngay_sinh_hien = f"{d:02d}/{m:02d}/{y}" if ngon_ngu.la_viet() else f"{_THANG_EN[m - 1]} {d}, {y}"
    if not ngon_ngu.la_viet():
        from app.kb import thanso_v2 as _kb2  # noqa: PLC0415

        def _gan_mt(ds: list[dict], trong: bool) -> list[dict]:
            ra = []
            for mt in ds:
                n = _kb2.nghia_mui_ten(mt["ma"], trong) or {}
                ra.append({**mt, **{k: n[k] for k in ("ten", "y_nghia", "mat_toi", "goi_y") if k in n}})
            return ra

        bieu_do = {
            **bieu_do,
            "mui_ten_du": _gan_mt(bieu_do["mui_ten_du"], False),
            "mui_ten_trong": _gan_mt(bieu_do["mui_ten_trong"], True),
        }
    return {
        "phai": "phillips",
        "ten_phai": kb["ten_phai"],
        "gioi_thieu": kb["gioi_thieu"],
        "sach_goc": kb.get("sach_goc"),
        "ho_ten": ho_ten[0] if ho_ten else "",
        "ngay_sinh": ngay_sinh_hien,
        "so_chu_dao": {**scd, "nghia": nghia_scd},
        "kim_tu_thap": {**ktt, "dinh": dinh_kem_nghia},
        "bieu_do": bieu_do,
        "doi_chieu_pitago": {
            "so_pitago": dd_pitago,
            "so_phillips": scd["nhan"],
            "lech": khac_pitago,
            "ly_do": ly_do_lech,
        },
        "luu_y": kb["luu_y"],
    }

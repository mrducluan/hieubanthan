# -*- coding: utf-8 -*-
"""Chặng 3.2 — Đối chiếu Nhịp Năm Lá Số & Dấu hiệu Tướng – Chỉ tay Đông–Tây (`POST /v1/nhan-tuong/doi-chieu-menh`).

Ba góc nhìn ĐỌC ĐỘC LẬP (không gộp điểm — CD-1, không chẩn đoán sức khoẻ/tuổi thọ, không bịa màu/giờ theo hành — 6b):
  1. Góc Mệnh năm nay: Nhật chủ Bát tự & khí Ngũ hành năm hiện tại.
  2. Góc Tướng lưu niên (*Thần Tướng Toàn Biên*): bộ vị trên gương mặt ứng với tuổi mụ hiện tại.
  3. Góc Chỉ tay Đông – Tây (*Saint-Germain 1897* & đối chiếu hai bàn tay Tiên thiên / Hậu thiên).
"""
from __future__ import annotations

import datetime as dt
import re

from app import config
from app.calc import battu as bt_calc, huyen_khong, lunar, nhan_tuong as nt_calc, tuoi_dan_gian as tdg
from app.luangiai import tuoi_dan_gian as tdg_luan
from app.kb import nap, ten as _tn
from app.kb.loi import L
from app.luangiai import lich_hien
from app import ngon_ngu

_HANH_CHUAN = {"Thuỷ": "Thủy", "Hoả": "Hỏa", "Kim": "Kim", "Mộc": "Mộc", "Thủy": "Thủy", "Hỏa": "Hỏa", "Thổ": "Thổ"}
_CAN_HANH = {
    "Giáp": "Mộc", "Ất": "Mộc", "Bính": "Hỏa", "Đinh": "Hỏa", "Mậu": "Thổ",
    "Kỷ": "Thổ", "Canh": "Kim", "Tân": "Kim", "Nhâm": "Thủy", "Quý": "Thủy",
}
MUC_SAINT_GERMAIN = ("ngon_cai", "duong_tri_dao", "duong_su_nghiep", "duong_thai_duong", "tam_giac_tu_giac")


def _kb() -> dict:
    return nap.doc("tuong_menh_doi_chieu_kb.json")


def _nt_kb() -> dict:
    return nap.doc("nhan_tuong_kb.json")


def doi_chieu_tuong_menh(
    *,
    ngay_sinh: dt.date,
    gioi_tinh: str = "nam",
    gio_sinh: str | None = None,
    do_lech_hai_tay: str = "can_doi",
    muc_chi_tay: list[str] | None = None,
    ngay_xem: dt.date | None = None,
) -> dict:
    kb = _kb()
    khung = kb["khung"]
    hn = ngay_xem or config.hom_nay_vn()
    tuoi_tron = hn.year - ngay_sinh.year - ((hn.month, hn.day) < (ngay_sinh.month, ngay_sinh.day))
    if tuoi_tron < config.TUOI_NGUOI_LON:
        return {
            "mo_dun": "tuong_menh_doi_chieu",
            "chuyen_huong_tuoi": {"tuoi": tuoi_tron, "thong_bao": khung["tuoi_nho"]},
            "ranh_gioi": khung["ranh_gioi"],
        }

    # 1. Góc Mệnh năm nay (Bát tự Nhật chủ + khí năm)
    hh, mm = (int(x) for x in gio_sinh.split(":")) if gio_sinh else (12, 0)
    ls = bt_calc.la_so(
        dt.datetime(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, hh, mm),
        gioi_tinh=gioi_tinh,
        co_gio=bool(gio_sinh),
    )
    can_nc = ls["nhat_chu"]["can"]
    hanh_nc = _HANH_CHUAN[ls["nhat_chu"]["ngu_hanh"]]
    # Năm can chi của Bát tự đổi ở Lập xuân, không phải 1/1 (20/01/2027 vẫn là Bính Ngọ).
    nam_lx = huyen_khong.nam_theo_lap_xuan(dt.datetime(hn.year, hn.month, hn.day, 12))
    can_nam, chi_nam = lunar.can_chi_nam(nam_lx)
    hanh_nam = _CAN_HANH[can_nam]

    goc_menh = {
        "nhan": L("ntm.nhan1", "Góc nhìn 1 · Nhịp năm trên Lá số (Bát tự)"),
        "nam_xem": nam_lx,
        "can_chi_nam": lich_hien.can_chi(f"{can_nam} {chi_nam}"),
        "nhat_chu": L("ntm.nhat_chu", "{can} ({hanh})", can=_tn.ten("can", can_nc), hanh=_tn.ten("hanh", hanh_nc)),
        "co_gio_sinh": bool(gio_sinh),
        "loi_nhac_nam": kb["nhip_hanh_nam"][hanh_nam],
    }

    # 2. Góc Tướng lưu niên (Thần Tướng Toàn Biên)
    # Tuổi mụ theo năm âm lịch Việt (như bài đọc Nhân tướng) + vị lưu niên "nam tả nữ hữu" — một bộ tính calc.nhan_tuong.
    tuoi_mu = tdg.tuoi_mu(tdg_luan.nam_am_sinh(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, ngon_ngu.gio_lich()),
                          lunar.solar_to_lunar(hn.day, hn.month, hn.year, ngon_ngu.gio_lich())[2])
    nt = _nt_kb()
    ln_item = nt_calc.luu_nien(tuoi_mu, gioi_tinh)
    if ln_item:
        ln_item = {**ln_item, "han": next((x.get("han", "") for x in nt.get("luu_nien", []) if x.get("tuoi") == ln_item["vi"]), "")}
    bo_vi_ma = (ln_item or {}).get("bo_vi", "an_duong")
    ben_ma = (ln_item or {}).get("ben") or "giua"
    han = (ln_item or {}).get("han", "")
    bo_vi_ten_day = ((nt.get("bo_vi") or {}).get(bo_vi_ma) or {}).get("ten", bo_vi_ma)
    bo_vi_ten = re.split(r"\s*[(（]", bo_vi_ten_day)[0]          # lời hiển thị: tên thường, thuật ngữ xuống can_cu
    ben = {"trai": L("ntm.trai", "bên trái"), "phai": L("ntm.phai", "bên phải"), "giua": L("ntm.giua", "chính giữa")}.get(ben_ma, ben_ma)
    if ln_item:
        loi_ln = L("ntm.loi", "Năm nay (tuổi mụ {tuoi}) sách xưa xem vùng {bv}, {ben}: nên giữ sắc diện vùng này sáng thoáng, ngủ đủ giấc và "
                   "thả lỏng cơ mặt khi làm việc căng thẳng.", tuoi=tuoi_mu, bv=bo_vi_ten.lower(), ben=ben)
        can_cu_ln = [L("ntm.can_cu", "Thần Tướng Toàn Biên, bài lưu niên: tuổi {tuoi} ứng với vị «{ten}» ({han}) thuộc {bv}; nam tả nữ hữu.",
                       tuoi=tuoi_mu, ten=ln_item["ten"], han=han, bv=bo_vi_ten_day)]
    else:
        loi_ln = L("ntm.loi_khong", "Tuổi mụ {tuoi}: nên giữ vùng giữa hai lông mày và ánh mắt thư thái, tránh thức khuya kéo dài.", tuoi=tuoi_mu)
        can_cu_ln = []

    goc_tuong = {
        "nhan": L("ntm.nhan2", "Góc nhìn 2 · Vùng lưu niên trên gương mặt"),
        "tuoi_mu": tuoi_mu,
        "bo_vi_ma": bo_vi_ma,
        "bo_vi_ten": bo_vi_ten,
        "han": han,
        "loi_quan_sat": loi_ln,
        "can_cu": can_cu_ln,
    }

    # 3. Góc Chỉ tay Đông – Tây (Saint-Germain 1897 + hai bàn tay)
    sg_kb = kb["saint_germain_1897"]
    chon_muc = [m for m in (muc_chi_tay or ["ngon_cai", "duong_tri_dao", "duong_su_nghiep"]) if m in sg_kb["muc"]]
    if not chon_muc:
        chon_muc = ["ngon_cai", "duong_tri_dao", "duong_su_nghiep"]
    hai_tay_ma = do_lech_hai_tay if do_lech_hai_tay in kb["hai_tay"] else "can_doi"

    goc_chi_tay = {
        "nhan": L("ntm.nhan3", "Góc nhìn 3 · Chỉ tay Đông – Tây (hai bàn tay)"),
        "sach_co_dien": sg_kb["sach"],
        "can_cu": [sg_kb["sach"]],
        "hai_tay_nhan_xet": kb["hai_tay"][hai_tay_ma],
        "diem_doi_chieu": [
            {
                "ma": m,
                "ten": sg_kb["muc"][m]["ten"],
                "nguyen_van_en": sg_kb["muc"][m]["nguyen_van_en"],
                "y_ung_dung": sg_kb["muc"][m]["y_ung_dung"],
            }
            for m in chon_muc
        ],
    }

    return {
        "mo_dun": "tuong_menh_doi_chieu",
        "khung": {
            "tieu_de": khung["tieu_de"],
            "phu_de": khung["phu_de"],
            "ranh_gioi": khung["ranh_gioi"],
        },
        "goc_menh_nam_nay": goc_menh,
        "goc_tuong_luu_nien": goc_tuong,
        "goc_chi_tay_dong_tay": goc_chi_tay,
    }

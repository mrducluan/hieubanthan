# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Bổ sung lời chú Nam Phái *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- KHÔNG tự tính lại 3 bộ tam phương; đọc trực tiếp từ `ls["cach_cuc"]` (76 cách cục đã tính bởi `tuvi_cach_cuc`)
  và chỉ bổ sung 2 cách đặc thù hiếm chưa có trong bảng chung (Kim Sán Quang Huy tại Ngọ; Tài Ấm Giáp Ấn bắt buộc
  1 cung kề có Thiên Lương và cung kề CÒN LẠI có Hóa Lộc hoặc Lộc Tồn).
- KHÔNG ghép 2 mức động engine để gắn trang giả.
- Lời VI & EN đều đi qua `nap.doc` + bản phủ `kb/data/en/tuvi_tan_bien_nam_phai.json`."""
from __future__ import annotations

from app import ngon_ngu
from app.kb import tuvi_tan_bien_kb as kb
from app.luangiai import can_cu_sach as ccs

_SAT_TINH = {"Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"}
_CAT_TINH = {"Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Lộc Tồn"}
_TU_MO = {"Thìn", "Tuất", "Sửu", "Mùi"}

# Ánh xạ trực tiếp từ mã cách cục đã tính sẵn trong `ls["cach_cuc"]` → (ma_tan_bien, chuong)
_MAP_CACH_CUC: dict[str, tuple[str, str]] = {
    "cu_co_dong_lam": ("cu_co_mao_dau", "su_nghiep"),
    "hoa_tham": ("tham_hoa_tuong_phung_tu_mo", "tien_bac"),
    "tu_phu_vu_tuong": ("tu_phu_vu_tuong_hoi_hop", "tong_quan"),
    "co_nguyet_dong_luong": ("co_nguyet_dong_luong_hoi_hop", "su_nghiep"),
    "sat_pha_tham": ("sat_pha_liem_tham_hoi_hop", "su_nghiep"),
}


def _cung_theo_ten(ls: dict, ten: str) -> tuple[int | None, dict | None]:
    for i, c in enumerate(ls.get("cung") or []):
        if c.get("ten") == ten:
            return i, c
    return None, None


def _ten_sao(ds: list | None) -> set[str]:
    ra: set[str] = set()
    for x in ds or []:
        if isinstance(x, dict):
            ten = x.get("ten") or x.get("sao")
            if ten:
                ra.add(str(ten))
        elif x:
            ra.add(str(x))
    return ra


def _cung_co_hoa_loc(ls: dict, c_obj: dict) -> bool:
    ten_cung = c_obj.get("ten")
    if any(x.get("hoa") == "Lộc" and x.get("cung") == ten_cung for x in (ls.get("tu_hoa") or [])):
        return True
    for s in c_obj.get("chinh_tinh") or []:
        if isinstance(s, dict) and s.get("hoa") == "Lộc":
            return True
    return False


def _mat_theo_cat_sat(ls: dict, c_obj: dict, bo_qua_hoa: bool = False) -> tuple[tuple[str, ...], str, str]:
    phu = _ten_sao(c_obj.get("phu_tinh"))
    sat = {s for s in phu if s in _SAT_TINH and not (bo_qua_hoa and s == "Hỏa Tinh")}
    cat = phu & _CAT_TINH
    co_ky = any(x.get("hoa") == "Kỵ" and x.get("cung") == c_obj.get("ten") for x in (ls.get("tu_hoa") or []))
    co_tuan_triet = bool(c_obj.get("tuan") or c_obj.get("triet") or (phu & {"Tuần", "Triệt"}))
    if len(sat) >= 2 or co_ky or (sat and co_tuan_triet):
        return ("tich_cuc", "tieu_cuc"), " (có sát tinh hoặc Hoá Kỵ/Tuần Triệt tác động)", " (with malefic or Hua Ji influence)"
    if cat:
        return ("tich_cuc",), " (có cát tinh phụ trợ)", " (with auspicious support stars)"
    return ("tich_cuc",), "", ""


def phat_hien_nam_phai(ls: dict) -> list[ccs.SuKienSach]:
    """Đọc các cách cục Nam Phái từ `ls["cach_cuc"]` + 2 cách đặc thù hiếm (Kim Sán Quang Huy, Tài Ấm Giáp Ấn đúng chuẩn)."""
    cung = ls.get("cung") or []
    if len(cung) != 12:
        return []
    i_menh, c_menh = _cung_theo_ten(ls, "Mệnh")
    i_tai, c_tai = _cung_theo_ten(ls, "Tài Bạch")
    if i_menh is None or c_menh is None:
        return []

    ket: list[ccs.SuKienSach] = []
    da_co: set[str] = set()

    # 1. Kim Sán Quang Huy: Thái Dương thủ Mệnh tại Ngọ (tr. 229)
    if "Thái Dương" in _ten_sao(c_menh.get("chinh_tinh")) and c_menh.get("chi") == "Ngọ":
        mat, ghi_vi, ghi_en = _mat_theo_cat_sat(ls, c_menh)
        ket.append(ccs.SuKienSach(
            ma="kim_san_quang_huy_ngo",
            chuong="tong_quan",
            su_kien_vi=f"Thái Dương tọa thủ cung Mệnh tại Ngọ{ghi_vi}",
            su_kien_en=f"Tai Yang sits in the Life palace at Wu{ghi_en}",
            mat=mat,
        ))
        da_co.add("kim_san_quang_huy_ngo")

    # 2. Tài Ấm Giáp Ấn chuẩn Nam Phái (tr. 229): Thiên Tướng ở Mệnh/Tài, 1 cung kề có Thiên Lương VÀ cung kề CÒN LẠI có Hóa Lộc hoặc Lộc Tồn
    for idx_c, ten_c, ten_en, c_obj in ((i_menh, "Mệnh", "Life", c_menh), (i_tai, "Tài Bạch", "Wealth", c_tai)):
        if idx_c is None or not c_obj or "Thiên Tướng" not in _ten_sao(c_obj.get("chinh_tinh")):
            continue
        c_truoc = cung[(idx_c - 1) % 12]
        c_sau = cung[(idx_c + 1) % 12]
        luong_t = "Thiên Lương" in _ten_sao(c_truoc.get("chinh_tinh"))
        luong_s = "Thiên Lương" in _ten_sao(c_sau.get("chinh_tinh"))
        loc_t = _cung_co_hoa_loc(ls, c_truoc) or ("Lộc Tồn" in _ten_sao(c_truoc.get("phu_tinh")))
        loc_s = _cung_co_hoa_loc(ls, c_sau) or ("Lộc Tồn" in _ten_sao(c_sau.get("phu_tinh")))
        if (luong_t and loc_s) or (luong_s and loc_t):
            mat, ghi_vi, ghi_en = _mat_theo_cat_sat(ls, c_obj)
            ket.append(ccs.SuKienSach(
                ma="tai_am_giap_an_phu_cuc",
                chuong="tien_bac",
                su_kien_vi=f"Thiên Tướng thủ cung {ten_c}, hai cung kề có Thiên Lương và Hóa Lộc/Lộc Tồn giáp trợ{ghi_vi}",
                su_kien_en=f"Tian Xiang sits in the {ten_en} palace flanked by Tian Liang and Hua Lu/Lu Cun{ghi_en}",
                mat=mat,
            ))
            da_co.add("tai_am_giap_an_phu_cuc")
            break

    # 3. Đọc trực tiếp cách cục đã nhận diện bởi `tuvi_cach_cuc` (`ls["cach_cuc"]`) — KHÔNG tự tính lại
    for cc in ls.get("cach_cuc") or []:
        ma_cc = cc.get("ma")
        if ma_cc not in _MAP_CACH_CUC:
            continue
        ma_tb, chuong = _MAP_CACH_CUC[ma_cc]
        if ma_tb in da_co:
            continue
        # Kiểm thêm điều kiện Mão/Dậu cho Cự Cơ và Tứ Mộ cho Hỏa Tham đúng tr. 230
        if ma_tb == "cu_co_mao_dau" and c_menh.get("chi") not in ("Mão", "Dậu"):
            continue
        if ma_tb == "tham_hoa_tuong_phung_tu_mo" and c_menh.get("chi") not in _TU_MO:
            continue
        mat, ghi_vi, ghi_en = _mat_theo_cat_sat(ls, c_menh, bo_qua_hoa=(ma_tb == "tham_hoa_tuong_phung_tu_mo"))
        ten_cc = cc.get("ten") or ma_cc
        ket.append(ccs.SuKienSach(
            ma=ma_tb,
            chuong=chuong,
            su_kien_vi=f"Lá số ứng cách {ten_cc}{ghi_vi}",
            su_kien_en=f"Chart matches the {ma_cc.replace('_', ' ')} formation{ghi_en}",
            mat=mat,
        ))
        da_co.add(ma_tb)

    return ket


def tuvi_dong(ls: dict, gioi_han: int = 1, muc_chuong: dict[str, str | None] | None = None) -> dict[str, list[str]]:
    """Sinh tối đa `gioi_han` (mặc định 1) dòng căn cứ Tân Biên cho báo cáo Tử Vi."""
    mc = muc_chuong or {}
    ket = phat_hien_nam_phai(ls)

    def _tao(sk: ccs.SuKienSach) -> str:
        muc_kb = kb.tra_quy_tac(sk.ma)
        if not muc_kb:
            return ""
        la_vi = ngon_ngu.la_viet()
        nhan = kb.NHAN_TAN_BIEN if la_vi else kb.NHAN_TAN_BIEN_EN
        trang = (muc_kb.get("sach_ghi") or {}).get("trang") or ""
        return ccs.dinh_dang_dong(
            nhan,
            muc_kb,
            sk.su_kien_vi if la_vi else sk.su_kien_en,
            sk.mat,
            muc_tham_chieu=mc.get(sk.chuong),
            trang=trang,
        )

    return ccs.ghep_theo_chuong(ket, _tao, gioi_han=gioi_han)


def ap_tuvi(ds: list[dict], ls: dict, gioi_han: int = 1) -> None:
    mc = {c["ma"]: c.get("muc") for c in ds if isinstance(c, dict) and c.get("ma")}
    ket_dong = tuvi_dong(ls, gioi_han=gioi_han, muc_chuong=mc)
    for c in ds:
        if c["ma"] in ket_dong:
            c["can_cu"] = list(c.get("can_cu") or []) + ket_dong[c["ma"]]

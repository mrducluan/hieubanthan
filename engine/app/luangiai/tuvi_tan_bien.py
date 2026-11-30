# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — lời chú Nam phái *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956) cho bốn cách hiếm.

Khuôn chung `can_cu_sach.py`. Chỉ bổ sung cho cách HIẾM (mỗi cách ≤ 5 % lá) — ba bộ tam phương (Tử Phủ Vũ Tướng,
Cơ Nguyệt Đồng Lương, Sát Phá Tham) đã có hộp cách cục riêng nên không nhắc lại. Cự Cơ và Tham Hoả đọc thẳng
`ls["cach_cuc"]` (một nguồn với `tuvi_cach_cuc`), chỉ siết thêm điều kiện địa chi của sách; Kim Sán và Tài Ấm giáp Ấn
chưa có trong bảng cách chung nên dò ở đây. Không đổi mức / hộp / `ma_mau`."""
from __future__ import annotations

from app.kb import tuvi_tan_bien_kb as kb
from app.kb.loi import L
from app.kb.ten import ten
from app.luangiai import can_cu_sach as ccs

_SAT_TINH = {"Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"}
_CAT_TINH = {"Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Lộc Tồn"}
_TU_MO = {"Thìn", "Tuất", "Sửu", "Mùi"}
# mã cách cục của `tuvi_cach_cuc` → (mã quy tắc Tân Biên, chương, chi cung Mệnh sách đòi)
_TU_CACH_CUC: dict[str, tuple[str, str, frozenset[str]]] = {
    "cu_co_dong_lam": ("cu_co_mao_dau", "su_nghiep", frozenset({"Mão", "Dậu"})),
    "hoa_tham": ("tham_hoa_tuong_phung_tu_mo", "tien_bac", frozenset(_TU_MO)),
}


def _cung_theo_ten(ls: dict, ten_cung: str) -> tuple[int | None, dict | None]:
    for i, c in enumerate(ls.get("cung") or []):
        if c.get("ten") == ten_cung:
            return i, c
    return None, None


def _ten_sao(ds: list | None) -> set[str]:
    return {str(x.get("ten") or x.get("sao")) if isinstance(x, dict) else str(x) for x in ds or [] if x}


def _co_loc(ls: dict, c: dict) -> bool:
    """Cung có Hoá Lộc năm sinh hoặc Lộc Tồn."""
    return (any(x.get("hoa") == "Lộc" and x.get("cung") == c.get("ten") for x in ls.get("tu_hoa") or [])
            or "Lộc Tồn" in _ten_sao(c.get("phu_tinh")))


def _mat(ls: dict, c: dict, bo_hoa_tinh: bool = False) -> tuple[tuple[str, ...], str]:
    """Vế lời theo cát / sát ở chính cung (tr. 226–227) + câu nêu điều ấy."""
    phu = _ten_sao(c.get("phu_tinh"))
    sat = {s for s in phu & _SAT_TINH if not (bo_hoa_tinh and s == "Hỏa Tinh")}
    co_ky = any(x.get("hoa") == "Kỵ" and x.get("cung") == c.get("ten") for x in ls.get("tu_hoa") or [])
    if len(sat) >= 2 or co_ky:
        return ("tich_cuc", "tieu_cuc"), L("ccs.tv.co_sat", "; cung có sát tinh hoặc Hoá Kỵ")
    if phu & _CAT_TINH:
        return ("tich_cuc",), L("ccs.tv.co_cat", "; cung có cát tinh phụ trợ")
    return ("tich_cuc",), ""


def phat_hien_nam_phai(ls: dict) -> list[ccs.SuKienSach]:
    cung = ls.get("cung") or []
    if len(cung) != 12:
        return []
    i_menh, c_menh = _cung_theo_ten(ls, "Mệnh")
    if c_menh is None:
        return []
    ket: list[ccs.SuKienSach] = []

    # 1. Kim Sán Quang Huy (tr. 229): Thái Dương thủ Mệnh tại Ngọ
    if "Thái Dương" in _ten_sao(c_menh.get("chinh_tinh")) and c_menh.get("chi") == "Ngọ":
        mat, ghi = _mat(ls, c_menh)
        ket.append(ccs.SuKienSach("kim_san_quang_huy_ngo", "tong_quan",
                                  L("ccs.tv.kim_san", "Thái Dương thủ cung Mệnh tại Ngọ") + ghi, mat))

    # 2. Tài Ấm giáp Ấn (tr. 229): Thiên Tướng ở Mệnh / Tài Bạch, một cung kề có Thiên Lương, cung kề kia có Lộc
    i_tai, c_tai = _cung_theo_ten(ls, "Tài Bạch")
    for i, c in ((i_menh, c_menh), (i_tai, c_tai)):
        if i is None or not c or "Thiên Tướng" not in _ten_sao(c.get("chinh_tinh")):
            continue
        a, b = cung[(i - 1) % 12], cung[(i + 1) % 12]
        luong_a, luong_b = ("Thiên Lương" in _ten_sao(x.get("chinh_tinh")) for x in (a, b))
        if (luong_a and _co_loc(ls, b)) or (luong_b and _co_loc(ls, a)):
            mat, ghi = _mat(ls, c)
            ket.append(ccs.SuKienSach("tai_am_giap_an_phu_cuc", "tien_bac",
                                      L("ccs.tv.giap_an", "Thiên Tướng thủ cung {cung}, hai bên có Thiên Lương và Lộc kẹp",
                                        cung=ten("cung", c["ten"])) + ghi, mat))
            break

    # 3. Cự Cơ Mão Dậu / Tham Hoả tứ mộ (tr. 230): đọc cách đã nhận ở `ls["cach_cuc"]`, cách phải ở cung Mệnh
    for cc in ls.get("cach_cuc") or []:
        x = _TU_CACH_CUC.get(cc.get("ma"))
        if not x or "Mệnh" not in (cc.get("cung") or []) or c_menh.get("chi") not in x[2]:
            continue
        ma, chuong, _ = x
        mat, ghi = _mat(ls, c_menh, bo_hoa_tinh=(ma == "tham_hoa_tuong_phung_tu_mo"))
        su = (L("ccs.tv.cu_co", "Cự Môn và Thiên Cơ cùng thủ cung Mệnh tại {chi}", chi=ten("chi", c_menh["chi"]))
              if ma == "cu_co_mao_dau" else
              L("ccs.tv.tham_hoa", "Tham Lang gặp Hỏa Tinh ở cung Mệnh tại {chi}", chi=ten("chi", c_menh["chi"])))
        ket.append(ccs.SuKienSach(ma, chuong, su + ghi, mat))
    return ket


def tuvi_dong(ls: dict, gioi_han: int = 1, muc_chuong: dict[str, str | None] | None = None) -> dict[str, list[dict]]:
    mc = muc_chuong or {}

    def _tao(sk: ccs.SuKienSach) -> dict | None:
        muc_kb = kb.tra_quy_tac(sk.ma)
        if not muc_kb:
            return None
        return ccs.muc_can_cu(kb.nguon(), kb.nguon_ngan(), muc_kb, sk.su_kien, sk.mat,
                              muc_tham_chieu=mc.get(sk.chuong), trang=(muc_kb.get("sach_ghi") or {}).get("trang"))

    return ccs.ghep_theo_chuong(phat_hien_nam_phai(ls), _tao, gioi_han=gioi_han)


def ap_tuvi(ds: list[dict], ls: dict, gioi_han: int = 1) -> None:
    mc = {c["ma"]: c.get("muc") for c in ds if isinstance(c, dict) and c.get("ma")}
    ccs.gan(ds, tuvi_dong(ls, gioi_han=gioi_han, muc_chuong=mc))

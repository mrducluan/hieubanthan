# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Đánh giá điều kiện tất định theo *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956).

Thuần, tất định, KHÔNG đổi mức / hộp / `ma_mau` / cốt lõi.
Chỉ nối tối đa 1 dòng căn cứ nổi bật nhất toàn báo cáo để giữ dung lượng gọn nhẹ (không chạm trần 200 KB)
và giữ nguyên số dòng căn cứ giữa bản Việt và bản Anh."""
from __future__ import annotations

from app import ngon_ngu
from app.kb import tuvi_tan_bien_kb as kb

_EN_DUOI = "editorial summary available in Vietnamese"
_TU_MO = {"Thìn", "Tuất", "Sửu", "Mùi"}
_TPVT = {"Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"}
_CNDL = {"Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"}
_SPLT = {"Thất Sát", "Phá Quân", "Liêm Trinh", "Tham Lang"}
_SAT_TINH = {"Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"}
_CAT_TINH = {"Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Lộc Tồn"}


def _mat_theo_cat_sat(ls: dict, c_obj: dict, bo_qua_hoa: bool = False) -> tuple[tuple[str, ...], str]:
    """Đọc cát/sát tinh & Hoá Kỵ tại cung `c_obj` theo nguyên tắc Thượng/Trung cách (Thái Thứ Lang, tr. 226–227)."""
    phu = _ten_sao(c_obj.get("phu_tinh"))
    sat = {s for s in phu if s in _SAT_TINH and not (bo_qua_hoa and s == "Hỏa Tinh")}
    cat = phu & _CAT_TINH
    co_ky = any(x.get("hoa") == "Kỵ" and x.get("cung") == c_obj.get("ten") for x in (ls.get("tu_hoa") or []))
    co_tuan_triet = bool(c_obj.get("tuan") or c_obj.get("triet") or (phu & {"Tuần", "Triệt"}))
    if len(sat) >= 2 or co_ky or (sat and co_tuan_triet):
        return ("tich_cuc", "tieu_cuc"), " (có sát tinh hoặc Hoá Kỵ/Tuần Triệt tác động nên cần giữ nhịp thận trọng)"
    if cat:
        return ("tich_cuc",), " (có cát tinh phụ trợ)"
    return ("tich_cuc",), ""


def _dong(ma: str, su_kien: str, mat: tuple[str, ...]) -> str:
    muc = kb.tra_quy_tac(ma)
    if not muc:
        return ""
    if not ngon_ngu.la_viet():
        return f"{kb.NHAN_TAN_BIEN_EN} — {muc['ten_en']} ({_EN_DUOI})"
    loi = [muc["nghia_doi_thuong"].strip()]
    if "tich_cuc" in mat:
        loi.append(muc["mat_tich_cuc"].strip())
    if "tieu_cuc" in mat:
        loi.append(muc["mat_tieu_cuc_can_chu_y"].strip())
    trang = (muc.get("sach_ghi") or {}).get("trang") or ""
    nguon_trang = f" ({trang})" if trang else ""
    return f"{kb.NHAN_TAN_BIEN}{nguon_trang} — {muc['ten']}: {su_kien}. " + " ".join(loi)


def _cung_theo_ten(ls: dict, ten: str) -> tuple[int, dict] | tuple[None, None]:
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


def phat_hien_nam_phai(ls: dict) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """Phát hiện các cách cục đặc trưng Nam Phái (Thái Thứ Lang, 1956) khớp trên lá số Tử Vi `ls`."""
    cung = ls.get("cung") or []
    if len(cung) != 12:
        return []
    ket: list[tuple[str, str, str, tuple[str, ...]]] = []

    i_menh, c_menh = _cung_theo_ten(ls, "Mệnh")
    i_tai, c_tai = _cung_theo_ten(ls, "Tài Bạch")
    i_quan, c_quan = _cung_theo_ten(ls, "Quan Lộc")
    if i_menh is None or c_menh is None:
        return []

    ct_menh = _ten_sao(c_menh.get("chinh_tinh"))
    ct_tai = _ten_sao((c_tai or {}).get("chinh_tinh"))
    ct_quan = _ten_sao((c_quan or {}).get("chinh_tinh"))
    ct_mtq = ct_menh | ct_tai | ct_quan

    # 1. Kim Sán Quang Huy: Thái Dương thủ Mệnh hoặc Tài Bạch tại Ngọ (tr. 229)
    if ("Thái Dương" in ct_menh and c_menh.get("chi") == "Ngọ") or (
        c_tai and "Thái Dương" in ct_tai and c_tai.get("chi") == "Ngọ"
    ):
        c_chon = c_menh if ("Thái Dương" in ct_menh and c_menh.get("chi") == "Ngọ") else c_tai
        mat, ghi = _mat_theo_cat_sat(ls, c_chon)
        ket.append((
            "kim_san_quang_huy_ngo",
            "tong_quan",
            f"Thái Dương tọa thủ tại cung {c_chon.get('ten')} (đóng ở Ngọ){ghi}",
            mat,
        ))

    # 2. Cự Cơ Mão Dậu tại Mệnh hoặc Quan Lộc (tr. 230)
    if ({"Cự Môn", "Thiên Cơ"} <= ct_menh and c_menh.get("chi") in ("Mão", "Dậu")) or (
        c_quan and {"Cự Môn", "Thiên Cơ"} <= ct_quan and c_quan.get("chi") in ("Mão", "Dậu")
    ):
        c_chon = c_menh if ({"Cự Môn", "Thiên Cơ"} <= ct_menh and c_menh.get("chi") in ("Mão", "Dậu")) else c_quan
        mat, ghi = _mat_theo_cat_sat(ls, c_chon)
        ket.append((
            "cu_co_mao_dau",
            "su_nghiep",
            f"Cự Môn và Thiên Cơ đồng cung tại {c_chon.get('chi')} trên trục Mệnh – Quan{ghi}",
            mat,
        ))

    # 3. Tham Hỏa Tương Phùng tại Tứ Mộ ở Mệnh hoặc Quan Lộc (tr. 230)
    for ten_c, c_obj in (("Mệnh", c_menh), ("Quan Lộc", c_quan)):
        if c_obj and c_obj.get("chi") in _TU_MO:
            if "Tham Lang" in _ten_sao(c_obj.get("chinh_tinh")) and "Hỏa Tinh" in _ten_sao(c_obj.get("phu_tinh")):
                mat, ghi = _mat_theo_cat_sat(ls, c_obj, bo_qua_hoa=True)
                ket.append((
                    "tham_hoa_tuong_phung_tu_mo",
                    "tien_bac",
                    f"Tham Lang và Hỏa Tinh đồng cung tại {ten_c} ({c_obj.get('chi')}){ghi}",
                    mat,
                ))
                break

    # 4. Tài Ấm Giáp Ấn: Thiên Tướng thủ Mệnh hoặc Tài Bạch, cung kề có Thiên Lương (tr. 229)
    for idx_c, ten_c, c_obj in ((i_menh, "Mệnh", c_menh), (i_tai, "Tài Bạch", c_tai)):
        if idx_c is not None and c_obj and "Thiên Tướng" in _ten_sao(c_obj.get("chinh_tinh")):
            ke_a = _ten_sao(cung[(idx_c - 1) % 12].get("chinh_tinh"))
            ke_b = _ten_sao(cung[(idx_c + 1) % 12].get("chinh_tinh"))
            if "Thiên Lương" in (ke_a | ke_b):
                mat, ghi = _mat_theo_cat_sat(ls, c_obj)
                ket.append((
                    "tai_am_giap_an_phu_cuc",
                    "tien_bac",
                    f"Thiên Tướng tọa thủ tại cung {ten_c} có Thiên Lương kề bên nâng đỡ{ghi}",
                    mat,
                ))
                break

    # 5. Bộ tam phương chính tinh: TPVT (tr. 226), CNDL (tr. 226), SPLT (tr. 227)
    mat_m, ghi_m = _mat_theo_cat_sat(ls, c_menh)
    if len(ct_mtq & _TPVT) >= 3:
        ket.append((
            "tu_phu_vu_tuong_hoi_hop",
            "tong_quan",
            f"Trục Mệnh – Tài – Quan hội bộ Tử Phủ Vũ Tướng{ghi_m}",
            mat_m,
        ))
    elif len(ct_mtq & _CNDL) >= 3:
        ket.append((
            "co_nguyet_dong_luong_hoi_hop",
            "su_nghiep",
            f"Trục Mệnh – Tài – Quan hội bộ Cơ Nguyệt Đồng Lương{ghi_m}",
            mat_m,
        ))
    elif len(ct_mtq & _SPLT) >= 3:
        ket.append((
            "sat_pha_liem_tham_hoi_hop",
            "su_nghiep",
            f"Trục Mệnh – Tài – Quan hội bộ Sát Phá Liêm Tham{ghi_m}",
            mat_m,
        ))

    return ket


def phat_hien_van_han_dong(
    ls: dict,
    tgb: list[dict] | None = None,
    dong: list[dict] | None = None,
) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """Lớp Vận Hạn động Nam Phái theo *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang, 1956 — tr. 249–250):
    Đọc tương quan Đại Hạn 10 năm (`tgb`) với Lưu Niên năm xem (`dong[0]`) cùng gốc cung Phúc Đức:
    - Đại hạn thuận + năm chậm → Đại hạn cứu giải Tiểu hạn.
    - Đại hạn chậm + năm thuận → Tiểu hạn khởi sắc trên nền Đại hạn chậm (đi vừa sức).
    - Cả Đại hạn và năm cùng chậm → giữ nền tảng tinh thần và sức khỏe là ưu tiên số một.
    """
    if not tgb or not dong:
        return []
    dh = next((g for g in tgb if g.get("hien_tai")), None)
    nam_nay = dong[0] if dong else None
    if not dh or not nam_nay:
        return []
    muc_dh = dh.get("muc")
    muc_nam = nam_nay.get("muc")
    nam = nam_nay.get("nam")
    la_dh_cham = muc_dh in ("can_chu_dong", "cham")
    la_nam_cham = muc_nam in ("can_chu_dong", "cham")
    _, c_phuc = _cung_theo_ten(ls, "Phúc Đức")
    ghi_phuc = ""
    if c_phuc:
        phu_p = _ten_sao(c_phuc.get("phu_tinh"))
        if phu_p & _CAT_TINH:
            ghi_phuc = ", gốc cung Phúc Đức có cát tinh nâng đỡ"
        elif len(phu_p & _SAT_TINH) >= 2:
            ghi_phuc = ", gốc cung Phúc Đức có sát tinh nên càng cần giữ tâm thế vững"

    if muc_dh == "thuan" and la_nam_cham:
        return [(
            "phuc_duc_menh_than_van_han",
            "van_han",
            f"Đại hạn mười năm đang ở nhịp thuận nhưng năm {nam} cần chủ động giữ nhịp — đại hạn có lực cứu giải giảm nhẹ trắc trở trong năm{ghi_phuc}",
            ("tich_cuc",),
        )]
    if la_dh_cham and muc_nam == "thuan":
        return [(
            "phuc_duc_menh_than_van_han",
            "van_han",
            f"Năm {nam} có tín hiệu khởi sắc nhưng đặt trên nền đại hạn mười năm cần giữ thế thủ — nên tận dụng ở mức vừa sức thay vì bung mạnh{ghi_phuc}",
            ("tieu_cuc",),
        )]
    if la_dh_cham and la_nam_cham:
        return [(
            "phuc_duc_menh_than_van_han",
            "van_han",
            f"Cả đại hạn mười năm lẫn năm {nam} đều nghiêng nhịp chậm — ưu tiên bảo toàn nền tảng và sức khỏe{ghi_phuc}",
            ("tieu_cuc",),
        )]
    return []


def tuvi_dong(
    ls: dict,
    gioi_han: int = 1,
    tgb: list[dict] | None = None,
    dong: list[dict] | None = None,
) -> dict[str, list[str]]:
    """Sinh `{ma_chuong: [dong_can_cu]}` cho báo cáo Tử Vi.
    Ưu tiên lớp Vận Hạn động Nam Phái (tr. 249–250) nếu khớp, trong giới hạn `gioi_han` (mặc định 1 dòng/bài)
    để không làm phình dung lượng 40 lá Tử Vi."""
    ket = phat_hien_van_han_dong(ls, tgb=tgb, dong=dong) + phat_hien_nam_phai(ls)
    ra: dict[str, list[str]] = {}
    dem = 0
    for ma, ch, sk, mat in ket:
        if ch in ra:
            continue
        dong_txt = _dong(ma, sk, mat)
        if not dong_txt:
            continue
        ra[ch] = [dong_txt]
        dem += 1
        if dem >= gioi_han:
            break
    return ra


def ap_tuvi(
    ds: list[dict],
    ls: dict,
    gioi_han: int = 1,
    tgb: list[dict] | None = None,
    dong: list[dict] | None = None,
) -> None:
    ket_dong = tuvi_dong(ls, gioi_han=gioi_han, tgb=tgb, dong=dong)
    for c in ds:
        if c["ma"] in ket_dong:
            c["can_cu"] = list(c.get("can_cu") or []) + ket_dong[c["ma"]]

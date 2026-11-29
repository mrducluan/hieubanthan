# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Lớp Thực Chứng Dương Trạch & Khí Khẩu Động Vận 9 (Thẩm Thị Huyền Không Học & Trạch Vận Tân Án).

Thuần, tất định, KHÔNG đổi `muc` / `hop` / `ma_mau` golden.
Chỉ nối tối đa 1 dòng `can_cu` cho chương `ngoi_nha` (cấu trúc trạch bàn / Chính–Linh thần / Thành Môn / kiêm hướng)
và tối đa 1 dòng `can_cu` cho chương `nam_nay` (Khí Khẩu Động Vận 9: Lưu Niên 5/2/9/1 bay vào cung cửa chính,
có phát hiện trùng điệp 2–5). Đảm bảo đối xứng 100% số dòng VI ↔ EN."""
from __future__ import annotations

import datetime as dt

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.kb import phongthuy_tham_thi_kb as pt_kb

_HUONG_CUNG = {
    "Bắc": "Khảm", "Nam": "Ly", "Đông": "Chấn", "Tây": "Đoài",
    "Đông Bắc": "Cấn", "Đông Nam": "Tốn", "Tây Nam": "Khôn", "Tây Bắc": "Càn",
}
_TEN_SAO_VI = {1: "Nhất Bạch (1)", 2: "Nhị Hắc (2)", 5: "Ngũ Hoàng (5)", 9: "Cửu Tử (9)"}
_TEN_SAO_EN = {1: "One White (1)", 2: "Two Black (2)", 5: "Five Yellow (5)", 9: "Nine Purple (9)"}
_CUNG_EN = {
    "Khảm": "North (Kan)", "Ly": "South (Li)", "Chấn": "East (Zhen)", "Đoài": "West (Dui)",
    "Cấn": "Northeast (Gen)", "Tốn": "Southeast (Xun)", "Khôn": "Southwest (Kun)", "Càn": "Northwest (Qian)",
}


def _gan_ranh_son(do: float | None) -> bool:
    """True nếu độ hướng nằm sát ranh giới giữa hai sơn (trong vòng 2.5° quanh bội số 15° kể từ 7.5°)."""
    if do is None:
        return False
    lech = abs(((do - 7.5) % 15.0))
    return lech <= 2.5 or lech >= 12.5


def _dinh_dang(ma: str, su_kien_vi: str, su_kien_en: str, mat: str) -> str | None:
    q = pt_kb.quy_tac(ma)
    if not q:
        return None
    trang = q.get("trang", "")
    sach = q.get("sach", "")
    if ngon_ngu.la_viet():
        nhan = pt_kb.nhan_sach(sach, viet=True)
        loi = q["mat_tich_cuc"] if mat == "tich_cuc" else q["mat_tieu_cuc_can_chu_y"]
        return f"{nhan} ({trang}) — {q['ten']}: {su_kien_vi}. {loi}"
    nhan = pt_kb.nhan_sach(sach, viet=False)
    trang_en = trang.replace("tr.", "p.")
    loi = q["en_tich_cuc"] if mat == "tich_cuc" else q["en_tieu_cuc"]
    return f"{nhan} ({trang_en}) — {q['ten_en']}: {su_kien_en}. {loi}"


def phat_hien_ngoi_nha(b: dict | None, huong: str | None, do: float | None, nam_xem: int) -> str | None:
    """Chọn tối đa 1 quy tắc sắc nét nhất cho chương `ngoi_nha`."""
    if not b:
        return None
    van = b.get("van")
    cuc = b.get("cuc")
    toa_son = (b.get("toa") or {}).get("son")

    # 1. Kiêm hướng / Thế Quái sát ranh sơn
    if b.get("the_quai") or _gan_ranh_son(do):
        sk_vi = f"Độ hướng đo được ({do:.1f}°) nằm sát ranh chuyển sơn" if do is not None else "Trạch bàn đang xét theo phép Thế Quái"
        sk_en = f"Measured bearing ({do:.1f} deg) sits near a 24-mountain boundary" if do is not None else "Chart uses replacement-star (Ti Gua) rules"
        return _dinh_dang("kiem_huong_the_quai", sk_vi, sk_en, "tieu_cuc")

    # 2. Cục đặc biệt: Hợp Thập / Tam Ban Quái
    to_hop = b.get("to_hop") or []
    ma_th = {x.get("ma") for x in to_hop}
    if ma_th & {"hop_thap", "phu_mau_tam_ban", "lien_chau_tam_ban"}:
        ten_th_vi = ", ".join(x.get("ten", "") for x in to_hop if x.get("ma") in {"hop_thap", "phu_mau_tam_ban", "lien_chau_tam_ban"})
        sk_vi = f"Trạch bàn Vận {van} hình thành cách {ten_th_vi}"
        sk_en = f"Period {van} chart forms a whole-house harmonious pattern"
        return _dinh_dang("hop_thap_tam_ban_quai", sk_vi, sk_en, "tich_cuc")

    # 3. Thành Môn hợp vận cứu trợ khi cục không phải Vượng Sơn Vượng Hướng
    if toa_son and van and cuc != "vuong_son_vuong_huong":
        try:
            tm = hk.thanh_mon(van, toa_son)
            tm_ok = [p for p in (tm.get("chinh"), tm.get("phu")) if p and p.get("dung_duoc")]
            if tm_ok:
                cung_tm = tm_ok[0]["cung"]
                sk_vi = f"Cung {cung_tm} kề bên cửa chính đạt Thành Môn hợp Vận {van}"
                sk_en = f"Adjacent {_CUNG_EN.get(cung_tm, cung_tm)} sector qualifies as a valid Period {van} Castle Gate"
                return _dinh_dang("thanh_mon_cuu_tro", sk_vi, sk_en, "tich_cuc")
        except Exception:
            pass

    # 4. Chính Thần – Linh Thần Vận 9 (2024–2043) cho nhà xây Vận 9 hoặc hướng trục Nam / Bắc
    if (van == 9 or nam_xem >= 2024) and huong in ("Nam", "Bắc"):
        if huong == "Bắc":
            sk_vi = "Nhà hướng Bắc (cung Khảm — Linh Thần Vận 9) rất hợp giữ lối vào thoáng sáng"
            sk_en = "North-facing entrance aligns with the Period 9 Indirect Spirit (Kan)"
            return _dinh_dang("chinh_linh_than_van_9", sk_vi, sk_en, "tich_cuc")
        sk_vi = "Nhà hướng Nam (cung Ly — Chính Thần Vận 9) nên tránh quá ồn động trực diện phía Nam"
        sk_en = "South-facing entrance sits on the Period 9 Direct Spirit (Li), favoring calm order"
        return _dinh_dang("chinh_linh_than_van_9", sk_vi, sk_en, "tieu_cuc")

    # 5. Bốn cục Sơn – Hướng chuẩn Thẩm Thị
    if cuc in ("vuong_son_vuong_huong", "thuong_son_ha_thuy", "song_tinh_dao_huong", "song_tinh_dao_toa"):
        mat = "tich_cuc" if cuc == "vuong_son_vuong_huong" else "tieu_cuc"
        sk_vi = f"Trạch bàn Vận {van} thuộc cục {b.get('cuc_ten', cuc)}"
        sk_en = f"Period {van} natal chart falls into {cuc.replace('_', ' ')} structure"
        return _dinh_dang("bon_cuc_son_huong", sk_vi, sk_en, mat)

    return None


def phat_hien_nam_nay(b: dict | None, huong: str | None, ngay_xem: dt.date) -> str | None:
    """Bộ dò Khí Khẩu Động Vận 9 (Trạch Vận Tân Án 1928) cho chương `nam_nay`:
    Giao cắt sao Lưu Niên năm xem tại cung cửa chính với cặp sao tĩnh tại cửa."""
    cung_cua = _HUONG_CUNG.get(huong or "")
    if not cung_cua:
        return None
    t_utc = dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12) - dt.timedelta(hours=7)
    nam_ln = hk.nam_theo_lap_xuan(t_utc)
    ln = hk.luu_nien(nam_ln)
    sao_nam = (ln.get("cung") or {}).get(cung_cua)
    cap_cua = set((b or {}).get("cap_huong") or [])

    # 1. Double-Trigger: Lưu niên 5 hoặc 2 trùng điệp gốc 2–5 tại cung cửa
    if sao_nam in (2, 5) and ({2, 5}.issubset(cap_cua) or (sao_nam == 5 and 2 in cap_cua) or (sao_nam == 2 and 5 in cap_cua)):
        sk_vi = f"Năm {nam_ln} sao {_TEN_SAO_VI[sao_nam]} bay vào cung cửa {cung_cua} vốn đã có nền sao 2–5"
        sk_en = f"In {nam_ln}, annual {_TEN_SAO_EN[sao_nam]} arrives at the {_CUNG_EN[cung_cua]} entrance over natal 2-5 stars"
        return _dinh_dang("song_tinh_2_5_trung_diep", sk_vi, sk_en, "tieu_cuc")

    # 2. Ngũ Hoàng / Nhị Hắc đơn đáo khí khẩu cửa chính
    if sao_nam in (2, 5):
        sk_vi = f"Năm {nam_ln} sao {_TEN_SAO_VI[sao_nam]} bay tới cung cửa chính ({cung_cua})"
        sk_en = f"In {nam_ln}, annual {_TEN_SAO_EN[sao_nam]} visits the main entrance sector ({_CUNG_EN[cung_cua]})"
        return _dinh_dang("ngu_hoang_nhi_hac_dao_khi_khau", sk_vi, sk_en, "tieu_cuc")

    # 3. Cửu Tử (9) đương vượng hoặc Nhất Bạch (1) sinh khí bay tới cửa chính trong Vận 9
    if sao_nam in (9, 1):
        sk_vi = f"Năm {nam_ln} sao {_TEN_SAO_VI[sao_nam]} bay tới cung cửa chính ({cung_cua})"
        sk_en = f"In {nam_ln}, auspicious annual {_TEN_SAO_EN[sao_nam]} visits the main entrance sector ({_CUNG_EN[cung_cua]})"
        return _dinh_dang("cuu_tu_nhat_bach_kich_hoat_cua", sk_vi, sk_en, "tich_cuc")

    return None


def _phuong_bep(bo_cuc_in: dict | None, bc_luan: dict | None) -> str | None:
    """Lấy phương đặt bếp (`Bắc`..`Tây Bắc`) từ kết quả luận bố cục hoặc dữ liệu đầu vào `bo_cuc`."""
    if isinstance(bc_luan, dict):
        for p in bc_luan.get("phong") or []:
            if isinstance(p, dict) and p.get("phong") == "bep" and p.get("phuong"):
                return p["phuong"]
        vt_bc = bc_luan.get("vi_tri")
        if isinstance(vt_bc, dict) and vt_bc.get("bep"):
            return vt_bc["bep"]
    if isinstance(bo_cuc_in, dict):
        vt = bo_cuc_in.get("vi_tri")
        if isinstance(vt, dict) and vt.get("bep"):
            return vt["bep"]
    return None


def phat_hien_bep_thang(bo_cuc_in: dict | None, bc_luan: dict | None, ngay_xem: dt.date) -> str | None:
    """Soi Nguyệt Hoàng táo (Trạch Vận Tân Án tr. 390): sao tháng Ngũ Hoàng (5) hoặc Nhị Hắc (2) bay trùng cung Bếp."""
    phuong = _phuong_bep(bo_cuc_in, bc_luan)
    cung_bep = _HUONG_CUNG.get(phuong or "")
    if not cung_bep:
        return None
    ln_thang = hk.luu_nguyet_tai(ngay_xem)
    sao_thang = (ln_thang.get("cung") or {}).get(cung_bep)
    if sao_thang not in (2, 5):
        return None
    th = ln_thang.get("thang")
    sk_vi = f"Tháng tiết khí {th} sao {_TEN_SAO_VI[sao_thang]} bay trùng vào cung đặt bếp ({phuong} · {cung_bep})"
    sk_en = f"In solar month {th}, monthly {_TEN_SAO_EN[sao_thang]} visits the kitchen sector ({_CUNG_EN[cung_bep]})"
    return _dinh_dang("nguyet_hoang_tao_bep", sk_vi, sk_en, "tieu_cuc")


def ap_phongthuy(
    c_nha: dict,
    c_nam: dict,
    b: dict | None,
    huong: str | None,
    do: float | None,
    ngay_xem: dt.date,
    c_phong: dict | None = None,
    bo_cuc_in: dict | None = None,
    bc_luan: dict | None = None,
) -> None:
    """Gắn tối đa 1 dòng căn cứ vào `ngoi_nha`, 1 dòng vào `tung_phong` (nếu bếp gặp Nguyệt Hoàng táo)
    và 1 dòng vào `nam_nay` (không đổi mức / hộp / mã mẫu)."""
    d_nha = phat_hien_ngoi_nha(b, huong, do, ngay_xem.year)
    if d_nha:
        c_nha["can_cu"] = list(c_nha.get("can_cu") or []) + [d_nha]
    if c_phong is not None:
        d_bep = phat_hien_bep_thang(bo_cuc_in, bc_luan, ngay_xem)
        if d_bep:
            c_phong["can_cu"] = list(c_phong.get("can_cu") or []) + [d_bep]
    d_nam = phat_hien_nam_nay(b, huong, ngay_xem)
    if d_nam:
        c_nam["can_cu"] = list(c_nam.get("can_cu") or []) + [d_nam]

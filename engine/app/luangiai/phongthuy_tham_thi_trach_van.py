# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Thực chứng Dương Trạch & Khí Khẩu Động Vận 9 (Thẩm Thị Huyền Không Học & Trạch Vận Tân Án).

Chuẩn hóa theo khuôn chung `can_cu_sach.py` & Kỷ luật Thép mục 2:
- Sửa bug `cap_huong` là dict (`{"son": int, "huong": int, ...}`) để nhánh 2–5 trùng điệp chạy thật.
- Chính/Linh thần Vận 9 chỉ kích hoạt khi `van == 9` (xếp sau `bon_cuc_son_huong`, không bắn "nên tránh" cho Vượng Sơn Vượng Hướng).
- Cửa chính ưu tiên đọc từ `bo_cuc` (`vi_tri.cua_chinh`) trước khi fallback về hướng nhà.
- Dùng `hk.nam_theo_lap_xuan` thống nhất; không `try/except: pass`.
- Bản Đời sống chỉ nối các cảnh báo mới không trùng `han_nam`/SK-1 (2–5 trùng điệp tại cửa + Nguyệt Hoàng táo tại bếp).
- Phân tích Huyền Không chuyên sâu (kèm đối chiếu 7 nguyên tắc 1933 từ `phongthuy_huyen_khong.json`) đưa vào chế độ Học thuật (`ung_dung_co_dien`)."""
from __future__ import annotations

import datetime as dt

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.kb import phongthuy_kb as kbp, phongthuy_tham_thi_kb as pt_kb
from app.luangiai import can_cu_sach as ccs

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
    if do is None:
        return False
    lech = abs(((do - 7.5) % 15.0))
    return lech <= 2.5 or lech >= 12.5


def _cap_sao_cua(b: dict | None) -> set[int]:
    """Đọc chuẩn tập 2 số sao `{son, huong}` từ `b["cap_huong"]` (dict của `huyen_khong` hoặc iterable int)."""
    ch = (b or {}).get("cap_huong")
    if isinstance(ch, dict):
        return {int(ch[k]) for k in ("son", "huong") if isinstance(ch.get(k), int)}
    if isinstance(ch, (list, tuple, set)):
        return {int(x) for x in ch if isinstance(x, int)}
    return set()


def _phuong_phong(bo_cuc_in: dict | None, bc_luan: dict | None, ten_phong: str) -> str | None:
    if isinstance(bc_luan, dict):
        for p in bc_luan.get("phong") or []:
            if isinstance(p, dict) and p.get("phong") == ten_phong and p.get("phuong"):
                return p["phuong"]
        vt_bc = bc_luan.get("vi_tri")
        if isinstance(vt_bc, dict) and vt_bc.get(ten_phong):
            return vt_bc[ten_phong]
    if isinstance(bo_cuc_in, dict):
        vt = bo_cuc_in.get("vi_tri")
        if isinstance(vt, dict) and vt.get(ten_phong):
            return vt[ten_phong]
    return None


def _phuong_cua_chinh(bo_cuc_in: dict | None, bc_luan: dict | None, huong: str | None) -> str | None:
    """Ưu tiên vị trí cửa chính thật trong `bo_cuc`, chỉ fallback sang hướng nhà khi chưa khai báo cửa."""
    return _phuong_phong(bo_cuc_in, bc_luan, "cua_chinh") or huong


def _dinh_dang(ma: str, sk_vi: str, sk_en: str, mat: tuple[str, ...], muc_chuong: str | None = None) -> str | None:
    q = pt_kb.quy_tac(ma)
    if not q:
        return None
    la_vi = ngon_ngu.la_viet()
    nhan = pt_kb.nhan_sach(q.get("sach", ""), viet=la_vi)
    return ccs.dinh_dang_dong(
        nhan,
        q,
        sk_vi if la_vi else sk_en,
        mat,
        muc_tham_chieu=muc_chuong,
        trang=q.get("trang") or "",
        kem_nghia_doi_thuong=False,
    )


def phat_hien_ngoi_nha(b: dict | None, huong: str | None, do: float | None, muc_chuong: str | None = None) -> tuple[str | None, str | None]:
    """Trả `(ma_nguyen_tac_1933, dong_hoc_thuat)` cho chế độ Học thuật (`ung_dung_co_dien`)."""
    if not b:
        return None, None
    van = b.get("van")
    cuc = b.get("cuc")
    toa = b.get("toa")
    toa_son = toa.get("son") if isinstance(toa, dict) else (toa if isinstance(toa, str) else None)

    # 1. Kiêm hướng / Thế Quái sát ranh sơn
    if b.get("the_quai") or _gan_ranh_son(do):
        sk_vi = f"Độ hướng đo được ({do:.1f}°) nằm sát ranh chuyển sơn" if do is not None else "Trạch bàn đang xét theo phép Thế Quái"
        sk_en = f"Measured bearing ({do:.1f} deg) sits near a 24-mountain boundary" if do is not None else "Chart uses replacement-star (Ti Gua) rules"
        return "the_quai", _dinh_dang("kiem_huong_the_quai", sk_vi, sk_en, ("tieu_cuc",), muc_chuong)

    # 2. Hợp Thập / Tam Ban Quái
    to_hop = b.get("to_hop") or []
    ma_th = {x.get("ma") for x in to_hop}
    if ma_th & {"hop_thap", "phu_mau_tam_ban", "lien_chau_tam_ban"}:
        ten_th_vi = ", ".join(x.get("ten", "") for x in to_hop if x.get("ma") in {"hop_thap", "phu_mau_tam_ban", "lien_chau_tam_ban"})
        sk_vi = f"Trạch bàn Vận {van} hình thành cách {ten_th_vi}"
        sk_en = f"Period {van} chart forms a whole-house harmonious pattern"
        ma_1933 = "hop_thap" if "hop_thap" in ma_th else "tam_ban_quai"
        return ma_1933, _dinh_dang("hop_thap_tam_ban_quai", sk_vi, sk_en, ("tich_cuc",), muc_chuong)

    # 3. Thành Môn cứu trợ khi cục không phải Vượng Sơn Vượng Hướng
    if toa_son and van and cuc != "vuong_son_vuong_huong":
        try:
            tm = hk.thanh_mon(van, toa_son)
        except (ValueError, KeyError):
            tm = {}
        tm_ok = [p for p in (tm.get("chinh"), tm.get("phu")) if p and p.get("dung_duoc")]
        if tm_ok:
            cung_tm = tm_ok[0]["cung"]
            sk_vi = f"Cung {cung_tm} kề bên cửa chính đạt Thành Môn hợp Vận {van}"
            sk_en = f"Adjacent {_CUNG_EN.get(cung_tm, cung_tm)} sector qualifies as a Period {van} Castle Gate"
            return "thanh_mon", _dinh_dang("thanh_mon_cuu_tro", sk_vi, sk_en, ("tich_cuc",), muc_chuong)

    # 4. Bốn cục Sơn – Hướng chuẩn Thẩm Thị (xếp TRƯỚC Chính/Linh thần để không phủ định Vượng Sơn Vượng Hướng)
    if cuc in ("vuong_son_vuong_huong", "thuong_son_ha_thuy", "song_tinh_dao_huong", "song_tinh_dao_toa"):
        mat = ("tich_cuc",) if cuc == "vuong_son_vuong_huong" else ("tieu_cuc",)
        sk_vi = f"Trạch bàn Vận {van} thuộc cục {b.get('cuc_ten', cuc)}"
        sk_en = f"Period {van} natal chart falls into {cuc.replace('_', ' ')} structure"
        return "hinh_khi_tich_duc", _dinh_dang("bon_cuc_son_huong", sk_vi, sk_en, mat, muc_chuong)

    # 5. Chính Thần – Linh Thần Vận 9: CHỈ khi nhà thực sự thuộc Vận 9 (van == 9)
    if van == 9 and huong in ("Nam", "Bắc"):
        if huong == "Bắc":
            sk_vi = "Nhà Vận 9 hướng Bắc (cung Khảm — Linh Thần) hợp giữ lối vào thoáng sáng"
            sk_en = "Period 9 North-facing entrance aligns with the Indirect Spirit (Kan)"
            return "linh_chinh", _dinh_dang("chinh_linh_than_van_9", sk_vi, sk_en, ("tich_cuc",), muc_chuong)
        sk_vi = "Nhà Vận 9 hướng Nam (cung Ly — Chính Thần) ưa sự ổn định, tránh ồn động quá mức phía Nam"
        sk_en = "Period 9 South-facing entrance sits on the Direct Spirit (Li), favoring calm order"
        return "linh_chinh", _dinh_dang("chinh_linh_than_van_9", sk_vi, sk_en, ("tieu_cuc",), muc_chuong)

    return None, None


def phat_hien_trung_diep_2_5(
    b: dict | None,
    huong: str | None,
    ngay_xem: dt.date,
    bo_cuc_in: dict | None = None,
    bc_luan: dict | None = None,
    muc_chuong: str | None = None,
) -> str | None:
    """Soi Double-Trigger 2–5 trùng điệp (Trạch Vận Tân Án tr. 390):
    Lưu Niên năm Lập Xuân mang sao 5 hoặc 2 bay vào cung cửa chính vốn đã có nền sao 2 hoặc 5.
    KHÔNG nhân đôi cảnh báo sao năm 5/2 đơn vốn đã có trong `han_nam` và hộp SK-1."""
    phuong_cua = _phuong_cua_chinh(bo_cuc_in, bc_luan, huong)
    cung_cua = _HUONG_CUNG.get(phuong_cua or "")
    if not cung_cua:
        return None
    t_utc = dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12) - dt.timedelta(hours=7)
    nam_ln = hk.nam_theo_lap_xuan(t_utc)
    ln = hk.luu_nien(nam_ln)
    sao_nam = (ln.get("cung") or {}).get(cung_cua)
    cap_cua = _cap_sao_cua(b)
    if sao_nam in (2, 5) and ({2, 5}.issubset(cap_cua) or (sao_nam == 5 and 2 in cap_cua) or (sao_nam == 2 and 5 in cap_cua)):
        sk_vi = f"Năm {nam_ln} sao {_TEN_SAO_VI[sao_nam]} bay vào cung cửa ({phuong_cua} · {cung_cua}) trùng điệp nền sao 2–5"
        sk_en = f"In {nam_ln}, annual {_TEN_SAO_EN[sao_nam]} overlaps natal 2-5 stars at the {_CUNG_EN[cung_cua]} entrance"
        return _dinh_dang("song_tinh_2_5_trung_diep", sk_vi, sk_en, ("tieu_cuc",), muc_chuong)
    return None


def phat_hien_bep_thang(bo_cuc_in: dict | None, bc_luan: dict | None, ngay_xem: dt.date, muc_chuong: str | None = None) -> str | None:
    """Soi Nguyệt Hoàng táo (Trạch Vận Tân Án tr. 390): sao tháng Ngũ Hoàng (5) hoặc Nhị Hắc (2) bay trùng cung Bếp."""
    phuong = _phuong_phong(bo_cuc_in, bc_luan, "bep")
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
    return _dinh_dang("nguyet_hoang_tao_bep", sk_vi, sk_en, ("tieu_cuc",), muc_chuong)


def diem_hoc_thuat_huyen_khong(b: dict | None, huong: str | None, do: float | None) -> list[dict]:
    """Sinh đúng 1 mục Học thuật cho `ung_dung_co_dien` (đối xứng 100% khung VI ↔ EN), đồng thời đọc
    `nguyen_tac_tham_thi_1933` từ `phongthuy_huyen_khong.json` khi khớp."""
    ma_1933, dong = phat_hien_ngoi_nha(b, huong, do)
    if not dong:
        return []
    nt_1933 = (kbp.huyen_khong().get("nguyen_tac_tham_thi_1933") or {}).get(ma_1933 or "")
    noi_dung = dong
    if nt_1933 and ngon_ngu.la_viet() and nt_1933.get("y_doi_thuong"):
        noi_dung = f"{dong} ({nt_1933['y_doi_thuong']})"
    return [{
        "nhan": "Thẩm Thị Huyền Không (1933)" if ngon_ngu.la_viet() else "Shen's Xuan Kong (1933)",
        "noi_dung": noi_dung,
    }]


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
    """Bản Đời sống: chỉ nối cảnh báo mới thực sự không trùng `han_nam`/SK-1 (2–5 trùng điệp tại cửa & Nguyệt Hoàng táo tại bếp).
    Phân tích Huyền Không cấu trúc nhà được đưa sang chế độ Học thuật (`ung_dung_co_dien`)."""
    if c_phong is not None:
        d_bep = phat_hien_bep_thang(bo_cuc_in, bc_luan, ngay_xem, muc_chuong=c_phong.get("muc"))
        if d_bep:
            c_phong["can_cu"] = list(c_phong.get("can_cu") or []) + [d_bep]
    d_nam = phat_hien_trung_diep_2_5(b, huong, ngay_xem, bo_cuc_in=bo_cuc_in, bc_luan=bc_luan, muc_chuong=c_nam.get("muc"))
    if d_nam:
        c_nam["can_cu"] = list(c_nam.get("can_cu") or []) + [d_nam]

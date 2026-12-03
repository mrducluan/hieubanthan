# -*- coding: utf-8 -*-
"""Tử Vi — Bản đồ Trợ lực & Kích hoạt theo năm (8 cặp sao đôi, Giáp cung ±1, Tá cung VCD & Sao lưu ghép mảnh).

Nguyên tắc 1 nguồn chân lý:
- Khớp tuyệt đối chuẩn `tuvi_cach_cuc.py` cho Lộc–Mã giao trì (Thiên Mã đồng cung Lộc Tồn hoặc Hóa Lộc trong Tam phương tứ chính).
- Mọi lời luận đều đọc từ KB song ngữ `tuvi_tro_luc_kb.json` (đi qua 8 cổng `kiem_pr_kb`), không hardcode văn bản trong code.
- Tôn trọng luật `TUOI-16b`: hồ sơ dưới 16 tuổi không mở phần trợ lực của Phu Thê / Tử Nữ.
- Kích hoạt theo năm xem (`nam_xem`): kiểm tra sao lưu năm (Lưu Lộc, Lưu Mã, Lưu Khôi/Việt, Lưu Xương/Khúc) có ghép đủ mảnh còn thiếu cho đơn tinh bẩm sinh tại trục cung đang xét hay không.
"""
from __future__ import annotations

import datetime as dt
from app import config, ngon_ngu
from app.kb import nap, ten as kb_ten
from app.luangiai import tuvi_ban_do

_CUNG_SLUG = {
    "Mệnh": "menh", "Phụ Mẫu": "phu_mau", "Phúc Đức": "phuc_duc", "Điền Trạch": "dien_trach",
    "Quan Lộc": "quan_loc", "Nô Bộc": "no_boc", "Thiên Di": "thien_di", "Tật Ách": "tat_ach",
    "Tài Bạch": "tai_bach", "Tử Nữ": "tu_nu", "Phu Thê": "phu_the", "Huynh Đệ": "huynh_de",
}
# (ma, nhom, tap_a, tap_b, dong_cung_bat_buoc)
_CAP_8 = (
    ("ta_huu", "cot_loi", frozenset({"Tả Phù"}), frozenset({"Hữu Bật"}), False),
    ("khoi_viet", "cot_loi", frozenset({"Thiên Khôi"}), frozenset({"Thiên Việt"}), False),
    ("xuong_khuc", "cot_loi", frozenset({"Văn Xương"}), frozenset({"Văn Khúc"}), False),
    ("loc_ma", "cot_loi", frozenset({"Lộc Tồn", "Hóa Lộc"}), frozenset({"Thiên Mã"}), True),
    ("thai_toa", "bo_tro", frozenset({"Tam Thai"}), frozenset({"Bát Tọa"}), False),
    ("long_phuong", "bo_tro", frozenset({"Long Trì"}), frozenset({"Phụng Các", "Phượng Các"}), False),
    ("dai_cao", "bo_tro", frozenset({"Đài Phụ"}), frozenset({"Phong Cáo"}), False),
    ("quang_quy", "bo_tro", frozenset({"Ân Quang"}), frozenset({"Thiên Quý"}), False),
)

# Ánh xạ sao lưu năm (từ tuvi_an_sao.sao_luu_nam["sao"]) sang (ma_cap, phia_a_hay_b, ten_hien_vi)
_SAO_LUU_GHEP = (
    ("loc_ma", "a", "loc", "Lưu Lộc"),
    ("loc_ma", "b", "ma", "Lưu Mã"),
    ("khoi_viet", "a", "khoi", "Lưu Khôi"),
    ("khoi_viet", "b", "viet", "Lưu Việt"),
    ("xuong_khuc", "a", "xuong", "Lưu Xương"),
    ("xuong_khuc", "b", "khuc", "Lưu Khúc"),
)

_CUNG_NGUOI_LON = frozenset({"Phu Thê", "Tử Nữ"})


def _ma_mau(cung_ma: str, ma_cap: str, kieu: str) -> str:
    """Mã kiểm chứng "Đúng với mình" (regex `ds.*` của 0017; không tên, không năm sinh — chỉ cung, cặp sao, kiểu)."""
    return f"ds.tro_luc.{cung_ma}.{ma_cap}.{kieu}"


@nap.nho
def _kb() -> dict:
    return nap.doc("tuvi_tro_luc_kb.json")


def _tat_ca_sao_cung(p: dict) -> tuple[set[str], list[str], set[str]]:
    tap: set[str] = set()
    chinh: list[str] = []
    for k in ("majorStars", "minorStars", "adjectiveStars"):
        for s in p.get(k) or []:
            ten = s.get("name")
            if not ten:
                continue
            tap.add(ten)
            if k == "majorStars":
                chinh.append(ten)
            mut = s.get("mutagen")
            if mut == "Lộc":
                tap.add("Hóa Lộc")
            elif mut == "Kỵ":
                tap.add("Hóa Kỵ")
    sat = tap & {"Hỏa Tinh", "Linh Tinh", "Hóa Kỵ"}
    return tap, chinh, sat


# Tên hiển thị theo ngôn ngữ đi qua MỘT bảng tên riêng (`kb/ten.py`, QTE-2) — không bảng tên thứ hai trong mã.
def _ten_cung(ten: str, viet: bool) -> str:
    return ten if viet else kb_ten.ten("cung", ten)


def _ten_sao(ten: str, viet: bool) -> str:
    if viet:
        return ten
    if ten.startswith("Lưu "):
        return kb_ten.sao_luu(ten)
    if ten == "Hóa Lộc":
        return kb_ten.ten("hoa", "Lộc")
    return kb_ten.ten("sao", "Phụng Các" if ten == "Phượng Các" else ten)


def _ten_chi(chi: str, viet: bool) -> str:
    return chi if viet else kb_ten.ten("chi", chi)


def _chuan_cung(cung_muc_tieu: str) -> str:
    return "Tử Nữ" if cung_muc_tieu == "Tử Tức" else cung_muc_tieu


def phan_tich_tro_luc_cung(
    la: dict,
    cung_muc_tieu: str = "Mệnh",
    *,
    sao_luu: dict | None = None,
    sao_luu_5_nam: dict[int, dict] | None = None,
    nam_xem: int | None = None,
    duoi_16: bool = False,
) -> dict:
    """Phân tích Bản đồ Trợ lực, Sơ đồ Mạch Hội Cung & Nhịp kích hoạt 5 năm cho một cung bất kỳ trên lá số Tử Vi."""
    viet = ngon_ngu.la_viet()
    kb = _kb()
    palaces = la.get("palaces") or []
    if len(palaces) != 12:
        raise ValueError("Lá số không đủ 12 cung")

    cung_chuan = _chuan_cung(cung_muc_tieu)
    p_goc = next((p for p in palaces if p.get("name") == cung_chuan), None)
    if p_goc is None:
        raise ValueError(f"Không có cung {cung_muc_tieu!r} trên lá số")
    ten_goc = p_goc["name"]
    ten_goc_hien = _ten_cung(ten_goc, viet)
    cung_ma = _CUNG_SLUG.get(ten_goc, "menh")
    # Chương Luận giải nói về cùng mảng đời — MỘT bảng với Bản đồ 12 cung (`tuvi_ban_do._chuong`, trẻ < 16: Phu Thê → quan hệ).
    chuong = tuvi_ban_do._chuong(cung_ma, not duoi_16)

    # Bảo vệ TUOI-16b: không mở phân tích trợ lực cho Phu Thê / Tử Nữ dưới 16 tuổi
    if duoi_16 and ten_goc in _CUNG_NGUOI_LON:
        return {
            "cung_xet": ten_goc_hien,
            "cung_ma": cung_ma,
            "chuong": chuong,
            "chi_cung_xet": _ten_chi(p_goc["earthlyBranch"], viet),
            "an_duoi_16": True,
            "co_tin_hieu": False,
            "nam_xem": nam_xem,
            "tom_tat": kb["duoi_16"],
            "so_cap_du": 0,
            "so_cap_giap": 0,
            "so_don_tinh": 0,
            "tro_luc": [],
            "diem_tu_ganh": [],
            "kich_hoat_nam": [],
            "nhip_5_nam": [],
            "so_do": None,
            "can_cu": kb["can_cu_sach"],
            "school_id": kb["school_id"],
            "source_id": kb["source_id"],
            "trang_thai": kb["trang_thai"],
        }

    idx_goc = int(p_goc["index"])
    idx_tp = [idx_goc, (idx_goc + 4) % 12, (idx_goc + 8) % 12, (idx_goc + 6) % 12]
    p_trai = palaces[(idx_goc - 1) % 12]
    p_phai = palaces[(idx_goc + 1) % 12]
    tap_trai, _, _ = _tat_ca_sao_cung(p_trai)
    tap_phai, _, _ = _tat_ca_sao_cung(p_phai)
    _, _, sat_goc = _tat_ca_sao_cung(p_goc)

    sao_theo_cung: dict[int, set[str]] = {}
    sao_truc_tiep: dict[str, list[str]] = {}
    sao_co_ta_cung: dict[str, list[str]] = {}
    chi_tp = {palaces[i]["earthlyBranch"] for i in idx_tp}
    chi_giap = {p_trai["earthlyBranch"], p_phai["earthlyBranch"]}

    for idx in idx_tp:
        p = palaces[idx]
        tap, _, _ = _tat_ca_sao_cung(p)
        sao_theo_cung[idx] = tap
        nhan_p = _ten_cung(p["name"], viet)
        for s in tap:
            sao_truc_tiep.setdefault(s, [])
            if nhan_p not in sao_truc_tiep[s]:
                sao_truc_tiep[s].append(nhan_p)
            sao_co_ta_cung.setdefault(s, [])
            if nhan_p not in sao_co_ta_cung[s]:
                sao_co_ta_cung[s].append(nhan_p)

    # Mượn sao cung đối khi bản cung hoặc 2 cung tam hợp Vô Chính Diệu (quy ước mở rộng)
    cung_ta_cung_tap: dict[int, set[str]] = {}
    for idx in (idx_goc, (idx_goc + 4) % 12, (idx_goc + 8) % 12):
        p = palaces[idx]
        _, chinh, _ = _tat_ca_sao_cung(p)
        if not chinh:
            p_doi = palaces[(idx + 6) % 12]
            tap_doi, chinh_doi, _ = _tat_ca_sao_cung(p_doi)
            if chinh_doi:
                cung_ta_cung_tap[idx] = tap_doi
                nhan_muon = (
                    f"{p['name']} mượn {p_doi['name']}"
                    if viet else
                    f"{_ten_cung(p['name'], False)} borrows {_ten_cung(p_doi['name'], False)}"
                )
                for s in tap_doi:
                    sao_co_ta_cung.setdefault(s, [])
                    if nhan_muon not in sao_co_ta_cung[s]:
                        sao_co_ta_cung[s].append(nhan_muon)

    tro_luc: list[dict] = []
    diem_tu_ganh: list[dict] = []
    don_tinh_theo_ma: dict[str, str] = {}   # ma_cap -> "a" hoặc "b" (vế ĐANG CÓ bẩm sinh)
    cung_co_sao_don: dict[str, set[str]] = {}   # ma_cap -> các chi cung đang chứa sao bẩm sinh

    so_cap_du = 0
    so_cap_giap = 0

    for ma, nhom, tap_a, tap_b, dong_cung in _CAP_8:
        o_kb = kb["cap"][ma]
        if dong_cung:
            # Khớp 100% chuẩn tuvi_cach_cuc.py (Lộc–Mã giao trì: đồng cung trong Tam phương tứ chính)
            cung_du_tt = [idx for idx in idx_tp if (tap_a & sao_theo_cung[idx]) and (tap_b & sao_theo_cung[idx])]
            du_tt = bool(cung_du_tt)
            # Kiểm tra thêm khi mượn sao cung đối tạo đồng cung tại vị trí mượn
            cung_du_tc = [
                idx for idx, tap_m in cung_ta_cung_tap.items()
                if ((tap_a & (sao_theo_cung[idx] | tap_m)) and (tap_b & (sao_theo_cung[idx] | tap_m)))
            ]
            du_tc = bool(cung_du_tc) and not du_tt
        else:
            du_tt = bool((tap_a & set(sao_truc_tiep)) and (tap_b & set(sao_truc_tiep)))
            du_tc = bool((tap_a & set(sao_co_ta_cung)) and (tap_b & set(sao_co_ta_cung))) and not du_tt

        giap_ab = bool((tap_a & tap_trai) and (tap_b & tap_phai))
        giap_ba = bool((tap_b & tap_trai) and (tap_a & tap_phai))
        du_giap = (giap_ab or giap_ba) and not du_tt

        a_tc = sorted(s for s in tap_a if s in sao_co_ta_cung)
        b_tc = sorted(s for s in tap_b if s in sao_co_ta_cung)

        if du_tt or du_giap or du_tc:
            so_cap_du += 1
            if du_giap:
                so_cap_giap += 1
                trang_thai = "giap_cung"
                s_trai = sorted((tap_a | tap_b) & tap_trai)
                s_phai = sorted((tap_a | tap_b) & tap_phai)
                vi_tri = [
                    f"{_ten_cung(p_trai['name'], viet)}: {', '.join(_ten_sao(s, viet) for s in s_trai)}",
                    f"{_ten_cung(p_phai['name'], viet)}: {', '.join(_ten_sao(s, viet) for s in s_phai)}",
                ]
                loi = o_kb["giap"]
            else:
                trang_thai = "truc_tiep" if du_tt else "mo_rong_ta_cung"
                vi_tri = [f"{_ten_sao(s, viet)} ({', '.join(sao_co_ta_cung[s])})" for s in a_tc + b_tc]
                loi = o_kb["du_doi"]

            tro_luc.append({
                "ma_mau": _ma_mau(cung_ma, ma, trang_thai),
                "phai": kb["school_id"],
                "ma": ma,
                "nhom": nhom,
                "ten_cap": o_kb["ten"],
                "nhan": o_kb["nhan_doi_song"],
                "trang_thai": trang_thai,
                "vi_tri": vi_tri,
                "loi": loi,
            })
        elif bool(a_tc) ^ bool(b_tc):
            # Chỉ có đúng 1 vế trong cặp -> Đơn tinh lẻ bóng
            ve_co = "a" if a_tc else "b"
            don_tinh_theo_ma[ma] = ve_co
            sao_co = a_tc or b_tc
            cung_co_sao_don[ma] = {
                palaces[idx]["earthlyBranch"]
                for idx in idx_tp
                if any(s in sao_theo_cung[idx] for s in sao_co)
            }
            loi = o_kb["don_tinh"]
            co_sat = bool(sat_goc)
            if co_sat:
                loi = f"{loi} {o_kb['canh_bao_sat']}"
            diem_tu_ganh.append({
                "ma_mau": _ma_mau(cung_ma, ma, "don_sat" if co_sat else "don"),
                "phai": kb["school_id"],
                "ma": ma,
                "nhom": nhom,
                "ten_cap": o_kb["ten"],
                "nhan": o_kb["nhan_doi_song"],
                "co_sat": co_sat,
                "vi_tri": [f"{_ten_sao(s, viet)} ({', '.join(sao_co_ta_cung[s])})" for s in sao_co],
                "loi": loi,
            })

    # Kích hoạt theo năm xem + Dải Nhịp 5 Năm (sao lưu ghép mảnh còn thiếu cho đơn tinh bẩm sinh)
    chi_sang_ten = {p["earthlyBranch"]: _ten_cung(p["name"], viet) for p in palaces}

    def _tinh_kich_hoat(sl_nam: dict | None, nam_n: int | None) -> list[dict]:
        if not sl_nam or not nam_n:
            return []
        sao_map = sl_nam.get("sao") or {}
        ra: list[dict] = []
        for ma_cap, phia_luu, khoa_luu, ten_luu_vi in _SAO_LUU_GHEP:
            ve_bam_sinh = don_tinh_theo_ma.get(ma_cap)
            if not ve_bam_sinh or ve_bam_sinh == phia_luu:
                continue
            chi_luu = sao_map.get(khoa_luu)
            if not chi_luu:
                continue
            if ma_cap == "loc_ma":
                hop_le = chi_luu in cung_co_sao_don.get(ma_cap, set())
            else:
                hop_le = (chi_luu in chi_tp) or (chi_luu in chi_giap)
            if not hop_le:
                continue
            ten_luu = _ten_sao(ten_luu_vi, viet)
            ra.append({
                "ma_mau": _ma_mau(cung_ma, ma_cap, "kich_hoat"),
                "phai": kb["school_id"],
                "ma": ma_cap,
                "ten_cap": kb["cap"][ma_cap]["ten"],
                "nhan": kb["cap"][ma_cap]["nhan_doi_song"],
                "sao_luu": ten_luu,
                "cung_luu": chi_sang_ten.get(chi_luu, chi_luu),
                "loi": kb["kich_hoat_nam"][ma_cap].format(nam=nam_n, sao_luu=ten_luu, cung=ten_goc_hien),
            })
        return ra

    kich_hoat_nam = _tinh_kich_hoat(sao_luu, nam_xem)
    nhip_5_nam: list[dict] = []
    if sao_luu_5_nam:
        for y in sorted(sao_luu_5_nam):
            kh_y = _tinh_kich_hoat(sao_luu_5_nam[y], y)
            nhip_5_nam.append({"nam": y, "kich_hoat": kh_y})
    elif nam_xem and sao_luu is not None:
        nhip_5_nam.append({"nam": nam_xem, "kich_hoat": kich_hoat_nam})

    # Dữ liệu sơ đồ Mạch Hội Cung (tọa độ cung thực: Giáp trái/phải, 2 Tam hợp, Xung chiếu)
    def _sao_noi_bat_tai(tap_sao: set[str], la_giap: bool = False) -> tuple[str, list[str]]:
        nhan_cap: list[str] = []
        loai = "nen"
        for m in tro_luc:
            if la_giap and m["trang_thai"] == "giap_cung":
                _, _, ta, tb, _ = next(x for x in _CAP_8 if x[0] == m["ma"])
                if (ta | tb) & tap_sao:
                    loai = "giap"
                    nhan_cap.append(m["nhan"])
            elif not la_giap and m["trang_thai"] != "giap_cung":
                _, _, ta, tb, _ = next(x for x in _CAP_8 if x[0] == m["ma"])
                if (ta | tb) & tap_sao:
                    loai = "du_doi"
                    nhan_cap.append(m["nhan"])
        if not nhan_cap and not la_giap:
            for m in diem_tu_ganh:
                _, _, ta, tb, _ = next(x for x in _CAP_8 if x[0] == m["ma"])
                if (ta | tb) & tap_sao:
                    loai = "don_le"
                    nhan_cap.append(m["nhan"])
        return loai, nhan_cap[:2]

    loai_trai, nhan_trai = _sao_noi_bat_tai(tap_trai, la_giap=True)
    loai_phai, nhan_phai = _sao_noi_bat_tai(tap_phai, la_giap=True)
    idx_th1, idx_th2, idx_xung = (idx_goc + 4) % 12, (idx_goc + 8) % 12, (idx_goc + 6) % 12
    loai_th1, nhan_th1 = _sao_noi_bat_tai(sao_theo_cung[idx_th1])
    loai_th2, nhan_th2 = _sao_noi_bat_tai(sao_theo_cung[idx_th2])
    loai_xung, nhan_xung = _sao_noi_bat_tai(sao_theo_cung[idx_xung])
    so_do = {
        "giap_trai": {"cung": _ten_cung(p_trai["name"], viet), "loai": loai_trai, "nhan": nhan_trai},
        "giap_phai": {"cung": _ten_cung(p_phai["name"], viet), "loai": loai_phai, "nhan": nhan_phai},
        "tam_hop": [
            {"cung": _ten_cung(palaces[idx_th1]["name"], viet), "loai": loai_th1, "nhan": nhan_th1},
            {"cung": _ten_cung(palaces[idx_th2]["name"], viet), "loai": loai_th2, "nhan": nhan_th2},
        ],
        "xung_chieu": {"cung": _ten_cung(palaces[idx_xung]["name"], viet), "loai": loai_xung, "nhan": nhan_xung},
    }

    # Chỉ hiển thị nổi bật: ưu tiên cặp cốt lõi lên trước; ẩn điểm tự gánh quá yếu nếu đã có nhiều trợ lực
    tro_luc.sort(key=lambda x: (0 if x["nhom"] == "cot_loi" else 1, 0 if x["trang_thai"] == "truc_tiep" else 1))
    diem_tu_ganh.sort(key=lambda x: (0 if x["nhom"] == "cot_loi" else 1, 0 if x["co_sat"] else 1))
    so_don = len(diem_tu_ganh)

    if so_cap_du >= 3:
        tom_tat = kb["tong_hop"]["noi_bat"].format(cung=ten_goc_hien, so_cap=so_cap_du)
    elif so_cap_du >= 1:
        tom_tat = kb["tong_hop"]["can_bang"].format(cung=ten_goc_hien, so_cap=so_cap_du)
    elif so_don >= 1:
        tom_tat = kb["tong_hop"]["tu_ganh"].format(cung=ten_goc_hien, so_don=so_don)
    else:
        tom_tat = kb["tong_hop"]["yen_tinh"].format(cung=ten_goc_hien)

    co_tin_hieu = bool(tro_luc or kich_hoat_nam or any(x["kich_hoat"] for x in nhip_5_nam) or any(x["nhom"] == "cot_loi" for x in diem_tu_ganh))

    return {
        "cung_xet": ten_goc_hien,
        "cung_ma": cung_ma,
        "chuong": chuong,
        "chi_cung_xet": _ten_chi(p_goc["earthlyBranch"], viet),
        "an_duoi_16": False,
        "co_tin_hieu": co_tin_hieu,
        "nam_xem": nam_xem,
        "tom_tat": tom_tat,
        "so_cap_du": so_cap_du,
        "so_cap_giap": so_cap_giap,
        "so_don_tinh": so_don,
        "tro_luc": tro_luc,
        "diem_tu_ganh": diem_tu_ganh[:3],
        "kich_hoat_nam": kich_hoat_nam,
        "nhip_5_nam": nhip_5_nam,
        "so_do": so_do,
        "can_cu": kb["can_cu_sach"],
        "school_id": kb["school_id"],
        "source_id": kb["source_id"],
        "trang_thai": kb["trang_thai"],
    }


def tinh_tuoi_duong(ngay_sinh: dt.date, hom_nay: dt.date | None = None) -> int:
    """Tuổi tròn theo sinh nhật (TUOI-16) tại `hom_nay` (mặc định hôm nay giờ Việt Nam)."""
    moc = hom_nay or config.hom_nay_vn()
    return moc.year - ngay_sinh.year - ((moc.month, moc.day) < (ngay_sinh.month, ngay_sinh.day))


# Thứ tự cung khi một sao lưu ghép mảnh cho nhiều cung cùng trục (cùng tam phương) — cung người ta hay hỏi trước.
_UU_TIEN_CUNG = ("Mệnh", "Quan Lộc", "Tài Bạch", "Phu Thê", "Thiên Di", "Điền Trạch", "Phúc Đức", "Tật Ách",
                 "Nô Bộc", "Tử Nữ", "Huynh Đệ", "Phụ Mẫu")


def kich_hoat_ca_nam(la: dict, sao_luu: dict | None, nam: int, *, duoi_16: bool = False) -> list[dict]:
    """Năm `nam`: những mảnh ghép sao lưu đi vào đúng chỗ còn thiếu, gộp theo (cặp sao, sao lưu); mỗi mục kèm danh sách
    cung được ghép (`cac_cung`, cung hay hỏi trước). Một bộ tính — gọi đúng `phan_tich_tro_luc_cung` cho từng cung.
    Trẻ chưa đủ 16 tuổi: bỏ Phu Thê / Tử Nữ (TUOI-16b). Dùng cho thẻ Hôm nay và lối ra từ trang khác."""
    gom: dict[tuple[str, str], dict] = {}
    ten_theo_thu_tu = sorted((p.get("name") for p in la.get("palaces") or [] if p.get("name")),
                             key=lambda t: _UU_TIEN_CUNG.index(t) if t in _UU_TIEN_CUNG else 99)
    for ten_cung in ten_theo_thu_tu:
        if duoi_16 and ten_cung in _CUNG_NGUOI_LON:
            continue
        kq = phan_tich_tro_luc_cung(la, ten_cung, sao_luu=sao_luu, nam_xem=nam, duoi_16=duoi_16)
        for kh in kq["kich_hoat_nam"]:
            muc = gom.setdefault((kh["ma"], kh["sao_luu"]), {**kh, "cac_cung": []})
            muc["cac_cung"].append({"cung": kq["cung_xet"], "cung_ma": kq["cung_ma"], "chuong": kq["chuong"]})
    return list(gom.values())

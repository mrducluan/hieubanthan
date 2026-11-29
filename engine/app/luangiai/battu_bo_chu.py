# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Đánh giá điều kiện tất định theo *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937).

Thuần, tất định, KHÔNG tính lại điểm thân vượng/nhược, KHÔNG đổi mức / hộp / `ma_mau` / cốt lõi.
Chỉ thêm tối đa 1 dòng căn cứ mỗi chương (tối đa 2 dòng toàn báo cáo) khi điều kiện rõ ràng khớp trên 4 trụ.
Song ngữ VI / EN giữ nguyên số dòng căn cứ (khung dữ kiện vi ↔ en khớp `test_dau_ra_en.py`)."""
from __future__ import annotations

from app import ngon_ngu
from app.calc.battu import CAN, CAN_NH, KHAC, SINH, TANG_CAN, thap_than
from app.kb import battu_bo_chu_kb as kb

_EN_DUOI = "editorial summary available in Vietnamese"

_NGU_HOP = {
    frozenset(("Giáp", "Kỷ")): "Thổ",
    frozenset(("Ất", "Canh")): "Kim",
    frozenset(("Bính", "Tân")): "Thủy",
    frozenset(("Đinh", "Nhâm")): "Mộc",
    frozenset(("Mậu", "Quý")): "Hỏa",
}
_TAM_HOP = {
    "Mộc": ("Hợi", "Mão", "Mùi"),
    "Hỏa": ("Dần", "Ngọ", "Tuất"),
    "Kim": ("Tỵ", "Dậu", "Sửu"),
    "Thủy": ("Thân", "Tý", "Thìn"),
}
_CHI_DONG = ("Hợi", "Tý", "Sửu")
_CHI_HA = ("Tỵ", "Ngọ", "Mùi")
_CHI_KHO = ("Tỵ", "Ngọ", "Mùi", "Tuất")
_LUC_XUNG = {
    frozenset(("Tý", "Ngọ")), frozenset(("Sửu", "Mùi")), frozenset(("Dần", "Thân")),
    frozenset(("Mão", "Dậu")), frozenset(("Thìn", "Tuất")), frozenset(("Tỵ", "Hợi")),
}
_LUC_HOP = {
    frozenset(("Tý", "Sửu")), frozenset(("Dần", "Hợi")), frozenset(("Mão", "Tuất")),
    frozenset(("Thìn", "Dậu")), frozenset(("Tỵ", "Thân")), frozenset(("Ngọ", "Mùi")),
}
_TEN_TRU = ("năm", "tháng", "ngày", "giờ")


def _nh(can: str) -> str:
    return CAN_NH[CAN.index(can)]


def _sinh_ra(h: str) -> str:
    return next(a for a, b in SINH.items() if b == h)


def _khac_toi(h: str) -> str:
    return next(a for a, b in KHAC.items() if b == h)


def _lay_tru(pt: dict) -> list[dict]:
    """Lấy 4 trụ [{can, chi} x 4] từ `pt` (battu_doi_song.phan_tich) hoặc trực tiếp từ dict `{"tru": ...}`."""
    if isinstance(pt.get("tru"), list) and len(pt["tru"]) == 4:
        return pt["tru"]
    ls = pt.get("ls") or {}
    if isinstance(ls.get("tru"), list) and len(ls["tru"]) == 4:
        return ls["tru"]
    # Format trụ trong battu_doi_song.phan_tich: ls có các khoá nam/thang/ngay/gio hoặc tu_tru
    tt = ls.get("tu_tru") or pt.get("tu_tru")
    if isinstance(tt, dict) and all(k in tt for k in ("nam", "thang", "ngay", "gio")):
        return [tt["nam"], tt["thang"], tt["ngay"], tt["gio"]]
    if all(k in ls for k in ("nam", "thang", "ngay", "gio")):
        return [ls["nam"], ls["thang"], ls["ngay"], ls["gio"]]
    return []


def _dong(ma: str, su_kien: str, mat: tuple[str, ...]) -> str:
    muc = kb.tra_quy_tac(ma)
    if not muc:
        return ""
    if not ngon_ngu.la_viet():
        return f"{kb.NHAN_BO_CHU_EN} — {muc['ten_en']} ({_EN_DUOI})"
    loi = [muc["nghia_doi_thuong"].strip()]
    if "tich_cuc" in mat:
        loi.append(muc["mat_tich_cuc"].strip())
    if "tieu_cuc" in mat:
        loi.append(muc["mat_tieu_cuc_can_chu_y"].strip())
    trang = (muc.get("sach_ghi") or {}).get("trang") or ""
    nguon_trang = f" ({trang})" if trang else ""
    return f"{kb.NHAN_BO_CHU}{nguon_trang} — {muc['ten']}: {su_kien}. " + " ".join(loi)


def phat_hien_quy_tac(tru: list[dict], than: str = "can_bang", ngoai_cach: dict | None = None) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """Phát hiện các quy tắc *Trích Thiên Tủy Bổ Chú* khớp trên 4 trụ.

    Trả danh sách `(ma_quy_tac, chuong, su_kien_vi, mat)` theo thứ tự ưu tiên độ đặc trưng.
    """
    if len(tru) != 4:
        return []
    cans = [t["can"] for t in tru]
    chis = [t["chi"] for t in tru]
    nc = cans[2]
    h_nc = _nh(nc)
    chi_thang = chis[1]
    nh_can = [_nh(c) for c in cans]
    nh_chi_bk = [_nh(TANG_CAN[z][0]) for z in chis]
    nh_tang_all = {_nh(c) for z in chis for c in TANG_CAN[z]}
    tt_can = [thap_than(nc, c) for c in cans]  # index 2 là Nhật chủ (Tỷ Kiên)
    tt_lo = [tt_can[i] for i in (0, 1, 3)]
    tt_chi_bk = [thap_than(nc, TANG_CAN[z][0]) for z in chis]

    h_quan = _khac_toi(h_nc)
    h_an = _sinh_ra(h_nc)
    h_tai = KHAC[h_nc]
    h_con = SINH[h_nc]

    ket_qua: list[tuple[str, str, str, tuple[str, ...]]] = []

    # 1. Tòng Sát khi Ấn bị hợp hoá & phương cục hội vượng (tr. 120 — ca Ngũ Đình Phương)
    co_tam_hop_sat = all(c in chis for c in _TAM_HOP.get(h_quan, ()))
    an_bi_hop_hoa_sat = any(
        _NGU_HOP.get(frozenset((cans[i], cans[j]))) == h_quan
        and (nh_can[i] == h_an or nh_can[j] == h_an)
        for i in range(4) for j in range(i + 1, 4)
        if i != 2 and j != 2 and abs(i - j) == 1
    )
    if (ngoai_cach and ngoai_cach.get("ma") == "tong_sat") or (co_tam_hop_sat and an_bi_hop_hoa_sat and h_quan in (nh_can[0], nh_can[1], nh_can[3])):
        ket_qua.append((
            "tong_sat_hop_an_hoa_vuong",
            "ngu_hanh",
            f"Địa chi hội cục hành {h_quan} mạnh và can Ấn bị hợp chuyển hướng theo thế vượng",
            ("tich_cuc", "tieu_cuc"),
        ))

    # 2. Kim Thủy Thương Quan gặp Hỏa điều hậu (tr. 177 — ca Hùng Học Bằng)
    if h_nc == "Kim" and chi_thang in _CHI_DONG:
        co_hoa_lo = "Hỏa" in (nh_can[0], nh_can[1], nh_can[3])
        if co_hoa_lo:
            ket_qua.append((
                "kim_thuy_thuong_quan_dieu_hau_thanh",
                "su_nghiep",
                f"Nhật chủ {nc} (Kim) sinh tháng {chi_thang} mùa Đông, Thiên Can lộ Hỏa điều hậu ấm cục",
                ("tich_cuc",),
            ))
        else:
            ket_qua.append((
                "kim_thuy_thuong_quan_dieu_hau_thanh",
                "su_nghiep",
                f"Nhật chủ {nc} (Kim) sinh tháng {chi_thang} mùa Đông, Thiên Can chưa lộ Hỏa sưởi ấm",
                ("tieu_cuc",),
            ))

    # 3. Thông Quan: Tài Ấn giao tranh lấy Quan Sát làm cầu nối (tr. 172–173 — ca Lý Kinh Hy)
    co_tai = any(x in ("Chính Tài", "Thiên Tài") for x in tt_lo) or tt_chi_bk[1] in ("Chính Tài", "Thiên Tài")
    co_an = any(x in ("Chính Ấn", "Thiên Ấn") for x in tt_lo)
    co_quan_lo = any(x in ("Chính Quan", "Thất Sát") for x in tt_lo)
    if co_tai and co_an and co_quan_lo:
        ket_qua.append((
            "thong_quan_tai_an_giao_tranh",
            "su_nghiep",
            "Tài tinh và Ấn tinh cùng hiện, có Quan Sát lộ trên Thiên Can làm cầu nối thông quan",
            ("tich_cuc",),
        ))

    # 4. Thông Quan: Quan Thương đối lập lấy Tài tinh hóa giải (tr. 173)
    co_chinh_quan = "Chính Quan" in tt_lo or tt_chi_bk[1] == "Chính Quan"
    co_thuong_quan = "Thương Quan" in tt_lo or tt_chi_bk[1] == "Thương Quan"
    co_tai_toan = co_tai or h_tai in nh_chi_bk
    if co_chinh_quan and co_thuong_quan:
        if co_tai_toan:
            ket_qua.append((
                "thong_quan_quan_thuong_dung_tai",
                "tien_bac",
                "Chính Quan và Thương Quan cùng hiện trên lá số, có Tài tinh đứng giữa dẫn truyền hóa giải",
                ("tich_cuc",),
            ))
        else:
            ket_qua.append((
                "thong_quan_quan_thuong_dung_tai",
                "tien_bac",
                "Chính Quan và Thương Quan cùng hiện trên lá số nhưng thiếu Tài tinh làm cầu nối",
                ("tieu_cuc",),
            ))

    # 5. Cơ Bán: Thiên Can ngũ hợp đứng cách vị (tr. 197 — ca Sử Lượng Tài)
    cap_cach_vi = []
    for i in range(4):
        for j in range(i + 2, 4):
            if _NGU_HOP.get(frozenset((cans[i], cans[j]))):
                cap_cach_vi.append((i, j))
    if cap_cach_vi:
        i0, j0 = cap_cach_vi[0]
        ket_qua.append((
            "co_ban_cach_vi_hop_bat_khu",
            "ngu_hanh",
            f"Can trụ {_TEN_TRU[i0]} ({cans[i0]}) và can trụ {_TEN_TRU[j0]} ({cans[j0]}) ngũ hợp nhưng đứng cách vị nên không triệt tiêu dụng lực của nhau",
            ("tich_cuc",),
        ))

    # 6. Hàn Noãn: Cục cực Đông (khí hàn nặng: Kim/Thủy + chi Đông) hoặc cực Hạ (Mộc/Hỏa + chi táo nhiệt) cần điều hậu (tr. 197–199)
    dem_han = sum(1 for h in nh_can if h in ("Kim", "Thủy")) + sum(1 for z in chis if z in _CHI_DONG or _nh(TANG_CAN[z][0]) in ("Kim", "Thủy"))
    dem_nhiet = sum(1 for h in nh_can if h in ("Mộc", "Hỏa")) + sum(1 for z in chis if z in _CHI_KHO or _nh(TANG_CAN[z][0]) in ("Mộc", "Hỏa"))
    if chi_thang in _CHI_DONG and h_nc != "Kim" and dem_han >= 4:
        co_hoa = "Hỏa" in nh_can or "Hỏa" in nh_tang_all
        ket_qua.append((
            "han_noan_dieu_hau_vi_cap",
            "suc_khoe",
            f"Sinh tháng {chi_thang} mùa Đông khí hàn nặng" + (", trong tứ trụ có Hỏa dương điều hậu" if co_hoa else ", trong tứ trụ thiếu Hỏa ấm điều hậu"),
            ("tich_cuc",) if co_hoa else ("tieu_cuc",),
        ))
    elif chi_thang in _CHI_HA and dem_nhiet >= 4:
        co_thuy = "Thủy" in nh_can or "Thủy" in nh_tang_all
        ket_qua.append((
            "han_noan_dieu_hau_vi_cap",
            "suc_khoe",
            f"Sinh tháng {chi_thang} mùa Hạ khí nhiệt nặng" + (", trong tứ trụ có Thủy nhuận điều hậu" if co_thuy else ", trong tứ trụ thiếu Thủy làm dịu"),
            ("tich_cuc",) if co_thuy else ("tieu_cuc",),
        ))

    # 7. Nguyên Lưu: Khởi nguồn từ trụ Năm, chảy liên tiếp 4 hành và hội tụ về Nhật chủ (tr. 169–171 — ca Dương Tăng Tân)
    tap_hanh = set(nh_can) | set(nh_chi_bk)
    chuoi_dai = None
    hanh_nam = {nh_can[0], nh_chi_bk[0]}
    for h0 in hanh_nam:
        c1, c2, c3 = SINH[h0], SINH[SINH[h0]], SINH[SINH[SINH[h0]]]
        if {h0, c1, c2, c3} <= tap_hanh and h_nc == c3 and c1 in (nh_can[0], nh_chi_bk[1], nh_can[1]):
            chuoi_dai = (h0, c1, c2, c3)
            break
    if chuoi_dai:
        ket_qua.append((
            "ngu_hanh_nguyen_luu_thuan_sinh",
            "tong_quan",
            f"Bốn trụ khởi nguồn từ trụ năm, hình thành mạch tương sinh liên tiếp {' → '.join(chuoi_dai)} dẫn về Nhật chủ",
            ("tich_cuc",),
        ))

    # 8. Tứ Trụ Hỗ Hoán / Tam Kỳ đắc lộc (Thực + Tài + Quan cùng có gốc bản khí trong 4 chi — tr. 204, ca Tống Tử Văn)
    if {h_con, h_tai, h_quan} <= set(nh_chi_bk):
        ket_qua.append((
            "tu_tru_ho_hoan_quy_khi",
            "tien_bac",
            "Thực Thương, Tài tinh và Quan Sát đều có gốc bản khí vững trong bốn Địa Chi, hỗ trợ qua lại",
            ("tich_cuc",),
        ))

    # 9. Táo Thấp: Nhật chủ Thổ sinh mùa khô nóng hoặc lạnh ẩm (tr. 199–201)
    if h_nc == "Thổ" and (chi_thang in _CHI_KHO or chi_thang in _CHI_DONG):
        if chi_thang in _CHI_KHO:
            co_nhuan = "Thủy" in tap_hanh
            ket_qua.append((
                "tao_thap_can_bang_tho_khi",
                "ngu_hanh",
                f"Nhật chủ {nc} (Thổ) sinh tháng {chi_thang} thiên khô" + (", có Thủy nhuận điều tiết" if co_nhuan else ", thiếu Thủy thấm nhuận"),
                ("tich_cuc",) if co_nhuan else ("tieu_cuc",),
            ))
        else:
            co_am = "Hỏa" in tap_hanh
            ket_qua.append((
                "tao_thap_can_bang_tho_khi",
                "ngu_hanh",
                f"Nhật chủ {nc} (Thổ) sinh tháng {chi_thang} thiên lạnh ẩm" + (", có Hỏa ấm cân bằng" if co_am else ", thiếu Hỏa sưởi khô"),
                ("tich_cuc",) if co_am else ("tieu_cuc",),
            ))

    # 10. Luận Địa Chi: Địa Chi kề vị lục xung (tr. 25 — ca Hòa Thân, Càn Long)
    xung_ke = [(i, i + 1) for i in range(3) if frozenset((chis[i], chis[i + 1])) in _LUC_XUNG]
    if xung_ke:
        i0, j0 = xung_ke[0]
        ket_qua.append((
            "can_khac_nhe_chi_xung_nang",
            "van_han",
            f"Địa Chi trụ {_TEN_TRU[i0]} ({chis[i0]}) và trụ {_TEN_TRU[j0]} ({chis[j0]}) đứng kề nhau tạo thế lục xung",
            ("tieu_cuc",),
        ))

    # 11. Tổng Luận Can Chi: Tứ trụ thuần dương hoặc thuần âm (tr. 48 — ca Viên Thế Khải)
    cuc_tinh = {CAN.index(c) % 2 for c in cans}
    if len(cuc_tinh) == 1:
        loai = "thuần dương" if 0 in cuc_tinh else "thuần âm"
        ket_qua.append((
            "thuan_am_thuan_duong_xet_phoi_hop",
            "tong_quan",
            f"Cả bốn trụ đều mang tính {loai}, cần xét cân bằng ngũ hành và nhịp vận thay vì kết luận một chiều",
            ("tich_cuc", "tieu_cuc"),
        ))

    return ket_qua


def _tach_can_chi(cung: str | tuple[str, str] | None) -> tuple[str, str] | None:
    if not cung:
        return None
    if isinstance(cung, (tuple, list)) and len(cung) == 2:
        return str(cung[0]), str(cung[1])
    parts = str(cung).strip().split()
    if len(parts) == 2:
        return parts[0], parts[1]
    return None


def phat_hien_tue_van(
    tru: list[dict],
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """Phát hiện tương tác Tuế Vận động theo thiên *Tuế Vận* (Quyển 3, tr. 223–225):
    - Đại vận lục hợp giúp giải thế lục xung kề vị sẵn có trong nguyên cục (`van_han`).
    - Lưu niên năm xem lục xung trực tiếp với trụ Tháng hoặc trụ Ngày (`nam_nay`).
    """
    if len(tru) != 4:
        return []
    chis = [t["chi"] for t in tru]
    dv = _tach_can_chi(dai_van_cung)
    ln = _tach_can_chi(luu_nien_cc)
    ket: list[tuple[str, str, str, tuple[str, ...]]] = []

    # 1. Đại vận giải xung kề vị của nguyên cục (tr. 223–225)
    if dv:
        dv_can, dv_chi = dv
        xung_ke = [(i, i + 1) for i in range(3) if frozenset((chis[i], chis[i + 1])) in _LUC_XUNG]
        for i0, j0 in xung_ke:
            hop_voi = [chis[k] for k in (i0, j0) if frozenset((dv_chi, chis[k])) in _LUC_HOP]
            if hop_voi:
                ket.append((
                    "tue_van_dai_van_giai_xung_hoa_hop",
                    "van_han",
                    f"Nguyên cục có cặp {chis[i0]}–{chis[j0]} xung kề nhau, nhưng đại vận {dv_can} {dv_chi} mang chi {dv_chi} lục hợp với {hop_voi[0]} giúp làm dịu thế xung",
                    ("tich_cuc",),
                ))
                break

    # 2. Lưu niên chiến xung trụ Tháng (công việc) hoặc trụ Ngày (bản thân/gia đạo)
    if ln:
        ln_can, ln_chi = ln
        bi_xung = []
        if frozenset((ln_chi, chis[1])) in _LUC_XUNG:
            bi_xung.append(f"trụ tháng ({chis[1]})")
        if frozenset((ln_chi, chis[2])) in _LUC_XUNG:
            bi_xung.append(f"trụ ngày ({chis[2]})")
        if bi_xung:
            dv_hoa = bool(dv and frozenset((dv[1], ln_chi)) in _LUC_HOP)
            if dv_hoa:
                ket.append((
                    "tue_van_luu_nien_chien_xung_goc",
                    "nam_nay",
                    f"Lưu niên {ln_can} {ln_chi} xung vào {' và '.join(bi_xung)}, nhưng đại vận {dv[0]} {dv[1]} lục hợp với lưu niên giúp giảm va chạm",
                    ("tich_cuc", "tieu_cuc"),
                ))
            else:
                ket.append((
                    "tue_van_luu_nien_chien_xung_goc",
                    "nam_nay",
                    f"Lưu niên {ln_can} {ln_chi} xung trực tiếp vào {' và '.join(bi_xung)}, cần chủ động giữ biên an toàn khi thay đổi kế hoạch",
                    ("tieu_cuc",),
                ))

    return ket


def battu_dong(
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
) -> dict[str, list[str]]:
    """Sinh `{ma_chuong: [dong_can_cu]}` cho báo cáo Bát tự từ `pt` (tối đa 1 dòng/chương, tối đa `gioi_han` dòng).
    Ưu tiên chèn tối đa 1 dòng Tuế Vận động (nếu khớp năm/đại vận) + các dòng nguyên cục nổi bật."""
    tru = _lay_tru(pt)
    if len(tru) != 4:
        return {}
    ket_dong = phat_hien_tue_van(tru, dai_van_cung=dai_van_cung, luu_nien_cc=luu_nien_cc)
    ket_tinh = phat_hien_quy_tac(tru, than=pt.get("than", "can_bang"), ngoai_cach=pt.get("ngoai_cach"))
    ket = ket_dong + ket_tinh
    ra: dict[str, list[str]] = {}
    dem = 0
    for ma, ch, sk, mat in ket:
        if ch in ra:
            continue
        dong = _dong(ma, sk, mat)
        if not dong:
            continue
        ra[ch] = [dong]
        dem += 1
        if dem >= gioi_han:
            break
    return ra


def ap_battu(
    ds: list[dict],
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
) -> None:
    """Nối dòng căn cứ *Trích Thiên Tủy Bổ Chú* vào cuối `can_cu` của các chương khớp điều kiện."""
    dong = battu_dong(pt, gioi_han=gioi_han, dai_van_cung=dai_van_cung, luu_nien_cc=luu_nien_cc)
    for c in ds:
        if c["ma"] in dong:
            c["can_cu"] = list(c.get("can_cu") or []) + dong[c["ma"]]

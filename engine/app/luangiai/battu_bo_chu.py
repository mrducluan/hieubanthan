# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Đánh giá điều kiện tất định theo *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- Không đổi `muc` / `hop` / `ma_mau` / `cot_loi`.
- Điều kiện siết sát cổ án sách để mỗi luật đạt tỷ lệ kích hoạt chọn lọc (≤10% trên 1.000 lá).
- Tuế Vận động chỉ nêu trụ bị chạm và đọc mức thật từ chương/năm (`dong_nam_cua`), tuyệt đối không nói ngược mức thuận (BD-1b).
- Lời VI & EN đều đọc qua `nap.doc` + bản phủ `kb/data/en/battu_trich_thien_tuy_bo_chu.json`."""
from __future__ import annotations

from app import ngon_ngu
from app.calc.battu import CAN, CAN_NH, KHAC, SINH, TANG_CAN, thap_than
from app.kb import battu_bo_chu_kb as kb
from app.luangiai import can_cu_sach as ccs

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
_CHI_THUY_DONG = ("Hợi", "Tý")  # Tháng Sửu bản khí Kỷ Thổ là Ấn của Kim, không phải Kim Thủy Thương Quan
_CHI_HA = ("Tỵ", "Ngọ", "Mùi")
_CHI_KHO_THO = ("Ngọ", "Mùi", "Tuất")
_LUC_XUNG = {
    frozenset(("Tý", "Ngọ")), frozenset(("Sửu", "Mùi")), frozenset(("Dần", "Thân")),
    frozenset(("Mão", "Dậu")), frozenset(("Thìn", "Tuất")), frozenset(("Tỵ", "Hợi")),
}
_LUC_HOP = {
    frozenset(("Tý", "Sửu")), frozenset(("Dần", "Hợi")), frozenset(("Mão", "Tuất")),
    frozenset(("Thìn", "Dậu")), frozenset(("Tỵ", "Thân")), frozenset(("Ngọ", "Mùi")),
}
_TEN_TRU = ("năm", "tháng", "ngày", "giờ")
_TEN_TRU_EN = ("year", "month", "day", "hour")
_HANH_EN = {"Mộc": "Wood", "Hỏa": "Fire", "Thổ": "Earth", "Kim": "Metal", "Thủy": "Water"}


def _nh(can: str) -> str:
    return CAN_NH[CAN.index(can)]


def _sinh_ra(h: str) -> str:
    return next(a for a, b in SINH.items() if b == h)


def _khac_toi(h: str) -> str:
    return next(a for a, b in KHAC.items() if b == h)


def _lay_tru(pt: dict) -> list[dict]:
    if isinstance(pt.get("tru"), list) and len(pt["tru"]) == 4:
        return pt["tru"]
    ls = pt.get("ls") or {}
    if isinstance(ls.get("tru"), list) and len(ls["tru"]) == 4:
        return ls["tru"]
    tt = ls.get("tu_tru") or pt.get("tu_tru")
    if isinstance(tt, dict) and all(k in tt for k in ("nam", "thang", "ngay", "gio")):
        return [tt["nam"], tt["thang"], tt["ngay"], tt["gio"]]
    if all(k in ls for k in ("nam", "thang", "ngay", "gio")):
        return [ls["nam"], ls["thang"], ls["ngay"], ls["gio"]]
    return []


def phat_hien_quy_tac(
    tru: list[dict],
    than: str = "can_bang",
    ngoai_cach: dict | None = None,
) -> list[ccs.SuKienSach]:
    """Phát hiện các quy tắc *Trích Thiên Tủy Bổ Chú* khớp chặt trên 4 trụ (mỗi luật ≤10% trên 1.000 lá)."""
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
    tt_can = [thap_than(nc, c) for c in cans]
    tt_lo = [tt_can[i] for i in (0, 1, 3)]
    tt_chi_bk = [thap_than(nc, TANG_CAN[z][0]) for z in chis]

    h_quan = _khac_toi(h_nc)
    h_an = _sinh_ra(h_nc)
    h_tai = KHAC[h_nc]
    h_con = SINH[h_nc]

    ket_qua: list[ccs.SuKienSach] = []

    # 1. Tòng Sát (tr. 120): khớp ngoại cách Tòng Sát, hoặc tam hợp Quan Sát + Ấn bị hợp hóa Sát (ca Ngũ Đình Phương), hoặc Nhật chủ nhược vô căn + Quan Sát hội vượng (>=3 vị trí)
    co_tam_hop_sat = all(c in chis for c in _TAM_HOP.get(h_quan, ()))
    an_bi_hop_hoa_sat = any(
        _NGU_HOP.get(frozenset((cans[i], cans[j]))) == h_quan
        and (nh_can[i] == h_an or nh_can[j] == h_an)
        for i in range(4) for j in range(i + 1, 4)
        if i != 2 and j != 2 and abs(i - j) == 1
    )
    dem_quan = sum(1 for h in (nh_can[0], nh_can[1], nh_can[3]) if h == h_quan) + sum(1 for h in nh_chi_bk if h == h_quan)
    vo_can_ho_tro = all(h not in (h_nc, h_an) for h in nh_chi_bk)
    if (
        (ngoai_cach and ngoai_cach.get("ma") == "tong_sat")
        or (co_tam_hop_sat and an_bi_hop_hoa_sat and h_quan in (nh_can[0], nh_can[1], nh_can[3]))
        or (than == "nhuoc" and vo_can_ho_tro and (co_tam_hop_sat or dem_quan >= 3))
    ):
        ket_qua.append(ccs.SuKienSach(
            ma="tong_sat_hop_an_hoa_vuong",
            chuong="ngu_hanh",
            su_kien_vi=f"Thế cục quy về hành {h_quan} mạnh trong khi Nhật chủ thiếu gốc bản khí nâng đỡ",
            su_kien_en=f"The chart concentrates heavily in {_HANH_EN[h_quan]} while the Day Master lacks primary branch roots",
            mat=("tich_cuc", "tieu_cuc"),
        ))

    # 2. Kim Thủy Thương Quan gặp Hỏa điều hậu (tr. 177): CHỈ tháng Hợi hoặc Tý (tháng Sửu bản khí Kỷ Thổ là Ấn)
    if h_nc == "Kim" and chi_thang in _CHI_THUY_DONG:
        co_hoa_lo = "Hỏa" in (nh_can[0], nh_can[1], nh_can[3])
        ket_qua.append(ccs.SuKienSach(
            ma="kim_thuy_thuong_quan_dieu_hau_thanh",
            chuong="su_nghiep",
            su_kien_vi=(
                f"Nhật chủ {nc} (Kim) sinh tháng {chi_thang}, Thiên Can lộ Hỏa điều hậu"
                if co_hoa_lo
                else f"Nhật chủ {nc} (Kim) sinh tháng {chi_thang}, Thiên Can chưa lộ Hỏa điều hậu"
            ),
            su_kien_en=(
                "Metal Day Master born in a winter Water month with Fire visible on the stems"
                if co_hoa_lo
                else "Metal Day Master born in a winter Water month without visible Fire on the stems"
            ),
            mat=("tich_cuc",) if co_hoa_lo else ("tieu_cuc",),
        ))

    # 3. Thông Quan: Tài Ấn giao tranh có Quan Sát lộ làm cầu nối (tr. 172–173)
    co_tai = any(x in ("Chính Tài", "Thiên Tài") for x in tt_lo) or tt_chi_bk[1] in ("Chính Tài", "Thiên Tài")
    co_an = any(x in ("Chính Ấn", "Thiên Ấn") for x in tt_lo)
    co_quan_lo = any(x in ("Chính Quan", "Thất Sát") for x in tt_lo)
    if co_tai and co_an and co_quan_lo:
        ket_qua.append(ccs.SuKienSach(
            ma="thong_quan_tai_an_giao_tranh",
            chuong="su_nghiep",
            su_kien_vi="Tài tinh và Ấn tinh cùng hiện, có Quan Sát lộ trên Thiên Can làm cầu nối thông quan",
            su_kien_en="Wealth and Seal both appear, bridged by visible Officer on the Heavenly Stems",
            mat=("tich_cuc",),
        ))

    # 4. Thông Quan: Quan Thương đối lập lấy Tài tinh hóa giải (tr. 173)
    co_chinh_quan = "Chính Quan" in tt_lo or tt_chi_bk[1] == "Chính Quan"
    co_thuong_quan = "Thương Quan" in tt_lo or tt_chi_bk[1] == "Thương Quan"
    co_tai_toan = co_tai or h_tai in nh_chi_bk
    if co_chinh_quan and co_thuong_quan:
        ket_qua.append(ccs.SuKienSach(
            ma="thong_quan_quan_thuong_dung_tai",
            chuong="tien_bac",
            su_kien_vi=(
                "Chính Quan và Thương Quan cùng hiện, có Tài tinh đứng giữa dẫn truyền"
                if co_tai_toan
                else "Chính Quan và Thương Quan cùng hiện nhưng thiếu Tài tinh làm cầu nối"
            ),
            su_kien_en=(
                "Direct Officer and Hurting Officer both appear with Wealth mediating between them"
                if co_tai_toan
                else "Direct Officer and Hurting Officer both appear without Wealth mediating between them"
            ),
            mat=("tich_cuc",) if co_tai_toan else ("tieu_cuc",),
        ))

    # 5. Chân Giả Thần (tr. 184–186): can tháng lộ đúng bản khí Nguyệt lệnh (đắc lệnh chân thần) và có thêm gốc ở chi khác
    h_lenh = nh_chi_bk[1]
    if nh_can[1] == h_lenh and h_lenh in (nh_chi_bk[0], nh_chi_bk[2], nh_chi_bk[3]) and h_lenh != h_nc:
        ket_qua.append(ccs.SuKienSach(
            ma="chan_gia_than_am_tam",
            chuong="ngu_hanh",
            su_kien_vi=f"Can tháng ({cans[1]}) lộ đúng hành {h_lenh} đương lệnh của tháng {chi_thang} và có gốc vững",
            su_kien_en=f"Month stem exposes the seasonal {_HANH_EN[h_lenh]} element with an additional branch root",
            mat=("tich_cuc",),
        ))

    # 6. Cơ Bán (tr. 197 — ca Sử Lượng Tài): can trụ Tháng ngũ hợp can trụ Giờ (cách Nhật chủ ở giữa)
    hoa_13 = _NGU_HOP.get(frozenset((cans[1], cans[3])))
    if hoa_13 and hoa_13 != h_nc:
        ket_qua.append(ccs.SuKienSach(
            ma="co_ban_cach_vi_hop_bat_khu",
            chuong="ngu_hanh",
            su_kien_vi=f"Can trụ tháng ({cans[1]}) và can trụ giờ ({cans[3]}) ngũ hợp nhưng đứng cách Nhật chủ ({cans[2]})",
            su_kien_en="Month and hour stems form a distant combination separated by the Day Master",
            mat=("tich_cuc",),
        ))

    # 7. Hàn Noãn (tr. 197–199 — ca Hàn Noãn nữ tạo, Ngũ Triều Khu): cục cực Đông hoặc cực Hạ (đếm >=6, hoặc >=5 khi Nhật chủ thuộc hành nhạy nhiệt)
    dem_han = sum(1 for h in nh_can if h in ("Kim", "Thủy")) + sum(1 for z in chis if z in _CHI_DONG or _nh(TANG_CAN[z][0]) in ("Kim", "Thủy"))
    dem_nhiet = sum(1 for h in nh_can if h in ("Mộc", "Hỏa")) + sum(1 for z in chis if z in _CHI_HA or _nh(TANG_CAN[z][0]) in ("Mộc", "Hỏa"))
    if chi_thang in _CHI_DONG and h_nc != "Kim" and (dem_han >= 6 or (dem_han >= 5 and h_nc in ("Thủy", "Mộc"))):
        co_hoa = "Hỏa" in nh_can or "Hỏa" in nh_tang_all
        ket_qua.append(ccs.SuKienSach(
            ma="han_noan_dieu_hau_vi_cap",
            chuong="suc_khoe",
            su_kien_vi=f"Sinh tháng {chi_thang} mùa Đông khí hàn nặng" + (", có Hỏa dương điều hậu" if co_hoa else ", thiếu Hỏa điều hậu"),
            su_kien_en="Born in a deep winter month with heavy cold qi" + (" balanced by Fire" if co_hoa else " lacking Fire for warmth"),
            mat=("tich_cuc",) if co_hoa else ("tieu_cuc",),
        ))
    elif (chi_thang in _CHI_HA and dem_nhiet >= 6) or (chi_thang == "Ngọ" and dem_nhiet >= 4 and h_nc in ("Thủy", "Kim")):
        co_thuy = "Thủy" in nh_can or "Thủy" in nh_tang_all
        ket_qua.append(ccs.SuKienSach(
            ma="han_noan_dieu_hau_vi_cap",
            chuong="suc_khoe",
            su_kien_vi=f"Sinh tháng {chi_thang} mùa Hạ khí nhiệt nặng" + (", có Thủy nhuận làm dịu" if co_thuy else ", thiếu Thủy làm dịu"),
            su_kien_en="Born in a peak summer month with heavy heat qi" + (" eased by Water" if co_thuy else " lacking Water for cooling"),
            mat=("tich_cuc",) if co_thuy else ("tieu_cuc",),
        ))

    # 8. Nguyên Lưu (tr. 169–171 — ca Dương Tăng Tân): khởi từ trụ Năm chảy liên tiếp 4 hành dẫn về Nhật chủ
    tap_hanh = set(nh_can) | set(nh_chi_bk)
    for h0 in {nh_can[0], nh_chi_bk[0]}:
        c1, c2, c3 = SINH[h0], SINH[SINH[h0]], SINH[SINH[SINH[h0]]]
        if (
            h_nc == c3
            and nh_can[0] != h_nc
            and c1 in (nh_can[0], nh_chi_bk[1], nh_can[1])
            and c2 in (nh_can[1], nh_chi_bk[1], nh_chi_bk[2], nh_can[3], nh_chi_bk[3])
            and {h0, c1, c2, c3} <= tap_hanh
        ):
            ket_qua.append(ccs.SuKienSach(
                ma="ngu_hanh_nguyen_luu_thuan_sinh",
                chuong="tong_quan",
                su_kien_vi=f"Mạch ngũ hành tương sinh liên tiếp {' → '.join((h0, c1, c2, c3))} dẫn từ trụ năm qua trụ tháng về Nhật chủ",
                su_kien_en=f"Continuous four-element flow {' -> '.join(_HANH_EN[x] for x in (h0, c1, c2, c3))} runs from year through month to Day Master",
                mat=("tich_cuc",),
            ))
            break

    # 9. Tứ Trụ Hỗ Hoán (tr. 204 — ca Tống Tử Văn): Thực + Tài + Quan cùng có gốc bản khí trong 4 chi VÀ có ≥2 Thiên Can thuộc bộ này
    if {h_con, h_tai, h_quan} <= set(nh_chi_bk) and sum(1 for h in (nh_can[0], nh_can[1], nh_can[3]) if h in (h_con, h_tai, h_quan)) >= 2:
        ket_qua.append(ccs.SuKienSach(
            ma="tu_tru_ho_hoan_quy_khi",
            chuong="tien_bac",
            su_kien_vi="Thực Thương, Tài tinh và Quan Sát đều có gốc bản khí trong bốn Địa Chi và lộ khí trên Thiên Can",
            su_kien_en="Output, Wealth, and Officer hold primary branch roots with visible stem support",
            mat=("tich_cuc",),
        ))

    # 10. Táo Thấp (tr. 199–201): siết chặt — chỉ Nhật chủ Thổ sinh tháng khô (Ngọ/Mùi/Tuất) thiếu Thủy hoặc tháng đông thiếu Hỏa
    if h_nc == "Thổ":
        if chi_thang in _CHI_KHO_THO and "Thủy" not in tap_hanh:
            ket_qua.append(ccs.SuKienSach(
                ma="tao_thap_can_bang_tho_khi",
                chuong="ngu_hanh",
                su_kien_vi=f"Nhật chủ {nc} (Thổ) sinh tháng {chi_thang} thiên khô, thiếu Thủy thấm nhuận",
                su_kien_en="Earth Day Master born in a dry month without Water to moderate dryness",
                mat=("tieu_cuc",),
            ))
        elif chi_thang in _CHI_DONG and "Hỏa" not in tap_hanh:
            ket_qua.append(ccs.SuKienSach(
                ma="tao_thap_can_bang_tho_khi",
                chuong="ngu_hanh",
                su_kien_vi=f"Nhật chủ {nc} (Thổ) sinh tháng {chi_thang} thiên lạnh ẩm, thiếu Hỏa sưởi ấm",
                su_kien_en="Earth Day Master born in a damp winter month without Fire to warm it",
                mat=("tieu_cuc",),
            ))

    # 11. Địa Chi Lục Xung nặng (tr. 25 — ca Hòa Thân, Càn Long): ≥2 cặp xung kề hoặc xung kề Tứ Chính (Tý–Ngọ/Mão–Dậu) chạm trụ Ngày
    xung_ke = [(i, i + 1) for i in range(3) if frozenset((chis[i], chis[i + 1])) in _LUC_XUNG]
    if len(xung_ke) >= 2 or ((2, 3) in xung_ke and chis[2] in ("Tý", "Ngọ", "Mão", "Dậu")):
        i0, j0 = (2, 3) if (2, 3) in xung_ke else xung_ke[0]
        ket_qua.append(ccs.SuKienSach(
            ma="can_khac_nhe_chi_xung_nang",
            chuong="van_han",
            su_kien_vi=f"Địa Chi trụ {_TEN_TRU[i0]} ({chis[i0]}) và trụ {_TEN_TRU[j0]} ({chis[j0]}) đứng kề tạo thế lục xung",
            su_kien_en=f"Adjacent {_TEN_TRU_EN[i0]} and {_TEN_TRU_EN[j0]} branches form a direct clash",
            mat=("tieu_cuc",),
        ))

    # 12. Thuần Dương / Thuần Âm (tr. 48 — ca Viên Thế Khải): cả 4 trụ thuần cực tính khi thân nghiêng vượng/nhược rõ
    cuc_tinh = {CAN.index(c) % 2 for c in cans}
    if len(cuc_tinh) == 1 and than in ("vuong", "nhuoc"):
        loai_vi = "thuần dương" if 0 in cuc_tinh else "thuần âm"
        loai_en = "all-Yang" if 0 in cuc_tinh else "all-Yin"
        ket_qua.append(ccs.SuKienSach(
            ma="thuan_am_thuan_duong_xet_phoi_hop",
            chuong="tong_quan",
            su_kien_vi=f"Cả bốn trụ đều mang tính {loai_vi} trên nền thân nghiêng lệch rõ",
            su_kien_en=f"All four pillars share {loai_en} polarity with a clear strength tilt",
            mat=("tich_cuc", "tieu_cuc"),
        ))

    return ket_qua


def _tach_can_chi(cung: str | tuple[str, str] | None) -> tuple[str, str] | None:
    if not cung:
        return None
    if isinstance(cung, (tuple, list)) and len(cung) == 2:
        return str(cung[0]), str(cung[1])
    parts = str(cung).strip().split()
    return (parts[0], parts[1]) if len(parts) == 2 else None


def phat_hien_tue_van(
    tru: list[dict],
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
    muc_nam: str | None = None,
    muc_vh: str | None = None,
) -> list[ccs.SuKienSach]:
    """Tương tác Tuế Vận (Quyển 3, tr. 223–225) tuân thủ BD-1b:
    - Chỉ nêu trụ nào bị chạm; sắc thái lời lấy theo mức thật của báo cáo (`muc_nam` / `muc_vh`), không tự suy "xung là xấu"."""
    if len(tru) != 4:
        return []
    chis = [t["chi"] for t in tru]
    dv = _tach_can_chi(dai_van_cung)
    ln = _tach_can_chi(luu_nien_cc)
    ket: list[ccs.SuKienSach] = []

    if dv and frozenset((chis[1], chis[2])) in _LUC_XUNG:
        dv_can, dv_chi = dv
        hop_voi = [chis[k] for k in (1, 2) if frozenset((dv_chi, chis[k])) in _LUC_HOP]
        if hop_voi:
            ket.append(ccs.SuKienSach(
                ma="tue_van_dai_van_giai_xung_hoa_hop",
                chuong="van_han",
                su_kien_vi=f"Đại vận {dv_can} {dv_chi} mang chi {dv_chi} lục hợp với {hop_voi[0]}, làm dịu thế xung trụ tháng–ngày",
                su_kien_en="The current ten-year cycle branch harmonizes one side of the natal month-day clash",
                mat=("tich_cuc",),
                muc_tham_chieu=muc_vh,
            ))

    if ln:
        ln_can, ln_chi = ln
        bi_xung_vi, bi_xung_en = [], []
        if frozenset((ln_chi, chis[1])) in _LUC_XUNG:
            bi_xung_vi.append(f"trụ tháng ({chis[1]})")
            bi_xung_en.append("month branch")
        if frozenset((ln_chi, chis[2])) in _LUC_XUNG:
            bi_xung_vi.append(f"trụ ngày ({chis[2]})")
            bi_xung_en.append("day branch")
        if bi_xung_vi:
            dv_hoa = bool(dv and frozenset((dv[1], ln_chi)) in _LUC_HOP)
            if dv_hoa:
                sk_vi = f"Lưu niên {ln_can} {ln_chi} chạm lục xung với {' và '.join(bi_xung_vi)}, đồng thời có đại vận {dv[0]} {dv[1]} lục hợp điều tiết"
                sk_en = f"The annual branch clashes the {' and '.join(bi_xung_en)}, moderated by a harmonizing decade branch"
                mat_goc: tuple[str, ...] = ("tich_cuc",)
            else:
                sk_vi = f"Lưu niên {ln_can} {ln_chi} chạm lục xung với {' và '.join(bi_xung_vi)}"
                sk_en = f"The annual branch forms a direct clash with the {' and '.join(bi_xung_en)}"
                mat_goc = ("tieu_cuc",) if muc_nam in ("can_chu_dong", "cham") else ()
            ket.append(ccs.SuKienSach(
                ma="tue_van_luu_nien_chien_xung_goc",
                chuong="nam_nay",
                su_kien_vi=sk_vi,
                su_kien_en=sk_en,
                mat=mat_goc,
                muc_tham_chieu=muc_nam,
            ))

    return ket


def battu_dong(
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
    muc_chuong: dict[str, str | None] | None = None,
) -> dict[str, list[str]]:
    tru = _lay_tru(pt)
    if len(tru) != 4:
        return {}
    mc = muc_chuong or {}
    ket = phat_hien_tue_van(
        tru,
        dai_van_cung=dai_van_cung,
        luu_nien_cc=luu_nien_cc,
        muc_nam=mc.get("nam_nay"),
        muc_vh=mc.get("van_han"),
    ) + phat_hien_quy_tac(tru, than=pt.get("than", "can_bang"), ngoai_cach=pt.get("ngoai_cach"))

    def _tao(sk: ccs.SuKienSach) -> str:
        muc_kb = kb.tra_quy_tac(sk.ma)
        if not muc_kb:
            return ""
        la_vi = ngon_ngu.la_viet()
        nhan = kb.NHAN_BO_CHU if la_vi else kb.NHAN_BO_CHU_EN
        trang = (muc_kb.get("sach_ghi") or {}).get("trang") or ""
        return ccs.dinh_dang_dong(
            nhan,
            muc_kb,
            sk.su_kien_vi if la_vi else sk.su_kien_en,
            sk.mat,
            muc_tham_chieu=sk.muc_tham_chieu or mc.get(sk.chuong),
            trang=trang,
        )

    return ccs.ghep_theo_chuong(ket, _tao, gioi_han=gioi_han)


def ap_battu(
    ds: list[dict],
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
) -> None:
    mc = {c["ma"]: c.get("muc") for c in ds if isinstance(c, dict) and c.get("ma")}
    dong = battu_dong(pt, gioi_han=gioi_han, dai_van_cung=dai_van_cung, luu_nien_cc=luu_nien_cc, muc_chuong=mc)
    for c in ds:
        if c["ma"] in dong:
            c["can_cu"] = list(c.get("can_cu") or []) + dong[c["ma"]]

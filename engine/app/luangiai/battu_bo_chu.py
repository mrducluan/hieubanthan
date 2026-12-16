# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — Đánh giá điều kiện tất định theo *Trích Thiên Tủy Bổ Chú* (Từ Lạc Ngô, 1937).

Chuẩn hóa theo khuôn chung `can_cu_sach.py`:
- Không đổi `muc` / `hop` / `ma_mau` / `cot_loi`.
- Điều kiện siết sát cổ án sách để mỗi luật đạt tỷ lệ kích hoạt chọn lọc (≤10% trên 1.000 lá).
- Tuế Vận động chỉ nêu trụ bị chạm và đọc mức thật từ chương/năm (`dong_nam_cua`), tuyệt đối không nói ngược mức thuận (BD-1b).
- Lời VI & EN đều đọc qua `nap.doc` + bản phủ `kb/data/en/battu_trich_thien_tuy_bo_chu.json`."""
from __future__ import annotations

from app.calc.battu import CAN, CAN_NH, KHAC, LOC, SINH, TANG_CAN, thap_than
from app.kb import battu_bo_chu_kb as kb
from app.kb.loi import L
from app.kb.ten import ten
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
_MA_TRU = ("nam", "thang", "ngay", "gio")
_TEN_TRU = ("trụ năm", "trụ tháng", "trụ ngày", "trụ giờ")


def _c(x: str) -> str:
    return ten("can", x)


def _z(x: str) -> str:
    return ten("chi", x)


def _h(x: str) -> str:
    return ten("hanh", x)


def _tru(i: int) -> str:
    return L(f"ccs.bt.tru.{_MA_TRU[i]}", _TEN_TRU[i])


def _nh(can: str) -> str:
    return CAN_NH[CAN.index(can)]


def _sinh_ra(h: str) -> str:
    return next(a for a, b in SINH.items() if b == h)


def _khac_toi(h: str) -> str:
    return next(a for a, b in KHAC.items() if b == h)


def _chi_loc(hanh: str) -> set[str]:
    """Chi Lộc của một hành = chi Lộc của hai can thuộc hành ấy (bảng `calc.battu.LOC`; Thổ theo Mậu Kỷ: Tỵ, Ngọ)."""
    return {LOC[c] for c in CAN if _nh(c) == hanh}


def _moi_sao_mot_chi_loc(hanh: tuple[str, ...], chis: list[str]) -> bool:
    """Mỗi hành trong `hanh` có một chi Lộc RIÊNG trong bốn chi (ghép một – một, thử mọi cách xếp)."""
    from itertools import permutations  # noqa: PLC0415

    return any(all(chis[i] in _chi_loc(h) for h, i in zip(hanh, vt)) for vt in permutations(range(len(chis)), len(hanh)))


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

    def them(ma: str, chuong: str, su_kien: str, mat: tuple[str, ...]) -> None:
        ket_qua.append(ccs.SuKienSach(ma=ma, chuong=chuong, su_kien=su_kien, mat=mat))

    # 1. Tòng Sát (tr. 120): ngoại cách Tòng Sát, hoặc tam hợp Quan Sát + Ấn bị hợp hoá thành Sát (ca Ngũ Đình Phương)
    # Lưu ý: Thổ không có Tam Hợp trong `_TAM_HOP` → phải kiểm `bool(tam_hop_sat)` để tránh `all(()) == True` với nhật chủ Thủy.
    tam_hop_sat = _TAM_HOP.get(h_quan)
    co_tam_hop_sat = bool(tam_hop_sat) and all(c in chis for c in tam_hop_sat)
    an_bi_hop_hoa_sat = any(
        _NGU_HOP.get(frozenset((cans[i], cans[j]))) == h_quan
        and (nh_can[i] == h_an or nh_can[j] == h_an)
        for i in range(4) for j in range(i + 1, 4)
        if i != 2 and j != 2 and abs(i - j) == 1
    )
    # Không tự suy "thân yếu vô căn = tòng": cách tòng là việc của bộ nhận diện ngoại cách (`calc.battu_ngoai_cach`, KT-TT4).
    if (
        (ngoai_cach and ngoai_cach.get("ma") == "tong_sat")
        or (co_tam_hop_sat and an_bi_hop_hoa_sat and h_quan in (nh_can[0], nh_can[1], nh_can[3]))
    ):
        them("tong_sat_hop_an_hoa_vuong", "ngu_hanh",
             L("ccs.bt.tong_sat", "Thế cục quy về hành {hanh} mạnh trong khi Nhật chủ thiếu gốc nâng đỡ", hanh=_h(h_quan)),
             ("tich_cuc", "tieu_cuc"))

    # 2. Kim Thủy Thương Quan gặp Hỏa điều hậu (tr. 177): CHỈ tháng Hợi / Tý (tháng Sửu bản khí Kỷ Thổ là Ấn)
    if h_nc == "Kim" and chi_thang in _CHI_THUY_DONG:
        co_hoa_lo = "Hỏa" in (nh_can[0], nh_can[1], nh_can[3])
        them("kim_thuy_thuong_quan_dieu_hau_thanh", "su_nghiep",
             L("ccs.bt.kim_thuy_co_hoa", "Nhật chủ {can} (Kim) sinh tháng {chi}, Thiên Can lộ Hỏa điều hậu", can=_c(nc), chi=_z(chi_thang))
             if co_hoa_lo else
             L("ccs.bt.kim_thuy_khong_hoa", "Nhật chủ {can} (Kim) sinh tháng {chi}, Thiên Can chưa lộ Hỏa điều hậu", can=_c(nc), chi=_z(chi_thang)),
             ("tich_cuc",) if co_hoa_lo else ("tieu_cuc",))

    # 3. Thông Quan: Tài Ấn giao tranh có Quan Sát lộ làm cầu nối (tr. 172–173)
    co_tai = any(x in ("Chính Tài", "Thiên Tài") for x in tt_lo) or tt_chi_bk[1] in ("Chính Tài", "Thiên Tài")
    co_an = any(x in ("Chính Ấn", "Thiên Ấn") for x in tt_lo)
    co_quan_lo = any(x in ("Chính Quan", "Thất Sát") for x in tt_lo)
    if co_tai and co_an and co_quan_lo:
        them("thong_quan_tai_an_giao_tranh", "su_nghiep",
             L("ccs.bt.tai_an", "Tài tinh và Ấn tinh cùng hiện, có Quan Sát lộ trên Thiên Can làm cầu nối"), ("tich_cuc",))

    # 4. Thông Quan: Quan Thương đối lập lấy Tài tinh hoá giải (tr. 173) — chỉ khi CẢ HAI lộ can (sách bàn thế "lộ ra")
    co_chinh_quan = "Chính Quan" in tt_lo
    co_thuong_quan = "Thương Quan" in tt_lo
    co_tai_toan = co_tai or h_tai in nh_chi_bk
    if co_chinh_quan and co_thuong_quan:
        them("thong_quan_quan_thuong_dung_tai", "tien_bac",
             L("ccs.bt.quan_thuong_co_tai", "Chính Quan và Thương Quan cùng lộ, có Tài tinh đứng giữa dẫn truyền")
             if co_tai_toan else
             L("ccs.bt.quan_thuong_khong_tai", "Chính Quan và Thương Quan cùng lộ nhưng thiếu Tài tinh làm cầu nối"),
             ("tich_cuc",) if co_tai_toan else ("tieu_cuc",))

    # 5. Chân Giả Thần (tr. 184–186; «令上尋真聚得真»): chân thần = thần ĐẮC LỆNH — can tháng lộ đúng bản khí Nguyệt lệnh và có
    #    thêm gốc ở chi khác. "Đắc dụng thì quý" («真神得用») là điều kiện riêng, luật này không xét (đo 2026-11-30: đòi thêm
    #    dụng thần thì còn 0,2–0,5 % lá — không phải nghĩa của chân thần).
    h_lenh = nh_chi_bk[1]
    if nh_can[1] == h_lenh and h_lenh in (nh_chi_bk[0], nh_chi_bk[2], nh_chi_bk[3]) and h_lenh != h_nc:
        them("chan_gia_than_am_tam", "ngu_hanh",
             L("ccs.bt.chan_than", "Can tháng ({can}) lộ đúng hành {hanh} đương lệnh của tháng {chi} và có thêm gốc",
               can=_c(cans[1]), hanh=_h(h_lenh), chi=_z(chi_thang)),
             ("tich_cuc",))

    # 6. Cơ Bán (tr. 197 — ca Sử Lượng Tài): can tháng ngũ hợp can giờ, cách Nhật chủ ở giữa
    hoa_13 = _NGU_HOP.get(frozenset((cans[1], cans[3])))
    if hoa_13 and hoa_13 != h_nc:
        them("co_ban_cach_vi_hop_bat_khu", "ngu_hanh",
             L("ccs.bt.co_ban", "Can tháng ({a}) và can giờ ({b}) ngũ hợp nhưng đứng cách Nhật chủ ({c})",
               a=_c(cans[1]), b=_c(cans[3]), c=_c(cans[2])),
             ("tich_cuc",))

    # 7. Hàn Noãn (tr. 197–199): cục cực Đông hoặc cực Hạ
    dem_han = sum(1 for h in nh_can if h in ("Kim", "Thủy")) + sum(1 for z in chis if z in _CHI_DONG or _nh(TANG_CAN[z][0]) in ("Kim", "Thủy"))
    dem_nhiet = sum(1 for h in nh_can if h in ("Mộc", "Hỏa")) + sum(1 for z in chis if z in _CHI_HA or _nh(TANG_CAN[z][0]) in ("Mộc", "Hỏa"))
    if chi_thang in _CHI_DONG and h_nc != "Kim" and (dem_han >= 6 or (dem_han >= 5 and h_nc in ("Thủy", "Mộc"))):
        co_hoa = "Hỏa" in nh_can or "Hỏa" in nh_tang_all
        them("han_noan_dieu_hau_vi_cap", "suc_khoe",
             L("ccs.bt.han_co_hoa", "Sinh tháng {chi} mùa Đông khí lạnh nặng, có Hỏa điều hậu", chi=_z(chi_thang)) if co_hoa else
             L("ccs.bt.han_khong_hoa", "Sinh tháng {chi} mùa Đông khí lạnh nặng, thiếu Hỏa điều hậu", chi=_z(chi_thang)),
             ("tich_cuc",) if co_hoa else ("tieu_cuc",))
    elif (chi_thang in _CHI_HA and dem_nhiet >= 6) or (chi_thang == "Ngọ" and dem_nhiet >= 4 and h_nc in ("Thủy", "Kim")):
        co_thuy = "Thủy" in nh_can or "Thủy" in nh_tang_all
        them("han_noan_dieu_hau_vi_cap", "suc_khoe",
             L("ccs.bt.nhiet_co_thuy", "Sinh tháng {chi} mùa Hạ khí nóng nặng, có Thủy làm dịu", chi=_z(chi_thang)) if co_thuy else
             L("ccs.bt.nhiet_khong_thuy", "Sinh tháng {chi} mùa Hạ khí nóng nặng, thiếu Thủy làm dịu", chi=_z(chi_thang)),
             ("tich_cuc",) if co_thuy else ("tieu_cuc",))

    # 8. Nguyên Lưu (tr. 169–171 — ca Dương Tăng Tân): từ trụ năm chảy liên tiếp bốn hành về Nhật chủ
    tap_hanh = set(nh_can) | set(nh_chi_bk)
    for h0 in sorted({nh_can[0], nh_chi_bk[0]}):
        c1, c2, c3 = SINH[h0], SINH[SINH[h0]], SINH[SINH[SINH[h0]]]
        if (
            h_nc == c3
            and nh_can[0] != h_nc
            and c1 in (nh_can[0], nh_chi_bk[1], nh_can[1])
            and c2 in (nh_can[1], nh_chi_bk[1], nh_chi_bk[2])     # mạch đi năm → tháng → ngày, không vòng qua trụ giờ
            and {h0, c1, c2, c3} <= tap_hanh
        ):
            them("ngu_hanh_nguyen_luu_thuan_sinh", "tong_quan",
                 L("ccs.bt.nguyen_luu", "Mạch ngũ hành sinh nhau liên tiếp {chuoi} từ trụ năm qua trụ tháng về Nhật chủ",
                   chuoi=" → ".join(_h(x) for x in (h0, c1, c2, c3))),
                 ("tich_cuc",))
            break

    # 9. Tứ Trụ hỗ hoán (tr. 204 — ca Tống Tử Văn: Hợi – Mão – Ngọ là chi LỘC của Thực – Tài – Quan): ba sao MỖI sao ngồi
    #    một chi Lộc riêng (không tính chi chỉ có bản khí như Thìn Tuất Sửu Mùi, một chi không gánh hai sao) và ≥ 2 can
    #    lộ thuộc bộ này. Bản trước nhận mọi bản khí → ~10 % lá số, quá rộng cho một cách "quý khí".
    if _moi_sao_mot_chi_loc((h_con, h_tai, h_quan), chis) and sum(1 for h in (nh_can[0], nh_can[1], nh_can[3]) if h in (h_con, h_tai, h_quan)) >= 2:
        them("tu_tru_ho_hoan_quy_khi", "tien_bac",
             L("ccs.bt.ho_hoan", "Thực Thương, Tài tinh và Quan Sát mỗi sao ngồi một chi Lộc riêng, có sao lộ trên Thiên Can"), ("tich_cuc",))

    # 10. Táo Thấp (tr. 199–201): Nhật chủ Thổ sinh tháng khô thiếu Thủy, hoặc tháng Đông thiếu Hỏa
    if h_nc == "Thổ":
        if chi_thang in _CHI_KHO_THO and "Thủy" not in tap_hanh:
            them("tao_thap_can_bang_tho_khi", "ngu_hanh",
                 L("ccs.bt.tao", "Nhật chủ {can} (Thổ) sinh tháng {chi} thiên khô, thiếu Thủy thấm nhuận", can=_c(nc), chi=_z(chi_thang)),
                 ("tieu_cuc",))
        elif chi_thang in _CHI_DONG and "Hỏa" not in tap_hanh:
            them("tao_thap_can_bang_tho_khi", "ngu_hanh",
                 L("ccs.bt.thap", "Nhật chủ {can} (Thổ) sinh tháng {chi} thiên lạnh ẩm, thiếu Hỏa sưởi ấm", can=_c(nc), chi=_z(chi_thang)),
                 ("tieu_cuc",))

    # 11. Địa Chi lục xung nặng (tr. 25 — ca Hoà Thân): ≥ 2 cặp xung kề, hoặc trụ ngày (Tý/Ngọ/Mão/Dậu) xung kề trụ giờ
    xung_ke = [(i, i + 1) for i in range(3) if frozenset((chis[i], chis[i + 1])) in _LUC_XUNG]
    if len(xung_ke) >= 2 or ((2, 3) in xung_ke and chis[2] in ("Tý", "Ngọ", "Mão", "Dậu")):
        i0, j0 = (2, 3) if (2, 3) in xung_ke else xung_ke[0]
        them("can_khac_nhe_chi_xung_nang", "van_han",
             L("ccs.bt.chi_xung", "Địa Chi {tru_a} ({a}) và {tru_b} ({b}) đứng kề nhau, lục xung",
               tru_a=_tru(i0), a=_z(chis[i0]), tru_b=_tru(j0), b=_z(chis[j0])),
             ("tieu_cuc",))

    # 12. Thuần dương / thuần âm (tr. 48 — ca Viên Thế Khải): cả 4 can một cực tính khi thân nghiêng rõ
    cuc_tinh = {CAN.index(c) % 2 for c in cans}
    if len(cuc_tinh) == 1 and than in ("manh", "yeu"):
        them("thuan_am_thuan_duong_xet_phoi_hop", "tong_quan",
             L("ccs.bt.thuan_duong", "Cả bốn can đều dương, thân nghiêng lệch rõ") if 0 in cuc_tinh else
             L("ccs.bt.thuan_am", "Cả bốn can đều âm, thân nghiêng lệch rõ"),
             ("tich_cuc", "tieu_cuc"))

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
    """Tuế Vận (Quyển 3, tr. 223–225), theo BD-1b: chỉ nêu chữ nào bị chạm; sắc thái lời theo MỨC của chương chứa dòng
    (`muc_nam` = chương "Năm nay", `muc_vh` = chương "Mười năm tới") — thuận → vế tích cực, cần lưu ý → vế lưu ý, cân
    bằng → chỉ nêu sự kiện. Không tự suy "xung là xấu"."""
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
                ma="tue_van_dai_van_giai_xung_hoa_hop", chuong="van_han",
                su_kien=L("ccs.bt.dv_giai_xung", "Đại vận {can} {chi} lục hợp với {hop}, đỡ cho cặp xung trụ tháng – trụ ngày",
                          can=_c(dv_can), chi=_z(dv_chi), hop=_z(hop_voi[0])),
                mat=("tich_cuc",), muc_tham_chieu=muc_vh))

    if ln:
        ln_can, ln_chi = ln
        bi = [_tru(k) + f" ({_z(chis[k])})" for k in (1, 2) if frozenset((ln_chi, chis[k])) in _LUC_XUNG]
        if bi:
            dv_hoa = bool(dv and frozenset((dv[1], ln_chi)) in _LUC_HOP)
            ds = L("ccs.bt.va", "{a} và {b}", a=bi[0], b=bi[1]) if len(bi) == 2 else bi[0]
            su_kien = (L("ccs.bt.ln_xung_dv_hoa", "Năm {can} {chi} chạm {ds}; đại vận {dc} {dz} lục hợp với năm ấy",
                         can=_c(ln_can), chi=_z(ln_chi), ds=ds, dc=_c(dv[0]), dz=_z(dv[1]))
                       if dv_hoa else
                       L("ccs.bt.ln_xung", "Năm {can} {chi} chạm {ds}", can=_c(ln_can), chi=_z(ln_chi), ds=ds))
            mat = ("tich_cuc",) if muc_nam == "thuan" else ("tieu_cuc",) if muc_nam in ("can_chu_dong", "cham") else ()
            if dv_hoa and mat == ("tieu_cuc",):
                mat = ()      # DUYET-5: đại vận lục hợp với năm ấy — vế "thiếu điểm hoà giải" nói ngược câu sự kiện (BD-1b)
            ket.append(ccs.SuKienSach(ma="tue_van_luu_nien_chien_xung_goc", chuong="nam_nay", su_kien=su_kien,
                                      mat=mat, muc_tham_chieu=muc_nam))
    return ket


def _muc(sk: ccs.SuKienSach, mc: dict) -> dict | None:
    muc_kb = kb.tra_quy_tac(sk.ma)
    if not muc_kb:
        return None
    return ccs.muc_can_cu(kb.nguon(), kb.nguon_ngan(), muc_kb, sk.su_kien, sk.mat,
                          muc_tham_chieu=sk.muc_tham_chieu or mc.get(sk.chuong),
                          trang=(muc_kb.get("sach_ghi") or {}).get("trang"))


def battu_dong(
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
    muc_chuong: dict[str, str | None] | None = None,
    muc_nam: str | None = None,
) -> dict[str, list[dict]]:
    """`{ma_chuong: [muc can_cu_sach]}` — Tuế Vận trước (theo năm đang xem), rồi nguyên cục; ≤ 1 / chương, ≤ `gioi_han`."""
    tru = _lay_tru(pt)
    if len(tru) != 4:
        return {}
    mc = muc_chuong or {}
    ket = phat_hien_tue_van(tru, dai_van_cung=dai_van_cung, luu_nien_cc=luu_nien_cc,
                            muc_nam=muc_nam, muc_vh=mc.get("van_han")) \
        + phat_hien_quy_tac(tru, than=pt.get("than", "can_bang"), ngoai_cach=pt.get("ngoai_cach"))
    return ccs.ghep_theo_chuong(ket, lambda sk: _muc(sk, mc), gioi_han=gioi_han)


def ap_battu(
    ds: list[dict],
    pt: dict,
    gioi_han: int = 2,
    dai_van_cung: str | tuple[str, str] | None = None,
    luu_nien_cc: str | tuple[str, str] | None = None,
    muc_nam: str | None = None,
) -> None:
    """Gắn `can_cu_sach` vào chương. Mức năm = mức của CHÍNH chương "Năm nay" chứa dòng (chip người đọc thấy, BD-1b);
    `muc_nam` chỉ để test truyền tay."""
    mc = {c["ma"]: c.get("muc") for c in ds if isinstance(c, dict) and c.get("ma")}
    ccs.gan(ds, battu_dong(pt, gioi_han=gioi_han, dai_van_cung=dai_van_cung, luu_nien_cc=luu_nien_cc,
                           muc_chuong=mc, muc_nam=muc_nam or mc.get("nam_nay")))

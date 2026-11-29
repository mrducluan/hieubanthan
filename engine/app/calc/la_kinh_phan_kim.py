# -*- coding: utf-8 -*-
"""La Kinh Thấu Giải (1823) — 24 Sơn Chính Ngũ Hành, 240 Phân Số & 120 Phân Kim (Nội bàn Địa bàn & Ngoại bàn Thiên bàn).

Tính thuần, tất định từ nguyên văn đã đọc 2 lượt độc lập tại `fixtures/nguon/la_kinh_thau_giai.json`:
- Tầng 8 (p.41): Chính Ngũ Hành 24 sơn («亥壬子癸北方水，寅甲卯乙巽木東，巳丙丁午南方火，申庚酉辛乾西金，辰戌丑未坤艮土»).
- Tầng 19 (p.149): 240 Phân Số — mỗi sơn 15° chia 10 phần đều nhau (`1,5° / phần`).
  * Kiêm 2 phần = `3,0°` (Nhị Bát gia giảm — ngưỡng Huyền Không Thẩm thị lập Thế Quái).
  * Kiêm 3 phần = `4,5°` (Tam Thất gia giảm — ranh chuyển sang cung Cô/Hư).
- Tầng 20–21 (p.150–153) & Tầng 35 (p.186): 120 Phân Kim («重一六十甲子», 12 Song Sơn mỗi chi 5 phân kim × 3,0°):
  * Ô 0 (`[-7,5°, -4,5°)`): Giáp/Ất — Cô (`孤`, hung).
  * Ô 1 (`[-4,5°, -1,5°)`): Bính/Đinh — Vượng (`旺`, cát).
  * Ô 2 (`[-1,5°, +1,5°)`): Mậu/Kỷ — Sát diệu / Quy Giáp Không Vong (`煞曜 / 龜甲空亡`, hung).
  * Ô 3 (`[+1,5°, +4,5°)`): Canh/Tân — Tướng (`相`, cát).
  * Ô 4 (`[+4,5°, +7,5°)`): Nhâm/Quý — Hư (`虛`, hung).
  * Thiên Bàn Phùng Châm đi trước Địa Bàn Chính Châm nửa vị (`+7,5°` theo chiều kim đồng hồ):
    do đó dải `|lệch tâm| ∈ [3,0°, 4,5°)` là hành lang `1,5°` duy nhất vừa đắc Vượng/Tướng Nội bàn vừa đắc Vượng/Tướng Ngoại bàn
    («至於架線，必於三七二八之間，內外兩盤兼參作用» — p.151).
"""
from __future__ import annotations

from app import ngon_ngu
from app.calc import huyen_khong as hk

SON_HAN: dict[str, str] = {
    "Tý": "子", "Quý": "癸", "Sửu": "丑", "Cấn": "艮", "Dần": "寅", "Giáp": "甲",
    "Mão": "卯", "Ất": "乙", "Thìn": "辰", "Tốn": "巽", "Tỵ": "巳", "Bính": "丙",
    "Ngọ": "午", "Đinh": "丁", "Mùi": "未", "Khôn": "坤", "Thân": "申", "Canh": "庚",
    "Dậu": "酉", "Tân": "辛", "Tuất": "戌", "Càn": "乾", "Hợi": "亥", "Nhâm": "壬",
}

SON_EN: dict[str, str] = {
    "Tý": "Zi", "Quý": "Gui", "Sửu": "Chou", "Cấn": "Gen", "Dần": "Yin", "Giáp": "Jia",
    "Mão": "Mao", "Ất": "Yi", "Thìn": "Chen", "Tốn": "Xun", "Tỵ": "Si", "Bính": "Bing",
    "Ngọ": "Wu", "Đinh": "Ding", "Mùi": "Wei", "Khôn": "Kun", "Thân": "Shen", "Canh": "Geng",
    "Dậu": "You", "Tân": "Xin", "Tuất": "Xu", "Càn": "Qian", "Hợi": "Hai", "Nhâm": "Ren",
}

# Tầng 8 (p.41): Chính Ngũ Hành của 24 Sơn
CHINH_NGU_HANH_MA: dict[str, str] = {
    **dict.fromkeys(("Hợi", "Nhâm", "Tý", "Quý"), "thuy"),
    **dict.fromkeys(("Dần", "Giáp", "Mão", "Ất", "Tốn"), "moc"),
    **dict.fromkeys(("Tỵ", "Bính", "Đinh", "Ngọ"), "hoa"),
    **dict.fromkeys(("Thân", "Canh", "Dậu", "Tân", "Càn"), "kim"),
    **dict.fromkeys(("Thìn", "Tuất", "Sửu", "Mùi", "Khôn", "Cấn"), "tho"),
}

_HANH_VI = {"thuy": "Thủy", "moc": "Mộc", "hoa": "Hỏa", "kim": "Kim", "tho": "Thổ"}
_HANH_EN = {"thuy": "Water", "moc": "Wood", "hoa": "Fire", "kim": "Metal", "tho": "Earth"}
_HANH_HAN = {"thuy": "水", "moc": "木", "hoa": "火", "kim": "金", "tho": "土"}

# 12 Địa Chi cho 12 Song Sơn: (Nhâm, Tý)->Tý, (Quý, Sửu)->Sửu, ..., (Càn, Hợi)->Hợi
_CHI_12 = ("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")
_CHI_HAN = ("子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥")
_CHI_EN = ("Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai")

_CAN_DUONG = (("Giáp", "甲", "Jia"), ("Bính", "丙", "Bing"), ("Mậu", "戊", "Wu"), ("Canh", "庚", "Geng"), ("Nhâm", "壬", "Ren"))
_CAN_AM = (("Ất", "乙", "Yi"), ("Đinh", "丁", "Ding"), ("Kỷ", "己", "Ji"), ("Tân", "辛", "Xin"), ("Quý", "癸", "Gui"))

_LOAI_5 = (
    ("co", False, "Cô (tránh)", "Solitary (avoid)", "孤"),
    ("vuong", True, "Vượng (cát)", "Prosperous (auspicious)", "旺"),
    ("quy_giap_sat", False, "Quy Giáp Sát (tránh)", "Tortoise-Shell Sha (avoid)", "煞"),
    ("tuong", True, "Tướng (cát)", "Prime (auspicious)", "相"),
    ("hu", False, "Hư (tránh)", "Void (avoid)", "虛"),
)

# Tứ Duy + Bát Can: ranh giới giữa hai sơn đều thuộc Tứ Duy / Bát Can là Đại Không Vong (Tầng 35, p.186)
_TU_DUY_BAT_CAN = frozenset({
    "Càn", "Khôn", "Cấn", "Tốn",
    "Giáp", "Ất", "Bính", "Đinh", "Canh", "Tân", "Nhâm", "Quý",
})


def _song_son_chi_idx(son_idx: int) -> int:
    """Chỉ số Địa Chi (0=Tý .. 11=Hợi) của Song Sơn chứa sơn thứ `son_idx` (0=Tý .. 23=Nhâm)."""
    return ((son_idx + 1) // 2) % 12


def _cap_song_son(chi_idx: int) -> tuple[str, str]:
    """Tên 2 sơn đồng cung trong 1 Song Sơn (theo chiều kim đồng hồ: Can/Duy đi trước, Chi đi sau)."""
    i_truoc = (2 * chi_idx - 1) % 24
    i_sau = (2 * chi_idx) % 24
    return hk.SON_24[i_truoc], hk.SON_24[i_sau]


def _phan_kim_slot(son_idx: int, slot: int, viet: bool) -> dict:
    """Thông tin 1 ô Phân Kim (`slot` 0..4, mỗi ô rộng 3,0°) trong sơn `son_idx`."""
    chi_idx = _song_son_chi_idx(son_idx)
    bo_can = _CAN_DUONG if chi_idx % 2 == 0 else _CAN_AM
    can_vi, can_han, can_en = bo_can[slot]
    chi_vi, chi_han, chi_en = _CHI_12[chi_idx], _CHI_HAN[chi_idx], _CHI_EN[chi_idx]
    loai, cat, nhan_vi, nhan_en, nhan_han = _LOAI_5[slot]
    s1, s2 = _cap_song_son(chi_idx)
    return {
        "o_thu": slot + 1,
        "can_chi": f"{can_vi} {chi_vi}" if viet else f"{can_en} {chi_en}",
        "ky_hieu_han": f"{can_han}{chi_han}",
        "loai": loai,
        "cat": cat,
        "nhan": nhan_vi if viet else nhan_en,
        "ky_hieu_loai_han": nhan_han,
        "song_son": f"{s1}–{s2}" if viet else f"{SON_EN[s1]}–{SON_EN[s2]}",
        "song_son_han": f"{SON_HAN[s1]}{SON_HAN[s2]}",
    }


def _tra_ban(do: float, lech_ban: float, viet: bool) -> dict:
    """Tra sơn, phần thứ (1..10) và phân kim (1..5) trên một bàn có tâm Tý tại `lech_ban` độ
    (`0.0` = Địa Bàn Chính Châm; `7.5` = Thiên Bàn Phùng Châm)."""
    d = do % 360.0
    rel = (d - lech_ban + 7.5) % 360.0
    son_idx = int(rel // 15.0) % 24
    trong_son = rel - son_idx * 15.0  # [0.0, 15.0)
    tam = (son_idx * 15.0 + lech_ban) % 360.0
    lech_tam = round(trong_son - 7.5, 2)
    phan_thu = min(10, int(trong_son // 1.5) + 1)
    slot = min(4, int(trong_son // 3.0))
    son = hk.SON_24[son_idx]
    hanh_ma = CHINH_NGU_HANH_MA[son]
    pk = _phan_kim_slot(son_idx, slot, viet)
    do_tu_pk = round((tam - 7.5 + slot * 3.0) % 360.0, 2)
    do_den_pk = round((tam - 7.5 + (slot + 1) * 3.0) % 360.0, 2)
    return {
        "son": son,
        "son_hien": son if viet else f"{SON_EN[son]} ({SON_HAN[son]})",
        "ky_hieu_han": SON_HAN[son],
        "chinh_ngu_hanh_ma": hanh_ma,
        "chinh_ngu_hanh": _HANH_VI[hanh_ma] if viet else _HANH_EN[hanh_ma],
        "chinh_ngu_hanh_han": _HANH_HAN[hanh_ma],
        "do_tam_son": round(tam, 2),
        "lech_tam_do": lech_tam,
        "phan_thu_10": phan_thu,
        "phan_kim": {
            **pk,
            "do_tu": do_tu_pk,
            "do_den": do_den_pk,
        },
    }


# 8 vạch giao giới Hậu Thiên Bát Quái (22.5° + k*45°): ranh giữa hai quái khác nhau trên vòng 24 sơn
_RANH_BAT_QUAI_DO = (22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5)


def _loai_khong_vong(d_toa: float, lech_tam: float) -> str | None:
    """Kiểm tra sát ranh giới hai sơn (±0,5° quanh ±7,5°, trùng vạch phùng 72 Long «縫中一度»):
    - Nếu trùng 1 trong 8 ranh giới Hậu Thiên Bát Quái (22,5° + k×45°): `dai_khong_vong` (Quái giới Không Vong).
    - Nếu trùng 16 ranh sơn còn lại trong nội bộ một quái: `tieu_khong_vong` («縫中一度為小空亡»).
    Lưu ý học thuật: câu «四維八干正中一度為大空亡» ở Tầng 35 chỉ 12 ô chính không của tầng Xuyên Sơn 72 Long
    tại tâm sơn Tứ Duy / Bát Can (trùng ô Mậu/Kỷ Quy Giáp Sát ở tâm sơn), được thuyết minh riêng trong `chinh_son_1_5`
    để không gây nhầm lẫn với Hạ Quái chính hướng của Huyền Không Phi Tinh.
    """
    if 7.5 - abs(lech_tam) > 0.5:
        return None
    for goc_quai in _RANH_BAT_QUAI_DO:
        chenh = abs(((d_toa - goc_quai + 180.0) % 360.0) - 180.0)
        if chenh <= 0.55:
            return "dai_khong_vong"
    return "tieu_khong_vong"


def vong_120_phan_kim() -> dict:
    """Trả trọn vòng 24 Sơn × 5 Phân Kim = 120 Phân Kim (Địa Bàn Chính Châm) để Web/UI vẽ mặt La Kinh."""
    viet = ngon_ngu.la_viet()
    ds_son = []
    ds_120 = []
    for i, son in enumerate(hk.SON_24):
        info = hk.thong_tin_son(son)
        tam = round((i * 15.0) % 360.0, 2)
        do_tu = round((tam - 7.5) % 360.0, 2)
        do_den = round((tam + 7.5) % 360.0, 2)
        hanh_ma = CHINH_NGU_HANH_MA[son]
        nam_pk = []
        for slot in range(5):
            pk = _phan_kim_slot(i, slot, viet)
            pk_tu = round((tam - 7.5 + slot * 3.0) % 360.0, 2)
            pk_den = round((tam - 7.5 + (slot + 1) * 3.0) % 360.0, 2)
            pk_tam = round((tam - 6.0 + slot * 3.0) % 360.0, 2)
            muc_pk = {
                "chi_so_120": i * 5 + slot,
                "son": son,
                "son_hien": son if viet else f"{SON_EN[son]} ({SON_HAN[son]})",
                **pk,
                "do_tu": pk_tu,
                "do_tam": pk_tam,
                "do_den": pk_den,
            }
            nam_pk.append(muc_pk)
            ds_120.append(muc_pk)
        ds_son.append({
            "stt": i,
            "son": son,
            "son_hien": son if viet else f"{SON_EN[son]} ({SON_HAN[son]})",
            "ky_hieu_han": SON_HAN[son],
            "quai": info["quai"],
            "phuong": info["phuong"],
            "chinh_ngu_hanh_ma": hanh_ma,
            "chinh_ngu_hanh": _HANH_VI[hanh_ma] if viet else _HANH_EN[hanh_ma],
            "chinh_ngu_hanh_han": _HANH_HAN[hanh_ma],
            "do_tu": do_tu,
            "do_tam": tam,
            "do_den": do_den,
            "phan_kim_5": nam_pk,
        })
    return {
        "quy_uoc": {
            "so_son": 24,
            "tong_phan_so": 240,
            "do_moi_phan": 1.5,
            "tong_phan_kim": 120,
            "do_moi_phan_kim": 3.0,
            "phan_kim_cat": 48,
            "phan_kim_hung": 72,
            "nhi_bat_do": 3.0,
            "tam_that_do": 4.5,
            "khong_vong_bien_do": 0.5,
            "thien_ban_lech_do": 7.5,
        },
        "nguon_co_thu": _nguon_meta(viet),
        "son_24": ds_son,
        "phan_kim_120": ds_120,
    }


def _nguon_meta(viet: bool) -> dict:
    return {
        "ma_nguon": "la_kinh_thau_giai_1823",
        "ten_sach": (
            "La Kinh Thấu Giải (Vương Đạo Hanh, Đạo Quang năm thứ 3 · 1823 — Tầng 8, 19, 20, 21, 35)"
            if viet else
            "Luo Jing Tou Jie (Wang Daoheng, 1823 — Layers 8, 19, 20, 21, 35)"
        ),
        "trang_thai_doi_chieu": "nhap_ai_cho_duyet",
        "ghi_chu_nguon": (
            "Trích và đối chiếu 2 lượt độc lập từ bản in cổ phạm vi công cộng (bỏ chú thích hiện đại); đang chờ người đọc chữ Hán duyệt cuối."
            if viet else
            "Dual-pass verified from public-domain classical print (modern notes excluded); awaiting final classical Chinese review."
        ),
    }


def tra_phan_kim_do(do_huong: float, sai_so_do: float = 4.0, nguon_do: str = "cam_bien") -> dict:
    """Tra cứu Phân Kim, Phân Số, đối chiếu Địa Bàn / Thiên Bàn và ngưỡng 3,0° vs 4,5° tại `do_huong`."""
    viet = ngon_ngu.la_viet()
    d_huong = round(do_huong % 360.0, 2)
    d_toa = round((d_huong + 180.0) % 360.0, 2)
    sai_so = max(0.2, min(15.0, round(float(sai_so_do), 2)))
    nguon = nguon_do if nguon_do in ("cam_bien", "ban_do", "nhap_tay") else "cam_bien"

    huong_db = _tra_ban(d_huong, 0.0, viet)
    toa_db = _tra_ban(d_toa, 0.0, viet)
    toa_tb = _tra_ban(d_toa, 7.5, viet)

    rel_toa = (d_toa + 7.5) % 360.0
    son_toa_idx = int(rel_toa // 15.0) % 24
    nam_pk_son_toa = [_phan_kim_slot(son_toa_idx, s, viet) for s in range(5)]
    lech_abs = round(abs(toa_db["lech_tam_do"]), 2)
    kv = _loai_khong_vong(d_toa, toa_db["lech_tam_do"])
    du_5 = (d_toa - 2.5) % 5.0
    trung_phung_72_long = min(du_5, 5.0 - du_5) <= 0.5
    luong_ban_cat = bool(toa_db["phan_kim"]["cat"] and toa_tb["phan_kim"]["cat"])
    la_tam_can_duy = toa_db["son"] in _TU_DUY_BAT_CAN and lech_abs <= 0.5

    if kv == "dai_khong_vong":
        vung = kv
        tom_tat = (
            "Sát vạch giao giới giữa hai quái Bát Quái (±0,5° — Quái giới Không Vong theo quy ước 24 sơn thông dụng; "
            "ghi chú biên tập: nguyên văn Tầng 35 gán «Đại Không Vong» cho 1° chính trung Tứ Duy/Bát Can của tầng 72 Long): "
            "cần đo kiểm chứng lại nhiều lần."
            if viet else
            "Within ±0.5° of an Eight-Trigram boundary (Major Void seam by common 24-mountain convention; "
            "editorial note: verbatim Layer 35 assigns Major Void to the central 1° of Stems/Corners on the 72-Dragon ring): "
            "re-measure carefully."
        )
    elif kv == "tieu_khong_vong":
        vung = kv
        tom_tat = (
            "Sát ranh giới hai sơn trong cùng một quái (±0,5° — vạch giao giới sơn trùng điểm phùng 72 Long; "
            "ghi chú biên tập: nguyên văn Tầng 35 «thất thập nhị long phùng trung nhất độ» tính trên lưới 5° của 72 Long): "
            "cổ pháp khuyên đo lại nhiều lần trước khi lập bàn."
            if viet else
            "Within ±0.5° of an intra-trigram mountain seam (coinciding with a 72-Dragon seam; "
            "editorial note: verbatim Layer 35 '1° seam void' applies across the 5° 72-Dragon grid): "
            "re-measure carefully before casting a chart."
        )
    elif lech_abs < 1.5:
        vung = "chinh_son_1_5"
        phu_chu_72 = (
            " (Lưu ý Tầng 35: ở hệ Xuyên Sơn 72 Long, 1° chính trung sơn Tứ Duy/Bát Can còn gọi là Chính trung Không Vong vì không nạp Lục Giáp)."
            if (viet and la_tam_can_duy) else
            " (Layer 35 note: in the 72-Dragon ring, the central 1° of a Stem/Corner mountain is an un-stemmed void slot)."
            if (not viet and la_tam_can_duy) else
            ""
        )
        tom_tat = (
            f"Lệch tâm sơn {lech_abs}° (< 1,5° = trong 1 phần tâm sơn): cả Huyền Không (ngưỡng 3°) lẫn hệ 4,5° đều lập Hạ Quái chính hướng; "
            f"riêng 120 Phân Kim tránh đặt đúng ô tâm ({toa_db['phan_kim']['ky_hieu_han']} — Quy Giáp Sát) mà nhích nhẹ sang ô Vượng/Tướng.{phu_chu_72}"
            if viet else
            f"Offset {lech_abs}° from mountain center (< 1.5°): both 3.0° and 4.5° conventions cast a pure normal chart (Xia Gua); "
            f"in 120 Fen-Jin, the ±1.5° center slot ({toa_db['phan_kim']['ky_hieu_han']}) is Tortoise-Shell Sha.{phu_chu_72}"
        )
    elif lech_abs <= 3.0:
        vung = "nhi_bat_1_5_3_0"
        tom_tat = (
            f"Lệch tâm sơn {lech_abs}° (1,5°–3,0°, vùng Nhị Bát 2 phần): vẫn thuộc Hạ Quái chính hướng ở cả hai ngưỡng (≤ 3,0°), "
            f"đồng thời rơi vào ô Phân Kim Địa Bàn {toa_db['phan_kim']['can_chi']} ({toa_db['phan_kim']['ky_hieu_han']} · {toa_db['phan_kim']['nhan']})."
            if viet else
            f"Offset {lech_abs}° (1.5°–3.0°, 2/8 inner zone): remains a pure normal chart under both 3.0° and 4.5° thresholds, "
            f"landing on Earth-Plate Fen-Jin {toa_db['phan_kim']['can_chi']} ({toa_db['phan_kim']['ky_hieu_han']} · {toa_db['phan_kim']['nhan']})."
        )
    elif lech_abs < 4.5:
        vung = "giao_hoi_3_0_4_5"
        tom_tat = (
            f"Lệch tâm sơn {lech_abs}° (quy đổi toán học biên tập: dải 3,0°–4,5° giữa Nhị Bát 2 phần và Tam Thất 3 phần): "
            f"Huyền Không Thẩm thị (> 3,0°) đã chuyển sang lập THẾ QUÁI, trong khi các hệ lấy mốc > 4,5° vẫn giữ Hạ Quái. "
            f"Theo phép «nội ngoại lưỡng bàn kiêm tham» (Tầng 20), dải 1,5° này đồng thời trúng ô Vượng/Tướng trên Địa Bàn ({toa_db['phan_kim']['ky_hieu_han']}) và Thiên Bàn ({toa_tb['phan_kim']['ky_hieu_han']})."
            if viet else
            f"Offset {lech_abs}° (editorial degree mapping: 3.0°–4.5° band between 2/8 and 3/7): "
            f"Shen-school Xuan Kong (> 3.0°) switches to Replacement Star (Ti Gua), whereas > 4.5° systems keep normal Xia Gua. "
            f"Per Layer 20 dual-plate matching, this 1.5° band aligns Wang/Xiang (Prosperous/Prime) Fen-Jin on both Earth Plate ({toa_db['phan_kim']['ky_hieu_han']}) and Heaven Plate ({toa_tb['phan_kim']['ky_hieu_han']})."
        )
    else:
        vung = "ngoai_4_5_co_hu"
        tom_tat = (
            f"Lệch tâm sơn {lech_abs}° (> 4,5° — vượt mốc Tam Thất 3 phần): cả quy ước 3,0° lẫn 4,5° đều coi là kiêm hướng nặng; "
            f"trên 120 Phân Kim Địa Bàn đã bước sang cung {toa_db['phan_kim']['can_chi']} ({toa_db['phan_kim']['ky_hieu_han']} · {toa_db['phan_kim']['nhan']})."
            if viet else
            f"Offset {lech_abs}° (> 4.5° — beyond the 3/7 mark): treated as skewed/replacement direction under both 3.0° and 4.5° conventions, "
            f"entering Earth-Plate Fen-Jin {toa_db['phan_kim']['can_chi']} ({toa_db['phan_kim']['ky_hieu_han']} · {toa_db['phan_kim']['nhan']})."
        )

    # Tính dải sai số thực tế [d_toa - sai_so, d_toa + sai_so] để cảnh báo trung thực
    cac_pk_trong_sai_so: list[str] = []
    cac_son_trong_sai_so: list[str] = []
    buoc_quet = 0.5
    so_diem = int(round((2 * sai_so) / buoc_quet))
    for k in range(so_diem + 1):
        goc_thu = (d_toa - sai_so + k * buoc_quet) % 360.0
        tb = _tra_ban(goc_thu, 0.0, viet)
        nhan_pk = f"{tb['phan_kim']['ky_hieu_han']} ({tb['phan_kim']['loai']})"
        if nhan_pk not in cac_pk_trong_sai_so:
            cac_pk_trong_sai_so.append(nhan_pk)
        if tb["son_hien"] not in cac_son_trong_sai_so:
            cac_son_trong_sai_so.append(tb["son_hien"])

    du_phan_giai = sai_so <= 1.2
    nguon_nhan = (
        {"cam_bien": "la bàn điện thoại", "ban_do": "hai điểm vệ tinh", "nhap_tay": "số độ nhập tay / bản vẽ"}[nguon]
        if viet else
        {"cam_bien": "phone compass", "ban_do": "satellite baseline", "nhap_tay": "manual / blueprint degree"}[nguon]
    )
    loi_sai_so = (
        f"Nguồn đo ({nguon_nhan}, sai số ước tính ±{sai_so}°) đủ nét để tham chiếu trực tiếp ô Phân Kim 3,0°."
        if du_phan_giai else
        f"Lưu ý trung thực ({nguon_nhan}, sai số ±{sai_so}°): tia đo thực tế có thể trải qua {len(cac_pk_trong_sai_so)} ô Phân Kim "
        f"({', '.join(cac_pk_trong_sai_so[:4])}). Một ô Phân Kim chỉ rộng 3,0°, nên chỉ chốt Phân Kim khi đã đối chiếu bản vẽ hoặc 2 điểm vệ tinh xa nhau."
    ) if viet else (
        f"Source ({nguon_nhan}, ±{sai_so}° margin) is tight enough to reference a 3.0° Fen-Jin division directly."
        if du_phan_giai else
        f"Accuracy note ({nguon_nhan}, ±{sai_so}° margin): the true bearing spans {len(cac_pk_trong_sai_so)} Fen-Jin divisions "
        f"({', '.join(cac_pk_trong_sai_so[:4])}). Because each Fen-Jin is only 3.0° wide, confirm via blueprint or long satellite baseline first."
    )

    if kv is not None:
        ket_luan_ds = (
            f"Hướng đang sát vạch ranh giới sơn ({toa_db['son']}): nên đo lại bằng 2 điểm vệ tinh trước khi chốt bàn phong thủy."
            if viet else
            f"Bearing sits right on a mountain boundary ({SON_EN[toa_db['son']]}): re-check on satellite imagery before locking the chart."
        )
    elif not du_phan_giai:
        ket_luan_ds = (
            f"Dùng trước sơn chính {toa_db['son']}–{huong_db['son']} để xem bố cục nhà; chưa nên chốt Phân Kim 3° từ {nguon_nhan} (±{sai_so}°)."
            if viet else
            f"Use main axis {SON_EN[toa_db['son']]}–{SON_EN[huong_db['son']]} for room layout first; ±{sai_so}° from {nguon_nhan} is too wide to lock a 3° Fen-Jin."
        )
    elif 3.0 < lech_abs <= 4.5:
        ket_luan_ds = (
            f"Hướng rơi đúng dải giao thoa 3,0°–4,5°: nên mở Huyền Không xem song song cả Hạ Quái lẫn Thế Quái để đối chiếu thực tế ngôi nhà."
            if viet else
            "Bearing falls in the 3.0°–4.5° corridor: compare both Xia Gua (normal) and Ti Gua (replacement) charts against your actual home."
        )
    elif toa_db["phan_kim"]["cat"]:
        ket_luan_ds = (
            f"Tọa {toa_db['son']} hướng {huong_db['son']} gọn trong vùng thuận lợi ({toa_db['phan_kim']['can_chi']} · {toa_db['phan_kim']['nhan']}), có thể dùng thẳng để lập bàn."
            if viet else
            f"Sitting {SON_EN[toa_db['son']]} facing {SON_EN[huong_db['son']]} sits cleanly in an auspicious Fen-Jin ({toa_db['phan_kim']['can_chi']}), ready for charting."
        )
    else:
        ket_luan_ds = (
            f"Tọa {toa_db['son']} hướng {huong_db['son']} vẫn lập bàn bình thường; nếu đang thiết kế nhà mới theo La Kinh cổ thì thường tránh ô {toa_db['phan_kim']['nhan'].lower()}."
            if viet else
            f"Sitting {SON_EN[toa_db['son']]} facing {SON_EN[huong_db['son']]} charts normally; classical Luo Jing new-build practice typically avoids the {toa_db['phan_kim']['nhan'].lower()} slot."
        )

    return {
        "do_huong": d_huong,
        "do_toa": d_toa,
        "ket_luan_doi_song": ket_luan_ds,
        "huong_dia_ban": huong_db,
        "toa_dia_ban": toa_db,
        "toa_thien_ban": toa_tb,
        "nam_phan_kim_son_toa": nam_pk_son_toa,
        "luong_ban_vuong_tuong": luong_ban_cat,
        "trung_phung_72_long": trung_phung_72_long,
        "chinh_trung_tu_duy_bat_can_1823": la_tam_can_duy,
        "vung_nguong": vung,
        "so_sanh_nguong": {
            "huyen_khong_3_do": "the_quai" if lech_abs > 3.0 else "ha_quai",
            "tam_that_4_5_do": "kiem_huong" if lech_abs > 4.5 else "chinh_huong",
            "khac_biet_hai_phai": 3.0 < lech_abs <= 4.5,
            "giai_thich": tom_tat,
        },
        "do_tin_cam_bien": {
            "nguon_do": nguon,
            "sai_so_do": sai_so,
            "du_phan_giai_3_do": du_phan_giai,
            "so_phan_kim_trong_dai": len(cac_pk_trong_sai_so),
            "so_son_trong_dai": len(cac_son_trong_sai_so),
            "son_trong_dai": cac_son_trong_sai_so,
            "canh_bao_thuc_te": loi_sai_so,
        },
        "nguon_co_thu": _nguon_meta(viet),
    }

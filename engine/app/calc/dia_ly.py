# -*- coding: utf-8 -*-
"""Nơi sinh trong nước: 63 tỉnh/thành (tên như trên giấy khai sinh trước 07/2025).

Mỗi tỉnh mang:
  - `vung`: phía nào của vĩ tuyến 17 — quyết định múi giờ đồng hồ lịch sử
    (config.TZ_TABLE). `None` = tỉnh vắt ngang ranh giới (Quảng Trị: Vĩnh Linh ở
    phía Bắc sông Bến Hải) → sinh trước 13/06/1975 vẫn phải hỏi vùng.
  - `kinh_do`: kinh độ gần đúng của tỉnh lỵ (độ Đông, 2 chữ số thập phân). Chỉ
    dùng để CẢNH BÁO giờ mặt trời thực — không đổi kết quả lá số. Sai 0,1° ≈ 24
    giây, không đáng kể so với độ rộng một tỉnh.

Dùng danh sách 63 tỉnh cũ vì người dùng khai theo giấy tờ lúc sinh; 34 tỉnh sau
sáp nhập 2025 đều mang tên một tỉnh cũ nên vẫn tìm được.

Tầng CALC: dữ liệu tĩnh + tra cứu thuần.
"""
from __future__ import annotations

import unicodedata

NUOC_NGOAI = "nuoc_ngoai"

# (tên, vùng, kinh độ tỉnh lỵ)
_TINH: tuple[tuple[str, str | None, float], ...] = (
    # --- Phía Bắc vĩ tuyến 17 ---
    ("Hà Nội", "north", 105.85), ("Hải Phòng", "north", 106.68), ("Hà Giang", "north", 104.98),
    ("Cao Bằng", "north", 106.26), ("Bắc Kạn", "north", 105.83), ("Tuyên Quang", "north", 105.21),
    ("Lào Cai", "north", 103.97), ("Điện Biên", "north", 103.02), ("Lai Châu", "north", 103.46),
    ("Sơn La", "north", 103.91), ("Yên Bái", "north", 104.87), ("Hoà Bình", "north", 105.34),
    ("Thái Nguyên", "north", 105.84), ("Lạng Sơn", "north", 106.76), ("Quảng Ninh", "north", 107.08),
    ("Bắc Giang", "north", 106.19), ("Phú Thọ", "north", 105.40), ("Vĩnh Phúc", "north", 105.60),
    ("Bắc Ninh", "north", 106.07), ("Hải Dương", "north", 106.33), ("Hưng Yên", "north", 106.05),
    ("Thái Bình", "north", 106.34), ("Hà Nam", "north", 105.92), ("Nam Định", "north", 106.17),
    ("Ninh Bình", "north", 105.97), ("Thanh Hoá", "north", 105.78), ("Nghệ An", "north", 105.68),
    ("Hà Tĩnh", "north", 105.90), ("Quảng Bình", "north", 106.60),
    # --- Vắt ngang vĩ tuyến 17 ---
    ("Quảng Trị", None, 107.10),
    # --- Phía Nam vĩ tuyến 17 ---
    ("Thừa Thiên Huế", "south", 107.59), ("Đà Nẵng", "south", 108.21), ("Quảng Nam", "south", 108.47),
    ("Quảng Ngãi", "south", 108.80), ("Bình Định", "south", 109.22), ("Phú Yên", "south", 109.32),
    ("Khánh Hoà", "south", 109.19), ("Ninh Thuận", "south", 108.99), ("Bình Thuận", "south", 108.10),
    ("Kon Tum", "south", 108.00), ("Gia Lai", "south", 108.00), ("Đắk Lắk", "south", 108.04),
    ("Đắk Nông", "south", 107.69), ("Lâm Đồng", "south", 108.44), ("Bình Phước", "south", 106.89),
    ("Tây Ninh", "south", 106.10), ("Bình Dương", "south", 106.65), ("Đồng Nai", "south", 106.82),
    ("Bà Rịa – Vũng Tàu", "south", 107.17), ("TP Hồ Chí Minh", "south", 106.70), ("Long An", "south", 106.41),
    ("Tiền Giang", "south", 106.36), ("Bến Tre", "south", 106.38), ("Trà Vinh", "south", 106.34),
    ("Vĩnh Long", "south", 105.97), ("Đồng Tháp", "south", 105.63), ("An Giang", "south", 105.44),
    ("Kiên Giang", "south", 105.08), ("Cần Thơ", "south", 105.78), ("Hậu Giang", "south", 105.47),
    ("Sóc Trăng", "south", 105.97), ("Bạc Liêu", "south", 105.72), ("Cà Mau", "south", 105.15),
)


def _ma(ten: str) -> str:
    s = unicodedata.normalize("NFD", ten.replace("Đ", "D").replace("đ", "d"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return "-".join("".join(c if c.isalnum() else " " for c in s).split())


_BANG: dict[str, dict] = {
    _ma(ten): {"ma": _ma(ten), "ten": ten, "vung": vung, "kinh_do": kd} for ten, vung, kd in _TINH
}


def danh_sach() -> list[dict]:
    return [dict(v) for v in _BANG.values()]


def tra(ma: str) -> dict | None:
    t = _BANG.get(ma)
    return dict(t) if t else None


# ---- BA-11: một ô gõ nơi sinh cho cả trong nước lẫn nước ngoài ------------------------------------------------------
# Tên người ta hay gõ thay tên tỉnh: tên cũ, thành phố / thị xã trong tỉnh. Chỉ để tìm — mã trả về vẫn là mã tỉnh.
_TEN_KHAC: dict[str, str] = {
    "tp-ho-chi-minh": "Sài Gòn|SG|TP HCM|TPHCM|HCM|Hồ Chí Minh|Gia Định|Chợ Lớn|Thủ Đức|Củ Chi", "ha-noi": "HN|Hà Tây|Hà Đông|Sơn Tây",
    "thua-thien-hue": "Huế|TP Huế", "ba-ria-vung-tau": "Vũng Tàu|Bà Rịa|Côn Đảo", "khanh-hoa": "Nha Trang|Cam Ranh",
    "lam-dong": "Đà Lạt|Bảo Lộc", "nghe-an": "Vinh|Cửa Lò", "dak-lak": "Buôn Ma Thuột|Ban Mê Thuột|Đắc Lắc", "dak-nong": "Gia Nghĩa|Đắc Nông",
    "gia-lai": "Pleiku", "binh-dinh": "Quy Nhơn", "phu-yen": "Tuy Hoà", "quang-nam": "Hội An|Tam Kỳ", "da-nang": "ĐN",
    "quang-binh": "Đồng Hới", "quang-tri": "Đông Hà|Vĩnh Linh", "ninh-thuan": "Phan Rang", "binh-thuan": "Phan Thiết",
    "dong-nai": "Biên Hoà|Long Khánh", "binh-duong": "Thủ Dầu Một|Sông Bé|Dĩ An", "binh-phuoc": "Đồng Xoài", "long-an": "Tân An",
    "tien-giang": "Mỹ Tho|Gò Công", "dong-thap": "Cao Lãnh|Sa Đéc", "an-giang": "Long Xuyên|Châu Đốc", "kien-giang": "Rạch Giá|Phú Quốc|Hà Tiên",
    "hau-giang": "Vị Thanh", "quang-ninh": "Hạ Long|Hòn Gai|Móng Cái|Cẩm Phả|Uông Bí", "phu-tho": "Việt Trì", "vinh-phuc": "Vĩnh Yên|Phúc Yên",
    "hung-yen": "Phố Hiến", "ha-nam": "Phủ Lý", "ninh-binh": "Tam Điệp", "dien-bien": "Điện Biên Phủ", "lao-cai": "Sa Pa",
    "thanh-hoa": "Sầm Sơn|Bỉm Sơn", "hai-duong": "Chí Linh", "hai-phong": "HP|Đồ Sơn",
}
# Tên bằng chữ Hàn / Hán của nơi hay gặp (người Hàn, Hoa sinh ở Việt Nam).
_TEN_BAN_DIA: dict[str, tuple[str, str, str]] = {
    "ha-noi": ("하노이", "河內", "河内"), "tp-ho-chi-minh": ("호찌민", "胡志明市", "胡志明市"), "da-nang": ("다낭", "峴港", "岘港"),
    "hai-phong": ("하이퐁", "海防", "海防"), "can-tho": ("껀터", "芹苴", "芹苴"), "khanh-hoa": ("냐짱", "芽莊", "芽庄"),
    "thua-thien-hue": ("후에", "順化", "顺化"), "lam-dong": ("달랏", "大叻", "大叻"), "dong-nai": ("동나이", "同奈", "同奈"),
    "binh-duong": ("빈즈엉", "平陽", "平阳"),
}
_COT = {"ko": 0, "zh-hant": 1, "zh-hans": 2}
HAY_CHON = ("ha-noi", "tp-ho-chi-minh", "da-nang", "hai-phong", "can-tho", "nghe-an")


def _chuan(s: str) -> str:
    s = unicodedata.normalize("NFD", s.replace("Đ", "D").replace("đ", "d"))
    return " ".join("".join(c if c.isalnum() else " " for c in s.lower() if unicodedata.category(c) != "Mn").split())


def _khong_dau(s: str) -> str:
    s = unicodedata.normalize("NFD", s.replace("Đ", "D").replace("đ", "d"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def hien(ma: str, ngon_ngu: str = "vi", ten: str | None = None, qua: str | None = None) -> dict | None:
    """Một tỉnh theo khuôn của ô gõ nơi sinh (`dia_danh.tim`). `qua` = tên người dùng gõ (Đà Lạt) khi khác tên tỉnh."""
    t = _BANG.get(ma)
    if t is None:
        return None
    nuoc = {"vi": "Việt Nam", "ko": "베트남", "zh-hant": "越南", "zh-hans": "越南"}.get(ngon_ngu, "Vietnam")
    rieng = _TEN_BAN_DIA.get(ma)
    qua = None if ngon_ngu in _COT or (qua or "").isupper() else qua if ngon_ngu == "vi" or not qua else _khong_dau(qua)
    ten = rieng[_COT[ngon_ngu]] if rieng and ngon_ngu in _COT else ten or t["ten"]
    return {"ma": ma, "ten": ten, "nuoc": "VN", "tinh": True, "vung": t["vung"], "phu": ", ".join(x for x in (qua, nuoc) if x),
            "vi_do": None, "kinh_do": t["kinh_do"], "zone": "Asia/Ho_Chi_Minh"}


def tim(q: str) -> list[tuple[int, str, str | None]]:
    """[(hạng, mã tỉnh, tên khác đã khớp)] — 0 trùng hẳn, 1 bắt đầu bằng chữ gõ, 2 mọi từ gõ là đầu từ của tên. Thứ tự bảng giữ trong cùng hạng."""
    goc = q.strip()
    q = _chuan(goc)
    for thua in ("thanh pho ", "tp ", "tinh "):
        q = q.removeprefix(thua) or q
    for thua in (" viet nam", " vietnam", " city", " province"):      # "Ho Chi Minh City", "Hà Nội, Việt Nam"
        q = q.removesuffix(thua).rstrip(" ,") or q
    ra: list[tuple[int, str, str | None]] = []
    for ma, t in _BANG.items():
        tot: tuple[int, str | None] | None = None
        for i, ten in enumerate([t["ten"], *_TEN_KHAC.get(ma, "").split("|")]):
            c = _chuan(ten).removeprefix("tp ")
            if not c:
                continue
            hang = 0 if c == q or c.replace(" ", "") == q.replace(" ", "") else 1 if c.startswith(q) else \
                2 if all(any(w.startswith(x) for w in c.split()) for x in q.split()) else None
            if q and hang is not None and (tot is None or hang < tot[0]):
                tot = (hang, ten if i else None)
        for ten in _TEN_BAN_DIA.get(ma, ()):
            if len(goc) >= 2 and ten.startswith(goc.replace(" ", "")):
                tot = (0 if ten == goc.replace(" ", "") else 1, None)
        if tot:
            ra.append((tot[0], ma, tot[1]))
    return sorted(ra, key=lambda x: x[0])

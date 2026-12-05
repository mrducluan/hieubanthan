# -*- coding: utf-8 -*-
"""DT-1 — chữ dị thể / kiêng huý trong kho nguồn hiện bằng chữ chuẩn cho người đọc.

Bản Tứ khố (Kanseki) và bản số hoá giữ chữ dị thể, chữ viết thiếu nét để kiêng huý vua Thanh (玄 của Khang Hy 玄燁, 弘 của
Càn Long 弘曆). Các chữ này nằm ở khối CJK mở rộng B trở đi — phông chữ Hán của trang (Noto Serif TC) không có → người đọc
thấy ô vuông hoặc chữ lạc phông. Kho nguồn và KB GIỮ NGUYÊN chữ gốc (đối chiếu bản khắc); chỉ khi trả ra người đọc mới đổi:
- `hien()` gọi ở lớp lọc đầu ra `app/cong_khai.py` (một chỗ, mọi route);
- `sach_ghi.chuan()` cũng đổi, nên câu trong KB viết chữ chuẩn hay chữ dị thể đều khớp kho nguồn.

Căn cứ: bảng dị thể cjkvi-variants (cjkvi / Hán ngữ đại tự điển `hydzd` / Đài Loan `twedu`) + ngữ cảnh câu. Hai chữ không
có trong bảng (𤣥, 𤓰) xác định theo ngữ cảnh — ghi rõ. Test `tests/test_chu_di_the.py` bắt chữ mở rộng mới chưa quyết.
"""
from __future__ import annotations

import unicodedata

# chữ dị thể → (chữ chuẩn, căn cứ)
BANG: dict[str, tuple[str, str]] = {
    "𤣥": ("玄", "玄 viết thiếu nét kiêng huý Khang Hy (玄燁) trong bản Tứ khố; ngữ cảnh «其血玄黃» (quẻ Khôn)"),
    "𢎞": ("弘", "cjkvi/variant; kiêng huý Càn Long (弘曆); ngữ cảnh «含弘光大» (Thoán quẻ Khôn)"),
    "𤼵": ("發", "hydzd/variant; ngữ cảnh «六爻發揮» (Văn Ngôn)"),
    "𨼆": ("隱", "hydzd/variant; ngữ cảnh «龍德而隱者也» (Văn Ngôn)"),
    "𤨏": ("瑣", "cjkvi/variant; ngữ cảnh «旅瑣瑣» (hào Sơ quẻ Lữ)"),
    "𨿽": ("雖", "cjkvi/variant; ngữ cảnh «用神旺雖沖不破»"),
    "𨽻": ("隸", "hydzd/variant; ngữ cảnh «為隸圖» (Tiêu Thị Dịch Lâm)"),
    "𦵏": ("葬", "hydzd/variant; ngữ cảnh «葬於渭陽» (Tiêu Thị Dịch Lâm)"),
    "𩔖": ("類", "cjkvi/variant; ngữ cảnh «耳聽從類» (Tiêu Thị Dịch Lâm)"),
    "𢃄": ("帶", "hydzd/variant; ngữ cảnh «冠帶成家» (Tiêu Thị Dịch Lâm)"),
    "𫝊": ("傳", "twedu/variant, koseki/variant; ngữ cảnh «傳母何咎» (Tiêu Thị Dịch Lâm)"),
    "𤓰": ("瓜", "không có trong bảng cjkvi; theo ngữ cảnh «瓜花瓠實» (Tiêu Thị Dịch Lâm) — chữ 瓜 thêm nét của bản khắc"),
}

# Chữ mở rộng B+ cố ý giữ (chưa có chữ chuẩn tương đương trong khối cơ bản) — chữ → lý do.
GIU: dict[str, str] = {}

# Khối chữ tương thích bổ sung (U+2F800–U+2FA1D): NFC chuẩn hoá về chữ thường — không phải dị thể, chỉ là mã khác.
# Chỉ lấy chữ chuẩn hoá về khối cơ bản (vài chữ tương thích chuẩn hoá về chữ mở rộng B — phông vẫn không có, bỏ qua).
_TUONG_THICH = {cp: unicodedata.normalize("NFC", chr(cp)) for cp in range(0x2F800, 0x2FA1E)
                if unicodedata.normalize("NFC", chr(cp)) != chr(cp) and ord(unicodedata.normalize("NFC", chr(cp))[0]) < 0x20000}
for _cp, _chu in _TUONG_THICH.items():
    BANG.setdefault(chr(_cp), (_chu, "khối chữ tương thích bổ sung — NFC chuẩn hoá về chữ thường"))

_DICH = str.maketrans({cu: moi for cu, (moi, _) in BANG.items()})


def hien(s: str) -> str:
    """Đổi chữ dị thể / kiêng huý / tương thích sang chữ chuẩn để hiện cho người đọc."""
    return s.translate(_DICH)

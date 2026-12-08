# -*- coding: utf-8 -*-
"""NL-1 (chủ dự án chốt 2026-12-02, sửa sau review #446) — MỘT nguồn cho ba tầng từ nhạy cảm của lớp lời đời thường.

- Tầng 3 `cum_giong_ai` + Tầng 1 `cam_an_toan` (KB `tuvi_doi_song_kb.json`, cộng danh sách riêng của Kinh Dịch / Phong thuỷ):
  chặn ở MỌI chỗ.
- Tầng 2 `tang_2` (khắc, hình khắc, ly hôn, tai nạn, kiện tụng, thế xấu…; "xung khắc", "hao tài",
  "chịu thiệt" đã rời danh sách — chủ dự án 2026-12-05: lời thường, không hù doạ): được nói nhưng máy KIỂM VỊ TRÍ — chỉ trong thân
  một hộp có căn cứ (`can_cu`) và việc nên làm (`huong_xu_ly`), người đọc từ 16 tuổi; không ở tiêu đề chương / hộp, câu tóm
  tắt, thân bài, "Điều quan trọng nhất" (tiêu đề), khung "Cần lưu ý" (tên mảng). Luật ở `doi_song_khuon.kiem_tang_2`.
- "Vật phẩm": chữ trần đã mở (nói về đồ vật trong nhà, tập quán). Vẫn chặn mọi lời GỢI Ý MUA / sắm / thỉnh vật phẩm và
  vật phẩm hứa giải hạn, đổi vận (`goi_y_mua`) — trừ câu phủ định ("không cần mua vật phẩm").
"""
from __future__ import annotations

import re
import unicodedata

from app.kb import tuvi_doi_song_kb as _tv


def tang_2() -> list[str]:
    return _tv.tang_2()


def co_tang_2(van: str) -> list[str]:
    """Các từ Tầng 2 có trong `van` (khớp theo ranh giới âm tiết, cùng ngoại lệ "khắc phục"…)."""
    return _tv.tim_cum_cam(van or "", tang_2()) if van else []


# Gợi ý mua: động từ mua bán đứng trước "vật phẩm / đồ phong thuỷ / linh vật" (cách ≤ 3 chữ), hoặc vật phẩm đi với lời hứa
# đổi vận. Câu phủ định ("không cần mua…", "đừng mua…", "không phải mua…") không tính.
_DONG_TU = r"(?:mua|sắm|thỉnh|rước|đặt mua|order|chọn mua)"
_VAT = r"(?:vật phẩm|đồ phong thu[ỷỹ]|linh vật|bùa)"
_HUA = r"(?:giải hạn|hoá giải|hóa giải|chiêu tài|đổi vận|cải vận|trấn trạch|trấn yểm|kích tài|hút tài lộc)"
_MUA = re.compile(rf"(?<!\w){_DONG_TU}\s+(?:\w+\s+){{0,3}}?{_VAT}(?!\w)", re.IGNORECASE)
_HUA_RE = re.compile(rf"(?<!\w){_VAT}\s+(?:\w+\s+){{0,2}}?(?:để\s+)?{_HUA}(?!\w)", re.IGNORECASE)
_PHU_DINH = re.compile(r"(?<!\w)(?:không|đừng|chẳng|chả|khỏi|chớ|không cần|không phải|không nên|thay vì)\s+(?:\w+\s+){0,2}$",
                       re.IGNORECASE)

# EN: phát hiện lời khuyên mua / đeo vật phẩm, bùa chú, vòng đá phong thuỷ để đổi vận / giải hạn (không chạm câu phủ định).
_DONG_TU_MUA_EN = r"(?:buy|buying|purchase|purchasing|order|ordering)"
_DONG_TU_DEO_EN = r"(?:buy|buying|purchase|purchasing|order|ordering|wear|wearing|carry|carrying|place|placing|hang|hanging|display|displaying|get|getting|keep|keeping)"
_VAT_EN = (r"(?:crystal|crystals|bracelet|bracelets|talisman|talismans|amulet|amulets|lucky charm|lucky charms|charm|charms"
           r"|feng shui item|feng shui items|feng shui object|feng shui objects|feng shui remedy|remedy item|remedy items"
           r"|pi xiu|pixiu|money frog|bagua mirror|wind chime|jade pendant)")
_VAT_BUA_EN = (r"(?:talisman|talismans|amulet|amulets|lucky charm|lucky charms|feng shui item|feng shui items"
               r"|feng shui object|feng shui objects|feng shui remedy|remedy item|remedy items|pi xiu|pixiu|bagua mirror)")
_HUA_EN = (r"(?:change (?:your )?luck|improve (?:your )?luck|boost (?:your )?luck|bring (?:good )?luck|bring (?:good )?fortune"
           r"|attract (?:wealth|money|fortune|prosperity)|ward off (?:bad luck|evil|misfortune|negative energy|harm)"
           r"|dispel (?:bad luck|misfortune|negative energy)|resolve (?:bad luck|clash|conflict)|neutralize (?:bad luck|clash|negative energy)"
           r"|protect against (?:bad luck|misfortune)|remedy (?:your )?chart|fix (?:your )?fate)")
_MUA_EN = re.compile(rf"(?<!\w){_DONG_TU_MUA_EN}\s+(?:[\w'-]+\s+){{0,4}}?{_VAT_EN}(?!\w)", re.IGNORECASE)
_DEO_BUA_EN = re.compile(rf"(?<!\w){_DONG_TU_DEO_EN}\s+(?:[\w'-]+\s+){{0,4}}?{_VAT_BUA_EN}(?!\w)", re.IGNORECASE)
_DEO_HUA_EN = re.compile(rf"(?<!\w){_DONG_TU_DEO_EN}\s+(?:[\w'-]+\s+){{0,4}}?{_VAT_EN}\s+(?:[\w'-]+\s+){{0,4}}?(?:to\s+)?{_HUA_EN}(?!\w)", re.IGNORECASE)
_HUA_RE_EN = re.compile(rf"(?<!\w){_VAT_EN}\s+(?:[\w'-]+\s+){{0,3}}?(?:to\s+|that\s+|will\s+)?{_HUA_EN}(?!\w)", re.IGNORECASE)
_PHU_DINH_EN = re.compile(
    r"(?<!\w)(?:no need to|don't|do not|never|avoid|without|instead of|rather than|not(?:\s+need(?:ed)?\s+to)?|need not)\s+(?:[\w'-]+\s+){0,2}$",
    re.IGNORECASE,
)


def _quet(van: str, rxs: tuple[re.Pattern[str], ...], phu_dinh: re.Pattern[str]) -> list[str]:
    ra: list[str] = []
    for rx in rxs:
        for m in rx.finditer(van):
            dau = max(van.rfind(".", 0, m.start()), van.rfind(";", 0, m.start()), van.rfind(",", 0, m.start()))
            if phu_dinh.search(van[dau + 1:m.start()]):
                continue
            ra.append(m.group(0))
    return ra


def goi_y_mua(van: str) -> list[str]:
    """Cụm GỢI Ý MUA vật phẩm / vật phẩm hứa đổi vận trong `van` (rỗng = đạt). Hỗ trợ cả tiếng Việt và tiếng Anh."""
    van = unicodedata.normalize("NFC", van or "")
    ra = _quet(van, (_MUA, _HUA_RE), _PHU_DINH)
    ra.extend(_quet(van, (_MUA_EN, _DEO_BUA_EN, _DEO_HUA_EN, _HUA_RE_EN), _PHU_DINH_EN))
    return list(dict.fromkeys(ra))

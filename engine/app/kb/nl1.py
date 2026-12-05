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


def goi_y_mua(van: str) -> list[str]:
    """Cụm GỢI Ý MUA vật phẩm / vật phẩm hứa đổi vận trong `van` (rỗng = đạt)."""
    van = unicodedata.normalize("NFC", van or "")
    ra = []
    for rx in (_MUA, _HUA_RE):
        for m in rx.finditer(van):
            dau = max(van.rfind(".", 0, m.start()), van.rfind(";", 0, m.start()), van.rfind(",", 0, m.start()))
            if _PHU_DINH.search(van[dau + 1:m.start()]):
                continue
            ra.append(m.group(0))
    return ra

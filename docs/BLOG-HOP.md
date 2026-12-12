# BLOG-HOP — một hộp dữ kiện, hai bài bản địa (VI ⇔ EN)

Chủ dự án duyệt 2026-12-12 (đợt 0 + đợt 1 của chiến lược blog VI ⇔ EN). Khâu tăng trưởng: **THU HÚT** (Google tiếng Việt +
tiếng Anh, trích dẫn AI) → công cụ. Đo: hiển thị / nhấp Search Console `/en/blog/*` và 4 bài số liệu, `cross_cta_clicked{tu: blog_en}`.

## Nguyên tắc
- **Không dịch bài Việt sang Anh.** Mỗi chủ đề làm MỘT hộp dữ kiện (số engine tính, không có văn) rồi viết HAI bài, mỗi bài theo
  câu người đọc ở thị trường đó hay tìm. Nối `ban_goc` (hreflang) chỉ khi hai bài trả lời cùng một câu hỏi.
- Hộp: `cms/src/bai-khoi-tao/hop/<chủ đề>.json`, dựng bằng `cd engine && python -m scripts.hop_du_kien_blog`.
  Test engine `tests/test_hop_du_kien_blog.py` đỏ khi hộp lệch phép tính hiện tại (đổi lịch âm, trụ giờ, múi giờ mà quên chạy lại).
- Bài: `cms/src/bai-khoi-tao/hop-dot-<n>-vi/`, `…-en/` (trường `hop`). Test CMS `hop-du-kien.test.ts`: mọi con số > 31 trong bài phải
  có trong hộp; bản Anh nối về đúng bản Việt cùng hộp; `bai.test.ts`: qua bộ kiểm định CMS.
- Sổ từ khoá (`cms/src/lib/so-tu-khoa.ts`) có cột tiếng Anh `SO_TU_KHOA_EN`: công cụ / cụm kiến thức `/en/...` giữ từ khoá gốc,
  blog Anh chỉ nhận câu "what is / how to / vs / why". Cửa tự xuất bản (`tuXuatBanNeuDat`) dùng cột đúng ngôn ngữ của bài.

## Đã làm
| Đợt | Việc | Migration CMS |
|---|---|---|
| 0 | Xuất bản 8 bài tiếng Anh BLOG-EN (vẽ ảnh bìa tiếng Anh; bài Kua đổi tiêu đề vì "Kua Number:" tranh từ khoá công cụ) | `20261212_090000_blog_hop_dot_0` |
| 1 | 4 hộp (Tết lệch · Mèo/Thỏ · lá số Tử vi theo lịch Trung Quốc · giờ mùa hè) × 2 ngôn ngữ = 8 bài, ảnh bìa vẽ, tự xuất bản khi qua kiểm định | `20261212_090100_blog_hop_dot_1` |

Bài lên web vẫn ở trạng thái "Gửi duyệt", chữ ký Ban biên tập (EEAT-1). Bản Anh **chưa qua người đọc tiếng Anh bản xứ** — chủ dự án
duyệt đăng trước, người duyệt đọc lại sau (QTE-1b).

## Số liệu đáng nhớ (engine, lịch Hồ Ngọc Đức, Việt Nam UTC+7 · Trung Quốc UTC+8)
- 1968–2100: 6 năm Tết Việt Nam khác Tết Trung Quốc (1968, 1969, 1985, 2007, 2030, 2053); 1985 lệch 30 ngày (tháng nhuận khác chỗ).
- 1976–2025: 717 / 18.263 ngày (3,9 %) ra ngày âm khác; 163 ngày khác tháng hoặc năm âm; 31 ngày khác năm âm (khác con giáp).
- Giờ mùa hè lệch 60 phút, canh giờ dài 120 phút → quên trừ thì 50 % giờ sinh mùa hè đổi trụ giờ.

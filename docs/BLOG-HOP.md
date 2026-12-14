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
| 2 | Trụ phương Tây trước (chủ dự án 2026-12-12): 5 hộp (ngày giáp ranh cung hoàng đạo · số đường đời phổ biến · lá Tarot ngược · bản đồ lưu niên 100 tuổi trên mặt · xem chỉ tay tay nào) × 2 ngôn ngữ = 10 bài | `20261212_100000_blog_hop_dot_2` |
| 2 | Ảnh trong bài chuẩn như bài VI chuẩn hoá cho bài đã đăng đợt 0 + đợt 1 (bài tiếng Anh vẽ lại ảnh bìa) | `20261212_100100_blog_hop_anh_bo_sung` |
| 3 | Các mảng phương Đông (chủ dự án 2026-12-14): 5 hộp (mệnh Vô Chính Diệu · thân vượng / nhược · Kỳ Môn một năm · nhà hướng Tây · nhiều hào động) × 2 ngôn ngữ = 10 bài; bản Anh qua một agent đọc bản xứ soát và duyệt | `20261214_090000_blog_hop_dot_3` |

## Ảnh: cùng tiêu chí VI ⇔ EN (đợt 2)
- Mỗi bài hộp dữ kiện: ảnh bìa + **biểu đồ số liệu engine** (trường `bieu_do` trong JSON bài, vẽ bằng `veAnhDuLieu`; số trong
  biểu đồ cũng bị test khoá ⊂ hộp) + **sơ đồ các phần** (≥ 3 H2) + **ảnh câu hỏi thường gặp** (≥ 2 câu) — như khuôn BLOG-11.
- Nhãn ảnh, alt, chú thích theo ngôn ngữ của bài (`altAnh` / `chuThichAnh` có `en`); dải chân ảnh bài `/en/` ghi "Scan to read".
- Bài chỉ tay thuộc mảng `nhan_tuong` dùng `nhan_bia` để ảnh ghi "Chỉ tay" / "Palmistry".
- Lúc deploy, lô đợt 1 + 2 so ý định tìm kiếm với bài đã đăng cùng ngôn ngữ (`trungYDinh`) trước khi tự xuất bản: trùng → giữ nháp
  "Gửi duyệt" kèm lý do (bài RankYak / NotFair đăng sau không có trong repo).

## Đối chiếu trùng bài Việt đã có (đợt 2)
- Không trùng: cung hoàng đạo giáp ranh, lá Tarot ngược, xem chỉ tay tay nào.
- Gần: "số đường đời nào phổ biến nhất" có đoạn 33 hay 6 — cắt còn 2 câu, trỏ `/blog/tai-sao-than-so-hoc-ra-2-ket-qua-khac-nhau`;
  "xem tướng mặt theo tuổi" hẹp hơn bài xem tướng chung (`/blog/xem-tuong-cach-hieu-net-mat…`), từ khoá khác.

Bài lên web vẫn ở trạng thái "Gửi duyệt", chữ ký Ban biên tập (EEAT-1). Bản Anh **chưa qua người đọc tiếng Anh bản xứ** — chủ dự án
duyệt đăng trước, người duyệt đọc lại sau (QTE-1b).

## Bản Anh: agent đọc bản xứ (đợt 3)
Chủ dự án quyết (2026-12-14): bản Anh do một AI agent đóng vai người đọc tiếng Anh bản xứ đọc; chỗ nào không hiểu hoặc không tự
nhiên thì agent đề xuất sửa và duyệt luôn. Đợt 3: 28 chỗ sửa trên 5 bài, cả 5 bài được duyệt. Ràng buộc giao cho agent: không đổi
số, link, cấu trúc HTML, từ khoá chính, độ dài meta; không chữ hứa chắc chắn. Kiểm định CMS và test số ⊂ hộp chạy lại sau khi sửa.

## Đối chiếu trùng (đợt 3)
Sổ từ khoá chưa có trang nào đứng tên: mệnh vô chính diệu, thân vượng / thân nhược, Kỳ Môn Độn Giáp là gì (bổ ngữ "là gì" — trang
công cụ /ky-mon giữ từ khoá công cụ), nhà hướng Tây, nhiều hào động. Bài cách gieo 3 đồng xu (đã có) nói cách gieo, bài đợt 3 nói
cách đọc khi nhiều hào động — trỏ chéo bằng link công cụ.

## Số liệu đáng nhớ (engine, lịch Hồ Ngọc Đức, Việt Nam UTC+7 · Trung Quốc UTC+8)
- 1968–2100: 6 năm Tết Việt Nam khác Tết Trung Quốc (1968, 1969, 1985, 2007, 2030, 2053); 1985 lệch 30 ngày (tháng nhuận khác chỗ).
- 1976–2025: 717 / 18.263 ngày (3,9 %) ra ngày âm khác; 163 ngày khác tháng hoặc năm âm; 31 ngày khác năm âm (khác con giáp).
- Giờ mùa hè lệch 60 phút, canh giờ dài 120 phút → quên trừ thì 50 % giờ sinh mùa hè đổi trụ giờ.
- Đường đời 1940–2010 (25.933 ngày): 1, 3, 5, 7, 8, 9 mỗi số ~11,11 %; cộng hết chữ số thì số 2 chỉ 1,6 %; rút gọn từng phần thì 33 chỉ 0,88 %.
- Cung hoàng đạo 1976–2035 (giờ Việt Nam): Xử Nữ có năm bắt đầu 22/8 (5 năm), 23/8 (53), 24/8 (2); năm 2027 có 7/12 lần giao cung khác ngày giữa Việt Nam và Los Angeles.
- Tarot 78 lá: ngược → 44 lá "có điều kiện", 30 "chưa nên vội", 4 vẫn "có"; cả 15 lá nặng nhất khi xuôi đều nhẹ đi khi ngược.

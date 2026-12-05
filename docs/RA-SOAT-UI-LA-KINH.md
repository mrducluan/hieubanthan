# Rà soát UI la kinh (đo hướng nhà bằng điện thoại) — 2026-12-05

Chủ dự án gửi ảnh ứng dụng La bàn + Thước thuỷ của điện thoại, hỏi: hieuban.com khi dùng la kinh có màn hình giúp người
dùng định vị, chọn mốc chính xác như vậy không? Em chạy web + engine thật, giả lập Pixel 7 (cảm biến hướng
`deviceorientationabsolute`, nghiêng máy, GPS), chụp từng bước rồi chấm khắt khe.

## 1. Đã có (giữ)

| Hạng mục | Đánh giá |
|---|---|
| Đọc cảm biến (LK-1) | Tốt: iOS `webkitCompassHeading` + Android sự kiện tuyệt đối, bỏ sự kiện tương đối, bù xoay màn hình, giữ yên 1,5 giây lấy mẫu thô → engine tính trung bình, độ rung, so hai lần đo, chặn hiệu chỉnh iOS. Ngang ứng dụng la bàn của máy, hơn ở chỗ đo hai lần + báo nhiễu sắt thép. |
| Mặt la bàn | Tốt: 24 sơn, tô 8 cung theo mệnh quái, ô sơn dưới vạch sáng lên, kim cố định — đọc như la kinh thật. |
| Cách bản đồ | Có: dán / lấy GPS hai điểm, mở Google Maps; khung chấm trên ảnh vệ tinh **chỉ hiện khi đặt `NEXT_PUBLIC_GOOGLE_MAPS_KEY`** (máy thử không có — cần kiểm trên production). |

## 2. Lỗ hổng tìm thấy (chấm khắt khe)

| # | Mức | Lỗ hổng | Bằng chứng |
|---|---|---|---|
| L1 | Cao | **Không có màn hình đo riêng.** Lúc ngắm, la bàn nằm giữa trang: thanh đầu trang + thanh tab Phong thuỷ dính trên, tab dưới che ~25 % màn hình; phiếu đo bị tab dưới cắt chữ; ngón tay chạm nhầm là trang cuộn. Ứng dụng la bàn của máy dùng toàn màn hình. | ảnh 02, 05 |
| L2 | Cao | **Không có thước thuỷ.** Lời dặn "giữ máy nằm ngang" nhưng chỉ báo khi dựng quá 60° (một dòng chữ). Người dùng không thấy máy đang nghiêng 10–30°. | ảnh 03 |
| L3 | Vừa | **La bàn (bắc từ) và bản đồ (bắc thật) không cùng gốc**, lời nhắc ghi cứng "khoảng 1° ở Việt Nam"; ở nước ngoài lệch 5–15° (ảnh chủ dự án gửi ở Almaty: +5,2°) → đổi sơn. | — |
| L4 | Thấp | Màn hình có thể tắt / mờ giữa lúc đo; không có rung báo đã đo xong. | — |
| L5 | Thấp | Số lớn không kèm tên sơn đang ngắm (la bàn máy hiện "S 190°"). | ảnh 02 |

Không làm (cố ý): hiện vĩ độ / kinh độ trên màn hình đo như ảnh mẫu — phong thuỷ chỉ cần toạ độ để tính độ lệch từ, hiện
số toạ độ là phô dữ liệu vị trí không cần thiết (Luật 91/2025: tối thiểu hoá). Góc từ khuynh chỉ hiện trong khung lệch từ.

## 3. Đã nâng cấp

- **LV-1 màn hình la bàn toàn màn hình** (`components/huyen-hoc/ManDoLaBan.tsx`) — chỉ trên máy cảm ứng (`pointer: coarse`;
  máy tính giữ khối trong trang): mặt la bàn lớn, số độ lớn + hướng + **sơn đang ngắm**, du niên sống, **bọt thuỷ** (xanh ≤ 5°,
  vàng ≤ 20°, tím khi lệch; bọt chạy về mép cao như thước thật), nút "Giữ yên và đo" cao 48 px ở tầm ngón cái; khoá cuộn
  trang sau, **giữ màn hình sáng** (Wake Lock), Esc / nút ✕ dừng cảm biến; đo xong **rung nhẹ**, tự đóng và đưa phiếu đo vào
  giữa màn hình. Hook cảm biến chỉ thêm số nghiêng nguyên (beta/gamma) để vẽ — số độ chốt vẫn do engine tính.
- **LECH-TU** (L3): engine WMM2025 + nút "Tính độ lệch từ tại chỗ bạn đứng", đổi gốc bắc khi lệch ≥ 2° hoặc đổi sơn.
- Dùng chung ở Phong thuỷ nhà ở, Cố vấn (hướng không gian), Mặt bằng khai trương, Cẩm nang mặt bằng.

Kiểm: `e2e/la-kinh.spec.ts` (11 ca, gồm LV-1 trên khung điện thoại và LECH-TU).

## 4. Còn mở / đề xuất

1. Kiểm khung ảnh vệ tinh trên production (khoá Google Maps đã đặt chưa).
2. Thử trên máy thật iPhone + Android tầm trung (giả lập không bắt được nhiễu từ thật, độ trễ cảm biến).
3. Khi `cam.bot` cho thấy người dùng hay đo ở 20–40°: cân nhắc chặn nút đo từ 30° (hiện chặn từ 60°) — đo bằng PostHog
   trước khi đổi.

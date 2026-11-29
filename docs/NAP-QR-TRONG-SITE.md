# NAP-QR — nạp Sao ngay trong hieuban.com (29/11/2026)

Chủ dự án duyệt phương án C (trong 3: nhúng trang Pay2S bằng iframe · mở Pay2S ở tab mới · tự vẽ VietQR trong hộp).
Mockup: artifact "Nạp Sao trong hộp thoại".

## Vì sao
Trước: bấm "Quét QR" → rời site sang `payment.pay2s.vn` → trả xong mới quay về `/nap-sao/ket-qua` → về báo cáo.
Mất ưu đãi + đồng hồ + giao diện đúng lúc trả tiền; khách điện thoại (phần lớn, từ quảng cáo Meta) không quét được mã
đang hiện trên chính máy mình; ba lần chuyển trang.

## Cách làm
- Tiền được ghi nhận theo **nội dung chuyển khoản** `HBT` + mã đơn (webhook ngân hàng Pay2S, IPN, đối soát lịch sử) — không
  phụ thuộc trang Pay2S. Nên web tự vẽ mã VietQR cùng số tài khoản / số tiền / nội dung.
- `lib/thanh-toan/vietqr.ts` (hàm thuần): chuỗi VietQR chuẩn EMVCo / NAPAS, CRC16-CCITT, bảng mã ngân hàng → BIN. Mã ngân
  hàng lạ → không tự vẽ, dùng trang Pay2S như cũ. Vẽ QR bằng `lib/qr.ts` sẵn có (không thư viện mới).
- `lib/thanh-toan/chuyen-khoan.ts` (máy chủ): tài khoản nhận = tài khoản đầu tiên của `PAY2S_BANK_ACCOUNTS`; tên chủ tài
  khoản tuỳ chọn `PAY2S_TEN_CHU_TK`.
- `/api/thanh-toan/tao-don` vẫn tạo link Pay2S (giữ IPN) và trả thêm `chuyen_khoan`. Trình duyệt cũ vẫn có `checkoutUrl`.
- `/api/thanh-toan/don-cho`: GET đơn đang chờ còn hạn (mở lại đúng mã, không tạo đơn thứ hai); POST `{huy}` huỷ để chọn
  gói khác. Đơn đã huỷ / hết hạn mà tiền vẫn về thì `nap_sao_tu_cong` vẫn cộng (chỉ bỏ qua đơn đã trả / đã hoàn).
- `components/sao/ChuyenKhoanQr.tsx`: bước 2 của hộp nạp (`HopThoaiSao` → `NapNhanh`) và của trang `/nap-sao`.
  Điện thoại: "Lưu ảnh QR" (ảnh có mã + số tiền + nội dung) và "Gửi ảnh sang app" (Web Share, khi có) đứng cạnh mã, hướng dẫn
  3 bước, chép từng trường. Máy tính: mã lớn để quét bằng điện thoại. Hỏi trạng thái đơn 3 giây một lần và ngay khi khách
  quay lại tab; tiền về → "Đã nhận N Sao" → hộp gọi `xong()` để mở tiếp chương đang khoá (không tải lại trang).
- Sự kiện: `qr_shown`, `qr_action{kind: luu_anh|chia_se_anh|chep|tiep_don_cho|huy_don_cho}`, `payment_succeeded{nguon:
  trong_site}` (Meta / Google purchase ghi chung một hàm `ghiDaTra` với trang kết quả, mỗi đơn một lần).

## Chưa làm
- NAP-QR2 (2026-11-29): Hội viên năm (/hoi-vien, cả gia hạn + nâng hạng), Lì xì Tết 2027 (/li-xi-tet-2027, cả lối từ /nam/2027)
  và Hỏi chuyên gia (/hoi-chuyen-gia) cũng trả bằng mã VietQR ngay trên trang (`components/sao/HopChuyenKhoan.tsx`, chữ theo
  loại đơn ở `chuLoai`). Trả xong: hội viên → /tai-khoan#hoi-vien; lì xì → danh sách "Bao bạn đã tạo" ngay trên trang;
  câu hỏi → /tai-khoan/cau-hoi?don=…. Mã ngân hàng lạ → vẫn sang trang Pay2S như cũ. Không còn luồng mua nào tự đưa
  khách sang trang Pay2S khi cổng dựng được mã.
- Nút mở thẳng app ngân hàng (cần dịch vụ ngoài dl.vietqr.io — hỏi trước khi thêm).

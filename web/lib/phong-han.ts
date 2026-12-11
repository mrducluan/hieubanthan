// Phông chữ Hán (紫微斗數, 八字, câu trích cổ thư) — TÁCH khỏi bố cục gốc (tốc độ điện thoại, 2026-12-11).
// Noto Serif TC chia ~100 lát unicode-range → ~100 khai báo @font-face (≈ 37 KB CSS nén) từng nằm trong CSS chặn hiển thị
// của MỌI trang, kể cả trang không có một chữ Hán nào (trang chủ, /than-so, /blog).
// Tệp này CHỈ là tên phông (không gọi next/font) nên import ở đâu cũng không kéo CSS phông theo. CSS phông do
// `<NapPhongHan />` (components/khung/NapPhongHan.tsx) nạp, và chỉ khi component có chữ Hán THẬT SỰ được vẽ.
// Tên khớp tên next/font sinh cho Noto_Serif_TC (scripts/kiem-ngan-sach.mjs `kiemTenPhongHan` kiểm trên bản build, test ở lib/kiem-ngan-sach.test.mjs).
// Chữ Hán trang trí (watermark mờ, hình minh hoạ trang kiến thức) dùng tên này mà không gọi NapPhongHan: trang không nạp phông thì hiện phông hệ thống.

/** font-family cho chữ Hán: `style={{ fontFamily: PHONG_HAN }}`. */
export const PHONG_HAN = `"Noto Serif TC", "Noto Serif TC Fallback", serif`;

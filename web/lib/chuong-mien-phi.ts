// MP-3 (chủ dự án đổi 2026-12-24): khi đang thu Sao, ai cũng đọc trọn BA chương đầu của bài luận (trước là một chương).
// Một nguồn cho: cổng xem trước (lib/luan-giai-sao.ts), hỏi đáp (thẻ "Trả lời thẳng"), trang gói xem, /pricing.md.
// Bài ngắn không cho quá NỬA số chương (bài 4 chương → 2 chương) — không thì báo cáo 4 chương chỉ còn bán một chương.
export const CHUONG_MIEN_PHI_MAC_DINH = 3;

export function chuongMienPhiCho(cauHinh: number, tongChuong: number): number {
  const n = Number.isFinite(cauHinh) ? Math.max(0, Math.floor(cauHinh)) : CHUONG_MIEN_PHI_MAC_DINH;
  const tong = Number.isFinite(tongChuong) ? Math.max(0, Math.floor(tongChuong)) : 0;
  return Math.min(n, Math.floor(tong / 2));
}

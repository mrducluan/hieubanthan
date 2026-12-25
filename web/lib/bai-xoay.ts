// IDX-1 — rải link nội bộ: khối "Bài viết liên quan" ở ~700 trang kiến thức + trang công cụ trước đây đều trỏ về CÙNG 3 bài mới nhất
// của mảng (đo 25/12/2026: 20 trang mẫu chỉ trỏ tới 15 / 116 bài; bài cũ mất hết link mỗi khi có bài mới). Nay: ô đầu = bài mới nhất
// (Google tìm ra bài mới), các ô còn lại = bài chọn TẤT ĐỊNH theo đường dẫn trang → mỗi bài có một nhóm trang trỏ tới, ổn định qua các lần đăng.
// Hàm thuần, không gọi mạng.
export function bam(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** `ds` mới nhất trước. Xếp vòng theo slug (không theo ngày) để thêm bài mới ít làm xê dịch các trang khác. */
export function chonBaiTheoTrang<T extends { slug: string }>(ds: T[], n: number, duong?: string | null): T[] {
  if (!duong || ds.length <= n) return ds.slice(0, n);
  const dau = ds[0]!, vong = ds.slice(1).sort((a, b) => (a.slug < b.slug ? -1 : 1)), tu = bam(duong) % vong.length;
  return [dau, ...Array.from({ length: n - 1 }, (_, i) => vong[(tu + i) % vong.length]!)];
}

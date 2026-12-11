// Hàm thuần (không import alias) — dùng ở blog-gop, llms.txt; test node trực tiếp.
/** Bài có URL chuẩn trỏ sang trang KHÁC (không phải chính /blog/{slug}) — không vào sitemap / llms.txt / RSS: Google
 *  coi URL trong sitemap mà canonical về chỗ khác là tín hiệu mâu thuẫn. */
export function canonicalKhac(b: { slug: string; canonical?: string | null }): boolean {
  const c = (b.canonical ?? "").trim();
  if (!c) return false;
  try { return !new URL(c, "https://hieuban.com").pathname.replace(/\/+$/, "").endsWith(`/blog/${b.slug}`); } catch { return false; }
}

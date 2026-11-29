// BLOG-12 — alt chuẩn SEO cho ảnh bìa bài blog (thumbnail danh sách + đầu bài). Hàm THUẦN, không import → test bằng node --test.
// Alt tốt: mô tả đúng điều ảnh cho thấy + nêu chủ đề, ≤ 125 ký tự, không nhồi từ khoá, không rỗng, không chỉ lặp nguyên tiêu đề.
const gon = (s: string) => s.replace(/\s+/g, " ").trim();
const bo = (s: string) => gon(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Cắt ở ranh giới từ, tối đa `n` ký tự (thêm "…" khi cắt). */
function cat(s: string, n: number): string {
  const t = gon(s);
  if (t.length <= n) return t;
  const c = t.slice(0, n - 1), i = c.lastIndexOf(" ");
  return `${c.slice(0, i > n * 0.5 ? i : c.length).replace(/[,;:.\-–—]+$/, "")}…`;
}

/** `alt` CMS dùng được → giữ (cắt ≤ 125). Rỗng, quá ngắn hoặc chỉ lặp tiêu đề → "{tiêu đề} — ảnh bìa bài viết {môn}". */
export function altAnhBia({ alt, tieuDe, mon }: { alt?: string | null; tieuDe: string; mon?: string | null }): string {
  const a = gon(alt ?? "");
  if (a.length >= 25 && bo(a) !== bo(tieuDe)) return cat(a, 125);
  const duoi = ` — ảnh bìa bài viết${mon ? ` ${mon}` : ""}`;
  return cat(gon(tieuDe), 125 - duoi.length) + duoi;
}

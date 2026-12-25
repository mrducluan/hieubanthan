// IDX-1 — sitemap RIÊNG cho bài blog tiếng Việt đang cho index: Search Console → Trang → lọc theo sitemap này là thấy đúng
// bao nhiêu bài blog đã vào chỉ mục và lý do của bài chưa vào (sitemap.xml trộn ~1.100 URL nên không tách được).
// Cùng danh sách + lastmod với phần blog của sitemap.xml (một nguồn: dsBaiTongHop). Khai trong robots.txt.
import { dsBaiTongHop, duongBlog } from "@/lib/blog";
import { urlDayDu } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const ds = (await dsBaiTongHop()).filter((p) => !p.noindex);
  const dong = ds.map((p) => {
    const ngay = p.capNhat ?? p.ngay;
    return `<url><loc>${urlDayDu(duongBlog(p.slug))}</loc>${ngay ? `<lastmod>${new Date(ngay).toISOString()}</lastmod>` : ""}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${dong.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" } });
}

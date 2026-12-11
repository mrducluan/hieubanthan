// BLOG-EN — /en/blog/rss.xml: RSS 2.0 của blog tiếng Anh (bài CMS ngon_ngu = en, bỏ noindex). CMS lỗi → kênh rỗng hợp lệ.
import { dsBaiEn } from "@/lib/blog-en";
import { duongBaiEn } from "@/lib/blog-en-chu-de";
import { anhCms, cacChuyenMuc } from "@/lib/cms";
import { MO_TA_BLOG_EN } from "@/components/blog-en/TrangDsEn";
import { urlDayDu } from "@/lib/seo";

export const revalidate = 3600;

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const ds = (await dsBaiEn({ emLoi: true })).filter((b) => !b.noindex).slice(0, 50);
  const muc = ds.map((b) => {
    const url = urlDayDu(duongBaiEn(b.slug));
    const anh = anhCms(b.anh_bia, "vua");
    const moTa = b.meta?.description || b.mo_ta_ngan || b.tra_loi_nhanh;
    return [
      "<item>",
      `<title>${xml(b.tieu_de)}</title>`,
      `<link>${xml(url)}</link>`,
      `<guid isPermaLink="true">${xml(url)}</guid>`,
      b.publishedAt ? `<pubDate>${new Date(b.publishedAt).toUTCString()}</pubDate>` : "",
      moTa ? `<description>${xml(moTa)}</description>` : "",
      ...cacChuyenMuc(b).map((c) => `<category>${xml(c.ten)}</category>`),
      anh ? `<enclosure url="${xml(/^https?:/.test(anh.src) ? anh.src : urlDayDu(anh.src))}" type="image/${/\.png(\?|$)/i.test(anh.src) ? "png" : /\.jpe?g(\?|$)/i.test(anh.src) ? "jpeg" : "webp"}" length="0"/>` : "",
      "</item>",
    ].filter(Boolean).join("");
  }).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Hieuban Blog</title>
<link>${xml(urlDayDu("/en/blog"))}</link>
<atom:link href="${xml(urlDayDu("/en/blog/rss.xml"))}" rel="self" type="application/rss+xml"/>
<description>${xml(MO_TA_BLOG_EN)}</description>
<language>en</language>
${ds[0]?.publishedAt ? `<lastBuildDate>${new Date(ds[0].publishedAt).toUTCString()}</lastBuildDate>` : ""}
${muc}
</channel>
</rss>
`;
  return new Response(body, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}

/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — sitemap riêng của bản thử giản thể. Chưa bật ZH_HANS_INDEX → 404 (không khai trang noindex).
import { urlDayDu } from "@/lib/seo";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { CUM_ZH, duocIndexZh, duongCum, duongMuc, GOC_ZH, type MaCum } from "@/lib/zh-hans/goc";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!duocIndexZh()) return new Response("Not Found", { status: 404 });
  const ml = await mucLucZh();
  const cum = Object.keys(CUM_ZH) as MaCum[];
  const ds = [GOC_ZH, `${GOC_ZH}/ziwei`, `${GOC_ZH}/bazi`, `${GOC_ZH}/auspicious-dates`, `${GOC_ZH}/tarot`, `${GOC_ZH}/year-ahead`, `${GOC_ZH}/qi-men`, `${GOC_ZH}/i-ching`, `${GOC_ZH}/feng-shui`, `${GOC_ZH}/face-reading`, `${GOC_ZH}/palmistry`, `${GOC_ZH}/numerology`, `${GOC_ZH}/astrology`, `${GOC_ZH}/about`, ...cum.map(duongCum), ...cum.flatMap((c) => ml.cum[c].map((m) => duongMuc(c, m.slug)))];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ds.map((d) => `<url><loc>${urlDayDu(d)}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

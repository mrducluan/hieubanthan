// KO-1 — sitemap riêng của bản thử tiếng Hàn. KO_INDEX=0 → 404 (không khai trang noindex).
import { urlDayDu } from "@/lib/seo";
import { mucLucKo } from "@/lib/ko/engine";
import { CAC_CUM, duongCumKo, duongMucKo, GOC_KO, SAJU } from "@/lib/ko/goc";
import { duocIndexKo } from "@/lib/zh/cong-tac";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!duocIndexKo()) return new Response("Not Found", { status: 404 });
  const ml = await mucLucKo();
  const ds = [GOC_KO, SAJU, `${GOC_KO}/jamidusu`, `${GOC_KO}/auspicious-dates`, `${GOC_KO}/tarot`, `${GOC_KO}/year-ahead`, `${GOC_KO}/gimundungap`, `${GOC_KO}/juyeok`, `${GOC_KO}/pungsu`, `${GOC_KO}/gwansang`, `${GOC_KO}/songeum`, `${GOC_KO}/subihak`, `${GOC_KO}/jeomseongsul`, `${GOC_KO}/about`, ...CAC_CUM.map(duongCumKo), ...CAC_CUM.flatMap((c) => ml.cum[c].map((m) => duongMucKo(c, m.slug)))];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ds.map((d) => `<url><loc>${urlDayDu(d)}</loc></url>`).join("\n")}\n</urlset>\n`,
    { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

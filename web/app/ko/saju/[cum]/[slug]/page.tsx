import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangMucBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/ko";
import { mucLucKo, trangKo } from "@/lib/ko/engine";
import { BAN, CUM_KO, cumTuKo, duongCumKo, duongMucKo, GOC_KO, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ cum: string; slug: string }> };
const lay = cache(async (cum: string, slug: string) => {
  const c = cumTuKo(cum), t = c ? await trangKo(c, slug) : null;
  return c && t ? { c, t } : null;
});
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, x = await lay(p.cum, p.slug);
  return x ? metaKo({ title: x.t.tieu_de, description: x.t.mo_ta, path: duongMucKo(x.c, x.t.slug) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, x = await lay(p.cum, p.slug);
  if (!x) notFound();
  const { c, t } = x, duong = duongMucKo(c, t.slug), anh = urlDayDu("/thuong-hieu/avatar-512.png"), cc = TD.congCu[0]!;
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: cc.ten, duong: cc.duong }, { ten: CUM_KO[c].ten, duong: duongCumKo(c) }, { ten: t.ten, duong }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: t.h1, description: t.mo_ta, inLanguage: "ko", mainEntityOfPage: urlDayDu(duong), image: anh,
        author: { "@type": "Organization", name: "Hieuban 편집부", url: urlDayDu(`${GOC_KO}/about`) }, publisher: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/"), logo: anh } }} />
      <JsonLd data={ldHoiDapKo(t.hoi_dap)} />
      <TrangMucBan td={TD} goc={BAN} cc={cc} cum={c} t={t} ds={(await mucLucKo()).cum[c]} />
    </>
  );
}

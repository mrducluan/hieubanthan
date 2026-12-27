import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCumBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/ko";
import { mucLucKo } from "@/lib/ko/engine";
import { BAN, CUM_KO, cumTuKo, duongCumKo, duongMucKo, ldDuongDanKo, metaKo } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ cum: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cumTuKo((await params).cum);
  return c ? metaKo({ title: CUM_KO[c].tieuDe, description: CUM_KO[c].moTa, path: duongCumKo(c) }) : {};
}

export default async function Page({ params }: P) {
  const c = cumTuKo((await params).cum);
  if (!c) notFound();
  const x = CUM_KO[c], ds = (await mucLucKo()).cum[c], cc = TD.congCu[0]!;
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: cc.ten, duong: cc.duong }, { ten: x.ten, duong: duongCumKo(c) }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: x.ten, itemListElement: ds.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.ten, url: urlDayDu(duongMucKo(c, m.slug)) })) }} />
      <TrangCumBan td={TD} goc={BAN} cc={cc} cum={c} h1={x.h1} ds={ds} />
    </>
  );
}

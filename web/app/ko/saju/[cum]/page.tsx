import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanKo, LuoiMucKo } from "@/components/ko/Chung";
import { mucLucKo } from "@/lib/ko/engine";
import { CUM_KO, cumTuKo, duongCumKo, duongMucKo, ldDuongDanKo, metaKo, SAJU } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ cum: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cumTuKo((await params).cum);
  return c ? metaKo({ title: CUM_KO[c].tieuDe, description: CUM_KO[c].moTa, path: duongCumKo(c) }) : {};
}

export default async function Page({ params }: P) {
  const c = cumTuKo((await params).cum);
  if (!c) notFound();
  const x = CUM_KO[c], ds = (await mucLucKo()).cum[c], cap = [{ ten: "사주 보기", duong: SAJU }, { ten: x.ten, duong: duongCumKo(c) }];
  return (
    <>
      <JsonLd data={ldDuongDanKo(cap)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: x.ten, itemListElement: ds.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.ten, url: urlDayDu(duongMucKo(c, m.slug)) })) }} />
      <DuongDanKo cap={cap} />
      <h1 className="text-3xl">{x.h1}</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">{x.dan}</p>
      <LuoiMucKo cum={c} ds={ds} />
      <p className="mt-8"><Lien href={SAJU} className="btn-primary-v2 inline-flex min-h-12 items-center rounded-full px-8 font-semibold">무료로 사주 보기</Lien></p>
    </>
  );
}

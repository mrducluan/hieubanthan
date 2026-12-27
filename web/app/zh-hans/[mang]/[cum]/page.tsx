/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDanZh, LuoiMuc } from "@/components/zh-hans/Chung";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { CUM_ZH, cumTu, duongCum, duongMuc, GOC_ZH, ldDuongDanZh, metaZh } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ mang: string; cum: string }> };
export const TEN_CONG_CU = { ziwei: "紫微斗数排盘", bazi: "八字排盘" } as const;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, c = cumTu(p.mang, p.cum);
  return c ? metaZh({ title: CUM_ZH[c].tieuDe, description: CUM_ZH[c].moTa, path: duongCum(c) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, c = cumTu(p.mang, p.cum);
  if (!c) notFound();
  const x = CUM_ZH[c], ds = (await mucLucZh()).cum[c];
  const cap = [{ ten: TEN_CONG_CU[x.mang], duong: `${GOC_ZH}/${x.mang}` }, { ten: x.ten, duong: duongCum(c) }];
  return (
    <>
      <JsonLd data={ldDuongDanZh(cap)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: x.ten, itemListElement: ds.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.ten, url: urlDayDu(duongMuc(c, m.slug)) })) }} />
      <DuongDanZh cap={cap} />
      <h1 className="text-3xl">{x.h1}</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-fg-muted">{x.dan}</p>
      <LuoiMuc cum={c} ds={ds} />
      <p className="mt-8"><Lien href={`${GOC_ZH}/${x.mang}`} className="btn-primary-v2 inline-flex min-h-12 items-center rounded-full px-8 font-semibold">免费{TEN_CONG_CU[x.mang]}</Lien></p>
    </>
  );
}

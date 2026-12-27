/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCumBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hans";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { BAN, CUM_ZH, cumTu, duongCum, duongMuc, ldDuongDanZh, metaZh } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ mang: string; cum: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, c = cumTu(p.mang, p.cum);
  return c ? metaZh({ title: CUM_ZH[c].tieuDe, description: CUM_ZH[c].moTa, path: duongCum(c) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, c = cumTu(p.mang, p.cum);
  if (!c) notFound();
  const x = CUM_ZH[c], ds = (await mucLucZh()).cum[c], cc = TD.congCu.find((k) => k.cum.includes(c))!;
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: cc.ten, duong: cc.duong }, { ten: x.ten, duong: duongCum(c) }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: x.ten, itemListElement: ds.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.ten, url: urlDayDu(duongMuc(c, m.slug)) })) }} />
      <TrangCumBan td={TD} goc={BAN} cc={cc} cum={c} h1={x.h1} ds={ds} />
    </>
  );
}

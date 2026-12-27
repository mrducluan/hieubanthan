/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangMucBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hans";
import { mucLucZh, trangZh } from "@/lib/zh-hans/engine";
import { BAN, CUM_ZH, cumTu, duongCum, duongMuc, GOC_ZH, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

type P = { params: Promise<{ mang: string; cum: string; slug: string }> };
const lay = cache(async (mang: string, cum: string, slug: string) => {
  const c = cumTu(mang, cum);
  const t = c ? await trangZh(c, slug) : null;
  return c && t ? { c, t } : null;
});

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params, x = await lay(p.mang, p.cum, p.slug);
  return x ? metaZh({ title: x.t.tieu_de, description: x.t.mo_ta, path: duongMuc(x.c, x.t.slug) }) : {};
}

export default async function Page({ params }: P) {
  const p = await params, x = await lay(p.mang, p.cum, p.slug);
  if (!x) notFound();
  const { c, t } = x, duong = duongMuc(c, t.slug), cc = TD.congCu.find((k) => k.cum.includes(c))!;
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: cc.ten, duong: cc.duong }, { ten: CUM_ZH[c].ten, duong: duongCum(c) }, { ten: t.ten, duong }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: t.h1, description: t.mo_ta, inLanguage: "zh-Hans", mainEntityOfPage: urlDayDu(duong), image: urlDayDu("/thuong-hieu/avatar-512.png"),
        author: { "@type": "Organization", name: "Hieuban 编辑部", url: urlDayDu(`${GOC_ZH}/about`) }, publisher: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/"), logo: urlDayDu("/thuong-hieu/avatar-512.png") } }} />
      <JsonLd data={ldHoiDap(t.hoi_dap)} />
      <TrangMucBan td={TD} goc={BAN} cc={cc} cum={c} t={t} cumKia={c === "sao" ? "cung" : "sao"} ds={(await mucLucZh()).cum[c]} nhac={c === "sao" ? t.nhac?.replace("这一宫", "疾厄宫") : t.nhac} />
    </>
  );
}

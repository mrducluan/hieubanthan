/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hans";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { BAN, GOC_ZH, ldHoiDap, metaZh, MO_TA_SITE_ZH } from "@/lib/zh-hans/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaZh({ title: "免费紫微斗数、八字排盘与白话解说", description: MO_TA_SITE_ZH, path: GOC_ZH });

export default async function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "zh-Hans", name: "Hieuban 中文版", url: urlDayDu(GOC_ZH), description: MO_TA_SITE_ZH }} />
      <JsonLd data={ldHoiDap(TD.trangChu.hoi)} />
      <TrangChuBan td={TD} goc={BAN} ml={await mucLucZh()} />
    </>
  );
}

import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hant";
import { mucLucZh } from "@/lib/zh/engine";
import { BAN, GOC_ZH, ldHoiDap, metaZh, MO_TA_SITE_ZH } from "@/lib/zh/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaZh({ title: "免費紫微斗數、八字排盤與白話解說", description: MO_TA_SITE_ZH, path: GOC_ZH });

export default async function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "zh-Hant", name: "Hieuban 中文版", url: urlDayDu(GOC_ZH), description: MO_TA_SITE_ZH }} />
      <JsonLd data={ldHoiDap(TD.trangChu.hoi)} />
      <TrangChuBan td={TD} goc={BAN} ml={await mucLucZh()} />
    </>
  );
}

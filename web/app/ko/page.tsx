import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/ko";
import { mucLucKo } from "@/lib/ko/engine";
import { BAN, GOC_KO, ldHoiDapKo, metaKo, MO_TA_SITE_KO } from "@/lib/ko/goc";
import { urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaKo({ title: "무료 사주풀이, 쉬운 말로 읽는 내 사주", description: MO_TA_SITE_KO, path: GOC_KO });

export default async function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", inLanguage: "ko", name: "Hieuban 한국어", url: urlDayDu(GOC_KO), description: MO_TA_SITE_KO }} />
      <JsonLd data={ldHoiDapKo(TD.trangChu.hoi)} />
      <TrangChuBan td={TD} goc={BAN} ml={await mucLucKo()} />
    </>
  );
}

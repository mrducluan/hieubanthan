import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCongCuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/ko";
import { mucLucKo } from "@/lib/ko/engine";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const CC = TD.congCu.find((c) => c.mon === "tu-vi")!;
export const metadata: Metadata = metaKo({ title: CC.tieuDe, description: CC.moTa, path: CC.duong });

export default async function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: CC.ten, duong: CC.duong }])} />
      <JsonLd data={ldDichVuKo(CC)} />
      <JsonLd data={ldHoiDapKo(CC.hoi)} />
      <TrangCongCuBan td={TD} goc={BAN} cc={CC} ml={await mucLucKo()} />
    </>
  );
}

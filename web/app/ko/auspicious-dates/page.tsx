import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangLichBan } from "@/components/ban/TrangLichBan";
import { TD } from "@/lib/ban/ko";
import PHU from "@/lib/ban/phu/lich-ko.json";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const L = TD.lich;
export const metadata: Metadata = metaKo({ title: L.tieuDe, description: L.moTa, path: L.duong });

export default async function Page({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: L.ten, duong: L.duong }])} />
      <JsonLd data={ldDichVuKo(L)} />
      <JsonLd data={ldHoiDapKo(L.hoi)} />
      <TrangLichBan td={TD} goc={BAN} ngay={(await searchParams).ngay} phu={PHU} />
    </>
  );
}

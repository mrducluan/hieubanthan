import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangLichBan } from "@/components/ban/TrangLichBan";
import { TD } from "@/lib/ban/zh-hant";
import PHU from "@/lib/ban/phu/lich-zh-hant.json";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh/goc";

const L = TD.lich;
export const metadata: Metadata = metaZh({ title: L.tieuDe, description: L.moTa, path: L.duong });

export default async function Page({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: L.ten, duong: L.duong }])} />
      <JsonLd data={ldDichVu(L)} />
      <JsonLd data={ldHoiDap(L.hoi)} />
      <TrangLichBan td={TD} goc={BAN} ngay={(await searchParams).ngay} phu={PHU} />
    </>
  );
}

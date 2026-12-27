/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangLichBan } from "@/components/ban/TrangLichBan";
import { TD } from "@/lib/ban/zh-hans";
import PHU from "@/lib/ban/phu/lich-zh-hans.json";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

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

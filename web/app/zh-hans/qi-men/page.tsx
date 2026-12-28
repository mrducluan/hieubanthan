/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangKyMonBan } from "@/components/ban/TrangKyMonBan";
import { TD } from "@/lib/ban/zh-hans";
import PHU from "@/lib/ban/phu/km-zh-hans.json";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

const K = TD.kyMon;
export const metadata: Metadata = metaZh({ title: K.tieuDe, description: K.moTa, path: K.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: K.ten, duong: K.duong }])} />
      <JsonLd data={ldDichVu(K)} />
      <JsonLd data={ldHoiDap(K.hoi)} />
      <TrangKyMonBan td={TD} goc={BAN} phu={PHU} />
    </>
  );
}

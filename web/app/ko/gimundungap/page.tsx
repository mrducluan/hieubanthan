import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangKyMonBan } from "@/components/ban/TrangKyMonBan";
import { TD } from "@/lib/ban/ko";
import PHU from "@/lib/ban/phu/km-ko.json";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const K = TD.kyMon;
export const metadata: Metadata = metaKo({ title: K.tieuDe, description: K.moTa, path: K.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: K.ten, duong: K.duong }])} />
      <JsonLd data={ldDichVuKo(K)} />
      <JsonLd data={ldHoiDapKo(K.hoi)} />
      <TrangKyMonBan td={TD} goc={BAN} phu={PHU} />
    </>
  );
}

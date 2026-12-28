import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChiemTinhBan } from "@/components/ban/TrangChiemTinhBan";
import { TD } from "@/lib/ban/ko";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const T = TD.chiemTinh;
export const metadata: Metadata = metaKo({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVuKo(T)} />
      <JsonLd data={ldHoiDapKo(T.hoi)} />
      <TrangChiemTinhBan td={TD} goc={BAN} />
    </>
  );
}

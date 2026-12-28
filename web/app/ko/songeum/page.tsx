import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChiTayBan } from "@/components/ban/TrangChiTayBan";
import { TD } from "@/lib/ban/ko";
import PHU from "@/lib/ban/phu/ct-ko.json";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const T = TD.chiTay;
export const metadata: Metadata = metaKo({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: TD.nhanTuong.ten, duong: TD.nhanTuong.duong }, { ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVuKo(T)} />
      <JsonLd data={ldHoiDapKo(T.hoi)} />
      <TrangChiTayBan td={TD} goc={BAN} phu={PHU} />
    </>
  );
}

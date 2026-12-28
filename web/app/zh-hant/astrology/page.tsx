import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChiemTinhBan } from "@/components/ban/TrangChiemTinhBan";
import { TD } from "@/lib/ban/zh-hant";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh/goc";

const T = TD.chiemTinh;
export const metadata: Metadata = metaZh({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVu(T)} />
      <JsonLd data={ldHoiDap(T.hoi)} />
      <TrangChiemTinhBan td={TD} goc={BAN} />
    </>
  );
}

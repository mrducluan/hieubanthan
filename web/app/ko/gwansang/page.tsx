import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangNhanTuongBan } from "@/components/ban/TrangNhanTuongBan";
import { TD } from "@/lib/ban/ko";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

const T = TD.nhanTuong;
export const metadata: Metadata = metaKo({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVuKo(T)} />
      <JsonLd data={ldHoiDapKo(T.hoi)} />
      <TrangNhanTuongBan td={TD} goc={BAN} />
    </>
  );
}

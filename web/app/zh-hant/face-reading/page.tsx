import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangNhanTuongBan } from "@/components/ban/TrangNhanTuongBan";
import { TD } from "@/lib/ban/zh-hant";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh/goc";

const T = TD.nhanTuong;
export const metadata: Metadata = metaZh({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVu(T)} />
      <JsonLd data={ldHoiDap(T.hoi)} />
      <TrangNhanTuongBan td={TD} goc={BAN} />
    </>
  );
}

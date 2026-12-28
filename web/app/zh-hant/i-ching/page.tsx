import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangKinhDichBan } from "@/components/ban/TrangKinhDichBan";
import { TD } from "@/lib/ban/zh-hant";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh/goc";

const T = TD.kinhDich;
export const metadata: Metadata = metaZh({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVu(T)} />
      <JsonLd data={ldHoiDap(T.hoi)} />
      <TrangKinhDichBan td={TD} goc={BAN} />
    </>
  );
}

/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangThanSoBan } from "@/components/ban/TrangThanSoBan";
import { TD } from "@/lib/ban/zh-hans";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

const T = TD.thanSo;
export const metadata: Metadata = metaZh({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVu(T)} />
      <JsonLd data={ldHoiDap(T.hoi)} />
      <TrangThanSoBan td={TD} goc={BAN} />
    </>
  );
}

/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangChiTayBan } from "@/components/ban/TrangChiTayBan";
import { TD } from "@/lib/ban/zh-hans";
import PHU from "@/lib/ban/phu/ct-zh-hans.json";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

const T = TD.chiTay;
export const metadata: Metadata = metaZh({ title: T.tieuDe, description: T.moTa, path: T.duong });

export default function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: TD.nhanTuong.ten, duong: TD.nhanTuong.duong }, { ten: T.ten, duong: T.duong }])} />
      <JsonLd data={ldDichVu(T)} />
      <JsonLd data={ldHoiDap(T.hoi)} />
      <TrangChiTayBan td={TD} goc={BAN} phu={PHU} />
    </>
  );
}

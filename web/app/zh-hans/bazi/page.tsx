/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCongCuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hans";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

const CC = TD.congCu.find((c) => c.mon === "bat-tu")!;
export const metadata: Metadata = metaZh({ title: CC.tieuDe, description: CC.moTa, path: CC.duong });

export default async function Page() {
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: CC.ten, duong: CC.duong }])} />
      <JsonLd data={ldDichVu(CC)} />
      <JsonLd data={ldHoiDap(CC.hoi)} />
      <TrangCongCuBan td={TD} goc={BAN} cc={CC} ml={await mucLucZh()} />
    </>
  );
}

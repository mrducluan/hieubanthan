/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCongCuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/zh-hans";
import { chuNamToi } from "@/lib/ban/nam-toi";
import { mucLucZh } from "@/lib/zh-hans/engine";
import { BAN, ldDichVu, ldDuongDanZh, ldHoiDap, metaZh } from "@/lib/zh-hans/goc";

export async function generateMetadata(): Promise<Metadata> {
  const { cc } = await chuNamToi(TD);
  return metaZh({ title: cc.tieuDe, description: cc.moTa, path: cc.duong });
}

export default async function Page() {
  const [{ cc, nam }, ml] = await Promise.all([chuNamToi(TD), mucLucZh()]);
  return (
    <>
      <JsonLd data={ldDuongDanZh([{ ten: cc.ten, duong: cc.duong }])} />
      <JsonLd data={ldDichVu(cc)} />
      <JsonLd data={ldHoiDap(cc.hoi)} />
      <TrangCongCuBan td={TD} goc={BAN} cc={cc} ml={ml} nam={nam} />
    </>
  );
}

import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrangCongCuBan } from "@/components/ban/TrangBan";
import { TD } from "@/lib/ban/ko";
import { chuNamToi } from "@/lib/ban/nam-toi";
import { mucLucKo } from "@/lib/ko/engine";
import { BAN, ldDichVuKo, ldDuongDanKo, ldHoiDapKo, metaKo } from "@/lib/ko/goc";

export async function generateMetadata(): Promise<Metadata> {
  const { cc } = await chuNamToi(TD);
  return metaKo({ title: cc.tieuDe, description: cc.moTa, path: cc.duong });
}

export default async function Page() {
  const [{ cc, nam }, ml] = await Promise.all([chuNamToi(TD), mucLucKo()]);
  return (
    <>
      <JsonLd data={ldDuongDanKo([{ ten: cc.ten, duong: cc.duong }])} />
      <JsonLd data={ldDichVuKo(cc)} />
      <JsonLd data={ldHoiDapKo(cc.hoi)} />
      <TrangCongCuBan td={TD} goc={BAN} cc={cc} ml={ml} nam={nam} />
    </>
  );
}

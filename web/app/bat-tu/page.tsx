// Bát tự — chữ trang (SEO, đầu trang, giới thiệu + hỏi đáp, khối) sửa được ở CMS "Trang website"; mặc định: lib/so-trang.ts.
// EN-ALL GĐ 3d: /en/bazi là rewrite của trang này (proxy, `x-ngon-ngu: en`) — metadata bản Anh từ lib/so-trang-en.ts.
import type { Metadata } from "next";
import { TrangCongCu } from "@/components/cms/TrangCongCu";
import { apDungSeo, layNoiDungTrang, metaMacDinh } from "@/lib/noi-dung-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaCongCuEn } from "@/lib/en/seo";
import { BatTu } from "./BatTu";

const DUONG = "/bat-tu";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaCongCuEn(DUONG);
  return apDungSeo(metaMacDinh(DUONG), await layNoiDungTrang(DUONG));
}

export default async function Page(p: { searchParams: Promise<{ kw?: string }> }) {
  const [{ kw }, { ngonNgu }] = await Promise.all([p.searchParams, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  return <TrangCongCu duong={DUONG} mang="bat_tu" kw={en ? undefined : kw} gia={en ? undefined : { moDun: "battu", mienPhi: "tứ trụ, năm hành và ba chương đầu" }}><BatTu /></TrangCongCu>;
}

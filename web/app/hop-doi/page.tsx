// Hợp đôi — chữ trang (SEO, đầu trang, giới thiệu + hỏi đáp, khối) sửa được ở CMS "Trang website"; mặc định: lib/so-trang.ts.
import type { Metadata } from "next";
import { TrangCongCu } from "@/components/cms/TrangCongCu";
import { apDungSeo, layNoiDungTrang, metaMacDinh } from "@/lib/noi-dung-trang";
import { dichVuDangMo } from "@/lib/thanh-toan/dich-vu";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaCongCuEn } from "@/lib/en/seo";
import { HopDoi } from "./HopDoi";

const DUONG = "/hop-doi";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaCongCuEn(DUONG);
  return apDungSeo(metaMacDinh(DUONG), await layNoiDungTrang(DUONG));
}

export default async function Page() {
  const { ngonNgu } = await ngonNguMayChu();
  // UX-TD: thẻ "Hội viên & Chuyên gia" chỉ hiện dịch vụ đang mở ở bản Việt (không dẫn vào khung "Sắp có").
  const dichVu = ngonNgu === "en" ? { hoiVien: false, chuyenGia: false } : await dichVuDangMo();
  return <TrangCongCu duong={DUONG} mang="than_so"><HopDoi dichVu={dichVu} /></TrangCongCu>;
}

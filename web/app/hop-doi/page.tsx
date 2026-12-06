// Hợp đôi — chữ trang (SEO, đầu trang, giới thiệu + hỏi đáp, khối) sửa được ở CMS "Trang website"; mặc định: lib/so-trang.ts.
import type { Metadata } from "next";
import { TrangCongCu } from "@/components/cms/TrangCongCu";
import { apDungSeo, layNoiDungTrang, metaMacDinh } from "@/lib/noi-dung-trang";
import { dichVuDangMo } from "@/lib/thanh-toan/dich-vu";
import { HopDoi } from "./HopDoi";

const DUONG = "/hop-doi";

export async function generateMetadata(): Promise<Metadata> {
  return apDungSeo(metaMacDinh(DUONG), await layNoiDungTrang(DUONG));
}

export default async function Page() {
  // UX-TD: thẻ "Hội viên & Chuyên gia" chỉ hiện dịch vụ đang mở (không dẫn vào khung "Sắp có").
  const dichVu = await dichVuDangMo();
  return <TrangCongCu duong={DUONG} mang="than_so"><HopDoi dichVu={dichVu} /></TrangCongCu>;
}

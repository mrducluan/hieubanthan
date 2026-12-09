import type { Metadata } from "next";
import { Suspense } from "react";
import { KhungTai } from "@/components/khung/TieuDe";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN } from "@/lib/chu/tai-khoan";
import { BanThan } from "./BanThan";

const META: Metadata = {
  title: "Hồ sơ bản thân",
  description: "Trang của bạn: bốn con số chủ đạo, nhịp ngày – tháng – năm cá nhân, bản đồ con số và lối tắt sang hợp đôi, huyền học.",
  alternates: { canonical: "/ban-than" },
  // Trang cá nhân (nội dung theo hồ sơ trên máy) — bài đọc công khai để index là /than-so.
  robots: { index: false, follow: true },
  openGraph: { title: "Hồ sơ bản thân", description: "Trang của bạn: bốn con số chủ đạo, nhịp ngày – tháng – năm cá nhân, bản đồ con số và lối tắt sang hợp đôi, huyền học.", url: "/ban-than" },
};

const DUONG = "/ban-than";

export async function generateMetadata(): Promise<Metadata> {
  const { ngonNgu } = await ngonNguMayChu();
  if (ngonNgu === "en") {
    const c = taoChu(CHU_TAI_KHOAN, null, "en");
    return {
      title: c("bt.meta_td"),
      description: c("bt.meta_mo"),
      alternates: { canonical: "/en/me" },
      robots: { index: false, follow: true },
      openGraph: { title: c("bt.meta_td"), description: c("bt.meta_mo"), url: "/en/me" },
    };
  }
  return apDungSeo(META, await layNoiDungTrang(DUONG));
}

export default async function Page() {
  const { ngonNgu } = await ngonNguMayChu();
  const nd = ngonNgu === "en" ? null : await layNoiDungTrang(DUONG);
  return (
    <>
      <Suspense fallback={<KhungTai />}>
        <BanThan />
      </Suspense>
      {nd && <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mx-auto mt-12 max-w-5xl" />}
      {nd && <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mx-auto mt-12 max-w-5xl" />}
    </>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { KhungTai } from "@/components/khung/TieuDe";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN } from "@/lib/chu/tai-khoan";
import { BaiDaLuu } from "./BaiDaLuu";

// LG-ĐS — bài luận người dùng tự lưu vào tài khoản. Trang riêng tư: không index, không vào sitemap.
export async function generateMetadata(): Promise<Metadata> {
  const { ngonNgu } = await ngonNguMayChu();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);
  return {
    title: c("bl.meta_td"),
    description: c("bl.meta_mo"),
    robots: { index: false, follow: false },
    alternates: { canonical: ngonNgu === "en" ? "/en/me/saved" : "/ban-than/bai-da-luu" },
  };
}

export default async function Page() {
  const { ngonNgu } = await ngonNguMayChu();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl sm:text-4xl">{c("bl.meta_td")}</h1>
      <p className="mt-2 text-sm text-fg-muted" data-testid="giai-thich-luu">{c("bl.giai_thich")}</p>
      <Suspense fallback={<KhungTai />}>
        <BaiDaLuu />
      </Suspense>
    </div>
  );
}

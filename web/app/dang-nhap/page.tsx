import type { Metadata } from "next";
import { Suspense } from "react";
import { DangNhap } from "./DangNhap";
import { cauHinhGoogle } from "@/lib/google-dang-nhap";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN } from "@/lib/chu/tai-khoan";

export async function generateMetadata(): Promise<Metadata> {
  const { ngonNgu } = await ngonNguMayChu();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);
  if (ngonNgu === "en") {
    return {
      title: c("dn.tieu_de_trang"),
      description: "Sign in to sync your saved readings, Star balance, and member access across devices.",
      alternates: { canonical: "/en/sign-in" },
      robots: { index: false },
    };
  }
  return { title: c("dn.tieu_de_trang"), robots: { index: false } };
}

export default function Page() {
  return (
    <Suspense>
      {/* DN-3: có GOOGLE_CLIENT_ID/SECRET → nút Google đi qua hieuban.com (không lộ tên miền Supabase). */}
      <DangNhap googleQuaSite={cauHinhGoogle() !== null} />
    </Suspense>
  );
}

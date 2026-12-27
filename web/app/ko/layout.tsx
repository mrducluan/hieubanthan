// UI-5 — khung (menu, chân trang, tab dưới…) nằm ở bố cục gốc app/layout.tsx, dùng chung với bản Việt / Anh; ở đây chỉ khai metadata dự phòng.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MO_TA_SITE_KO } from "@/lib/ko/goc";

export const metadata: Metadata = { title: { absolute: "페이지를 찾을 수 없어요 | Hieuban" }, description: MO_TA_SITE_KO, robots: { index: false, follow: true } };   // trang con tự khai đè
export default function Layout({ children }: { children: ReactNode }) { return children; }

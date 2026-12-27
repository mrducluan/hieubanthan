/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// UI-5 — khung (menu, chân trang, tab dưới…) nằm ở bố cục gốc app/layout.tsx, dùng chung với bản Việt / Anh; ở đây chỉ khai metadata dự phòng.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MO_TA_SITE_ZH } from "@/lib/zh-hans/goc";

export const metadata: Metadata = { title: { absolute: "找不到这一页｜Hieuban" }, description: MO_TA_SITE_ZH, robots: { index: false, follow: true } };   // trang con tự khai đè
export default function Layout({ children }: { children: ReactNode }) { return children; }

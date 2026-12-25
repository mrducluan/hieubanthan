"use client";
// Dải xem nháp chỉ ban biên tập thấy → tải riêng khi cần, khách không phải tải (ngân sách JS bố cục, web/ngan-sach.json).
import dynamic from "next/dynamic";

export const DaiXemNhap = dynamic(() => import("@/components/cms/DaiXemNhapThan"));

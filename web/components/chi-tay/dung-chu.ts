"use client";
import { useMemo } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { chuChiTay } from "@/lib/chu/chi-tay";

/** Chữ của các khối chỉ tay theo ngôn ngữ trang (ba bản Hán / Hàn: lớp phủ khoá `ct`). */
export function useChuChiTay() {
  const { ngonNgu, ban } = useNgonNgu();
  return useMemo(() => chuChiTay(ngonNgu === "en", ban?.phu.ct), [ngonNgu, ban]);
}

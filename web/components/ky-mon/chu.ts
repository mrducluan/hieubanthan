"use client";
// BA-4 — chữ khối Kỳ Môn theo ngôn ngữ trang (bảng lib/chu/ky-mon.ts; ba bản Hàn / Hoa phủ bằng khoá `km`).
import { useMemo } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { chuKm } from "@/lib/chu/ky-mon";

export function useChuKm() {
  const { ngonNgu, ban } = useNgonNgu();
  return useMemo(() => chuKm(ngonNgu, ban?.phu.km), [ngonNgu, ban]);
}

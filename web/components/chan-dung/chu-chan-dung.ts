"use client";
// EN-ALL GĐ 8 — đọc chữ Chân dung tổng hợp + Thời gian tới (lib/chu/chan-dung.ts) theo ngôn ngữ trang. Bản Việt = đúng chữ cũ.
import { useMemo } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_CHAN_DUNG_UI, CHU_THOI_GIAN_UI } from "@/lib/chu/chan-dung";

export function useChuChanDung() {
  const { ngonNgu, ban } = useNgonNgu();
  return useMemo(() => ({ t: taoChu(CHU_CHAN_DUNG_UI, ban?.phu.chan_dung, ngonNgu), en: ngonNgu === "en" }), [ngonNgu, ban]);
}

export function useChuThoiGian() {
  const { ngonNgu, ban } = useNgonNgu();
  return useMemo(() => ({ t: taoChu(CHU_THOI_GIAN_UI, ban?.phu.thoi_gian, ngonNgu), en: ngonNgu === "en" }), [ngonNgu, ban]);
}

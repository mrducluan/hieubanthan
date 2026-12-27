"use client";
// UI-5 — chữ khung (thanh đầu, chân, hộp cookie) theo trang đang mở: bản Việt / Anh từ CHU_KHUNG, bản dùng kho lời riêng từ lớp phủ.
import { CHU_KHUNG } from "@/lib/khung-en";
import { chuKhungBan, type ChuKhung } from "@/lib/ban/chu-khung";
import { useNgonNgu } from "./NgonNgu";

export function useChuKhung(): ChuKhung {
  const { ngonNgu, ban } = useNgonNgu();
  return ban ? chuKhungBan(ban.k) : CHU_KHUNG[ngonNgu];
}

"use client";
// UI-6 — trang công cụ của /zh-hant, /zh-hans, /ko dựng bằng ĐÚNG trang Bát tự / Tử vi của bản Việt – Anh (bài luận 12 chương, bản đồ, hỏi
// đáp…); chữ lấy ở lớp phủ `lib/ban/phu/<mã>.json`, lời do engine trả theo mã ngôn ngữ. Tải sau khi người đọc gửi form nên trang vào không nặng thêm.
import type { ComponentType } from "react";
import { PhuThem } from "@/components/ban/PhuThem";
import { BatTu } from "@/app/bat-tu/BatTu";
import { TuVi } from "@/app/tu-vi/TuVi";
import type { MaMon } from "@/lib/ban/kieu";

export type LopPhu = Record<string, Record<string, string>>;
export const TAI_PHU: Record<string, () => Promise<{ default: LopPhu }>> = {
  ko: () => import("@/lib/ban/phu/ko.json"),
  "zh-hant": () => import("@/lib/ban/phu/zh-hant.json"),
  "zh-hans": () => import("@/lib/ban/phu/zh-hans.json"),
};
const TRANG: Record<MaMon, ComponentType> = { "bat-tu": BatTu, "tu-vi": TuVi };

export default function BaiThat({ mon, phu }: { mon: MaMon; phu: LopPhu }) {
  const Trang = TRANG[mon];
  return <PhuThem phu={phu}><Trang /></PhuThem>;
}

"use client";
// UI-6 — trang công cụ của /zh-hant, /zh-hans, /ko dựng bằng ĐÚNG trang của bản Việt – Anh (bài luận, bản đồ, hỏi đáp…); chữ lấy ở lớp phủ
// `lib/ban/phu/<mã>.json`, lời do engine trả theo mã ngôn ngữ. Tải sau khi người đọc gửi form nên trang vào không nặng thêm.
import dynamic from "next/dynamic";
import { PhuThem } from "@/components/ban/PhuThem";
import type { MaMon } from "@/lib/ban/kieu";

export type LopPhu = Record<string, Record<string, string>>;
/** Các năm chọn được ở trang vận năm (engine trả). */
export interface NamChon { cac_nam: number[]; mac_dinh: number | null }
const BatTu = dynamic(() => import("@/app/bat-tu/BatTu").then((m) => m.BatTu));
const TuVi = dynamic(() => import("@/app/tu-vi/TuVi").then((m) => m.TuVi));
const ThoiGianToi = dynamic(() => import("@/app/thoi-gian-toi/ThoiGianToi").then((m) => m.ThoiGianToi));

export default function BaiThat({ mon, phu, nam }: { mon: MaMon; phu: LopPhu; nam?: NamChon }) {
  return <PhuThem phu={phu}>{mon === "thoi-gian" ? <ThoiGianToi cacNam={nam?.cac_nam ?? []} namBanDau={nam?.mac_dinh ?? null} /> : mon === "tu-vi" ? <TuVi /> : <BatTu />}</PhuThem>;
}

"use client";
// UI-6 — câu ghép ngay chỗ hiển thị của bản dùng lớp chữ phủ (/zh-hant, /zh-hans, /ko). `en ? D("Read more") : "Đọc thêm"`: bản Anh nhận
// đúng câu tiếng Anh, ba bản kia tra câu ấy trong `phu.cau` (khoá = câu tiếng Anh, `{0}` = chỗ chèn). Dùng được cả trong hàm xử lý sự kiện:
// ở trình duyệt đọc biến của trang (một trang chỉ có một ngôn ngữ), trên máy chủ đọc ngữ cảnh của lượt dựng.
import { use } from "react";
import { NguCanh } from "./NgonNgu";
import { maPhu, phuHien } from "@/lib/phu-hien";

/** Mã ngôn ngữ của trang ("en", "ko", "zh-hant"…) ở chỗ không có hook. */
export const maHien = (): string => (typeof window === "undefined" ? use(NguCanh).ma : maPhu() || "en");

export function D(cau: string, ...thay: (string | number | null | undefined)[]): string {
  // `use` gọi được trong nhánh điều kiện / vòng lặp; máy chủ chỉ chạy hàm này lúc dựng trang.
  const bang = typeof window === "undefined" ? use(NguCanh).ban?.phu.cau : phuHien("cau");
  const s = bang?.[cau] ?? cau;
  return thay.length ? s.replace(/\{(\d)\}/g, (m, i) => (thay[Number(i)] === undefined ? m : String(thay[Number(i)] ?? ""))) : s;
}

/** Kê ngang các mục ngắn: "A, B" · "A、B" (tiếng Hoa). */
export const keNgang = (ds: string[]): string => ds.join(maHien().startsWith("zh") ? "、" : ", ");

/** Câu + dấu chấm cuối theo lối viết của ngôn ngữ ("。" ở tiếng Hoa); câu đã có dấu kết thì giữ nguyên. */
export const ketCau = (s: string): string => (/[.!?。！？]$/.test(s.trim()) ? s : s + D("."));

/** Dấu hai chấm và cặp ngoặc theo lối viết của ngôn ngữ: tiếng Hoa dùng dấu toàn khổ "：", "（…）". */
const hoa = (): boolean => maHien().startsWith("zh");
export const haiCham = (): string => (hoa() ? "：" : ": ");
export const trongNgoac = (s: string): string => (hoa() ? `（${s}）` : ` (${s})`);

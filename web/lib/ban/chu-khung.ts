// UI-5 — chữ khung của bản dùng kho lời riêng: chuỗi có "{x}" thành hàm nhận một giá trị, cùng hình dạng với CHU_KHUNG. Máy chủ + trình duyệt.
import type { CHU_KHUNG } from "@/lib/khung-en";

type Noi<T> = { [K in keyof T]: T[K] extends string ? string : T[K] };
export type ChuKhung = Noi<(typeof CHU_KHUNG)["en"]> | (typeof CHU_KHUNG)["vi"];

export const chuKhungBan = (k: Record<string, string>) =>
  Object.fromEntries(Object.entries(k).map(([a, v]) => [a, v.includes("{x}") ? (x: string | number) => v.replace("{x}", String(x)) : v])) as unknown as ChuKhung;

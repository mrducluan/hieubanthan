"use client";
// CMS-10 — chữ web ĐANG HIỆN do khung xem trực tiếp báo về (tiêu đề, lời dẫn, tiêu đề + mô tả Google). Dùng làm "chữ gốc" cho những ô mà
// sổ trang không có chữ gốc (chữ nằm trong component của web). Chỉ sống trong tab đang mở.
import { useSyncExternalStore } from "react";

let kho: Record<string, string> = {};
const nghe = new Set<() => void>();
export function datGocKhung(moi: Record<string, string>) {
  if (Object.entries(moi).every(([k, v]) => kho[k] === v)) return;
  kho = { ...kho, ...moi };
  nghe.forEach((f) => f());
}
export const xoaGocKhung = () => { if (Object.keys(kho).length) { kho = {}; nghe.forEach((f) => f()); } };
const RONG = {};
export const useGocKhung = () => useSyncExternalStore((f) => { nghe.add(f); return () => { nghe.delete(f); }; }, () => kho, () => RONG as Record<string, string>);

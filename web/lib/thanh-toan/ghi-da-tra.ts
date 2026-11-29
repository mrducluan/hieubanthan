"use client";
// Ghi sự kiện "đơn đã trả" MỘT lần mỗi đơn (dùng chung trang kết quả + hộp nạp trong site): PostHog payment_succeeded,
// Meta Purchase, Google purchase — cùng khoá localStorage nên tải lại / hai nơi cùng thấy không đếm hai lần.
import { ghi } from "@/lib/do-luong";
import { metaPurchase } from "@/lib/meta-pixel";
import { googlePurchase } from "@/lib/google-qc";

export function ghiDaTra(d: { ma_don: number; sao: number; so_tien: number; loai?: string }, nguon?: string): void {
  const k = `nap:da-ghi:${d.ma_don}`;
  let daGhi = false;
  try { daGhi = localStorage.getItem(k) === "1"; localStorage.setItem(k, "1"); } catch { /* bỏ qua */ }
  if (daGhi) return;
  ghi("payment_succeeded", { so_sao: d.sao, kind: d.loai ?? "sao", ...(nguon ? { nguon } : {}) });
  metaPurchase(d.so_tien, d.ma_don, d.loai ?? "sao");
  googlePurchase(d.so_tien, d.ma_don, d.loai ?? "sao");
  if (d.loai === "hoi_vien") ghi("membership_activated", { kind: "hoi_vien" });
}

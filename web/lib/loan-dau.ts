"use client";
// CN-BV — "Khi đi xem tận nơi, nhìn sáu điều": điều nào đã ổn, lưu RIÊNG từng mặt bằng (tên + hướng cửa) TRÊN MÁY để đi xem
// nhiều nơi rồi so. Chỉ mã điều đã tích — không ảnh, không địa chỉ, không gửi máy chủ. ≤ 10 mặt bằng (cũ nhất bị bỏ).
// Xoá cùng hồ sơ (`xoaHoSo` — khoá nằm trong KHOA_THEO_HO_SO) và ở "Dữ liệu của tôi".
import { useSyncExternalStore } from "react";

export const KHOA_LOAN_DAU = "hbt.loan_dau.v1";
const SU_KIEN = "hbt-loan-dau";
const TOI_DA = 10;

type Kho = Record<string, { t: string[]; c: number }>;
const RONG: Kho = {};

/** Khoá một mặt bằng: tên (chữ thường, gọn) + hướng cửa làm tròn độ. Cùng tên khác hướng = hai mặt bằng. */
export function khoaMatBang(ten: string, doHuong: number): string {
  return `${ten.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 40)}|${Math.round(doHuong) % 360}`;
}

let cache: { raw: string | null; val: Kho } = { raw: null, val: RONG };
function doc(): Kho {
  if (typeof window === "undefined") return RONG;
  try {
    const raw = window.localStorage.getItem(KHOA_LOAN_DAU);
    if (raw === cache.raw) return cache.val;
    let val: Kho = {};
    if (raw) {
      const o = JSON.parse(raw) as unknown;
      if (o && typeof o === "object") {
        for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
          const x = v as { t?: unknown; c?: unknown };
          if (typeof k === "string" && k.length <= 60 && Array.isArray(x?.t) && typeof x.c === "number") {
            val[k] = { t: x.t.filter((m): m is string => typeof m === "string" && /^[a-z0-9_]{1,30}$/.test(m)).slice(0, 12), c: x.c };
          }
        }
      }
    }
    cache = { raw, val };
    return val;
  } catch {
    return RONG;
  }
}

function bao() { try { window.dispatchEvent(new Event(SU_KIEN)); } catch { /* bỏ qua */ } }

export function tichLoanDau(khoa: string, daTich: string[]): void {
  const kho = { ...doc() };
  if (daTich.length) kho[khoa] = { t: daTich, c: Date.now() };
  else delete kho[khoa];
  const giu = Object.entries(kho).sort((a, b) => b[1].c - a[1].c).slice(0, TOI_DA);
  try { window.localStorage.setItem(KHOA_LOAN_DAU, JSON.stringify(Object.fromEntries(giu))); } catch { /* bỏ qua */ }
  bao();
}

export function xoaLoanDau(): void {
  try { window.localStorage.removeItem(KHOA_LOAN_DAU); } catch { /* bỏ qua */ }
  bao();
}

function dangKy(f: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KHOA_LOAN_DAU || e.key === null) f(); };
  window.addEventListener(SU_KIEN, f);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(SU_KIEN, f); window.removeEventListener("storage", onStorage); };
}

export function useLoanDau(): Kho { return useSyncExternalStore(dangKy, doc, () => RONG); }

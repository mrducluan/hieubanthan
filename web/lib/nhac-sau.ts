// PUSH-3 Ý2 — hàm THUẦN cho hàng "hỏi lại sau 30 ngày" mà service worker đọc (IndexedDB "hbt"/"kv"/"kc_sau").
// Không import gì (test bằng node --test). Bản ghi gốc ở lib/kiem-chung-sau.ts (localStorage `hbt.kc_sau.v1`).

export const KHOA_NHAC_SAU = "kc_sau";
export type LoaiHoiSau = "hop" | "que" | "tarot" | "giao_thoa";
export interface NhacSau { mau: string; nhan: string; loai_hoi: LoaiHoiSau; ngay: string }
export interface KhoNhacSau { ds: NhacSau[]; nhac: string[] }
const TOI_DA_NHAC = 8;

/** Hộp còn chờ hỏi (chưa trả lời, chưa bỏ qua), cũ nhất trước; nhãn bỏ ký tự điều khiển, ≤ 80 ký tự. */
export function banNhacSau(ds: { mau: string; nhan: string; ngay: string; da_hoi?: boolean; loai_hoi?: LoaiHoiSau }[]): NhacSau[] {
  return ds.filter((x) => !x.da_hoi).sort((a, b) => a.ngay.localeCompare(b.ngay)).slice(0, TOI_DA_NHAC)
    .map((x) => ({ mau: x.mau, nhan: x.nhan.replace(/\p{Cc}/gu, " ").slice(0, 80), loai_hoi: x.loai_hoi ?? "hop", ngay: x.ngay }));
}

/** Gộp bản mới với kho cũ: giữ danh sách "đã nhắc" của những hộp còn chờ (hộp đã trả lời / bỏ qua thì rời kho). */
export function gopNhacSau(ds: NhacSau[], cu: KhoNhacSau | null): KhoNhacSau {
  const con = new Set(ds.map((x) => x.mau));
  return { ds, nhac: (cu?.nhac ?? []).filter((m) => con.has(m)) };
}

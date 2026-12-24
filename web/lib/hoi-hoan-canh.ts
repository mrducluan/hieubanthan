// UI-D2 — ô hỏi hoàn cảnh ở MÀN ĐẦU /tu-vi, /bat-tu (trước đây nằm sâu trong chương 1, sau khi bài đã nói lệch hoàn cảnh).
// Hàm thuần: lựa chọn theo tuổi (khớp HC-2b: con đã lớn từ 30, nghỉ hưu từ 40; chưa đủ 16 tuổi không hỏi) + mốc "để sau".
export const KHOA_DE_SAU = "hbt.hoi_hoan_canh.de_sau";
export const SO_NGAY_DE_SAU = 30;

export const LUA_CHON = {
  tinh_trang: ["doc_than", "hen_ho", "ket_hon", "ly_hon", "goa"],
  con_cai: ["chua_co", "con_nho", "con_lon"],
  cong_viec: ["di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu"],
} as const;
export type TruongKhai = keyof typeof LUA_CHON;
const TUOI_TOI_THIEU: Record<string, number> = { con_lon: 30, nghi_huu: 40 };

export function tuoiTron(h: { ngay: number; thang: number; nam: number }, nay: Date): number {
  const qua = nay.getMonth() + 1 > h.thang || (nay.getMonth() + 1 === h.thang && nay.getDate() >= h.ngay);
  return nay.getFullYear() - h.nam - (qua ? 0 : 1);
}

/** Lựa chọn hợp tuổi của một trường; chưa đủ 16 tuổi → rỗng (không hỏi). */
export function luaChonTheoTuoi(truong: TruongKhai, tuoi: number): string[] {
  if (tuoi < 16) return [];
  return LUA_CHON[truong].filter((v) => tuoi >= (TUOI_TOI_THIEU[v] ?? 0));
}

/** Đã bấm "Để sau" chưa quá `SO_NGAY_DE_SAU` ngày → chưa hỏi lại. */
export function dangDeSau(moc: string | null, nay: Date): boolean {
  const t = moc ? Date.parse(moc) : NaN;
  return Number.isFinite(t) && nay.getTime() - t < SO_NGAY_DE_SAU * 86_400_000 && nay.getTime() >= t;
}

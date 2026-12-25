// Đuôi URL của "Xem ngày tốt" khác nhau giữa hai ngôn ngữ (tháng "thang-2-2027" ↔ "2027-02", việc "cuoi-hoi-thang-2-2027" ↔
// "weddings-2027-02"). Thuần hàm, không import gì — `duong-en.ts` (proxy, trình duyệt) và `hoang-lich.ts` dùng chung MỘT bảng.
/** Mã việc → slug tiếng Anh; slug tiếng Việt = mã đổi "_" thành "-" (khớp VIEC_SEO của hoang-lich). */
export const SLUG_VIEC_EN = {
  cuoi_hoi: "weddings", khai_truong: "business-opening", nhap_trach: "moving-in", dong_tho: "breaking-ground",
  xuat_hanh: "travel", mua_xe: "buying-a-car",
} as const;

/** Đuôi URL bản Anh → đuôi bản Việt ("2027-02" → "thang-2-2027"; ngày giữ nguyên). Không nhận ra → null. */
export function duoiLichViet(duoi: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(duoi)) return duoi;
  const m = /^(?:([a-z-]+)-)?(\d{4})-(0[1-9]|1[0-2])$/.exec(duoi);
  if (!m) return null;
  const thang = `thang-${Number(m[3])}-${m[2]}`;
  if (!m[1]) return thang;
  const ma = Object.entries(SLUG_VIEC_EN).find(([, en]) => en === m[1])?.[0];
  return ma ? `${ma.replace(/_/g, "-")}-${thang}` : null;
}

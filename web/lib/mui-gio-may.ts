// KM-TZ — múi giờ của máy người xem cho các phép theo GIỜ (Kỳ Môn). Trang dựng ở máy chủ (và được cache CDN — Q-I3) nên
// máy chủ không biết người xem ở đâu: HTML đầu luôn theo giờ Việt Nam (UTC+7, Google / bot AI đọc), trình duyệt tự nhận múi
// giờ rồi xin engine lập lại theo giờ nơi ấy. Web chỉ ĐỌC độ lệch múi giờ của máy (không tính bàn). Không gửi tên múi giờ đi
// đâu, không lưu vị trí; lựa chọn "xem theo giờ Việt Nam" chỉ nhớ trên máy.
// Phần đầu là hàm thuần (test bằng node); phần sau là kho nhỏ cho các khối cùng trang (Trả lời nhanh, bảng tám hướng).

export const UTC_VN = 7;
export type CheDoGio = "may" | "vn";
const KHOA_CHE_DO = "hbt.km.gio";

/** Độ lệch so với UTC (giờ) theo phút lệch kiểu `Date.getTimezoneOffset()` (dương = sau UTC), làm tròn 15 phút như engine
 *  nhận; ngoài −12…+14 → null. */
export function utcTuPhutLech(phutLech: number): number | null {
  const u = Math.round((-phutLech / 60) * 4) / 4;
  return u >= -12 && u <= 14 ? (Object.is(u, -0) ? 0 : u) : null;
}

/** Độ lệch múi giờ của máy vào NGÀY đang xem (có giờ mùa hè: lấy lúc 12:00 trưa ngày ấy). Không có ngày → bây giờ. */
export function utcMay(ngayIso?: string): number | null {
  if (typeof Date === "undefined") return null;
  let d = new Date();
  if (ngayIso && /^\d{4}-\d{2}-\d{2}/.test(ngayIso)) {
    const [y = 2000, m = 1, n = 1] = ngayIso.slice(0, 10).split("-").map(Number);
    d = new Date(y, m - 1, n, 12, 0, 0);
  }
  return utcTuPhutLech(d.getTimezoneOffset());
}

/** "UTC+7", "UTC+5:30", "UTC−3" (dấu trừ thật), "UTC±0" → "UTC". */
export function nhanUtc(utc: number): string {
  if (utc === 0) return "UTC";
  const am = utc < 0;
  const a = Math.abs(utc);
  const h = Math.floor(a);
  const p = Math.round((a - h) * 60);
  return `UTC${am ? "−" : "+"}${h}${p ? `:${String(p).padStart(2, "0")}` : ""}`;
}

/** Tên nơi của múi giờ IANA cho người đọc: "Asia/Karachi" → "Karachi", "America/Argentina/Buenos_Aires" → "Buenos Aires".
 *  Múi "Etc/…" hay không có tên → null (chỉ hiện UTC±). */
export function noiTuMuiGio(iana: string | null | undefined): string | null {
  if (!iana || !iana.includes("/") || iana.startsWith("Etc/")) return null;
  const cuoi = iana.split("/").pop() ?? "";
  return cuoi.replace(/_/g, " ") || null;
}

export function muiGioMay(): string | null {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch { return null; }
}

/** Nhãn đầy đủ: "UTC+5 · Karachi" (bỏ nơi khi là múi Việt Nam / không có tên). */
export function nhanMuiGio(utc: number, iana?: string | null): string {
  const noi = utc === UTC_VN ? null : noiTuMuiGio(iana);
  return noi ? `${nhanUtc(utc)} · ${noi}` : nhanUtc(utc);
}

export function docCheDo(): CheDoGio {
  try { return localStorage.getItem(KHOA_CHE_DO) === "vn" ? "vn" : "may"; } catch { return "may"; }
}
export function ghiCheDo(c: CheDoGio) {
  try { if (c === "vn") localStorage.setItem(KHOA_CHE_DO, "vn"); else localStorage.removeItem(KHOA_CHE_DO); } catch { /* chế độ riêng tư */ }
}

// ---- Kho nhỏ: bàn "bây giờ" đang hiện trên trang Kỳ Môn (BanKyMon ghi; Trả lời nhanh + bảng tám hướng đọc). ----
export type BanHien<B> = { ban: B; utc: number; iana: string | null };
let hien: BanHien<unknown> | null = null;
const nghe = new Set<() => void>();
export function datBanHien<B>(b: BanHien<B> | null) { hien = b; nghe.forEach((f) => f()); }
export function docBanHien<B>(): BanHien<B> | null { return hien as BanHien<B> | null; }
export function ngheBanHien(f: () => void) { nghe.add(f); return () => { nghe.delete(f); }; }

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
  // RS-BA2: trang Hàn / Hoa gọi múi giờ bằng tên của tiếng ấy ("한국 표준시", "台北標準時間") — tên thành phố IANA là chữ Latin.
  const nn = typeof document === "undefined" ? "" : document.documentElement.lang;
  if (/^(ko|zh)/i.test(nn)) {
    try {
      const v = new Intl.DateTimeFormat(nn, { timeZone: iana, timeZoneName: "longGeneric" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName")?.value;
      return v && !/[A-Za-z]/.test(v) ? v : null;
    } catch { return null; }
  }
  const cuoi = iana.split("/").pop() ?? "";
  return cuoi.replace(/_/g, " ") || null;
}

/** Giờ đồng hồ của MÁY, không múi: "YYYY-MM-DDTHH:MM:SS" — engine đọc `thoi_diem` là giờ treo tường của nơi gieo / xem. */
export function gioKhongMui(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Nhãn múi giờ cho người đọc: Việt Nam → "giờ Việt Nam"; khác → "giờ nơi bạn ở, UTC+5 · Almaty" (bản Anh tương tự). */
export function nhanGioDoc(utc: number, en: boolean, iana?: string | null): string {
  if (utc === UTC_VN) return en ? "Vietnam time" : "giờ Việt Nam";
  return en ? `your local time, ${nhanMuiGio(utc, iana)}` : `giờ nơi bạn ở, ${nhanMuiGio(utc, iana)}`;
}

/** Ngày hôm nay theo đồng hồ máy (YYYY-MM-DD). */
export function homNayMay(d: Date = new Date()): string {
  return gioKhongMui(d).slice(0, 10);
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

// ---- KM-TZ mục 5: giờ mặt trời (chỉ nhớ LỰA CHỌN chế độ trên máy, không nhớ toạ độ). ----
const KHOA_GIO_LAP = "hbt.km.gio_lap";
export function docGioLap(): "dong_ho" | "mat_troi" {
  try { return localStorage.getItem(KHOA_GIO_LAP) === "mat_troi" ? "mat_troi" : "dong_ho"; } catch { return "dong_ho"; }
}
export function ghiGioLap(g: "dong_ho" | "mat_troi") {
  try { if (g === "mat_troi") localStorage.setItem(KHOA_GIO_LAP, "mat_troi"); else localStorage.removeItem(KHOA_GIO_LAP); } catch { /* chế độ riêng tư */ }
}
/** Làm tròn kinh độ tới 0,1° (≈ 11 km, 0,4 phút giờ mặt trời) — đủ cho phép tính, không giữ vị trí chính xác. */
export const lamTronKinhDo = (kd: number): number => Math.round(kd * 10) / 10;
/** Kinh độ máy (độ chính xác thấp, cache 1 giờ, chờ ≤ 10 giây), đã làm tròn; từ chối / lỗi → null. Không lưu. */
export function kinhDoMay(): Promise<number | null> {
  return new Promise((ok) => {
    try {
      if (typeof navigator === "undefined" || !navigator.geolocation) { ok(null); return; }
      navigator.geolocation.getCurrentPosition((p) => ok(lamTronKinhDo(p.coords.longitude)), () => ok(null),
        { enableHighAccuracy: false, maximumAge: 3_600_000, timeout: 10_000 });
    } catch { ok(null); }
  });
}

// ---- Kho nhỏ: bàn "bây giờ" đang hiện trên trang Kỳ Môn (BanKyMon ghi; Trả lời nhanh + bảng tám hướng đọc). ----
export type BanHien<B> = { ban: B; utc: number; iana: string | null };
let hien: BanHien<unknown> | null = null;
const nghe = new Set<() => void>();
export function datBanHien<B>(b: BanHien<B> | null) { hien = b; nghe.forEach((f) => f()); }
export function docBanHien<B>(): BanHien<B> | null { return hien as BanHien<B> | null; }
export function ngheBanHien(f: () => void) { nghe.add(f); return () => { nghe.delete(f); }; }

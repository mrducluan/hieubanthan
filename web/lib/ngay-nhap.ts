// NHAP-CHUNG — một kiểu dữ liệu cho mọi chỗ nhập ngày sinh (chọn Dương lịch / Âm lịch, ba ô Ngày · Tháng · Năm). Hàm thuần, chỉ kiểm định
// dạng; đổi âm → dương do engine làm (`/api/lich/doi`), và chỉ gọi khi người dùng bấm nút xem.
export type Lich = "duong" | "am";
export interface NgayNhap { lich: Lich; ngay: string; thang: string; nam: string; nhuan: boolean }
export type PhanNgay = "ngay" | "thang" | "nam";
export const NGAY_TRONG: NgayNhap = { lich: "duong", ngay: "", thang: "", nam: "", nhuan: false };

export const chiSo = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);
const p2 = (n: number) => String(n).padStart(2, "0");
const coThat = (d: number, m: number, y: number) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };

/** Ô này gõ đủ chưa (để nhảy sang ô sau): "4" ở ô ngày là đủ vì không có ngày 40, "1" thì còn chờ. */
export const duO = (p: PhanNgay, v: string) => (p === "nam" ? v.length === 4 : v.length === 2 || (v.length === 1 && Number(v) > (p === "ngay" ? 3 : 1)));

/** Dán hoặc gõ liền cả ngày: "24/10/1988", "24-10-1988", "24101988", "1988-10-24". Không đọc được → null. `thangTruoc` = lối Mỹ "10/24/1988". */
export function tachNgay(s: string, thangTruoc = false): { ngay: string; thang: string; nam: string } | null {
  const t = s.trim();
  const x = /^(\d{1,2})\s*[/.\-\s]\s*(\d{1,2})\s*[/.\-\s]\s*(\d{4})$/.exec(t) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(t);
  const r = x ? { ngay: x[thangTruoc ? 2 : 1]!, thang: x[thangTruoc ? 1 : 2]!, nam: x[3]! } : null;
  const y = r ? null : /^(\d{4})[/.\-](\d{1,2})[/.\-](\d{1,2})$/.exec(t);
  const k = r ?? (y ? { ngay: y[3]!, thang: y[2]!, nam: y[1]! } : null);
  return k && Number(k.ngay) >= 1 && Number(k.ngay) <= 31 && Number(k.thang) >= 1 && Number(k.thang) <= 12 ? k : null;
}

export function tuIso(iso: string): NgayNhap {
  const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return x ? { ...NGAY_TRONG, ngay: String(Number(x[3])), thang: String(Number(x[2])), nam: x[1]! } : NGAY_TRONG;
}

/** Đủ ba ô và có thể có thật (ngày âm tối đa 30; tháng thiếu do engine xét), không ở tương lai. */
export function ngayDu(v: NgayNhap, homNay = new Date()): boolean {
  const d = Number(v.ngay), m = Number(v.thang), y = Number(v.nam);
  if (v.nam.length !== 4 || y < 1900 || d < 1 || m < 1 || m > 12) return false;
  return v.lich === "am" ? d <= 30 && y <= homNay.getFullYear() : coThat(d, m, y) && Date.UTC(y, m - 1, d) <= homNay.getTime();
}
/** Ngày dương dạng YYYY-MM-DD; chưa đủ hoặc đang nhập âm lịch → "". */
export const isoDuong = (v: NgayNhap) => (v.lich === "duong" && ngayDu(v) ? `${v.nam}-${p2(Number(v.thang))}-${p2(Number(v.ngay))}` : "");

type Goi = <T>(url: string, than: unknown) => Promise<T>;
/** Ngày dương của điều đã nhập; ngày âm hỏi engine. Chỉ gọi trong lúc xử lý nút bấm. Lỗi engine (ngày âm không có) ném ra nguyên câu. */
export async function raDuong(v: NgayNhap, goi: Goi, noiSinh?: string | null): Promise<string> {
  if (v.lich === "duong") return isoDuong(v);
  const r = await goi<{ duong: { ngay: number; thang: number; nam: number } }>("/api/lich/doi", {
    chieu: "am_sang_duong", ngay: Number(v.ngay), thang: Number(v.thang), nam: Number(v.nam), ...(v.nhuan ? { nhuan: true } : {}), ...(noiSinh ? { noi_sinh: noiSinh } : {}) });
  return `${r.duong.nam}-${p2(r.duong.thang)}-${p2(r.duong.ngay)}`;
}

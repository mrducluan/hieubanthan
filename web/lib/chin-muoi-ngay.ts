// 90N — kiểu dữ liệu + hàm thuần VẼ cho thẻ "90 ngày tới". Mức, ngày, lời đều do engine trả; web chỉ đổi ngày ra vị trí trên trục.
export type Muc90 = "thuan" | "can_bang" | "can_chu_dong";
export interface Doan90 { tu: string; den: string; ten: string; muc: Muc90; nhan_muc: string; y: string | null; viec: string | null }
export interface Moc90 { ngay: string; ten: string; ky_hieu: string; huong: "em" | "cang" | "hoi_tu"; ve: string | null; loi: string }
export interface Quang90 {
  kieu: "cung_thuan" | "cung_cham" | "khac" | "mot_thuan" | "mot_cham"; tu: string; den: string; tieu_de: string; viec: string;
  moc: { ngay: string; ten: string; huong: Moc90["huong"] }[];
}
export interface KetQua90 {
  tu: string; den: string; so_ngay: number; tom: string; hang: { ma: "tuvi" | "battu"; ten: string; doan: Doan90[] }[];
  moc: Moc90[]; dang_de_y: Quang90[]; thieu: string[]; cach_doc: string;
}

const NGAY = 86_400_000;
const so = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / NGAY;

/** Vị trí trên trục (phần trăm): ngày đầu ở mép trái, hết ngày cuối ở mép phải. */
export function viTri90(tu: string, den: string, truc: { tu: string; so_ngay: number }): { trai: number; rong: number; ngay: number } {
  const ngay = so(den) - so(tu) + 1;
  return { trai: ((so(tu) - so(truc.tu)) / truc.so_ngay) * 100, rong: (ngay / truc.so_ngay) * 100, ngay };
}

/** Mốc mùng 1 dương lịch nằm trong trục (bỏ mốc sát mép phải — chữ sẽ tràn). */
export function mocThang(truc: { tu: string; den: string; so_ngay: number }): { ngay: string; trai: number }[] {
  const ra: { ngay: string; trai: number }[] = [];
  let [y, m] = truc.tu.split("-").map(Number) as [number, number];
  for (;;) {
    m += 1; if (m > 12) { m = 1; y += 1; }
    const ngay = `${y}-${String(m).padStart(2, "0")}-01`;
    if (ngay > truc.den) return ra;
    const { trai } = viTri90(ngay, ngay, truc);
    if (trai <= 92) ra.push({ ngay, trai });
  }
}

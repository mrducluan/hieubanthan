// 90N — kiểu dữ liệu + hàm thuần VẼ cho thẻ "90 ngày tới". Mức, ngày, lời đều do engine trả; web chỉ đổi ngày ra vị trí trên trục.
import type { SuKienLich } from "./ics.ts";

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

const QUANG_DAI = 14;
/** Mã ngắn từ chữ của chính mục (không tên, không ngày sinh): tải lại hôm sau vẫn ra cùng mã nên lịch không nhân đôi. */
const maNgan = (s: string) => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0; return h.toString(36); };

/** Thẻ → sự kiện lịch. Chữ và ngày đều của engine; tên sự kiện không nêu tên người xem (lịch hay chia sẻ, hiện ở màn khoá). */
export function suKien90(kq: KetQua90, chon: { quang: boolean; sao: boolean }, chu: { sao: string; ve: (v: string) => string; den: (ngay: string) => string; ghiChu: string }, url: string): SuKienLich[] {
  const mk = (loai: string, khoa: string, x: Omit<SuKienLich, "uid" | "url" | "moTa">, loi: string, goc = x.ten): SuKienLich =>
    ({ uid: `90n-${loai}-${khoa}-${maNgan(goc + loi)}@hieuban.com`, ...x, moTa: `${loi}\n\n${chu.ghiChu}\n${url}`, url });
  // Quãng dài hơn hai tuần mà vẽ thành dải thì phủ kín lịch của người xem → chỉ một ngày đầu, tên ghi rõ đến khi nào.
  const cua = (q: Quang90) => (so(q.den) - so(q.tu) >= QUANG_DAI ? { tu: q.tu, ten: `${q.tieu_de} (${chu.den(q.den)})` } : { tu: q.tu, den: q.den, ten: q.tieu_de });
  return [
    // Đầu quãng bị cắt ở hôm nay nên đổi mỗi ngày → khoá theo ngày cuối, trừ khi ngày cuối bị cắt ở mép 90 ngày.
    ...(chon.quang ? kq.dang_de_y.map((q) => mk("q", q.den === kq.den ? `t${q.tu}` : `d${q.den}`, cua(q), q.viec, q.tieu_de)) : []),
    ...(chon.sao ? kq.moc.map((m) => mk("s", m.ngay, { tu: m.ngay, ten: `${chu.sao}: ${m.ten}` }, m.ve ? `${m.loi} ${chu.ve(m.ve)}` : m.loi)) : []),
  ];
}

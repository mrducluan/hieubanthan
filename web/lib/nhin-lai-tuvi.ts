// NLTV — "Nhìn lại những năm đã qua" (Tử vi): engine đã chấm từng năm; ở đây chỉ SO MÃ theo luật engine trả và nhớ câu trả lời
// TRÊN MÁY theo từng lá số (không gửi câu trả lời, không gửi năm lên máy chủ hay đo lường). Luật ghi ở engine `tuvi_nhin_lai.py`.
export type MucNam = "thuan" | "can_bang" | "can_chu_dong";
export type KeNam = MucNam | "khong_nho";
export interface CauNam { nam: number; hoi: string; muc: MucNam; loi: string; can_cu: string[] }
export interface NhinLai {
  co_cau_hoi: boolean; loi_ly_do: string | null; cau: CauNam[]; luat: { toi_thieu: number; nguoc: number };
  lua_chon: { ma: KeNam; nhan: string }[]; ket_luan: Record<KetLuan, string>; cach_tinh: string;
}
export type SoNam = "khop" | "gan" | "nguoc";
export type KetLuan = "khop" | "nua_nua" | "it_khop" | "lech" | "mot_kieu";

const BAC: Record<MucNam, number> = { can_chu_dong: 0, can_bang: 1, thuan: 2 };

/** So một năm: trùng mức · lệch một bậc · ngược hẳn. */
export function soNam(ke: KeNam | undefined, muc: MucNam): SoNam | null {
  if (!ke || ke === "khong_nho") return null;
  const c = Math.abs(BAC[ke] - BAC[muc]);
  return c === 0 ? "khop" : c === 1 ? "gan" : "nguoc";
}

export function tongKet(d: Pick<NhinLai, "luat"> & { cau: Pick<CauNam, "nam" | "muc">[] }, ke: Record<string, KeNam>) {
  const ds = d.cau.map((c) => ({ ke: ke[c.nam], so: soNam(ke[c.nam], c.muc) })).filter((x) => x.so);
  const khop = ds.filter((x) => x.so === "khop").length, nguoc = ds.filter((x) => x.so === "nguoc").length, n = ds.length;
  const ma: KetLuan | null = n < d.luat.toi_thieu ? null
    : new Set(ds.map((x) => x.ke)).size < 2 ? "mot_kieu"
      : 3 * khop >= 2 * n ? "khop" : 3 * khop > n ? "nua_nua" : nguoc >= d.luat.nguoc ? "lech" : "it_khop";
  return { n, khop, nguoc, ma };
}

export const KHOA_NHIN_LAI = "hbt.tuvi.nhin_lai.v1";
/** `xong` = đã mở phần lá số nói: từ đó câu trả lời khoá lại (chỉ xoá để kể lại từ đầu). */
export interface BanKe { ke: Record<string, KeNam>; xong: boolean }
const docTat = (): Record<string, Partial<BanKe>> => {
  try { const v: unknown = JSON.parse(localStorage.getItem(KHOA_NHIN_LAI) ?? "null"); return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, Partial<BanKe>>) : {}; } catch { return {}; }
};
const HOP_LE = new Set(["thuan", "can_bang", "can_chu_dong", "khong_nho"]);
export function docKe(khoa: string): BanKe {
  const v = docTat()[khoa];
  const ke = v?.ke && typeof v.ke === "object" ? Object.fromEntries(Object.entries(v.ke).filter(([n, m]) => /^\d{4}$/.test(n) && HOP_LE.has(m))) : {};
  return { ke, xong: v?.xong === true };
}
export function ghiKe(khoa: string, moi: BanKe) {
  const { [khoa]: _cu, ...con } = docTat();
  const tat = Object.fromEntries([...Object.entries(con).slice(-7), [khoa, moi]]);   // giữ tối đa 8 người, mới nhất cuối
  try { localStorage.setItem(KHOA_NHIN_LAI, JSON.stringify(tat)); } catch { /* chế độ riêng tư: chỉ nhớ trong phiên */ }
}

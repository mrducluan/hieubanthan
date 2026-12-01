// CD-C · tự học trên máy: người đọc hay bấm "Đúng với mình" cho trường phái nào ở khối "Các cách đọc khác" thì thẻ của
// phái ấy tự đứng trước (thay việc phải bấm chọn "Đọc trước"). Chỉ đếm TRÊN MÁY — mã thẻ → [phái, kết quả]; không gửi đi,
// không vào phiếu máy chủ (phiếu kiểm chứng vẫn đi đường cũ của KiemChung). Đổi ý ở cùng thẻ thì ghi đè, không cộng dồn.
// Hàm thuần `phaiHop` test bằng node; phần localStorage bọc try/catch (chế độ riêng tư → coi như chưa có phiếu).
import type { KetQuaKiemChung } from "./kiem-chung";

export type PhieuPhai = Record<string, [phai: string, kq: KetQuaKiemChung]>;

/** Đủ tối thiểu 3 phiếu "đúng" cho phái dẫn đầu và hơn phái nhì ít nhất 2 điểm (đúng − chưa đúng) mới gọi là "hợp hơn". */
export const PHIEU_TOI_THIEU = 3;
export const CACH_BIET = 2;
const TOI_DA_MA = 200;

export function phaiHop(phieu: PhieuPhai): string | null {
  const diem = new Map<string, { dung: number; d: number }>();
  for (const [phai, kq] of Object.values(phieu)) {
    const x = diem.get(phai) ?? { dung: 0, d: 0 };
    if (kq === "dung") { x.dung += 1; x.d += 1; } else x.d -= 1;
    diem.set(phai, x);
  }
  const xep = [...diem.entries()].sort((a, b) => b[1].d - a[1].d);
  const [nhat, nhi] = xep;
  if (!nhat || nhat[1].dung < PHIEU_TOI_THIEU) return null;
  if (nhi && nhat[1].d - nhi[1].d < CACH_BIET) return null;
  if (!nhi && nhat[1].d < CACH_BIET) return null;
  return nhat[0];
}

/** Ghi phiếu mới (giữ tối đa 200 mã gần nhất). Trả bản mới. */
export function ghiPhieu(phieu: PhieuPhai, ma: string, phai: string, kq: KetQuaKiemChung): PhieuPhai {
  const { [ma]: _bo, ...con } = phieu;
  const ds = Object.entries({ ...con, [ma]: [phai, kq] as [string, KetQuaKiemChung] });
  return Object.fromEntries(ds.slice(-TOI_DA_MA));
}

const KHOA = (moDun: string) => `hbt.cach_doc.phieu.${moDun}`;

export function docPhieu(moDun: string): PhieuPhai {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA(moDun)) ?? "{}");
    return v && typeof v === "object" ? (v as PhieuPhai) : {};
  } catch { return {}; }
}

export function luuPhieu(moDun: string, phieu: PhieuPhai) {
  try { localStorage.setItem(KHOA(moDun), JSON.stringify(phieu)); } catch { /* chế độ riêng tư */ }
}

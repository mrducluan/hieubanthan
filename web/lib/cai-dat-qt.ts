// CMS-12 — phần thuần của trang Cài đặt quản trị: giá trị trong form, có đổi chưa, ô tìm, neo nhóm.
import type { CaiDat } from "@/lib/cau-hinh";

export type GiaTriForm = string | boolean;
type Khoa = Pick<CaiDat, "loai">;
export const giaTriForm = (c: Khoa, v: unknown): GiaTriForm => (c.loai === "bat_tat" ? Boolean(v) : String(v ?? ""));
/** Giá trị trong form khác giá trị đang chạy? Số so theo số ("5" = 5, " 5 " = 5), chữ so sau khi bỏ khoảng trắng thừa. */
export function khacNhau(c: Khoa, v: GiaTriForm, dangChay: unknown): boolean {
  const goc = giaTriForm(c, dangChay);
  if (c.loai === "bat_tat") return v !== goc;
  if (c.loai === "so") return String(v).trim() === "" ? goc !== "" : Number(v) !== Number(goc);
  return String(v).trim() !== String(goc).trim();
}
/** Giá trị gửi đi khi bấm Lưu. Ô số để trống = trả về mặc định (không bao giờ thành 0); sai kiểu hoặc ngoài khoảng → báo ngay, chưa gửi. */
export function giaTriGui(c: Khoa & { min?: number; max?: number }, v: GiaTriForm): { xoa: true } | { gia_tri: unknown } | { loi: string } {
  if (c.loai !== "so") return { gia_tri: v };
  const s = String(v).trim();
  if (!s) return { xoa: true };
  const n = Number(s);
  if (!/^-?\d+$/.test(s) || n < (c.min ?? -Infinity) || n > (c.max ?? Infinity)) return { loi: `Cần số nguyên từ ${c.min} đến ${c.max}.` };
  return { gia_tri: n };
}
export const boDau = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
export const neoNhom = (n: string) => `nhom-${boDau(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
/** Mọi từ gõ vào đều có trong tên, mô tả, nhóm hoặc mã khoá (không cần dấu). */
export function khopTim(c: Pick<CaiDat, "ten" | "moTa" | "nhom" | "khoa">, q: string): boolean {
  const kho = boDau(`${c.ten} ${c.moTa} ${c.nhom} ${c.khoa}`);
  return boDau(q).split(/\s+/).filter(Boolean).every((t) => kho.includes(t));
}

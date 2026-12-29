// UI-5 — form ở trang chủ của bản chuyển dữ kiện sinh sang trang công cụ BẰNG BỘ NHỚ của trang (không URL, không lưu trên máy): gửi → mở trang
// công cụ → công cụ lấy ra đúng một lần. Tải lại trang là mất, đúng lời "không lưu".
import type { MaMon } from "./kieu";

export interface VaoSinh { ngay_sinh: string; gio_sinh: string; /** Người dùng chọn "không biết giờ": `gio_sinh` chỉ là giờ đại diện 12:00. */ khong_ro_gio?: true; gioi_tinh: "nam" | "nu"; /** Mã tỉnh hoặc "nuoc_ngoai" (kèm `mui_gio` = mã nơi). */ noi_sinh: string; mui_gio?: string; /** Tên nơi, chỉ để hiện lại. */ ten_noi: string; gio?: "noi_sinh" | "dong_ho" }
let cho: { mon: MaMon; vao: VaoSinh } | null = null;
export const datCho = (mon: MaMon, vao: VaoSinh) => { cho = { mon, vao }; };
export function layCho(mon: MaMon): VaoSinh | null {
  const v = cho?.mon === mon ? cho.vao : null;
  if (v) cho = null;
  return v;
}

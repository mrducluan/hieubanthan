// UI-5 — form ở trang chủ của bản chuyển dữ kiện sinh sang trang công cụ BẰNG BỘ NHỚ của trang (không URL, không lưu trên máy): gửi → mở trang
// công cụ → công cụ lấy ra đúng một lần. Tải lại trang là mất, đúng lời "không lưu".
import type { MaMon } from "./kieu";

export interface VaoSinh { ngay_sinh: string; gio_sinh: string; gioi_tinh: "nam" | "nu"; noi_sinh: string; gio?: "noi_sinh" | "dong_ho" }
let cho: { mon: MaMon; vao: VaoSinh } | null = null;
export const datCho = (mon: MaMon, vao: VaoSinh) => { cho = { mon, vao }; };
export function layCho(mon: MaMon): VaoSinh | null {
  const v = cho?.mon === mon ? cho.vao : null;
  if (v) cho = null;
  return v;
}

/** Gọi máy tính lá số. Lời lỗi chung của web là chữ Việt → chỉ nhận câu lỗi khi không có chữ Latin (máy tính trả đúng tiếng của bản). */
export async function goiBan<T>(ma: string, duong: string, vao: VaoSinh, loiChung: string): Promise<{ kq: T } | { loi: string }> {
  try {
    const r = await fetch(`/api/ban-gon/${ma}/${duong}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(vao) });
    const b = (await r.json().catch(() => null)) as (T & { error?: string }) | null;
    return r.ok && b ? { kq: b } : { loi: b?.error && !/[A-Za-zÀ-ỹ]/.test(b.error) ? b.error : loiChung };
  } catch { return { loi: loiChung }; }
}

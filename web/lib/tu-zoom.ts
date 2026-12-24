/**
 * ANH-ZOOM — tự phóng vào vùng mặt / bàn tay trước khi đo (chạy trên máy người dùng, ảnh không rời máy).
 *
 * Vì sao: bộ tìm điểm mốc thu cả khung về một ô nhỏ rồi mới tìm; chủ thể chiếm ít khung (chụp xa, ảnh 12 MP) thì điểm mốc
 * kém chắc hoặc không tìm ra, và nếp tay / chân tóc mất chi tiết khi cả ảnh bị thu về 1280 px. Cách làm: lượt 1 tìm trên
 * cả khung → cắt sát chủ thể TỪ ẢNH GỐC (giữ điểm ảnh thật, không nội suy thêm chi tiết, không "tái tạo" bằng mô hình
 * sinh ảnh) → lượt 2 tìm lại trên vùng cắt → đổi toạ độ về khung gốc. Lượt 1 không thấy gì thì thử vài vùng cắt cố định.
 *
 * Tệp này chỉ có hàm thuần (test bằng node); phần vẽ canvas nằm ở nơi gọi.
 */
export interface Vung { x: number; y: number; w: number; h: number }   // 0..1 theo ảnh gốc
export type Diem2 = { x: number; y: number };

export const CA_KHUNG: Vung = { x: 0, y: 0, w: 1, h: 1 };
/** Chủ thể chiếm từ mức này của cạnh khung trở lên và ảnh không bị thu nhỏ đáng kể → phóng không thêm được gì. */
export const DU_LON = 0.62;
/** Ảnh gốc lớn hơn khung làm việc bao nhiêu lần thì cắt từ gốc mới có thêm điểm ảnh thật. */
export const THU_NHO_DANG_KE = 1.25;

const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Hộp bao các điểm (0..1) nới thêm lề theo từng phía (tính theo cạnh hộp), kẹp trong ảnh. Không đủ điểm → null. */
export function vungQuanh(diem: Diem2[], le: { tren: number; duoi: number; ngang: number }): Vung | null {
  const ds = diem.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (ds.length < 3) return null;
  const xs = ds.map((p) => p.x), ys = ds.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const bw = x1 - x0, bh = y1 - y0;
  if (bw <= 0 || bh <= 0) return null;
  const X0 = kep(x0 - bw * le.ngang, 0, 1), X1 = kep(x1 + bw * le.ngang, 0, 1);
  const Y0 = kep(y0 - bh * le.tren, 0, 1), Y1 = kep(y1 + bh * le.duoi, 0, 1);
  return { x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0 };
}

/** Có nên phóng không: vùng cắt nhỏ hơn hẳn khung, hoặc ảnh gốc đang bị thu nhỏ nhiều so với khung làm việc. */
export function nenPhong(v: Vung, anhW: number, anhH: number, khungToiDa: number): boolean {
  if (v.w < 0.05 || v.h < 0.05) return false;                         // quá nhỏ: cắt ra cũng không đủ điểm ảnh
  const chiem = Math.max(v.w, v.h);
  const thuNho = Math.max(anhW, anhH) / khungToiDa;
  const sauCat = Math.max(v.w * anhW, v.h * anhH) / khungToiDa;       // vùng cắt còn phải thu nhỏ bao nhiêu
  return chiem < DU_LON || (thuNho >= THU_NHO_DANG_KE && sauCat < thuNho / THU_NHO_DANG_KE);
}

/** Kích thước khung vẽ cho một vùng cắt: không vượt `toiDa`, KHÔNG phóng quá điểm ảnh gốc. */
export function coKhung(v: Vung, anhW: number, anhH: number, toiDa: number): { w: number; h: number; sx: number; sy: number; sw: number; sh: number } {
  const sx = Math.round(v.x * anhW), sy = Math.round(v.y * anhH);
  const sw = Math.max(1, Math.round(v.w * anhW)), sh = Math.max(1, Math.round(v.h * anhH));
  const k = Math.min(1, toiDa / Math.max(sw, sh));
  return { w: Math.max(1, Math.round(sw * k)), h: Math.max(1, Math.round(sh * k)), sx, sy, sw, sh };
}

/** Toạ độ trong vùng cắt (0..1) → toạ độ ảnh gốc (0..1). */
export const veGoc = (p: Diem2, v: Vung): Diem2 => ({ x: v.x + p.x * v.w, y: v.y + p.y * v.h });

/** Các vùng thử khi lượt đầu không thấy chủ thể: giữa khung rồi bốn góc chồng nhau (mỗi vùng 60 % cạnh), sau đó lưới 3 × 3
 *  vùng 40 % cạnh (chồng nhau 10 %) cho chủ thể rất nhỏ. Vùng giữa đứng trước vì người chụp thường đặt chủ thể ở giữa. */
export function vungThu(): Vung[] {
  const c = 0.6, m = 1 - c, n = 0.4;
  const lon: Vung[] = [{ x: m / 2, y: m / 2, w: c, h: c }, { x: 0, y: 0, w: c, h: c }, { x: m, y: 0, w: c, h: c }, { x: 0, y: m, w: c, h: c }, { x: m, y: m, w: c, h: c }];
  const nho: Vung[] = [];
  for (const y of [0.3, 0, 0.6]) for (const x of [0.3, 0, 0.6]) nho.push({ x, y, w: n, h: n });
  return [...lon, ...nho];
}

// IDX-1 — ngày THÂN BÀI đổi lần cuối (`noi_dung_sua_luc`): web dùng làm lastmod trong sitemap và dateModified. `updatedAt` đổi theo MỌI
// lần lưu (migration sửa từ khoá, điền nguồn, đổi ảnh…) nên 21 bài từng cùng "sửa" một ngày dù chữ không đổi — Google bớt tin lastmod.
// Chỉ các trường người đọc thật sự thấy là nội dung mới tính. Hàm thuần.
const TRUONG = ["tieu_de", "mo_ta_ngan", "tra_loi_nhanh", "noi_dung", "hoi_dap"] as const;
type Bai = Record<string, unknown>;
// Bỏ `id` của dòng mảng (Payload cấp lại id khi ghi qua API) để cùng một nội dung không bị coi là đổi.
const chuoi = (v: unknown): string => JSON.stringify(v ?? null, (k, x) => (k === "id" ? undefined : x));
export const dauNoiDung = (b: Bai) => TRUONG.map((t) => chuoi(b[t])).join("\u0001");

export function ngayNoiDungSua(data: Bai, cu: Bai | null | undefined, bayGio = new Date().toISOString()): string {
  if (!cu) return bayGio;
  const giu = (cu.noi_dung_sua_luc ?? cu.updatedAt) as string | undefined;
  return giu && dauNoiDung({ ...cu, ...data }) === dauNoiDung(cu) ? giu : bayGio;
}

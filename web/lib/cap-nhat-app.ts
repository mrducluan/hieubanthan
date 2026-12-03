// PUSH-2 — luật thuần của "app tự cập nhật bản mới" (components/khung/CapNhatApp.tsx), tách ra để test bằng node --test.
export const NEN_LAU = 10 * 60_000;   // ở nền lâu thế này thì lần mở lại coi như "mở app mới" → được tự tải lại

/** Có nên tự tải lại ngay không: có bản mới + đang chạy app đã cài + vừa ở nền đủ lâu + người dùng không đang gõ. */
export function nenTuTaiLai(o: { banMoi: boolean; app: boolean; nenMs: number; dangGo: boolean }): boolean {
  return o.banMoi && o.app && o.nenMs >= NEN_LAU && !o.dangGo;
}

/** Mã bản máy chủ trả khác mã bản của trang (bỏ qua máy dev, giá trị rỗng). */
export function laBanMoi(cuaTrang: string, mayChu: unknown): boolean {
  return typeof mayChu === "string" && mayChu !== "" && mayChu !== "dev" && cuaTrang !== "dev" && mayChu !== cuaTrang;
}

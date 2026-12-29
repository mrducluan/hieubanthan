// CS-BAN — ảnh xem trước link của trang ba bản (dựng sẵn bằng scripts/anh-og-ban.mjs; sổ og.json: đường dẫn trang → ảnh 1200 × 630).
import so from "./og.json";

const SO = so as Record<string, string>;
/** Ảnh og của trang, hoặc `null` (trang chưa có ảnh riêng → dùng logo). */
export const anhOgBan = (duong: string): string | null => SO[duong] ?? null;
/** Khối `images` + kiểu thẻ Twitter cho metadata của trang ba bản. */
export function ogBan(duong: string, alt: string): { anh: { url: string; width: number; height: number; alt: string }; lon: boolean } {
  const a = anhOgBan(duong);
  return a ? { anh: { url: a, width: 1200, height: 630, alt }, lon: true } : { anh: { url: "/thuong-hieu/avatar-512.png", width: 512, height: 512, alt }, lon: false };
}

// ZH-2 — nhóm hreflang của một trang Việt ↔ Anh, kèm bản phồn thể / giản thể / Hàn khi trang ấy có bản đó VÀ bản đó đang cho Google index
// (khai hreflang tới trang noindex là tín hiệu ngược nhau). Bản Việt là x-default. Chỉ dùng ở máy chủ (đọc env).
import { banThu } from "./cong-tac";

export function hreflangBa(vi: string, en: string, trang: "vi" | "en" = "vi"): Record<string, string> {
  const dau: Record<string, string> = trang === "en" ? { en, vi } : { vi, en };
  return { ...dau, ...banThu(vi), "x-default": vi };
}

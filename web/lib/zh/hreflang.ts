// ZH-2 — nhóm hreflang của một trang Việt ↔ Anh, kèm bản phồn thể khi trang ấy có bản phồn thể VÀ bản phồn thể đang cho Google index
// (khai hreflang tới trang noindex là tín hiệu ngược nhau). Bản Việt là x-default. Chỉ dùng ở máy chủ (đọc env).
import { capBa } from "./cap";
import { duocIndexZh, LANG_ZH } from "./goc";

export function hreflangBa(vi: string, en: string, trang: "vi" | "en" = "vi"): Record<string, string> {
  const zh = duocIndexZh() ? capBa(vi)?.zh : undefined;
  const dau: Record<string, string> = trang === "en" ? { en, vi } : { vi, en };
  return { ...dau, ...(zh ? { [LANG_ZH]: zh } : {}), "x-default": vi };
}

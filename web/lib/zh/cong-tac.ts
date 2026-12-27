// ZH-3 — công tắc index của hai bản chữ Hán + nhóm hreflang (chỉ máy chủ). Đặt env ZH_HANT_INDEX=0 / ZH_HANS_INDEX=0 rồi Redeploy → bản ấy
// noindex, sitemap 404, và không trang nào khai hreflang tới nó (khai tới trang noindex là hai tín hiệu ngược nhau).
import { capBa } from "./cap";

export const duocIndexZhHant = () => process.env.ZH_HANT_INDEX !== "0";
export const duocIndexZhHans = () => process.env.ZH_HANS_INDEX !== "0";

/** Các bản chữ Hán đang cho index của một trang (mọi đường dẫn của trang đó đều tra được). */
export function banHoa(duong: string): Record<string, string> {
  const c = capBa(duong);
  return c ? { ...(duocIndexZhHant() ? { "zh-Hant": c.zh } : {}), ...(duocIndexZhHans() ? { "zh-Hans": c.hans } : {}) } : {};
}
/** Nhóm hreflang đầy đủ khai trên trang chữ Hán; trang không có bản tương đương → null. */
export function nhomHoa(duong: string): Record<string, string> | null {
  const c = capBa(duong);
  return c && { ...banHoa(duong), vi: c.vi, en: c.en, "x-default": c.vi };
}

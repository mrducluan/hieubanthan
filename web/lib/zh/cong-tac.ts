// ZH-3, KO-1 — công tắc index của các bản thử (phồn thể, giản thể, Hàn) + nhóm hreflang (chỉ máy chủ). Đặt env ZH_HANT_INDEX=0 / ZH_HANS_INDEX=0 / KO_INDEX=0 rồi Redeploy → bản ấy
// noindex, sitemap 404, và không trang nào khai hreflang tới nó (khai tới trang noindex là hai tín hiệu ngược nhau).
import { capBa } from "./cap";

export const duocIndexZhHant = () => process.env.ZH_HANT_INDEX !== "0";
export const duocIndexZhHans = () => process.env.ZH_HANS_INDEX !== "0";

export const duocIndexKo = () => process.env.KO_INDEX !== "0";

/** Các bản thử đang cho index của một trang (mọi đường dẫn của trang đó đều tra được). */
export function banThu(duong: string): Record<string, string> {
  const c = capBa(duong);
  return c ? { ...(duocIndexZhHant() ? { "zh-Hant": c.zh } : {}), ...(duocIndexZhHans() ? { "zh-Hans": c.hans } : {}), ...(c.ko && duocIndexKo() ? { ko: c.ko } : {}) } : {};
}
/** Nhóm hreflang đầy đủ khai trên trang bản thử; trang không có bản tương đương → null. */
export function nhomBanGon(duong: string): Record<string, string> | null {
  const c = capBa(duong);
  return c && { ...banThu(duong), vi: c.vi, en: c.en, "x-default": c.vi };
}

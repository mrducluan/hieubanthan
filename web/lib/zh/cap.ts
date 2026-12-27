// ZH-2 — bảng trang tương đương ba ngôn ngữ [Việt, Anh, phồn thể] (giản thể cùng đường dẫn, chỉ khác /zh-hans) + cột thứ tư tiếng Hàn khi có (`cap.json`, dựng từ slug của engine; test engine khoá khớp).
// CHỈ dùng ở máy chủ (hreflang): bảng 53 dòng không vào JS của khung. Menu ở trình duyệt đọc thẻ hreflang của trang, thiếu thì `cap-gan.ts`.
import cap from "./cap.json";

export interface CapBa { vi: string; en: string; zh: string; hans: string; ko?: string }
export const CAP_BA: readonly CapBa[] = (cap as string[][]).map(([vi, en, zh, ko]) => ({ vi: vi!, en: en!, zh: zh!, hans: zh!.replace("/zh-hant", "/zh-hans"), ...(ko ? { ko } : {}) }));
const sach = (d: string) => d.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";

/** Đúng trang tương đương của một đường dẫn ở bất kỳ ngôn ngữ nào; không có → null. */
export function capBa(duong: string): CapBa | null {
  const p = sach(duong);
  return CAP_BA.find((c) => c.vi === p || c.en === p || c.zh === p || c.hans === p || c.ko === p) ?? null;
}

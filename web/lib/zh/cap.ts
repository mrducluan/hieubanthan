// ZH-2 — bảng trang tương đương ba ngôn ngữ [Việt, Anh, phồn thể] (`cap.json`, dựng từ slug của engine; test engine khoá khớp).
// Thuần hàm, dùng được ở trình duyệt: menu ngôn ngữ và hreflang cùng đọc bảng này.
import cap from "./cap.json";

export interface CapBa { vi: string; en: string; zh: string }
export const CAP_BA: readonly CapBa[] = (cap as string[][]).map(([vi, en, zh]) => ({ vi: vi!, en: en!, zh: zh! }));
const CHU: CapBa = CAP_BA[0]!;
const sach = (d: string) => d.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";

/** Đúng trang tương đương của một đường dẫn ở bất kỳ ngôn ngữ nào; không có → null. */
export function capBa(duong: string): CapBa | null {
  const p = sach(duong);
  return CAP_BA.find((c) => c.vi === p || c.en === p || c.zh === p) ?? null;
}

/** Trang gần nhất cho MENU ngôn ngữ: đúng trang, không có thì trang cha gần nhất trong bảng (vd "/tu-vi/sao-o-cung/…" → công cụ Tử vi),
 *  cuối cùng là trang chủ của ngôn ngữ kia. */
export function capGan(duong: string): CapBa {
  for (let p = sach(duong); p.length > 1; p = p.slice(0, p.lastIndexOf("/")) || "/") {
    const c = capBa(p);
    if (c) return c;
  }
  return CHU;
}

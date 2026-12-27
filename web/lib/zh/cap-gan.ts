// ZH-2 — đích dự phòng của MENU ngôn ngữ (chạy trong khung mọi trang nên giữ thật nhỏ): trang thuộc Tử vi / Bát tự → công cụ cùng môn, còn lại
// → trang chủ. Đúng trang tương đương thì nút tự lấy từ thẻ hreflang của trang (NutDoiNgonNgu).
export interface CapBa { vi: string; en: string; zh: string; hans: string; ko: string }
const MON: readonly CapBa[] = [
  { vi: "/tu-vi", en: "/en/zi-wei-dou-shu", zh: "/zh-hant/ziwei", hans: "/zh-hans/ziwei", ko: "/ko" }, { vi: "/bat-tu", en: "/en/bazi", zh: "/zh-hant/bazi", hans: "/zh-hans/bazi", ko: "/ko/saju" },
];
const CHU: CapBa = { vi: "/", en: "/en", zh: "/zh-hant", hans: "/zh-hans", ko: "/ko" };
const thuoc = (p: string, goc: string) => p === goc || p.startsWith(`${goc}/`);

export const capGan = (duong: string): CapBa =>
  MON.find((c) => [c.vi, c.en, c.zh, c.hans].some((g) => thuoc(duong, g)) || thuoc(duong, "/ko/saju") && c.vi === "/bat-tu") ?? CHU;

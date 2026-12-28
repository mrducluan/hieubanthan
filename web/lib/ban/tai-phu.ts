// UI-6 — nạp lớp chữ phủ đầy đủ của bản đang mở (tệp lớn, chỉ tải khi trang công cụ cần).
type LopPhu = Record<string, Record<string, string>>;
export const TAI_PHU: Record<string, () => Promise<{ default: LopPhu }>> = {
  ko: () => import("@/lib/ban/phu/ko.json"),
  "zh-hant": () => import("@/lib/ban/phu/zh-hant.json"),
  "zh-hans": () => import("@/lib/ban/phu/zh-hans.json"),
};

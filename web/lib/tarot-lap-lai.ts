// LAP — phần thuần của khối "Lá quay lại": lọc lịch sử trên máy, xem có lá nào trùng để mời bấm, dựng thân gửi đi.
// Không tính nghĩa hay xác suất (việc của engine); thân gửi đi KHÔNG có câu hỏi.
import type { LaRut, MaTraiBai } from "./tarot-chung";

export interface LanRut { trai_bai: MaTraiBai; la: LaRut[]; chu_de: string | null }

/** Lần rút đủ lá, không lá trùng (bản lưu hỏng thì bỏ, không làm hỏng cả lượt đọc). */
export const lanHopLe = <T extends LanRut>(ds: T[], soLa: Record<MaTraiBai, number>): T[] =>
  ds.filter((q) => q.la.length === soLa[q.trai_bai] && new Set(q.la.map((l) => l.id)).size === q.la.length).slice(0, 20);

/** Mã các lá có mặt ở từ hai lần rút trở lên. */
export function laTrung(ds: LanRut[]): string[] {
  const dem = new Map<string, number>();
  for (const q of ds) for (const l of q.la) dem.set(l.id, (dem.get(l.id) ?? 0) + 1);
  return Array.from(dem).filter(([, n]) => n >= 2).map(([id]) => id);
}

export const thanGui = (ds: LanRut[]) => ({
  lan: ds.map((q) => ({ trai_bai: q.trai_bai, la: q.la.map((l) => ({ id: l.id, nguoc: Boolean(l.nguoc) })), ...(q.chu_de ? { chu_de: q.chu_de } : {}) })),
});

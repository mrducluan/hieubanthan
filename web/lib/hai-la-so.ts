// D3 — "Hai lá số giống và khác ở đâu": lọc ma trận của Chân dung tổng hợp còn các mảng CẢ Tử vi lẫn Bát tự cùng có mức,
// và gắn kiểu "cùng" / "khác" bằng phép so sánh bằng trên hai mức engine đã chấm (web không chấm, không gộp mức).
export type MucHai = "thuan" | "can_bang" | "can_chu_dong";
export interface DongHai { ma: string; ten: string; muc: { tuvi: MucHai; battu: MucHai }; kieu: "cung" | "khac" }

const MUC = new Set(["thuan", "can_bang", "can_chu_dong"]);

export function locDong(dong: unknown): DongHai[] {
  if (!Array.isArray(dong)) return [];
  const ra: DongHai[] = [];
  for (const x of dong as { ma?: unknown; ten?: unknown; muc?: Record<string, unknown> }[]) {
    const a = x?.muc?.tuvi, b = x?.muc?.battu;
    if (typeof x?.ma !== "string" || typeof x.ten !== "string" || typeof a !== "string" || typeof b !== "string" || !MUC.has(a) || !MUC.has(b)) continue;
    ra.push({ ma: x.ma, ten: x.ten, muc: { tuvi: a as MucHai, battu: b as MucHai }, kieu: a === b ? "cung" : "khac" });
  }
  return ra;
}

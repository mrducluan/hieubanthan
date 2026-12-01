// RS-5 PR 3 — thuật ngữ của bài luận: engine gửi mục đầy đủ MỘT lần ở `thuat_ngu_bai` {mã: mục}, chương chỉ mang danh sách
// MÃ (bài Tử vi trước đây lặp ~135 mục / ~33 KB). Hàm thuần: mở rộng lại khi vẽ, cắt theo chương mở (SAO-2). Bài đã lưu
// trước thay đổi vẫn mang mục đầy đủ trong chương → giữ nguyên.
import type { ThuatNgu } from "@/components/hoi/ThuatNgu";

type TuDienBai = Record<string, ThuatNgu>;
type ChuongTN = { thuat_ngu?: unknown } & Record<string, unknown>;

/** Danh sách thuật ngữ của một chương: phần tử là mã → tra `bai`; là mục đầy đủ (bài cũ) → giữ; mã không có → bỏ. */
export function moRongThuatNgu(ds: unknown, bai: TuDienBai | null | undefined): ThuatNgu[] | undefined {
  if (!Array.isArray(ds)) return undefined;
  return ds.flatMap((x): ThuatNgu[] => {
    if (typeof x === "string") return bai?.[x] ? [bai[x]!] : [];
    return x && typeof x === "object" ? [x as ThuatNgu] : [];
  });
}

/** Báo cáo có chương mang mã → chương mang mục đầy đủ (không sửa bản gốc; bỏ `thuat_ngu_bai` ở bản trả về). */
export function moRongBaoCao<T extends { chuong: unknown[]; thuat_ngu_bai?: unknown }>(bc: T): T {
  const bai = (bc.thuat_ngu_bai ?? null) as TuDienBai | null;
  if (!bai) return bc;
  const { thuat_ngu_bai: _bo, ...con } = bc;
  return {
    ...con,
    chuong: (bc.chuong as ChuongTN[]).map((c) =>
      c && Array.isArray(c.thuat_ngu) ? { ...c, thuat_ngu: moRongThuatNgu(c.thuat_ngu, bai) } : c),
  } as unknown as T;
}

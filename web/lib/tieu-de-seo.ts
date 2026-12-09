// SEO-SR (Semrush 2026-12-08): tiêu đề trang (<title>) không được trùng nguyên văn H1.
// Trước: tiêu đề > 54 ký tự bỏ hẳn hậu tố thương hiệu → <title> === H1 (sao ở cung, bài blog… — Semrush "duplicate H1 and title").
// Nay: luôn mang thương hiệu khi vừa 70 ký tự — hậu tố dài " · Hiểu Bản Thân" (16) cho tiêu đề ≤ 54, hậu tố ngắn " · Hieuban" (10,
// tên thay thế đã khai ở WebSite.alternateName, ENT-1) cho tiêu đề ≤ 60; dài hơn thì bỏ vế cuối sau dấu phẩy / gạch ngang để vừa.
// Hàm thuần, không import (test node: lib/tieu-de-seo.test.mjs).

export const HAU_TO_DAI = " · Hiểu Bản Thân";
export const HAU_TO_NGAN = " · Hieuban";
const TRAN = 70;

/** Mô tả / chuỗi ≤ toiDa ký tự, cắt ở ranh giới từ. */
export function catMoTa(s: string, toiDa = 160): string {
  if (s.length <= toiDa) return s;
  const cat = s.slice(0, toiDa - 1);
  return `${cat.slice(0, cat.lastIndexOf(" ")).replace(/[,;:—–-]\s*$/, "")}…`;
}

/** Bỏ dần vế cuối (sau ", " " — " " – " " | ") tới khi ≤ toiDa; giữ tối thiểu 25 ký tự để còn nghĩa. */
export function botVe(t: string, toiDa: number): string | null {
  let s = t;
  while (s.length > toiDa) {
    const m = s.match(/^(.*)(?:, | — | – | \| )[^,—–|]*$/);
    const dau = m?.[1];
    if (!dau || dau.length < 25) return null;
    s = dau.replace(/[,:;]\s*$/, "");
  }
  return s;
}

/** Tiêu đề cho metadata Next: chuỗi (layout tự thêm " · Hiểu Bản Thân") hoặc { absolute } — luôn khác chữ gốc khi chữ gốc ≤ 70. */
export function tieuDeSeo(t: string): string | { absolute: string } {
  t = t.trim();
  if (t.length + HAU_TO_DAI.length <= TRAN) return t;
  if (t.length + HAU_TO_NGAN.length <= TRAN) return { absolute: t + HAU_TO_NGAN };
  const gon = botVe(t, TRAN - HAU_TO_NGAN.length);
  if (gon) return { absolute: gon + HAU_TO_NGAN };
  // Không bỏ được vế (câu liền một mạch): cắt ở ranh giới từ — khác H1 vì có dấu "…".
  return { absolute: catMoTa(t, TRAN - 2) };
}

/** Chữ <title> sau cùng (để kiểm thử / so với H1). */
export function chuTieuDe(t: string): string {
  const r = tieuDeSeo(t);
  return typeof r === "string" ? r + HAU_TO_DAI : r.absolute;
}

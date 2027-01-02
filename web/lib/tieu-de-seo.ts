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

/** SEO-TP (2027-01-02): TRANG TRỤ — công cụ, hub, mục lục cụm, bảng theo năm. Hậu tố ngắn " · Hieuban" thay " · Hiểu Bản Thân":
 *  16 ký tự tên dài đẩy 45/65 tiêu đề quá 60 ký tự (Google cắt ~580px), và "hiểu bản thân" là cụm người ta gõ để tìm bài tâm lý,
 *  không phải tên site; người tìm site gõ "hieuban". Trang chủ giữ tên đầy đủ. Trang lá (bài kiến thức, blog) giữ luật cũ. */
const TRU = new Set(["/huyen-hoc", "/than-so", "/hom-nay", "/hop-doi", "/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/chi-tay",
  "/tarot", "/ky-mon", "/chiem-tinh", "/xem-ngay-tot", "/lich-am", "/doi-lich-am-duong", "/xem-tuoi-lam-nha", "/tuoi-xong-dat", "/xem-sao-han",
  "/nam", "/thoi-gian-toi", "/chan-dung", "/co-van", "/co-van-kinh-doanh", "/quan-ly-nhan-su", "/goi-xem", "/kien-thuc", "/tu-dien", "/blog",
  "/sinh-o-nuoc-ngoai", "/phong-thuy/huong-hop-tuoi", "/phong-thuy/huong-xau-nam", "/nhan-tuong/do-hinh", "/tu-vi/la-so-mau",
  "/nhan-tuong/bo-vi", "/tarot/la-bai", "/kinh-dich/que", "/tu-vi/chinh-tinh", "/tu-vi/cung", "/tu-vi/sao-o-cung", "/tu-vi/tu-hoa", "/tu-vi/co-thu",
  "/bat-tu/thap-than", "/bat-tu/nhat-chu", "/bat-tu/menh-theo-nam", "/than-so/y-nghia-so", "/than-so/nghe-nghiep", "/than-so/tinh-yeu",
  "/than-so/nam-ca-nhan", "/than-so/no-nghiep", "/than-so/so-kep", "/hop-doi/cap-so", "/phong-thuy/dau-hieu", "/chiem-tinh/cung-hoang-dao"]);
/** Bảng theo năm: /nam/2027, /nam/2027/sinh-con, /lich-am/2027, /xem-tuoi-lam-nha/2027… (không gồm trang theo năm sinh). */
const TRU_NAM = /^\/(?:nam|lich-am|xem-tuoi-lam-nha|tuoi-xong-dat|xem-sao-han|phong-thuy\/huong-xau-nam)\/\d{4}(?:\/(?:sinh-con|cuoi-hoi))?$/;
export const laTrangTru = (duong: string): boolean => TRU.has(duong) || TRU_NAM.test(duong);
/** Danh sách đường dẫn trang trụ cố định (cho kiểm thử). */
export const DS_TRANG_TRU: readonly string[] = [...TRU];

/** Tiêu đề cho metadata Next: chuỗi (layout tự thêm " · Hiểu Bản Thân") hoặc { absolute } — luôn khác chữ gốc khi chữ gốc ≤ 70.
 *  `duong` là trang trụ → luôn hậu tố ngắn (SEO-TP). */
export function tieuDeSeo(t: string, duong?: string | null): string | { absolute: string } {
  t = t.trim();
  if (duong && laTrangTru(duong) && t.length + HAU_TO_NGAN.length <= TRAN) return { absolute: t + HAU_TO_NGAN };
  if (t.length + HAU_TO_DAI.length <= TRAN) return t;
  if (t.length + HAU_TO_NGAN.length <= TRAN) return { absolute: t + HAU_TO_NGAN };
  const gon = botVe(t, TRAN - HAU_TO_NGAN.length);
  if (gon) return { absolute: gon + HAU_TO_NGAN };
  // Không bỏ được vế (câu liền một mạch): cắt ở ranh giới từ — khác H1 vì có dấu "…".
  return { absolute: catMoTa(t, TRAN - 2) };
}

/** Chữ <title> sau cùng (để kiểm thử / so với H1). */
export function chuTieuDe(t: string, duong?: string | null): string {
  const r = tieuDeSeo(t, duong);
  return typeof r === "string" ? r + HAU_TO_DAI : r.absolute;
}

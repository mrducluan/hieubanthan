// BLOG-11 — ảnh BIỂU ĐỒ / SƠ ĐỒ cho bài blog (chủ dự án 2026-11-29: "vẽ visualize các biểu đồ, chèn ít text, chữ chuẩn SEO,
// nâng cấp tạo ảnh toàn diện"). Học từ skill dataviz: chọn dạng theo công việc của dữ liệu, một tông màu + nhấn một mục, nét
// mảnh, không số trên mọi điểm, mỗi hình có bản chữ tương đương (alt + chú thích) để máy tìm kiếm / AI trích được.
//
// NGUYÊN TẮC TRUNG THỰC: chỉ vẽ số liệu THẬT của chính bài (số chữ từng phần, thứ tự các phần, câu hỏi) — không bịa thống kê.
// Chữ trong ảnh tối thiểu (tiêu đề ≤ 70 ký tự, nhãn ≤ 30); phần chữ chuẩn SEO nằm ở alt / chú thích / tên tệp (`altAnh`, `chuThichAnh`).
import { createElement as h, type ReactElement } from "react";
import { catChu, chanTrang, khung, MAU_SANG, TEN_MANG, TEN_MANG_EN, veAnh, type MangAnh } from "./anh-minh-hoa.ts";

export type MucDo = { ten: string; so_chu: number };

const MAU_NHAN = MAU_SANG.vang;        // mục được nhấn (dài nhất)
const MAU_THUONG = "#cdbf9a";          // các mục còn lại: vàng xám nhạt (emphasis = một màu nhấn + xám)

const dau = (nhan: string, mang: MangAnh, en = false, tenMang?: string): ReactElement =>
  h("div", { key: "dau", style: { display: "flex", fontSize: 26, letterSpacing: 6, color: MAU_SANG.vang, textTransform: "uppercase" } },
    `${nhan} · ${tenMang ?? (en ? TEN_MANG_EN : TEN_MANG)[mang]}`);

/** Biểu đồ cột ngang: số chữ thật của từng phần trong bài (tối đa 6 phần, giữ thứ tự bài). Phần dài nhất được nhấn màu vàng đậm. */
export function veAnhBieuDo({ tieuDe, muc, mang, duong }: { tieuDe: string; muc: MucDo[]; mang: MangAnh; duong?: string | null }): Promise<Buffer> {
  const ds = muc.slice(0, 6);
  const max = Math.max(1, ...ds.map((m) => m.so_chu));
  const tong = muc.reduce((s, m) => s + m.so_chu, 0);
  const dai = 700;   // chiều dài tối đa của cột (px)
  return veAnh(khung([
    h("div", { key: "chinh", style: { display: "flex", flexDirection: "column", flex: 1 } },
      dau("Biểu đồ", mang),
      h("div", { style: { display: "flex", fontFamily: "Serif", fontSize: 46, lineHeight: 1.15, marginTop: 14 } }, catChu(tieuDe, 70)),
      h("div", { style: { display: "flex", fontSize: 28, color: MAU_SANG.mo, marginTop: 10 } }, `Số chữ từng phần · tổng ${tong} chữ`),
      h("div", { style: { display: "flex", flexDirection: "column", marginTop: 56 } },
        ...ds.map((m, i) => {
          const nhan = m.so_chu === max;
          const rong = Math.max(24, Math.round((m.so_chu / max) * dai));
          return h("div", { key: `b${i}`, style: { display: "flex", alignItems: "center", marginBottom: 38 } },
            h("div", { style: { display: "flex", width: 560, fontSize: 32, color: MAU_SANG.muc, justifyContent: "flex-end", paddingRight: 28 } }, catChu(m.ten, 30)),
            // Cột mảnh, đầu cột bo 4px (neo ở đường nền bên trái) — thin marks theo dataviz.
            h("div", { style: { display: "flex", width: rong, height: 44, background: nhan ? MAU_NHAN : MAU_THUONG, borderRadius: "0 4px 4px 0" } }),
            h("div", { style: { display: "flex", fontSize: 28, color: nhan ? MAU_SANG.vang : MAU_SANG.mo, marginLeft: 18 } }, String(m.so_chu)));
        })),
    ),
    chanTrang(duong),
  ]));
}

/** Sơ đồ dòng chảy: các phần của bài thành chuỗi nút đánh số nối nhau (tối đa 5). Nhãn ≤ 30 ký tự — chữ ít, chi tiết ở bài. */
export function veAnhSoDo({ tieuDe, muc, mang, duong, en = false, tenMang }: { tieuDe: string; muc: string[]; mang: MangAnh; duong?: string | null; en?: boolean;
  /** Nhãn mảng thay tên mảng chung (vd. bài chỉ tay thuộc mảng nhan_tuong). */ tenMang?: string }): Promise<Buffer> {
  const ds = muc.slice(0, 5);
  const cot = 1400 / ds.length;
  return veAnh(khung([
    h("div", { key: "chinh", style: { display: "flex", flexDirection: "column", flex: 1 } },
      dau(en ? "Outline" : "Sơ đồ", mang, en, tenMang),
      h("div", { style: { display: "flex", fontFamily: "Serif", fontSize: 46, lineHeight: 1.15, marginTop: 14 } }, catChu(tieuDe, 70)),
      h("div", { style: { display: "flex", marginTop: 130, position: "relative", width: 1400 } },
        // Đường nối nằm sau các nút.
        h("div", { key: "duong", style: { display: "flex", position: "absolute", left: cot / 2, top: 66, width: cot * (ds.length - 1), height: 4, background: MAU_SANG.khung } }),
        ...ds.map((s, i) => h("div", { key: `n${i}`, style: { display: "flex", flexDirection: "column", alignItems: "center", width: cot } },
          h("div", { style: { display: "flex", width: 136, height: 136, borderRadius: 68, alignItems: "center", justifyContent: "center", fontSize: 58,
            background: i === 0 ? MAU_SANG.vang : "#fffdf6", color: i === 0 ? MAU_SANG.nen1 : MAU_SANG.muc, border: `3px solid ${i === 0 ? MAU_SANG.vang : MAU_SANG.khung}` } }, String(i + 1)),
          h("div", { style: { display: "flex", marginTop: 34, padding: "0 12px", fontSize: 32, lineHeight: 1.25, textAlign: "center", color: MAU_SANG.muc, justifyContent: "center" } },
            catChu(s, 30))))),
    ),
    chanTrang(duong),
  ]));
}

export type CotDuLieu = { nhan: string; gia_tri: number; nhan_so?: string };

/** BLOG-HOP đợt 2 — biểu đồ cột ngang vẽ từ SỐ LIỆU ENGINE của hộp dữ kiện (test CMS khoá mọi số ⊂ hộp). Tối đa 12 cột,
 *  cột trong `nhanManh` tô vàng đậm, còn lại vàng xám (một màu nhấn + xám — dataviz). Nhãn số cạnh mỗi cột (`nhan_so`
 *  hoặc giá trị). Chữ trong ảnh ít; mô tả đầy đủ nằm ở alt + chú thích của bài. */
export function veAnhDuLieu({ tieuDe, phu, cot, nhanManh = [], mang, duong, en = false, tenMang }: {
  tieuDe: string; phu: string; cot: CotDuLieu[]; nhanManh?: number[]; mang: MangAnh; duong?: string | null; en?: boolean; tenMang?: string;
}): Promise<Buffer> {
  const ds = cot.slice(0, 12);
  const max = Math.max(1e-9, ...ds.map((c) => Math.abs(c.gia_tri)));
  // Chiều cao cột theo số cột: vùng cột phải dừng trên dải chân (link + QR) của khung 900px.
  const cao = ds.length > 8 ? 20 : ds.length > 5 ? 30 : 42;
  const khe = ds.length > 8 ? 10 : ds.length > 5 ? 20 : 30;
  const co = ds.length > 8 ? 23 : 29;
  const dai = 620;   // cột dài nhất + nhãn số vẫn dừng trước ô QR góc phải
  return veAnh(khung([
    h("div", { key: "chinh", style: { display: "flex", flexDirection: "column", flex: 1 } },
      dau(en ? "Data" : "Số liệu", mang, en, tenMang),
      h("div", { style: { display: "flex", fontFamily: "Serif", fontSize: 44, lineHeight: 1.15, marginTop: 12 } }, catChu(tieuDe, 70)),
      h("div", { style: { display: "flex", fontSize: 26, color: MAU_SANG.mo, marginTop: 8 } }, catChu(phu, 100)),
      h("div", { style: { display: "flex", flexDirection: "column", marginTop: ds.length > 8 ? 20 : 40 } },
        ...ds.map((c, i) => {
          const nhan = nhanManh.includes(i);
          const rong = Math.max(10, Math.round((Math.abs(c.gia_tri) / max) * dai));
          return h("div", { key: `c${i}`, style: { display: "flex", alignItems: "center", marginBottom: khe } },
            h("div", { style: { display: "flex", width: 420, fontSize: co, color: MAU_SANG.muc, justifyContent: "flex-end", paddingRight: 24 } }, catChu(c.nhan, 26)),
            h("div", { style: { display: "flex", width: rong, height: cao, background: nhan ? MAU_SANG.vang : "#cdbf9a", borderRadius: "0 4px 4px 0" } }),
            h("div", { style: { display: "flex", fontSize: co - 2, color: nhan ? MAU_SANG.vang : MAU_SANG.mo, marginLeft: 16 } }, c.nhan_so ?? String(c.gia_tri)));
        })),
    ),
    chanTrang(duong),
  ]));
}

// ------------------------------------------------------------------ chữ SEO đi kèm ảnh (alt + chú thích) — thay cho chữ trong ảnh

const cat = (s: string, n: number) => catChu(s, n);

/** Alt chuẩn SEO/AIO: mô tả đúng điều ảnh cho thấy, nêu chủ đề bài, 100–150 ký tự, KHÔNG nhồi từ khoá, KHÔNG bắt đầu bằng "Hình ảnh của".
 *  Giữ tiền tố "Tóm tắt nhanh:", "Lộ trình bài viết:", "Câu hỏi thường gặp:" — chuan-hoa-notfair nhận diện ảnh đã vẽ qua tiền tố này. */
export function altAnh(loai: "bia" | "bieu_do" | "so_do" | "hoi_dap", { tieuDe, muc = [], hoi = [], mang, en = false }: { tieuDe: string; muc?: string[]; hoi?: string[]; mang: MangAnh; en?: boolean }): string {
  const liet = (ds: string[], n: number) => ds.slice(0, n).map((s) => cat(s, 28)).join(", ");
  // Bài tiếng Anh: cùng khuôn alt, tiền tố tiếng Anh (bài /en/blog không đi qua bước chuẩn hoá NotFair nhận diện tiền tố Việt).
  if (en) switch (loai) {
    case "bia": return cat(`${tieuDe} — cover image for a Hieuban article on ${TEN_MANG_EN[mang]}`, 160);
    case "bieu_do": return cat(`Quick summary: chart of the word count in each section of ${tieuDe}${muc.length ? ` (${liet(muc, 3)})` : ""}`, 160);
    case "so_do": return cat(`Article outline: diagram of the sections of ${tieuDe}${muc.length ? ` — ${liet(muc, 4)}` : ""}`, 160);
    case "hoi_dap": return cat(`Frequently asked: ${hoi[0] ? cat(hoi[0], 90) : `about ${tieuDe}`}`, 160);
  }
  switch (loai) {
    case "bia": return cat(`${tieuDe} — ảnh bìa bài viết ${TEN_MANG[mang]} trên Hiểu Bản Thân`, 160);
    case "bieu_do": return cat(`Tóm tắt nhanh: biểu đồ số chữ từng phần của bài ${tieuDe}${muc.length ? ` (${liet(muc, 3)})` : ""}`, 160);
    case "so_do": return cat(`Lộ trình bài viết: sơ đồ các phần của bài ${tieuDe}${muc.length ? ` — ${liet(muc, 4)}` : ""}`, 160);
    case "hoi_dap": return cat(`Câu hỏi thường gặp: ${hoi[0] ? cat(hoi[0], 90) : `về ${tieuDe}`}`, 160);
  }
}

/** Chú thích (≤ 200 ký tự) nói rõ số liệu / cách đọc — đây là chữ máy tìm kiếm và AI đọc thay hình. */
export function chuThichAnh(loai: "bia" | "bieu_do" | "so_do" | "hoi_dap", { muc = [], en = false }: { muc?: MucDo[] | string[]; en?: boolean } = {}): string {
  if (en) switch (loai) {
    case "bia": return "Cover image for a Hieuban article.";
    case "bieu_do": return "Data: the actual word count of each section, counted automatically; the dark bar is the longest section.";
    case "so_do": return `The ${Math.min(5, muc.length)} main sections of the article, read from left to right.`;
    case "hoi_dap": return "Frequently asked questions from this article; the answers are in the text.";
  }
  switch (loai) {
    case "bia": return "Ảnh bìa bài viết của Hiểu Bản Thân.";
    case "bieu_do": return "Số liệu: số chữ thực tế trong từng phần của bài, đếm tự động; cột vàng đậm là phần dài nhất.";
    case "so_do": return `Thứ tự ${Math.min(5, muc.length)} phần chính của bài, đọc từ trái sang phải.`;
    case "hoi_dap": return "Các câu hỏi thường gặp của bài; câu trả lời nằm ngay trong bài viết.";
  }
}

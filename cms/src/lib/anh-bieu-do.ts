// BLOG-11 — ảnh BIỂU ĐỒ / SƠ ĐỒ cho bài blog (chủ dự án 2026-11-29: "vẽ visualize các biểu đồ, chèn ít text, chữ chuẩn SEO,
// nâng cấp tạo ảnh toàn diện"). Học từ skill dataviz: chọn dạng theo công việc của dữ liệu, một tông màu + nhấn một mục, nét
// mảnh, không số trên mọi điểm, mỗi hình có bản chữ tương đương (alt + chú thích) để máy tìm kiếm / AI trích được.
//
// NGUYÊN TẮC TRUNG THỰC: chỉ vẽ số liệu THẬT của chính bài (số chữ từng phần, thứ tự các phần, câu hỏi) — không bịa thống kê.
// Chữ trong ảnh tối thiểu (tiêu đề ≤ 70 ký tự, nhãn ≤ 30); phần chữ chuẩn SEO nằm ở alt / chú thích / tên tệp (`altAnh`, `chuThichAnh`).
import { createElement as h, type ReactElement } from "react";
import { catChu, chanTrang, khung, MAU_SANG, TEN_MANG, veAnh, type MangAnh } from "./anh-minh-hoa.ts";

export type MucDo = { ten: string; so_chu: number };

const MAU_NHAN = MAU_SANG.vang;        // mục được nhấn (dài nhất)
const MAU_THUONG = "#cdbf9a";          // các mục còn lại: vàng xám nhạt (emphasis = một màu nhấn + xám)

const dau = (nhan: string, mang: MangAnh): ReactElement =>
  h("div", { key: "dau", style: { display: "flex", fontSize: 26, letterSpacing: 6, color: MAU_SANG.vang, textTransform: "uppercase" } },
    `${nhan} · ${TEN_MANG[mang]}`);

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
export function veAnhSoDo({ tieuDe, muc, mang, duong }: { tieuDe: string; muc: string[]; mang: MangAnh; duong?: string | null }): Promise<Buffer> {
  const ds = muc.slice(0, 5);
  const cot = 1400 / ds.length;
  return veAnh(khung([
    h("div", { key: "chinh", style: { display: "flex", flexDirection: "column", flex: 1 } },
      dau("Sơ đồ", mang),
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

// ------------------------------------------------------------------ chữ SEO đi kèm ảnh (alt + chú thích) — thay cho chữ trong ảnh

const cat = (s: string, n: number) => catChu(s, n);

/** Alt chuẩn SEO/AIO: mô tả đúng điều ảnh cho thấy, nêu chủ đề bài, 100–150 ký tự, KHÔNG nhồi từ khoá, KHÔNG bắt đầu bằng "Hình ảnh của".
 *  Giữ tiền tố "Tóm tắt nhanh:", "Lộ trình bài viết:", "Câu hỏi thường gặp:" — chuan-hoa-notfair nhận diện ảnh đã vẽ qua tiền tố này. */
export function altAnh(loai: "bia" | "bieu_do" | "so_do" | "hoi_dap", { tieuDe, muc = [], hoi = [], mang }: { tieuDe: string; muc?: string[]; hoi?: string[]; mang: MangAnh }): string {
  const liet = (ds: string[], n: number) => ds.slice(0, n).map((s) => cat(s, 28)).join(", ");
  switch (loai) {
    case "bia": return cat(`${tieuDe} — ảnh bìa bài viết ${TEN_MANG[mang]} trên Hiểu Bản Thân`, 160);
    case "bieu_do": return cat(`Tóm tắt nhanh: biểu đồ số chữ từng phần của bài ${tieuDe}${muc.length ? ` (${liet(muc, 3)})` : ""}`, 160);
    case "so_do": return cat(`Lộ trình bài viết: sơ đồ các phần của bài ${tieuDe}${muc.length ? ` — ${liet(muc, 4)}` : ""}`, 160);
    case "hoi_dap": return cat(`Câu hỏi thường gặp: ${hoi[0] ? cat(hoi[0], 90) : `về ${tieuDe}`}`, 160);
  }
}

/** Chú thích (≤ 200 ký tự) nói rõ số liệu / cách đọc — đây là chữ máy tìm kiếm và AI đọc thay hình. */
export function chuThichAnh(loai: "bia" | "bieu_do" | "so_do" | "hoi_dap", { muc = [] }: { muc?: MucDo[] | string[] } = {}): string {
  switch (loai) {
    case "bia": return "Ảnh bìa bài viết của Hiểu Bản Thân.";
    case "bieu_do": return "Số liệu: số chữ thực tế trong từng phần của bài, đếm tự động; cột vàng đậm là phần dài nhất.";
    case "so_do": return `Thứ tự ${Math.min(5, muc.length)} phần chính của bài, đọc từ trái sang phải.`;
    case "hoi_dap": return "Các câu hỏi thường gặp của bài; câu trả lời nằm ngay trong bài viết.";
  }
}

// BLOG-14 — ô tra nhỏ giữa bài blog. Hàm thuần (test: o-tra-blog.test.mjs): chọn loại ô theo mảng / ô CMS và chọn chỗ
// chèn mốc vào thân bài (trước tiêu đề mục gần 40 % bài). Ô chỉ GỌI engine qua route web, không lưu ngày sinh.

export type LoaiOTra = "so_chu_dao" | "cung_hoang_dao" | "nam_theo_tuoi" | "huong_hop_tuoi";
export const LOAI_O_TRA: readonly LoaiOTra[] = ["so_chu_dao", "cung_hoang_dao", "nam_theo_tuoi", "huong_hop_tuoi"];

/** Mảng → ô mặc định. Mảng không có ở đây (Bát tự cần giờ sinh, Kinh Dịch, Tarot…) không có ô — đã có lời mời cuối bài. */
export const O_TRA_THEO_MANG: Partial<Record<string, LoaiOTra>> = {
  than_so: "so_chu_dao", chiem_tinh: "cung_hoang_dao", xem_ngay: "nam_theo_tuoi", tu_vi: "nam_theo_tuoi", phong_thuy: "huong_hop_tuoi",
};

/** Ô CMS ("tu_dong" | "tat" | một loại) + mảng của bài → loại ô, hoặc null. */
export function loaiOTra(oTra: string | null | undefined, mang: string): LoaiOTra | null {
  if (oTra === "tat") return null;
  if (oTra && (LOAI_O_TRA as readonly string[]).includes(oTra)) return oTra as LoaiOTra;
  return O_TRA_THEO_MANG[mang] ?? null;
}

export const MOC_O_TRA = '<div data-o-tra="" class="o-tra-moc"></div>';

/** Chèn mốc trước thẻ <h2>/<h3> đầu tiên nằm sau `tiLe` độ dài bài (và trước 85 %). Bài ngắn / không có tiêu đề mục ở
 *  khoảng ấy → null (không chèn — tránh ô nằm ngay đầu hoặc cuối bài). */
export function chenMocOTra(html: string, tiLe = 0.4): string | null {
  if (html.length < 2500) return null;
  const tu = html.length * tiLe, den = html.length * 0.85;
  const re = /<h[23][\s>]/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m.index >= tu && m.index <= den) return html.slice(0, m.index) + MOC_O_TRA + html.slice(m.index);
    if (m.index > den) break;
  }
  return null;
}

/** Cung phi (tên quái engine trả) → trang cung dưới /phong-thuy/huong-hop-tuoi. */
export const TRANG_CUNG: Record<string, string> = {
  "Khảm": "cung-kham-bac", "Khôn": "cung-khon-tay-nam", "Chấn": "cung-chan-dong", "Tốn": "cung-ton-dong-nam",
  "Càn": "cung-can-tay-bac", "Đoài": "cung-doai-tay", "Cấn": "cung-can-dong-bac", "Ly": "cung-ly-nam",
};

// BLOG-6 — bài khởi tạo cho mảng chưa có bài (Kinh Dịch · Bát tự · Phong thuỷ). Mỗi bài là một tệp JSON trong thư mục
// này (git là nguồn); migration `bai_khoi_tao` tạo thành BÀI NHÁP trong CMS — Chủ biên đọc, sửa, gắn ảnh bìa rồi tự bấm
// Xuất bản (máy không xuất bản thay, không ký thẩm định thay). Thân bài viết bằng HTML đơn giản (h2/h3/p/ul/ol/table/a/
// strong/em) → Lexical bằng bộ đọc có sẵn `lib/html-lexical.ts`. Test `bai.test.ts` chạy đúng bộ kiểm định của CMS.
import { htmlSangKhoi, thayAnh } from "../lib/html-lexical.ts";

export type BaiKhoiTao = {
  slug: string; tieu_de: string; mang: "kinh_dich" | "bat_tu" | "phong_thuy" | "than_so" | "tu_vi" | "xem_ngay" | "chung"
    | "nhan_tuong" | "tarot" | "chiem_tinh" | "ky_mon";
  /** Nhãn mảng in trên ảnh bìa, khi tên mảng chung không đúng bài (vd. bài chỉ tay thuộc mảng "nhan_tuong"). */
  nhan_bia?: string;
  /** BLOG-EN ý 4: "en" = bài tiếng Anh (/en/blog). Thiếu = "vi". */
  ngon_ngu?: "vi" | "en";
  /** Slug bài tương ứng ngôn ngữ kia (hreflang). Chỉ nối khi bài đó đã có trong CMS. */
  ban_goc_slug?: string;
  /** BLOG-HOP: tên hộp dữ kiện (`hop/<tên>.json`, engine dựng) mà bài viết từ đó — test bắt mọi con số trong bài có trong hộp. */
  hop?: string;
  loai_bai: "bai_viet" | "huong_dan";
  tu_khoa_chinh: string; tu_khoa_phu: string[]; the: string[];
  mo_ta_ngan: string; tra_loi_nhanh: string;
  meta: { title: string; description: string };
  html: string;
  hoi_dap: { cau_hoi: string; tra_loi: string }[];
  nguon: { ten: string; url?: string }[];
  /** 4 ảnh 1600×900 như phiếu mẫu "Thần số học là gì": ảnh bìa + 3 ảnh trong bài. `vi_tri` = chèn ngay sau H2 có chữ này
   *  ("bia" = ảnh bìa). `hinh` = mô tả nội dung hình để dựng ảnh (chữ, số liệu đúng với bài). Migration chưa tải ảnh — Chủ
   *  biên tải từ phiếu nhập rồi chèn; kiểm định báo "anh_bia" tới khi có. */
  anh?: { ten_tep: string; alt: string; vi_tri: string; hinh: string }[];
  /** BLOG-HOP đợt 2: biểu đồ cột vẽ từ số liệu hộp dữ kiện (test khoá mọi số ⊂ hộp). Chèn ngay sau H2 có chữ `vi_tri`.
   *  `nhan_manh` = chỉ số cột tô đậm. alt + chú thích viết theo ngôn ngữ của bài (chữ SEO thay cho chữ trong ảnh). */
  bieu_do?: { vi_tri: string; tieu_de: string; phu: string; cot: { nhan: string; gia_tri: number; nhan_so?: string }[];
    nhan_manh?: number[]; alt: string; chu_thich: string };
};

/** Thân bài HTML → state Lexical đủ gốc (bài khởi tạo không có ảnh trong thân → chỗ ảnh nếu có bị bỏ). */
export const noiDungLexical = (html: string) => thayAnh(htmlSangKhoi(html), () => null);

// PL-1 — thông tin đơn vị vận hành hiển thị ở footer + trang pháp lý. Đọc env ở MÁY CHỦ (server component).
// Tên đơn vị + email liên hệ: chủ dự án công bố 2026-10-08 → làm mặc định (env vẫn ghi đè). Các mục khác chưa có thì
// footer ẩn dòng đó; trang pháp lý ghi "đang cập nhật".
// Danh sách biến + ý nghĩa: web/.env.example, docs/VIEC-CUA-ANH.md mục E.

export interface VanHanh {
  /** Tên cá nhân/doanh nghiệp chịu trách nhiệm (bên kiểm soát dữ liệu). */
  chuSoHuu: string | null;
  /** Mã số thuế / số giấy chứng nhận đăng ký doanh nghiệp hoặc hộ kinh doanh. */
  maSo: string | null;
  noiCap: string | null;
  diaChi: string | null;
  email: string | null;
  /** Hộp thư nhận yêu cầu về dữ liệu cá nhân (mặc định = email liên hệ). */
  emailDuLieu: string | null;
  dienThoai: string | null;
  /** Link xác nhận "Đã thông báo Bộ Công Thương" (online.gov.vn) — chỉ có khi đã đăng ký. */
  boCongThuong: string | null;
  mangXaHoi: { ten: string; url: string }[];
  /** ENT-1: link nhận diện thực thể CHỈ đưa vào schema `sameAs` (không thành nút chân trang) — Wikidata, trang tra cứu
   *  đăng ký kinh doanh, Crunchbase… Env `THUC_THE_SAME_AS`, link https cách nhau dấu phẩy. */
  thucTheSameAs: string[];
}

const v = (k: string) => (process.env[k] ?? "").trim() || null;

/** Thông tin chủ dự án đã công bố (2026-10-08). */
export const DON_VI_MAC_DINH = { ten: "Hieu Ban Co Ltd", email: "contact@hieuban.com" } as const;

/** Kênh chủ dự án đã gửi (ENT-1, 2026-12-05) — env cùng tên vẫn ghi đè. */
export const MXH_MAC_DINH: Record<string, string> = {
  MXH_LINKEDIN: "https://www.linkedin.com/company/hieuban/",
};

export const KENH_MXH: readonly (readonly [string, string])[] = [
  ["Facebook", "MXH_FACEBOOK"], ["Zalo", "MXH_ZALO"], ["TikTok", "MXH_TIKTOK"], ["YouTube", "MXH_YOUTUBE"],
  // SEO-K (mục 7): thêm kênh cho schema sameAs của tổ chức + nút ở chân trang (đặt env trên Vercel, chỉ https).
  ["X (Twitter)", "MXH_X"], ["Instagram", "MXH_INSTAGRAM"], ["LinkedIn", "MXH_LINKEDIN"], ["Threads", "MXH_THREADS"],
  // SEO-Q: hồ sơ Google Business Profile (link maps.google.com / g.page) — nối thương hiệu với hồ sơ doanh nghiệp trên Google.
  ["Google", "MXH_GOOGLE"],
];

/** Mỗi kênh phải có logo ở lib/logo-mxh.ts (test van-hanh). */
export function vanHanh(): VanHanh {
  const email = v("THONG_TIN_EMAIL") ?? DON_VI_MAC_DINH.email;
  const mxh = KENH_MXH;
  return {
    chuSoHuu: v("THONG_TIN_CHU_SO_HUU") ?? DON_VI_MAC_DINH.ten,
    maSo: v("THONG_TIN_MA_SO"),
    noiCap: v("THONG_TIN_NOI_CAP"),
    diaChi: v("THONG_TIN_DIA_CHI"),
    email,
    emailDuLieu: v("THONG_TIN_EMAIL_DU_LIEU") ?? email,
    dienThoai: v("THONG_TIN_DIEN_THOAI"),
    boCongThuong: v("THONG_TIN_BO_CONG_THUONG_URL"),
    thucTheSameAs: dsLinkHttps(v("THUC_THE_SAME_AS")),
    // env đặt sai (không https) thì rơi về link mặc định đã biết, không làm mất kênh khỏi chân trang.
    mangXaHoi: mxh.flatMap(([ten, k]) => {
      const url = [v(k), MXH_MAC_DINH[k]].find((u) => u && /^https:\/\//.test(u));
      return url ? [{ ten, url }] : [];
    }),
  };
}

/** Tách danh sách link (dấu phẩy / xuống dòng), chỉ giữ https hợp lệ, bỏ trùng. */
export function dsLinkHttps(chuoi: string | null | undefined): string[] {
  return [...new Set((chuoi ?? "").split(/[,\s]+/).map((x) => x.trim()).filter((x) => {
    if (!/^https:\/\/\S+$/.test(x)) return false;
    try { return Boolean(new URL(x).hostname); } catch { return false; }
  }))];
}

export const DANG_CAP_NHAT = "đang cập nhật";
/** Ngày hiệu lực của bộ chính sách hiện hành — đổi khi sửa nội dung trang pháp lý. */
export const NGAY_HIEU_LUC = "05/12/2026";

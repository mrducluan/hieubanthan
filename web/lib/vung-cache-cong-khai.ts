// Q-I3 — Phân vùng bảo mật & Edge CDN Cache HTML (Phương án C: 2 vùng).
// Vùng 1 (public-edge): allowlist tường minh trang trụ, kiến thức, blog, lịch, từ điển, pháp lý (bản VI + cụm kiến thức
// tĩnh /en/*) → cache HTML ở CDN Vercel (tối đa 5 phút + phục vụ bản cũ trong lúc làm mới ≤ 1 giờ, KHÔNG BAO GIỜ vượt
// qua nửa đêm giờ Việt Nam — trang lịch, "hôm nay" đổi theo ngày). CSP vẫn là CSP-2 có nonce, nonce ổn định theo
// (bản deploy, đường dẫn) — xem `nonceOnDinh`.
// Vùng 2 (private-nonce): tài khoản, thanh toán, quản trị, lời mời, /en (trang chủ + công cụ động) → nonce ngẫu nhiên
// mỗi lượt, không cache. Trang công khai có query (?kw=, ?fbclid=…) hoặc cookie đăng nhập / xem nháp → public-bypass.

const DUONG_CHINH_XAC = new Set([
  "/",
  "/than-so",
  "/tu-vi",
  "/bat-tu",
  "/kinh-dich",
  "/phong-thuy",
  "/nhan-tuong",
  "/tarot",
  "/hop-doi",
  "/chi-tay",
  "/quan-ly-nhan-su",
  "/huyen-hoc",
  "/kien-thuc",
  "/tu-dien",
  "/blog",
  "/nam",
  "/lich-am",
  "/xem-tuoi-lam-nha",
  "/tuoi-xong-dat",
  "/xem-sao-han",
  "/doi-lich-am-duong",
  "/chan-dung",
  "/sinh-o-nuoc-ngoai",
  "/gioi-thieu",
  "/lien-he",
  "/tac-gia",
  "/chinh-sach-rieng-tu",
  "/dieu-khoan",
  "/mien-tru-trach-nhiem",
]);

/** Tiền tố được phép cache cả cây trang con (chỉ các cụm kiến thức / tra cứu công khai, KHÔNG gồm /hop-doi/<mã-mời>
 *  hay /quan-ly-nhan-su/moi). */
const TIEN_TO_CONG_KHAI = [
  "/than-so/",
  "/tu-vi/",
  "/bat-tu/",
  "/kinh-dich/",
  "/phong-thuy/",
  "/nhan-tuong/",
  "/tarot/",
  "/hop-doi/cap-so/",
  "/blog/",
  "/nam/",
  "/lich-am/",
  "/xem-ngay-tot/",
  "/xem-tuoi-lam-nha/",
  "/tuoi-xong-dat/",
  "/xem-sao-han/",
  "/sinh-o-nuoc-ngoai/",
  "/tac-gia/",
];

/** Các hub kiến thức / pháp lý / tra cứu tĩnh bản Anh (không giữ trang chủ /en hay công cụ động để giữ Ý7 Accept-Language). */
const DUONG_CHINH_XAC_EN = new Set([
  "/en/library",
  "/en/glossary",
  "/en/blog",
  "/en/authors",
  "/en/about",
  "/en/contact",
  "/en/privacy",
  "/en/terms",
  "/en/disclaimer",
  "/en/chinese-metaphysics",
  "/en/compatibility/number-pairs",
  "/en/lunar-calendar",
  "/en/born-abroad",
]);

/** Tiền tố cụm kiến thức / tra cứu tĩnh bản Anh (~900+ trang KB, lịch năm, blog, tác giả — KHÔNG gồm /en/compatibility/<mã-mời>). */
const TIEN_TO_CONG_KHAI_EN = [
  "/en/numerology/",
  "/en/zi-wei-dou-shu/",
  "/en/bazi/",
  "/en/i-ching/",
  "/en/feng-shui/",
  "/en/face-reading/",
  "/en/tarot/",
  "/en/astrology/",
  "/en/compatibility/number-pairs/",
  "/en/vietnamese-customs/",
  "/en/auspicious-dates/",
  "/en/lunar-calendar/",
  "/en/year/",
  "/en/born-abroad/",
  "/en/blog/",
  "/en/authors/",
];

const COOKIE_BO_QUA_CACHE = [
  /^sb-.*-auth-token/i, // Supabase session cookie (mọi chunk .0, .1…)
  /^__prerender_bypass$/, // Next.js draft mode
  /^__next_preview_data$/,
  /^hbt-xem-truoc$/, // SEC-2: cookie phạm vi xem trước CMS (COOKIE_PHAM_VI)
];

/** Chuẩn hoá đường dẫn (bỏ dấu / thừa cuối, giữ "/" gốc). */
function chuanDuong(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

/** Đường dẫn có nằm trong allowlist công khai được phép cache tại Edge không? */
export function laDuongCongKhaiCache(pathname: string): boolean {
  const p = chuanDuong(pathname);
  if (p === "/en") return false;
  if (p.startsWith("/en/")) {
    if (DUONG_CHINH_XAC_EN.has(p)) return true;
    return TIEN_TO_CONG_KHAI_EN.some((prefix) => p.startsWith(prefix));
  }
  if (DUONG_CHINH_XAC.has(p)) return true;
  if (p === "/hop-doi/cap-so") return true;
  return TIEN_TO_CONG_KHAI.some((prefix) => p.startsWith(prefix));
}

/** Trình duyệt ưu tiên tiếng Anh và KHÔNG có tiếng Việt (RootLayout hiện dải GoiYTiengAnh khác HTML mặc định). */
function laTrinhDuyetChiTiengAnh(acceptLanguage: string | null | undefined): boolean {
  if (!acceptLanguage) return false;
  const s = acceptLanguage.toLowerCase();
  const dau = s.split(",")[0]?.trim() ?? "";
  const coViet = /(^|,)\s*vi(-[a-z]{2})?\s*(;|,|$)/.test(s);
  return dau.startsWith("en") && !coViet;
}

export interface KiemTraCacheInput {
  method: string;
  pathname: string;
  search: string;
  cookieNames: readonly string[];
  acceptLanguage?: string | null;
}

/** Quyết định phân vùng: true = Vùng 1 (Edge CDN Cache HTML + CSP công khai), false = Vùng 2 (CSP-2 nonce + no-store). */
export function coTheCacheCongKhai(input: KiemTraCacheInput): boolean {
  const m = input.method.toUpperCase();
  if (m !== "GET" && m !== "HEAD") return false;
  if (!laDuongCongKhaiCache(input.pathname)) return false;
  // Có bất kỳ query string nào (vd ?kw= cho trang đích quảng cáo, ?preview=…) → không cache Edge để tránh lệch biến thể.
  if (input.search && input.search !== "?") return false;
  if (input.cookieNames.some((ten) => COOKIE_BO_QUA_CACHE.some((re) => re.test(ten)))) return false;
  // Chỉ trang Việt mới hiện dải gợi ý GoiYTiengAnh cho trình duyệt chỉ-tiếng-Anh; trang /en/* phục vụ chính trình duyệt EN.
  const laEn = chuanDuong(input.pathname).startsWith("/en/");
  if (!laEn && laTrinhDuyetChiTiengAnh(input.acceptLanguage)) return false;
  return true;
}

const S_MAXAGE = 300;
const SWR = 3600;

/** Giây còn lại tới 00:00 giờ Việt Nam (UTC+7, không giờ mùa hè). */
function giayToiNuaDemVn(nowMs: number): number {
  const ngay = 86_400_000, lech = 7 * 3_600_000;
  return Math.floor((ngay - ((nowMs + lech) % ngay)) / 1000);
}

/** Cache-Control cho CDN: bản cache (kể cả bản cũ phục vụ trong lúc làm mới) hết hạn trước nửa đêm giờ Việt Nam.
 *  Còn dưới 60 giây tới nửa đêm → null (không cache lượt này). */
export function headerCacheEdge(nowMs = Date.now()): string | null {
  const con = giayToiNuaDemVn(nowMs);
  if (con < 60) return null;
  const sMaxage = Math.min(S_MAXAGE, con);
  const swr = Math.min(SWR, con - sMaxage);
  return `public, s-maxage=${sMaxage}${swr > 0 ? `, stale-while-revalidate=${swr}` : ""}`;
}

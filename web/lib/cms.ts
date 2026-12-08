// CMS (Payload, cms.hieuban.com) → web. Web chỉ ĐỌC qua REST; mọi lời gọi chạy ở máy chủ.
//   CMS_URL             địa chỉ CMS (vd https://cms.hieuban.com). Chưa đặt → web như chưa có CMS (blog chỉ NotFair).
//   CMS_API_KEY         khoá API của tài khoản "Máy đọc" — CHỈ dùng khi xem trước bản nháp (draft mode).
//   CMS_PREVIEW_SECRET  ký link xem trước (CMS tạo, web kiểm)       CMS_WEBHOOK_SECRET  CMS báo web xoá cache
// Cache: thẻ "cms", 5 phút; CMS báo đổi → /api/cms/lam-moi xoá ngay. CMS chậm/lỗi → coi như không có bài (không vỡ trang).
import { xepLienQuan } from "@/lib/lien-quan";
import { duongTheo, type NgonNgu } from "@/lib/duong-en";
import type { BieuTuong, MucMenu } from "@/lib/menu-dau-trang";
import { createHmac, timingSafeEqual } from "node:crypto";

export const TAG_CMS = "cms";
export const tagCmsNgonNgu = (ngonNgu: NgonNgu = "vi") => `cms:${ngonNgu}`;
export const thamSoLocaleCms = (ngonNgu: NgonNgu = "vi"): Record<string, string> =>
  ngonNgu === "en" ? { locale: "en", "fallback-locale": "none" } : {};
const whereNgonNgu = (ngonNgu: NgonNgu = "vi"): Record<string, unknown> =>
  ngonNgu === "en" ? { ngon_ngu: { equals: "en" } } : { ngon_ngu: { not_equals: "en" } };
const khopNgonNgu = (doc: { ngon_ngu?: string | null } | null | undefined, ngonNgu: NgonNgu = "vi") =>
  ngonNgu === "en" ? doc?.ngon_ngu === "en" : doc?.ngon_ngu !== "en";
const ENDPOINT_LOCALIZED = [
  "/api/globals/trang-chu", "/api/globals/menu-dau-trang", "/api/globals/dieu-huong",
  "/api/globals/loi-di-tiep", "/api/globals/chu-chung",
  "/api/noi-dung-trang", "/api/mau-cum", "/api/tac-gia", "/api/trang-dich",
];

export type AnhCms = {
  url: string; alt: string; width?: number | null; height?: number | null; nguon_anh?: string | null;
  sizes?: Record<string, { url?: string | null; width?: number | null; height?: number | null } | undefined>;
};
export type NguoiCms = { id: number; ten: string; slug?: string | null; chuc_danh?: string | null; trang_ho_so?: string | null;
  gioi_thieu?: string | null; lien_ket?: { url: string }[] | null };
export type BanGocCms = { id?: number; slug?: string | null; ngon_ngu?: NgonNgu | null; _status?: string | null };
export type BaiCmsTomTat = {
  id: number; tieu_de: string; slug: string; mo_ta_ngan?: string | null; anh_bia?: AnhCms | null; slug_cu?: string[] | null;
  publishedAt?: string | null; updatedAt: string; mang?: string | null; the?: string[] | null;
  noindex?: boolean | null; dua_vao_llms?: boolean | null; tra_loi_nhanh?: string | null;
  meta?: { title?: string | null; description?: string | null; image?: AnhCms | null } | null;
  loai_bai?: LoaiBai | null;
  chuyen_muc?: ChuyenMucCms[] | null;
  ngon_ngu?: NgonNgu | null;
  ban_goc?: BanGocCms | number | null;
  /** CMS-4: vectơ từ khoá CMS tính khi lưu (bài liên quan theo nghĩa). */
  vecto?: Record<string, number> | null;
};
export type LoaiBai = "bai_viet" | "tin_tuc" | "huong_dan";
export type ChuyenMucCms = {
  id?: number; ten: string; slug: string; mo_ta?: string | null;
  ngon_ngu?: NgonNgu | null; ban_goc?: { id?: number; slug?: string | null; ngon_ngu?: NgonNgu | null } | number | null;
};
/** Kiểu schema.org theo loại bài: tin tức → NewsArticle (Google News/Discover), hướng dẫn → Article, còn lại BlogPosting. */
export const KIEU_LD: Record<LoaiBai, string> = { bai_viet: "BlogPosting", tin_tuc: "NewsArticle", huong_dan: "Article" };
export const NHAN_LOAI: Record<LoaiBai, string> = { bai_viet: "Bài viết", tin_tuc: "Tin tức", huong_dan: "Hướng dẫn" };
export const NHAN_LOAI_EN: Record<LoaiBai, string> = { bai_viet: "Article", tin_tuc: "News", huong_dan: "Guide" };
export type BaiCms = BaiCmsTomTat & {
  noi_dung_html?: string | null;
  hoi_dap?: { cau_hoi: string; tra_loi: string }[] | null;
  nguon?: { ten: string; url?: string | null }[] | null;
  tu_khoa_chinh?: string | null; tu_khoa_phu?: string[] | null; canonical?: string | null;
  ky_ten?: "ban_bien_tap" | "tac_gia" | "tham_dinh" | null;
  tac_gia?: NguoiCms | null; nguoi_tham_dinh?: NguoiCms | null; ngay_tham_dinh?: string | null;
  bai_lien_quan?: BaiCmsTomTat[] | null; slug_cu?: string[] | null;
  /** BLOG-14: ô tra giữa bài — "tu_dong" (theo mảng) | "tat" | một loại ô (lib/o-tra-blog.ts). */
  o_tra?: string | null;
  _status?: "draft" | "published";
};
export type TinhNangCms = {
  blog_bat: boolean; muc_luc: boolean; bai_lien_quan: boolean; keu_goi_cong_cu: boolean; llms_txt: boolean; ban_markdown: boolean;
};
export const TINH_NANG_MAC_DINH: TinhNangCms = {
  blog_bat: true, muc_luc: true, bai_lien_quan: true, keu_goi_cong_cu: true, llms_txt: true, ban_markdown: true,
};

export const cmsUrl = () => (process.env.CMS_URL || "").replace(/\/+$/, "");
export const coCms = () => Boolean(cmsUrl());

type Goi = {
  nhap?: boolean;
  hanMs?: number;
  /** Thẻ cache thêm ngoài "cms" (vd "trang:/tu-vi" — ND). */
  the?: string[];
  /** Ngôn ngữ yêu cầu ("vi" mặc định). Khi "en": gắn locale=en&fallback-locale=none cho endpoint có localization + tách thẻ cache. */
  ngonNgu?: NgonNgu;
};

export async function goiCms<T>(duong: string, { nhap = false, hanMs = 4_000, the = [], ngonNgu = "vi" }: Goi = {}): Promise<T | null> {
  const goc = cmsUrl();
  if (!goc) return null;
  let duongGoi = duong;
  if (ngonNgu === "en" && !/[?&]locale=/.test(duongGoi) && ENDPOINT_LOCALIZED.some((e) => duongGoi === e || duongGoi.startsWith(`${e}?`) || duongGoi.startsWith(`${e}/`))) {
    duongGoi += `${duongGoi.includes("?") ? "&" : "?"}locale=en&fallback-locale=none`;
  }
  const headers: Record<string, string> = { accept: "application/json" };
  if (nhap && process.env.CMS_API_KEY) headers.authorization = `bien-tap-vien API-Key ${process.env.CMS_API_KEY}`;
  try {
    const tags = [...new Set([TAG_CMS, tagCmsNgonNgu(ngonNgu), ...the])];
    const r = await fetch(`${goc}${duongGoi}`, {
      headers,
      signal: AbortSignal.timeout(hanMs),
      ...(nhap ? { cache: "no-store" as const } : { next: { revalidate: 300, tags } }),
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

/** Mã hoá where/select kiểu qs của Payload: { where: { slug: { equals: "x" } } } → where[slug][equals]=x */
export function chuoiTruyVan(o: Record<string, unknown>, tien = ""): string[] {
  const ra: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    const khoa = tien ? `${tien}[${k}]` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) ra.push(...chuoiTruyVan(v as Record<string, unknown>, khoa));
    else if (Array.isArray(v)) v.forEach((x, i) => ra.push(...(x && typeof x === "object"
      ? chuoiTruyVan(x as Record<string, unknown>, `${khoa}[${i}]`) : [`${encodeURIComponent(`${khoa}[${i}]`)}=${encodeURIComponent(String(x))}`])));
    else if (v !== undefined) ra.push(`${encodeURIComponent(khoa)}=${encodeURIComponent(String(v))}`);
  }
  return ra;
}
const tv = (o: Record<string, unknown>) => chuoiTruyVan(o).join("&");

const CHON_TOM_TAT = {
  tieu_de: true, slug: true, mo_ta_ngan: true, anh_bia: true, publishedAt: true, updatedAt: true, mang: true,
  the: true, noindex: true, dua_vao_llms: true, tra_loi_nhanh: true, meta: true, loai_bai: true, chuyen_muc: true, vecto: true,
  slug_cu: true, ngon_ngu: true, ban_goc: true,
};

/** Chuyên mục chỉ hợp lệ khi đã populate (object có ten + slug). */
export const cacChuyenMuc = (b: Pick<BaiCmsTomTat, "chuyen_muc">): ChuyenMucCms[] =>
  (b.chuyen_muc ?? []).filter((c): c is ChuyenMucCms => Boolean(c && typeof c === "object" && c.slug && c.ten));

/** Mọi chuyên mục (cho trang /blog/chuyen-muc/{slug} và bản Anh). */
export async function dsChuyenMucCms(ngonNgu: NgonNgu = "vi"): Promise<ChuyenMucCms[]> {
  if (!coCms()) return [];
  const r = await goiCms<{ docs: ChuyenMucCms[] }>(
    `/api/chuyen-muc?${tv({ where: whereNgonNgu(ngonNgu), limit: 100, depth: 1, sort: "ten", select: { ten: true, slug: true, mo_ta: true, ngon_ngu: true, ban_goc: true } })}`,
    { ngonNgu },
  );
  return (r?.docs ?? []).filter((c) => c.slug && c.ten);
}

/** Menu con của Blog: chuyên mục có ≥ 1 bài đã xuất bản (không noindex), nhiều bài trước — tối đa `toiDa`.
 *  Chỉ đọc trường chuyen_muc, chờ tối đa 1,5 giây như các khối khung trang; blog tắt / CMS lỗi → []. */
export async function chuyenMucMenuCms(toiDa = 12, ngonNgu: NgonNgu = "vi"): Promise<(ChuyenMucCms & { so: number })[]> {
  if (!coCms()) return [];
  const [tn, r] = await Promise.all([
    tinhNangCms(),
    goiCms<{ docs: Pick<BaiCmsTomTat, "chuyen_muc">[] }>(`/api/bai-viet?${tv({
      where: { _status: { equals: "published" }, noindex: { not_equals: true }, ...whereNgonNgu(ngonNgu) }, limit: 500, depth: 1, select: { chuyen_muc: true },
    })}`, { hanMs: HAN_KHUNG, ngonNgu }),
  ]);
  if (!tn.blog_bat || !r?.docs) return [];
  const m = new Map<string, ChuyenMucCms & { so: number }>();
  for (const b of r.docs) for (const c of new Map(cacChuyenMuc(b).map((x) => [x.slug, x])).values()) {
    m.set(c.slug, { ...c, so: (m.get(c.slug)?.so ?? 0) + 1 });
  }
  return [...m.values()].sort((a, b) => b.so - a.so || a.ten.localeCompare(b.ten, ngonNgu === "en" ? "en" : "vi")).slice(0, toiDa);
}

export async function tinhNangCms(): Promise<TinhNangCms> {
  const g = await goiCms<Partial<TinhNangCms>>("/api/globals/tinh-nang?depth=0");
  const ra = { ...TINH_NANG_MAC_DINH };
  if (g) for (const k of Object.keys(ra) as (keyof TinhNangCms)[]) if (typeof g[k] === "boolean") ra[k] = g[k]!;
  return ra;
}

/** Bài đã xuất bản, mới nhất trước (tối đa 500). Công tắc blog_bat tắt → []. Tách sạch theo ngôn ngữ (`vi` không lộ bài `en`). */
export async function dsBaiCms(ngonNgu: NgonNgu = "vi"): Promise<BaiCmsTomTat[]> {
  if (!coCms()) return [];
  const [tn, r] = await Promise.all([
    tinhNangCms(),
    goiCms<{ docs: BaiCmsTomTat[] }>(`/api/bai-viet?${tv({
      where: { _status: { equals: "published" }, ...whereNgonNgu(ngonNgu) }, sort: "-publishedAt", limit: 500, depth: 1, select: CHON_TOM_TAT,
    })}`, { ngonNgu }),
  ]);
  if (!tn.blog_bat || !r?.docs) return [];
  return r.docs.filter((b) => b.slug && b.tieu_de);
}

/** Một bài theo slug (bản xuất bản; `nhap` = bản nháp mới nhất, cần CMS_API_KEY). Không có → tra slug cũ để chuyển hướng. */
export async function baiCms(slug: string, nhap = false, ngonNgu: NgonNgu = "vi"): Promise<{ bai: BaiCms } | { chuyen: string } | null> {
  if (!coCms() || !slug || slug.length > 200 || /[/?#\s]/.test(slug)) return null;
  if (!nhap && !(await tinhNangCms()).blog_bat) return null;
  // Slug hiện hành luôn không dấu; slug CÓ dấu (bài NotFair nhập vào CMS trước BLOG-7, vd "…-đoc-…") chỉ còn để tra slug_cu.
  const chuan = /^[a-z0-9-]{1,120}$/.test(slug);
  if (chuan) {
    const r = await goiCms<{ docs: BaiCms[] }>(`/api/bai-viet?${tv({
      where: { slug: { equals: slug }, ...whereNgonNgu(ngonNgu) }, limit: 1, depth: 2,
      ...(nhap ? { draft: "true" } : {}), ...thamSoLocaleCms(ngonNgu),
    })}`, { nhap, ngonNgu });
    const bai = r?.docs?.[0];
    if (bai && (nhap || bai._status !== "draft")) return { bai };
  }
  if (nhap) return null;
  const cu = await goiCms<{ docs: { slug: string }[] }>(`/api/bai-viet?${tv({
    where: { slug_cu: { in: slug }, ...whereNgonNgu(ngonNgu) }, limit: 1, depth: 0, select: { slug: true },
  })}`, { ngonNgu });
  const moi = cu?.docs?.[0]?.slug;
  return moi && moi !== slug ? { chuyen: moi } : null;
}

/** Tìm bài tương ứng ở ngôn ngữ kia để xuất hreflang hai chiều (cả khi biên tập chỉ gắn `ban_goc` một chiều). */
export async function slugDoiUngBaiCms(bai: Pick<BaiCms, "id" | "ban_goc">, ngonNguHienTai: NgonNgu): Promise<string | null> {
  const dich: NgonNgu = ngonNguHienTai === "en" ? "vi" : "en";
  const bg = bai.ban_goc;
  if (bg && typeof bg === "object" && bg.slug && bg._status !== "draft" && khopNgonNgu(bg, dich)) return bg.slug;
  if (!coCms() || !bai.id) return null;
  const r = await goiCms<{ docs: { slug?: string | null }[] }>(`/api/bai-viet?${tv({
    where: { ban_goc: { equals: bai.id }, _status: { equals: "published" }, ...whereNgonNgu(dich) },
    limit: 1, depth: 0, select: { slug: true },
  })}`, { hanMs: HAN_KHUNG, ngonNgu: dich });
  return r?.docs?.[0]?.slug ?? null;
}

/** Bài liên quan: chọn tay trong CMS, thiếu thì lấy bài GẦN NGHĨA nhất (CMS-4: vectơ từ khoá), ưu tiên cùng mảng. */
export async function baiLienQuan(bai: BaiCms, toiDa = 3, ngonNgu: NgonNgu = "vi"): Promise<BaiCmsTomTat[]> {
  const chon = (bai.bai_lien_quan ?? []).filter((b) => b && typeof b === "object" && b.slug && khopNgonNgu(b, ngonNgu));
  if (chon.length >= toiDa) return chon.slice(0, toiDa);
  const ds = await dsBaiCms(ngonNgu);
  const them = xepLienQuan(bai, ds.filter((b) => !chon.some((c) => c.slug === b.slug)));
  return [...chon, ...them].slice(0, toiDa);
}

// ---------------------------------------------------------------- xem trước (draft mode)

/** Cùng công thức với cms/src/lib/web.ts `maXemTruoc` (SEC-2: ký kèm hạn `het`, giây unix). */
export function maXemTruoc(slug: string, het: number, bi = process.env.CMS_PREVIEW_SECRET): string | null {
  if (!bi) return null;
  return createHmac("sha256", bi).update(`xem-truoc:${slug}:${het}`).digest("base64url");
}

// SEC-2: chế độ nháp của Next là MỘT cookie cho cả site → trước đây một link xem trước mở được nháp của mọi bài / trang.
// Kèm cookie phạm vi (ký HMAC): chỉ đúng bài / đường dẫn được ký mới đọc nháp, hết hạn cùng link (≤ 1 giờ).
export const COOKIE_PHAM_VI = "hbt-xem-truoc";
const kyPhamVi = (muc: string, het: number, bi: string) =>
  createHmac("sha256", bi).update(`pham-vi:${muc}:${het}`).digest("base64url");
export function taoPhamVi(muc: string, het: number, bi = process.env.CMS_PREVIEW_SECRET): string | null {
  return bi ? `${het}.${kyPhamVi(muc, het, bi)}.${Buffer.from(muc).toString("base64url")}` : null;
}
/** Phạm vi đang được xem nháp ("bai:<slug>" | "trang:<đường dẫn>") hoặc null (sai chữ ký / hết hạn / không có). */
export function docPhamVi(v: string | undefined | null, bi = process.env.CMS_PREVIEW_SECRET, ms = Date.now()): string | null {
  if (!v || !bi) return null;
  const [h, sig, m] = v.split(".");
  const het = Number(h);
  if (!sig || !m || !Number.isFinite(het) || het < ms / 1000) return null;
  const muc = Buffer.from(m, "base64url").toString();
  return soKhop(sig, kyPhamVi(muc, het, bi)) ? muc : null;
}

export function soKhop(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------------------------------------------------------------- tiện ích hiển thị

export const anhCms = (a: AnhCms | null | undefined, co: "og" | "vua" | "nho" = "vua") =>
  a && typeof a === "object" && a.url ? { src: a.sizes?.[co]?.url || a.url, w: a.sizes?.[co]?.width || a.width || 1200,
    h: a.sizes?.[co]?.height || a.height || 675, alt: a.alt || "",
    // UI-BLOG: ảnh ban biên tập VẼ (BLOG-6/7) đã in sẵn tiêu đề + QR → thẻ danh sách dùng hình mảng thay vì lặp tiêu đề hai lần.
    coChu: Boolean(a.nguon_anh?.startsWith("Ban biên tập Hiểu Bản Thân vẽ minh hoạ")) } : null;

/** Thời gian đọc ước tính (200 chữ/phút) từ HTML. */
export function phutDoc(html: string | null | undefined): number {
  const chu = (html ?? "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(chu / 200));
}

// ---------------------------------------------------------------- giao diện website (globals CMS)
// "Điều hướng chân trang" + "Trang chủ & banner". CMS chưa đặt / lỗi → null → web dùng mặc định trong code.

export type LienKetCms = { nhan: string; loai?: "duong_dan" | "bai" | "chuyen_muc" | null; duong_dan?: string | null;
  bai?: { slug?: string | null; _status?: string | null; ngon_ngu?: NgonNgu | null } | number | null;
  chuyen_muc?: { slug?: string | null; ngon_ngu?: NgonNgu | null } | number | null };
export type CotCms = { ten: string; lien_ket?: LienKetCms[] | null };
export type LichCms = { tu_ngay?: string | null; den_ngay?: string | null };
export type TrangChuCms = {
  thong_bao?: ({ bat?: boolean | null; chu?: string | null; link?: string | null } & LichCms) | null;
  banner?: ({ bat?: boolean | null; nhan?: string | null; tieu_de?: string | null; mo_ta?: string | null; anh?: AnhCms | null;
    nut_chu?: string | null; nut_link?: string | null } & LichCms) | null;
  bai_viet?: { bat?: boolean | null; tieu_de?: string | null; so_bai?: number | null; ghim?: (BaiCmsTomTat | number)[] | null } | null;
  bai_theo_mang?: { bat?: boolean | null; so_bai?: number | null } | null;
};

const TRONG_SITE = /^\/(?![/\\])[^\s\\]*$/;   // chặn //x và /\x (trình duyệt hiểu là link ngoài)

/** Liên kết CMS → đường dẫn web. Sai / trỏ bài chưa xuất bản → null (bỏ qua, không hiện link chết). */
export function duongLienKet(l: LienKetCms, ngonNgu: NgonNgu = "vi"): string | null {
  if (l.loai === "bai") {
    const b = l.bai;
    if (!b || typeof b !== "object" || !b.slug || b._status === "draft") return null;
    if (ngonNgu === "en" && !khopNgonNgu(b, "en")) return null;
    const p = `/blog/${encodeURIComponent(b.slug)}`;
    return ngonNgu === "en" ? `/en${p}` : p;
  }
  if (l.loai === "chuyen_muc") {
    const c = l.chuyen_muc;
    if (!c || typeof c !== "object" || !c.slug) return null;
    if (ngonNgu === "en" && !khopNgonNgu(c, "en")) return null;
    const p = `/blog/chuyen-muc/${encodeURIComponent(c.slug)}`;
    return ngonNgu === "en" ? `/en${p}` : p;
  }
  if (!l.duong_dan || !TRONG_SITE.test(l.duong_dan)) return null;
  return ngonNgu === "en" ? duongTheo("en", l.duong_dan) : l.duong_dan;
}

export type BieuTuongCamKet = "khien" | "may_chu" | "lap_lanh" | "khoa" | "bat_tay" | "sach" | "can" | "la_ban";
/** ND-1: chữ chân trang từ global "Điều hướng chân trang". Ô trống → null (web dùng chữ trong code). */
export type ChuChanTrangCms = {
  gioiThieu: string | null; camKet: { chu: string; bieu_tuong: BieuTuongCamKet }[] | null; mienTru: string | null; nhanUngHo: string | null;
};
type DieuHuongCms = { cot?: CotCms[] | null; thuong_hieu?: { gioi_thieu?: string | null; cam_ket?: { chu?: string | null; bieu_tuong?: string | null }[] | null } | null;
  mien_tru?: string | null; nhan_ung_ho?: string | null };
const BIEU_TUONG_CAM_KET = new Set(["khien", "may_chu", "lap_lanh", "khoa", "bat_tay", "sach", "can", "la_ban"]);

/** Chuẩn hoá chữ chân trang CMS (thuần, để test): chuỗi rỗng / sai kiểu → null; cam kết tối đa 3, biểu tượng lạ → khien. */
export function chuChanTrang(g: DieuHuongCms | null): ChuChanTrangCms {
  const chu = (v: unknown, toiDa: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, toiDa) : null);
  const ck = (g?.thuong_hieu?.cam_ket ?? []).flatMap((c) => {
    const t = chu(c?.chu, 120);
    return t ? [{ chu: t, bieu_tuong: (BIEU_TUONG_CAM_KET.has(String(c?.bieu_tuong)) ? c!.bieu_tuong : "khien") as BieuTuongCamKet }] : [];
  }).slice(0, 3);
  return { gioiThieu: chu(g?.thuong_hieu?.gioi_thieu, 300), camKet: ck.length ? ck : null, mienTru: chu(g?.mien_tru, 600), nhanUngHo: chu(g?.nhan_ung_ho, 40) };
}

/** Chân trang từ CMS: cột liên kết + chữ (ND-1). CMS chưa nối / lỗi / chậm → null (web dùng toàn bộ bản code). */
export async function chanTrangCms(ngonNgu: NgonNgu = "vi"): Promise<{ cot: { ten: string; ds: [string, string][] }[] | null; chu: ChuChanTrangCms } | null> {
  if (!coCms()) return null;
  const [g, tn] = await Promise.all([
    goiCms<DieuHuongCms>(`/api/globals/dieu-huong?${tv({ depth: 1, ...thamSoLocaleCms(ngonNgu) })}`, { hanMs: HAN_KHUNG, ngonNgu }),
    tinhNangCms(),
  ]);
  if (!g) return null;
  const cot = cotChanTrang(g, tn.blog_bat, ngonNgu);
  const chu = chuChanTrang(g);
  if (ngonNgu === "en" && !cot && !chu.gioiThieu && !chu.camKet && !chu.mienTru && !chu.nhanUngHo) return null;
  return { cot, chu };
}

export async function dieuHuongCms(ngonNgu: NgonNgu = "vi"): Promise<{ ten: string; ds: [string, string][] }[] | null> {
  return (await chanTrangCms(ngonNgu))?.cot ?? null;
}

function cotChanTrang(g: DieuHuongCms, blogBat: boolean, ngonNgu: NgonNgu = "vi"): { ten: string; ds: [string, string][] }[] | null {
  const tn = { blog_bat: blogBat };
  // Blog tắt ở CMS → bỏ link tới bài / chuyên mục / /blog (không để link chết ở chân trang).
  const laBlog = (d: string) => d === "/blog" || d.startsWith("/blog/") || d === "/en/blog" || d.startsWith("/en/blog/");
  const cot = (g?.cot ?? []).slice(0, 4).map((c) => ({
    ten: typeof c.ten === "string" ? c.ten.trim() : "",
    ds: (c.lien_ket ?? []).flatMap((l): [string, string][] => {
      const d = duongLienKet(l, ngonNgu);
      const nhan = typeof l.nhan === "string" ? l.nhan.trim() : "";
      return d && nhan && (tn.blog_bat || !laBlog(d)) ? [[d, nhan]] : [];
    }),
  })).filter((c) => c.ten && c.ds.length);
  return cot.length ? cot : null;
}

type MucCms = LienKetCms & { bieu_tuong?: BieuTuong | null; di_dong?: boolean | null;
  con?: (LienKetCms & { mo_ta?: string | null })[] | null };

/** Menu đầu trang từ CMS ("Menu đầu trang"); để trống / lỗi / chậm → null (web dùng MENU_DAU_TRANG trong code).
 *  Như chân trang: link sai hoặc trỏ bài chưa xuất bản bị bỏ, blog tắt thì bỏ link /blog. */
export async function menuDauTrangCms(ngonNgu: NgonNgu = "vi"): Promise<MucMenu[] | null> {
  if (!coCms()) return null;
  const [g, tn] = await Promise.all([
    goiCms<{ muc?: MucCms[] | null }>(`/api/globals/menu-dau-trang?${tv({ depth: 1, ...thamSoLocaleCms(ngonNgu) })}`, { hanMs: HAN_KHUNG, ngonNgu }),
    tinhNangCms(),
  ]);
  const laBlog = (d: string) => d === "/blog" || d.startsWith("/blog/") || d === "/en/blog" || d.startsWith("/en/blog/");
  const dung = (d: string | null) => (d && (tn.blog_bat || !laBlog(d)) ? d : null);
  const muc = (g?.muc ?? []).slice(0, 7).flatMap((m): MucMenu[] => {
    const href = dung(duongLienKet(m, ngonNgu));
    const nhan = typeof m.nhan === "string" ? m.nhan.trim() : "";
    if (!href || !nhan) return [];
    const con = (m.con ?? []).flatMap((c) => {
      const h = dung(duongLienKet(c, ngonNgu));
      const cn = typeof c.nhan === "string" ? c.nhan.trim() : "";
      const mo = typeof c.mo_ta === "string" ? c.mo_ta.trim() : "";
      return h && cn ? [{ href: h, ten: cn, ...(mo ? { mo_ta: mo } : {}) }] : [];
    });
    return [{ href, ten: nhan, bieu_tuong: m.bieu_tuong ?? "la_ban", di_dong: m.di_dong ?? true, con }];
  });
  return muc.length ? muc : null;
}

/** Trong khung thời gian đặt ở CMS (giờ máy chủ, so ISO). */
export const dangHien = (l: LichCms, now = Date.now()) =>
  (!l.tu_ngay || Date.parse(l.tu_ngay) <= now) && (!l.den_ngay || Date.parse(l.den_ngay) > now);

/** Nội dung khung trang (dải thông báo, chân trang, banner) chờ CMS tối đa 1,5 giây rồi bỏ qua — không giữ cả trang. */
const HAN_KHUNG = 1_500;

/** ND-7 đợt 2: chữ dùng chung (global "chu-chung") — đã lọc theo bảng CHU_CHUNG; CMS trống / lỗi → {} (chữ gốc). */
export async function chuChungCms(ngonNgu: NgonNgu = "vi"): Promise<Record<string, string>> {
  const g = await goiCms<{ chu?: unknown }>(`/api/globals/chu-chung?${tv({ depth: 0, ...thamSoLocaleCms(ngonNgu) })}`, { hanMs: HAN_KHUNG, ngonNgu });
  const { locChu } = await import("@/lib/chu-trang");
  const { CHU_CHUNG } = await import("@/lib/chu/chung");
  return locChu(CHU_CHUNG, g?.chu);
}

/** BLOG-14: global "Kệ theo mùa" (ke-mua). CMS chưa nối / lỗi → null (web dùng lịch mùa có sẵn trong lib/ke-mua.ts). */
export async function keMuaCms(ngonNgu: NgonNgu = "vi"): Promise<import("@/lib/ke-mua").KeMuaCms> {
  if (!coCms() || ngonNgu === "en") return null;
  return goiCms<NonNullable<import("@/lib/ke-mua").KeMuaCms>>("/api/globals/ke-mua?depth=1", { hanMs: HAN_KHUNG, ngonNgu });
}

export async function trangChuCms(ngonNgu: NgonNgu = "vi"): Promise<TrangChuCms | null> {
  if (!coCms()) return null;
  return goiCms<TrangChuCms>(`/api/globals/trang-chu?${tv({ depth: 2, ...thamSoLocaleCms(ngonNgu) })}`, { hanMs: HAN_KHUNG, ngonNgu });
}

/** Bài mới nhất đã xuất bản, lọc ngay ở CMS (không tải cả danh sách 500 bài — giữ phản hồi nhỏ để cache được). */
export async function baiMoiCms(mang: string | null, n: number, ngonNgu: NgonNgu = "vi"): Promise<BaiCmsTomTat[]> {
  const where: Record<string, unknown> = { _status: { equals: "published" }, noindex: { not_equals: true }, ...whereNgonNgu(ngonNgu) };
  if (mang) where.mang = { equals: mang };
  const [tn, r] = await Promise.all([
    tinhNangCms(),
    goiCms<{ docs: BaiCmsTomTat[] }>(`/api/bai-viet?${tv({ where, sort: "-publishedAt", limit: n, depth: 1, select: CHON_TOM_TAT })}`, { hanMs: HAN_KHUNG, ngonNgu }),
  ]);
  return tn.blog_bat ? (r?.docs ?? []).filter((b) => b.slug && b.tieu_de) : [];
}

/** Bài CMS cùng mảng (trang công cụ / Huyền học / Kiến thức). mang = null → mới nhất mọi mảng. Tắt ở CMS → []. */
export async function baiTheoMang(mang: string | null, soBai?: number, ngonNgu: NgonNgu = "vi"): Promise<BaiCmsTomTat[]> {
  const tc = await trangChuCms(ngonNgu);
  if (tc?.bai_theo_mang?.bat === false) return [];
  return baiMoiCms(mang, Math.max(1, Math.min(6, soBai ?? tc?.bai_theo_mang?.so_bai ?? 3)), ngonNgu);
}

/** Khối "Bài viết mới" trang chủ: bài ghim (đúng thứ tự, bỏ bài đã gỡ) rồi bù bài mới nhất cho đủ so_bai. Tắt → null. */
export async function baiTrangChu(ngonNgu: NgonNgu = "vi"): Promise<{ tieuDe: string; ds: BaiCmsTomTat[] } | null> {
  const tc = await trangChuCms(ngonNgu);
  const k = tc?.bai_viet;
  if (k?.bat === false) return null;
  const n = Math.max(2, Math.min(6, k?.so_bai ?? 3));
  const moi = await baiMoiCms(null, n + 6, ngonNgu);
  if (!moi.length && !(await tinhNangCms()).blog_bat) return null;
  // Bài ghim: CMS chỉ populate bài khách đọc được (đã xuất bản) — bài đã gỡ trả về id số → bị bỏ; lọc đúng ngôn ngữ.
  const ghim = (k?.ghim ?? []).filter((b): b is BaiCmsTomTat => typeof b === "object" && !!b?.slug && !!b.tieu_de && b.noindex !== true && khopNgonNgu(b, ngonNgu));
  const da = new Set(ghim.map((b) => b.slug));
  const gop = [...ghim, ...moi.filter((b) => !da.has(b.slug))].slice(0, n);
  return gop.length ? { tieuDe: k?.tieu_de?.trim() || (ngonNgu === "en" ? "Latest articles" : "Bài viết mới"), ds: gop } : null;
}

/** Hồ sơ tác giả CMS theo slug (trường localized → khi en dùng fallback-locale=none, ô trống giữ undefined). */
export async function tacGiaCms(slug: string, ngonNgu: NgonNgu = "vi"): Promise<NguoiCms | null> {
  if (!coCms() || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const r = await goiCms<{ docs: NguoiCms[] }>(
    `/api/tac-gia?${tv({ where: { slug: { equals: slug } }, limit: 1, depth: 0, ...thamSoLocaleCms(ngonNgu) })}`,
    { hanMs: HAN_KHUNG, ngonNgu },
  );
  const n = r?.docs?.[0];
  if (!n) return null;
  if (ngonNgu === "en" && !n.ten?.trim()) return null;
  return n;
}

// ---------------------------------------------------------------- CMS-3: trang đích /su-kien/{slug}
export type KhoiTrangDich =
  | { blockType: "dau_trang"; id?: string; nhan?: string | null; tieu_de: string; mo_ta?: string | null; anh?: AnhCms | null; nut_chu?: string | null; nut_link?: string | null }
  | { blockType: "cong_cu"; id?: string; tieu_de?: string | null; ds: string[] }
  | { blockType: "bai_viet"; id?: string; tieu_de?: string | null; bai?: (BaiCmsTomTat | number)[] | null; mang?: string | null; so_bai?: number | null }
  | { blockType: "hoi_dap"; id?: string; tieu_de?: string | null; ds: { cau_hoi: string; tra_loi: string }[] }
  | { blockType: "loi_moi"; id?: string; tieu_de: string; mo_ta?: string | null; nut_chu?: string | null }
  | { blockType: "van_ban"; id?: string; tieu_de?: string | null; noi_dung: string };
export type TrangDichCms = {
  id: number; tieu_de: string; slug: string; mo_ta_seo?: string | null; anh_chia_se?: AnhCms | null;
  khoi?: KhoiTrangDich[] | null; het_han?: string | null; noindex?: boolean | null; updatedAt: string; createdAt: string;
};

export const daHetHan = (t: Pick<TrangDichCms, "het_han">, now = Date.now()) => Boolean(t.het_han && Date.parse(t.het_han) <= now);

export async function trangDichCms(slug: string, ngonNgu: NgonNgu = "vi"): Promise<TrangDichCms | null> {
  if (!coCms() || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const r = await goiCms<{ docs: TrangDichCms[] }>(`/api/trang-dich?${tv({
    where: { slug: { equals: slug }, _status: { equals: "published" } }, limit: 1, depth: 2, ...thamSoLocaleCms(ngonNgu),
  })}`, { ngonNgu });
  const doc = r?.docs?.[0] ?? null;
  // fallback-locale=none: bản Anh chưa dịch tiêu đề thì coi như chưa có bản Anh (không rơi về chữ Việt).
  if (ngonNgu === "en" && (!doc || !doc.tieu_de?.trim())) return null;
  return doc;
}

export async function dsTrangDichCms(ngonNgu: NgonNgu = "vi"): Promise<Pick<TrangDichCms, "slug" | "updatedAt" | "het_han" | "noindex">[]> {
  if (!coCms()) return [];
  const r = await goiCms<{ docs: TrangDichCms[] }>(`/api/trang-dich?${tv({
    where: { _status: { equals: "published" } }, limit: 200, depth: 0,
    select: { slug: true, updatedAt: true, het_han: true, noindex: true, ...(ngonNgu === "en" ? { tieu_de: true } : {}) },
    ...thamSoLocaleCms(ngonNgu),
  })}`, { ngonNgu });
  return (r?.docs ?? []).filter((t) => t.slug && (ngonNgu !== "en" || Boolean(t.tieu_de?.trim())));
}

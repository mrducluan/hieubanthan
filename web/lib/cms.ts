// CMS (Payload, cms.hieuban.com) → web. Web chỉ ĐỌC qua REST; mọi lời gọi chạy ở máy chủ.
//   CMS_URL             địa chỉ CMS (vd https://cms.hieuban.com). Chưa đặt → web như chưa có CMS (blog chỉ NotFair).
//   CMS_API_KEY         khoá API của tài khoản "Máy đọc" — CHỈ dùng khi xem trước bản nháp (draft mode).
//   CMS_PREVIEW_SECRET  ký link xem trước (CMS tạo, web kiểm)       CMS_WEBHOOK_SECRET  CMS báo web xoá cache
// Cache: thẻ "cms", 5 phút; CMS báo đổi → /api/cms/lam-moi xoá ngay. CMS chậm/lỗi → coi như không có bài (không vỡ trang).
import { chonBaiDuPhong, LoiCms, xuLyLoiCms, type BanChupBlog } from "@/lib/cms-loi";
import { baiCungChuDe } from "@/lib/lien-quan";
import { chonBaiTheoTrang } from "@/lib/bai-xoay";
import type { BieuTuong, MucMenu } from "@/lib/menu-dau-trang";
import { createHmac, timingSafeEqual } from "node:crypto";

export { LoiCms };
export const TAG_CMS = "cms";

export type AnhCms = {
  url: string; alt: string; width?: number | null; height?: number | null; nguon_anh?: string | null;
  sizes?: Record<string, { url?: string | null; width?: number | null; height?: number | null } | undefined>;
};
export type NguoiCms = { id: number; ten: string; slug?: string | null; chuc_danh?: string | null; trang_ho_so?: string | null;
  gioi_thieu?: string | null; lien_ket?: { url: string }[] | null };
export type BaiCmsTomTat = {
  id: number; tieu_de: string; slug: string; mo_ta_ngan?: string | null; anh_bia?: AnhCms | null; slug_cu?: string[] | null;
  publishedAt?: string | null; updatedAt: string; mang?: string | null; the?: string[] | null;
  noindex?: boolean | null; dua_vao_llms?: boolean | null; tra_loi_nhanh?: string | null;
  /** URL chuẩn khác do biên tập đặt (bài trùng ý định với trang kiến thức → canonical về trang đó). */
  canonical?: string | null;
  /** IDX-1: ngày THÂN BÀI đổi lần cuối (CMS cũ chưa có → dùng updatedAt). */
  noi_dung_sua_luc?: string | null;
  meta?: { title?: string | null; description?: string | null; image?: AnhCms | null } | null;
  loai_bai?: LoaiBai | null;
  chuyen_muc?: ChuyenMucCms[] | null;
  /** CMS-4: vectơ từ khoá CMS tính khi lưu (bài liên quan theo nghĩa). */
  vecto?: Record<string, number> | null;
};
export type LoaiBai = "bai_viet" | "tin_tuc" | "huong_dan";
export type ChuyenMucCms = { id?: number; ten: string; slug: string; mo_ta?: string | null };
/** Kiểu schema.org theo loại bài: tin tức → NewsArticle (Google News/Discover), hướng dẫn → Article, còn lại BlogPosting. */
export const KIEU_LD: Record<LoaiBai, string> = { bai_viet: "BlogPosting", tin_tuc: "NewsArticle", huong_dan: "Article" };
export const NHAN_LOAI: Record<LoaiBai, string> = { bai_viet: "Bài viết", tin_tuc: "Tin tức", huong_dan: "Hướng dẫn" };
export type BaiCms = BaiCmsTomTat & {
  noi_dung_html?: string | null;
  hoi_dap?: { cau_hoi: string; tra_loi: string }[] | null;
  nguon?: { ten: string; url?: string | null }[] | null;
  tu_khoa_chinh?: string | null; tu_khoa_phu?: string[] | null;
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
  nhap?: boolean; hanMs?: number; /** Thẻ cache thêm ngoài "cms" (vd "trang:/tu-vi" — ND). */ the?: string[];
  /** CMS lỗi / quá hạn / 5xx → ném LoiCms thay vì trả null (chỉ 404 mới là "không có"). Dùng khi null sẽ thành trang 404. */
  nem?: boolean;
};

export async function goiCms<T>(duong: string, { nhap = false, hanMs = 4_000, the = [], nem = false }: Goi = {}): Promise<T | null> {
  const goc = cmsUrl();
  if (!goc) return null;
  const headers: Record<string, string> = { accept: "application/json" };
  if (nhap && process.env.CMS_API_KEY) headers.authorization = `bien-tap-vien API-Key ${process.env.CMS_API_KEY}`;
  try {
    const r = await fetch(`${goc}${duong}`, {
      headers,
      signal: AbortSignal.timeout(hanMs),
      ...(nhap ? { cache: "no-store" as const } : { next: { revalidate: 300, tags: [TAG_CMS, ...the] } }),
    });
    if (!r.ok) return xuLyLoiCms(duong, nem, r.status);
    return (await r.json()) as T;
  } catch (e) {
    if (e instanceof LoiCms) throw e;
    return xuLyLoiCms(duong, nem);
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
  slug_cu: true, canonical: true, noi_dung_sua_luc: true,
};

/** Chuyên mục chỉ hợp lệ khi đã populate (object có ten + slug). */
export const cacChuyenMuc = (b: Pick<BaiCmsTomTat, "chuyen_muc">): ChuyenMucCms[] =>
  (b.chuyen_muc ?? []).filter((c): c is ChuyenMucCms => Boolean(c && typeof c === "object" && c.slug && c.ten));

/** Mọi chuyên mục (cho trang /blog/chuyen-muc/{slug}). `nem`: CMS lỗi → ném LoiCms, để lỗi tạm thời không bị hiểu là "chuyên mục đã gỡ". */
export async function dsChuyenMucCms(nem = false): Promise<ChuyenMucCms[]> {
  if (!coCms()) return [];
  const r = await goiCms<{ docs: ChuyenMucCms[] }>(`/api/chuyen-muc?${tv({ limit: 100, depth: 0, sort: "ten", select: { ten: true, slug: true, mo_ta: true } })}`, { nem });
  return (r?.docs ?? []).filter((c) => c.slug && c.ten);
}

/** Menu con của Blog: chuyên mục có ≥ 1 bài đã xuất bản (không noindex), nhiều bài trước — tối đa `toiDa`.
 *  Chỉ đọc trường chuyen_muc, chờ tối đa 1,5 giây như các khối khung trang; blog tắt / CMS lỗi → []. */
export async function chuyenMucMenuCms(toiDa = 12): Promise<(ChuyenMucCms & { so: number })[]> {
  if (!coCms()) return [];
  const [tn, r] = await Promise.all([
    tinhNangCms(),
    goiCms<{ docs: Pick<BaiCmsTomTat, "chuyen_muc">[] }>(`/api/bai-viet?${tv({
      where: { _status: { equals: "published" }, noindex: { not_equals: true } }, limit: 500, depth: 1, select: { chuyen_muc: true },
    })}`, { hanMs: HAN_KHUNG }),
  ]);
  if (!tn.blog_bat || !r?.docs) return [];
  const m = new Map<string, ChuyenMucCms & { so: number }>();
  for (const b of r.docs) for (const c of new Map(cacChuyenMuc(b).map((x) => [x.slug, x])).values()) {
    m.set(c.slug, { ...c, so: (m.get(c.slug)?.so ?? 0) + 1 });
  }
  return [...m.values()].sort((a, b) => b.so - a.so || a.ten.localeCompare(b.ten, "vi")).slice(0, toiDa);
}

export async function tinhNangCms(): Promise<TinhNangCms> {
  const g = await goiCms<Partial<TinhNangCms>>("/api/globals/tinh-nang?depth=0");
  const ra = { ...TINH_NANG_MAC_DINH };
  if (g) for (const k of Object.keys(ra) as (keyof TinhNangCms)[]) if (typeof g[k] === "boolean") ra[k] = g[k]!;
  return ra;
}

/** Bài đã xuất bản, mới nhất trước (tối đa 500). Công tắc blog_bat tắt → []. */
export async function dsBaiCms(): Promise<BaiCmsTomTat[]> {
  if (!coCms()) return [];
  try {
    const [tn, r] = await Promise.all([
      tinhNangCms(),
      goiCms<{ docs: BaiCmsTomTat[] }>(`/api/bai-viet?${tv({
        where: { _status: { equals: "published" } }, sort: "-publishedAt", limit: 500, depth: 1, select: CHON_TOM_TAT,
      })}`, { nem: true }),
    ]);
    if (!tn.blog_bat || !r?.docs) return [];
    return r.docs.filter((b) => b.slug && b.tieu_de);
  } catch (e) {
    if (!(e instanceof LoiCms)) throw e;
    return (await banChup()).bai as unknown as BaiCmsTomTat[];   // CMS sập: danh sách / sitemap / RSS vẫn đủ bài
  }
}

/** Bản chụp bài đã xuất bản lúc build (scripts/chup-bai-blog.mjs). Nạp lười: chỉ khi CMS sập mới đọc tệp. */
async function banChup(): Promise<BanChupBlog> {
  try { return ((await import("@/lib/blog-du-phong.json")).default as unknown) as BanChupBlog; }
  catch { return { tao_luc: null, bai: [] }; }
}

/** Một bài theo slug (bản xuất bản; `nhap` = bản nháp mới nhất, cần CMS_API_KEY). Không có → tra slug cũ để chuyển hướng. */
export async function baiCms(slug: string, nhap = false): Promise<{ bai: BaiCms } | { chuyen: string } | null> {
  if (!coCms() || !slug || slug.length > 200 || /[/?#\s]/.test(slug)) return null;
  if (!nhap && !(await tinhNangCms()).blog_bat) return null;
  try {
    return await baiCmsTrucTiep(slug, nhap);
  } catch (e) {
    // CMS sập (không phải "không có bài"): bài đã xuất bản vẫn đọc được từ bản chụp lúc build. Bản nháp thì không.
    if (!(e instanceof LoiCms) || nhap) throw e;
    const d = chonBaiDuPhong(await banChup(), slug);
    if (d) return "bai" in d ? { bai: d.bai as unknown as BaiCms } : d;
    throw e;
  }
}

async function baiCmsTrucTiep(slug: string, nhap: boolean): Promise<{ bai: BaiCms } | { chuyen: string } | null> {
  // Slug hiện hành luôn không dấu; slug CÓ dấu (bài NotFair nhập vào CMS trước BLOG-7, vd "…-đoc-…") chỉ còn để tra slug_cu.
  const chuan = /^[a-z0-9-]{1,120}$/.test(slug);
  if (chuan) {
    const r = await goiCms<{ docs: BaiCms[] }>(`/api/bai-viet?${tv({
      where: { slug: { equals: slug } }, limit: 1, depth: 2, ...(nhap ? { draft: "true" } : {}),
    })}`, { nhap, nem: true });
    const bai = r?.docs?.[0];
    if (bai && (nhap || bai._status !== "draft")) return { bai };
  }
  if (nhap) return null;
  const cu = await goiCms<{ docs: { slug: string }[] }>(`/api/bai-viet?${tv({
    where: { slug_cu: { in: slug } }, limit: 1, depth: 0, select: { slug: true },
  })}`, { nem: true });
  const moi = cu?.docs?.[0]?.slug;
  return moi && moi !== slug ? { chuyen: moi } : null;
}

/** Bài liên quan: chọn tay trong CMS, thiếu thì lấy bài GẦN NGHĨA nhất (CMS-4: vectơ từ khoá), ưu tiên cùng mảng. */
export async function baiLienQuan(bai: BaiCms, toiDa = 3): Promise<BaiCmsTomTat[]> {
  const chon = (bai.bai_lien_quan ?? []).filter((b) => b && typeof b === "object" && b.slug);
  if (chon.length >= toiDa) return chon.slice(0, toiDa);
  const ds = await dsBaiCms();
  const them = baiCungChuDe(bai, ds.filter((b) => !chon.some((c) => c.slug === b.slug)));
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
/** Sửa nhiều trang ở nhiều tab cùng lúc: cookie giữ tối đa 6 phạm vi, MỖI phạm vi ký + có hạn riêng, cách nhau bằng "~". */
const TOI_DA_PHAM_VI = 6;
type PhamVi = { muc: string; het: number; tho: string };
function cacPhamVi(v: string | undefined | null, bi: string | undefined, ms: number): PhamVi[] {
  if (!v || !bi) return [];
  return v.split("~").slice(-TOI_DA_PHAM_VI).flatMap((tho) => {
    const [h, sig, m] = tho.split("."), het = Number(h);
    if (!sig || !m || !Number.isFinite(het) || het < ms / 1000) return [];
    const muc = Buffer.from(m, "base64url").toString();
    return soKhop(sig, kyPhamVi(muc, het, bi)) ? [{ muc, het, tho }] : [];
  });
}
/** Các phạm vi đang được xem nháp ("bai:<slug>" | "trang:<đường dẫn>"); phần sai chữ ký / hết hạn bị bỏ. */
export const docPhamVi = (v: string | undefined | null, bi = process.env.CMS_PREVIEW_SECRET, ms = Date.now()): string[] => cacPhamVi(v, bi, ms).map((x) => x.muc);
/** Cookie cũ + một phạm vi mới (mở lại cùng trang thì thay hạn). `song`: giây cookie còn cần giữ. */
export function themPhamVi(cu: string | undefined | null, muc: string, het: number, bi = process.env.CMS_PREVIEW_SECRET, ms = Date.now()): { v: string; song: number } | null {
  const moi = taoPhamVi(muc, het, bi);
  if (!moi) return null;
  const ds = [...cacPhamVi(cu, bi, ms).filter((x) => x.muc !== muc), { muc, het, tho: moi }].slice(-TOI_DA_PHAM_VI);
  return { v: ds.map((x) => x.tho).join("~"), song: Math.max(60, Math.max(...ds.map((x) => x.het)) - Math.floor(ms / 1000)) };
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

/** BLOG-EN ý 3: srcset ảnh CMS theo các cỡ Payload đã sinh (nho 480 · vua 960 · lon 1600) — điện thoại tải ảnh ~480–960px
 *  thay vì 960–1600px. Thiếu cỡ nào thì bỏ cỡ đó; không cỡ nào → undefined (dùng `src` như cũ). */
export function srcSetCms(a: AnhCms | null | undefined): string | undefined {
  if (!a || typeof a !== "object") return undefined;
  const ds = (["nho", "vua", "lon"] as const)
    .map((k) => a.sizes?.[k])
    .filter((x) => Boolean(x?.url && x?.width))
    .map((x) => `${x!.url} ${x!.width}w`);
  return ds.length >= 2 ? ds.join(", ") : undefined;
}
/** Cột chữ bài đọc ≤ ~720px từ lg; nhỏ hơn thì gần trọn màn hình. */
export const SIZES_ANH_BAI = "(min-width: 1024px) 720px, calc(100vw - 2rem)";

/** Thời gian đọc ước tính (200 chữ/phút) từ HTML. */
export function phutDoc(html: string | null | undefined): number {
  const chu = (html ?? "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(chu / 200));
}

// ---------------------------------------------------------------- giao diện website (globals CMS)
// "Điều hướng chân trang" + "Trang chủ & banner". CMS chưa đặt / lỗi → null → web dùng mặc định trong code.

export type LienKetCms = { nhan: string; loai?: "duong_dan" | "bai" | "chuyen_muc" | null; duong_dan?: string | null;
  bai?: { slug?: string | null; _status?: string | null } | number | null; chuyen_muc?: { slug?: string | null } | number | null };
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
export function duongLienKet(l: LienKetCms): string | null {
  if (l.loai === "bai") {
    const b = l.bai;
    return b && typeof b === "object" && b.slug && b._status !== "draft" ? `/blog/${encodeURIComponent(b.slug)}` : null;
  }
  if (l.loai === "chuyen_muc") {
    const c = l.chuyen_muc;
    return c && typeof c === "object" && c.slug ? `/blog/chuyen-muc/${encodeURIComponent(c.slug)}` : null;
  }
  return l.duong_dan && TRONG_SITE.test(l.duong_dan) ? l.duong_dan : null;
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
export async function chanTrangCms(): Promise<{ cot: { ten: string; ds: [string, string][] }[] | null; chu: ChuChanTrangCms } | null> {
  if (!coCms()) return null;
  const [g, tn] = await Promise.all([goiCms<DieuHuongCms>("/api/globals/dieu-huong?depth=1", { hanMs: HAN_KHUNG }), tinhNangCms()]);
  if (!g) return null;
  return { cot: cotChanTrang(g, tn.blog_bat), chu: chuChanTrang(g) };
}

export async function dieuHuongCms(): Promise<{ ten: string; ds: [string, string][] }[] | null> {
  return (await chanTrangCms())?.cot ?? null;
}

function cotChanTrang(g: DieuHuongCms, blogBat: boolean): { ten: string; ds: [string, string][] }[] | null {
  const tn = { blog_bat: blogBat };
  // Blog tắt ở CMS → bỏ link tới bài / chuyên mục / /blog (không để link chết ở chân trang).
  const laBlog = (d: string) => d === "/blog" || d.startsWith("/blog/");
  const cot = (g?.cot ?? []).slice(0, 4).map((c) => ({
    ten: c.ten,
    ds: (c.lien_ket ?? []).flatMap((l): [string, string][] => {
      const d = duongLienKet(l);
      return d && l.nhan && (tn.blog_bat || !laBlog(d)) ? [[d, l.nhan]] : [];
    }),
  })).filter((c) => c.ten && c.ds.length);
  return cot.length ? cot : null;
}

type MucCms = LienKetCms & { bieu_tuong?: BieuTuong | null; di_dong?: boolean | null;
  con?: (LienKetCms & { mo_ta?: string | null })[] | null };

/** Menu đầu trang từ CMS ("Menu đầu trang"); để trống / lỗi / chậm → null (web dùng MENU_DAU_TRANG trong code).
 *  Như chân trang: link sai hoặc trỏ bài chưa xuất bản bị bỏ, blog tắt thì bỏ link /blog. */
export async function menuDauTrangCms(): Promise<MucMenu[] | null> {
  if (!coCms()) return null;
  const [g, tn] = await Promise.all([goiCms<{ muc?: MucCms[] | null }>("/api/globals/menu-dau-trang?depth=1", { hanMs: HAN_KHUNG }), tinhNangCms()]);
  const dung = (d: string | null) => d && (tn.blog_bat || !(d === "/blog" || d.startsWith("/blog/"))) ? d : null;
  const muc = (g?.muc ?? []).slice(0, 7).flatMap((m): MucMenu[] => {
    const href = dung(duongLienKet(m));
    if (!href || !m.nhan) return [];
    const con = (m.con ?? []).flatMap((c) => {
      const h = dung(duongLienKet(c));
      return h && c.nhan ? [{ href: h, ten: c.nhan, ...(c.mo_ta ? { mo_ta: c.mo_ta } : {}) }] : [];
    });
    return [{ href, ten: m.nhan, bieu_tuong: m.bieu_tuong ?? "la_ban", di_dong: m.di_dong ?? true, con }];
  });
  return muc.length ? muc : null;
}

/** Trong khung thời gian đặt ở CMS (giờ máy chủ, so ISO). */
export const dangHien = (l: LichCms, now = Date.now()) =>
  (!l.tu_ngay || Date.parse(l.tu_ngay) <= now) && (!l.den_ngay || Date.parse(l.den_ngay) > now);

/** Nội dung khung trang (dải thông báo, chân trang, banner) chờ CMS tối đa 1,5 giây rồi bỏ qua — không giữ cả trang. */
const HAN_KHUNG = 1_500;

/** ND-7 đợt 2: chữ dùng chung (global "chu-chung") — đã lọc theo bảng CHU_CHUNG; CMS trống / lỗi → {} (chữ gốc). */
export async function chuChungCms(ngonNgu: "vi" | "en" = "vi"): Promise<Record<string, string>> {
  // LANG-2: bản Anh đọc locale en, KHÔNG rơi về tiếng Việt (fallback-locale=none) — ô chưa dịch → chữ `en` trong code.
  const g = await goiCms<{ chu?: unknown }>(`/api/globals/chu-chung?depth=0${ngonNgu === "en" ? "&locale=en&fallback-locale=none" : ""}`, { hanMs: HAN_KHUNG });
  const { locChu, locChuEn } = await import("@/lib/chu-trang");
  const { CHU_CHUNG } = await import("@/lib/chu/chung");
  return (ngonNgu === "en" ? locChuEn : locChu)(CHU_CHUNG, g?.chu);
}

/** BLOG-14: global "Kệ theo mùa" (ke-mua). CMS chưa nối / lỗi → null (web dùng lịch mùa có sẵn trong lib/ke-mua.ts). */
export async function keMuaCms(): Promise<import("@/lib/ke-mua").KeMuaCms> {
  if (!coCms()) return null;
  return goiCms<NonNullable<import("@/lib/ke-mua").KeMuaCms>>("/api/globals/ke-mua?depth=1", { hanMs: HAN_KHUNG });
}

export async function trangChuCms(): Promise<TrangChuCms | null> {
  if (!coCms()) return null;
  return goiCms<TrangChuCms>("/api/globals/trang-chu?depth=2", { hanMs: HAN_KHUNG });
}

/** Bài mới nhất đã xuất bản, lọc ngay ở CMS (không tải cả danh sách 500 bài — giữ phản hồi nhỏ để cache được). */
const CHON_THE = { tieu_de: true, slug: true, mo_ta_ngan: true, anh_bia: true, publishedAt: true, mang: true };   // đủ để vẽ thẻ, phản hồi nhỏ
export async function baiMoiCms(mang: string | null, n: number, chon: Record<string, boolean> = CHON_TOM_TAT): Promise<BaiCmsTomTat[]> {
  const where: Record<string, unknown> = { _status: { equals: "published" }, noindex: { not_equals: true } };
  if (mang) where.mang = { equals: mang };
  const [tn, r] = await Promise.all([
    tinhNangCms(),
    goiCms<{ docs: BaiCmsTomTat[] }>(`/api/bai-viet?${tv({ where, sort: "-publishedAt", limit: n, depth: 1, select: chon })}`, { hanMs: HAN_KHUNG }),
  ]);
  return tn.blog_bat ? (r?.docs ?? []).filter((b) => b.slug && b.tieu_de) : [];
}

/** Bài CMS cùng mảng (trang công cụ / Huyền học / Kiến thức). mang = null → mới nhất mọi mảng. Tắt ở CMS → []. */
export async function baiTheoMang(mang: string | null, soBai?: number, duong?: string): Promise<BaiCmsTomTat[]> {
  const tc = await trangChuCms();
  if (tc?.bai_theo_mang?.bat === false) return [];
  const n = Math.max(1, Math.min(6, soBai ?? tc?.bai_theo_mang?.so_bai ?? 3));
  // IDX-1: có mảng + biết trang đang đặt khối → rải link đều cho mọi bài của mảng (lib/bai-xoay.ts), không chỉ 3 bài mới nhất.
  return mang && duong ? chonBaiTheoTrang(await baiMoiCms(mang, 60, CHON_THE), n, duong) : baiMoiCms(mang, n);
}

/** Khối "Bài viết mới" trang chủ: bài ghim (đúng thứ tự, bỏ bài đã gỡ) rồi bù bài mới nhất cho đủ so_bai. Tắt → null. */
export async function baiTrangChu(): Promise<{ tieuDe: string; ds: BaiCmsTomTat[] } | null> {
  const tc = await trangChuCms();
  const k = tc?.bai_viet;
  if (k?.bat === false) return null;
  const n = Math.max(2, Math.min(6, k?.so_bai ?? 3));
  const moi = await baiMoiCms(null, n + 6);
  if (!moi.length && !(await tinhNangCms()).blog_bat) return null;
  // Bài ghim: CMS chỉ populate bài khách đọc được (đã xuất bản) — bài đã gỡ trả về id số → bị bỏ.
  const ghim = (k?.ghim ?? []).filter((b): b is BaiCmsTomTat => typeof b === "object" && !!b?.slug && !!b.tieu_de && b.noindex !== true);
  const da = new Set(ghim.map((b) => b.slug));
  const gop = [...ghim, ...moi.filter((b) => !da.has(b.slug))].slice(0, n);
  return gop.length ? { tieuDe: k?.tieu_de?.trim() || "Bài viết mới", ds: gop } : null;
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

export async function trangDichCms(slug: string): Promise<TrangDichCms | null> {
  if (!coCms() || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const r = await goiCms<{ docs: TrangDichCms[] }>(`/api/trang-dich?${tv({
    where: { slug: { equals: slug }, _status: { equals: "published" } }, limit: 1, depth: 2,
  })}`);
  return r?.docs?.[0] ?? null;
}

export async function dsTrangDichCms(): Promise<Pick<TrangDichCms, "slug" | "updatedAt" | "het_han" | "noindex">[]> {
  if (!coCms()) return [];
  const r = await goiCms<{ docs: TrangDichCms[] }>(`/api/trang-dich?${tv({
    where: { _status: { equals: "published" } }, limit: 200, depth: 0, select: { slug: true, updatedAt: true, het_han: true, noindex: true },
  })}`);
  return (r?.docs ?? []).filter((t) => t.slug);
}


// BLOG-EN — blog tiếng Anh (/en/blog) đọc CMS: bài `ngon_ngu = en` (mỗi ngôn ngữ một bài — QTE-1b hướng B). Mọi lời gọi
// NÊU `ngon_ngu` trong điều kiện (đúng `docs/VIEC-CUA-ANH.md` EN-CMS): CMS chỉ lọc bỏ bài Anh khỏi lượt đọc KHÔNG nêu ngôn
// ngữ (`locNgonNguWeb`) → bài Việt không bao giờ lẫn vào /en/blog và ngược lại. hreflang: `ban_goc` có thể đặt ở MỘT trong
// hai bài (bài Anh trỏ về bài Việt hoặc ngược lại) → tra cả hai chiều.
import { cacChuyenMuc, chuoiTruyVan, coCms, goiCms, LoiCms, tinhNangCms, type BaiCms, type BaiCmsTomTat, type ChuyenMucCms } from "@/lib/cms";
import { mangCuaBai, type MangBlog } from "@/lib/blog-mang";
import { slugEnHopLe } from "@/lib/blog-en-chu-de";

const tv = (o: Record<string, unknown>) => chuoiTruyVan(o).join("&");
const EN = { ngon_ngu: { equals: "en" } };
const VI = { ngon_ngu: { not_equals: "en" } };
const DA_XB = { _status: { equals: "published" } };

type QuanHe = number | { id: number; slug?: string | null; ngon_ngu?: string | null; _status?: string | null } | null | undefined;
export type BaiEnTomTat = BaiCmsTomTat & { ngon_ngu?: string | null; ban_goc?: QuanHe };
export type BaiEn = BaiCms & { ngon_ngu?: string | null; ban_goc?: QuanHe };

const CHON = {
  tieu_de: true, slug: true, mo_ta_ngan: true, anh_bia: true, publishedAt: true, updatedAt: true, mang: true, the: true,
  noindex: true, dua_vao_llms: true, tra_loi_nhanh: true, meta: true, loai_bai: true, chuyen_muc: true, slug_cu: true,
  ngon_ngu: true, ban_goc: true,
};

/** Bài tiếng Anh đã xuất bản, mới nhất trước (≤ 500). CMS lỗi → NÉM LoiCms (trang trả 5xx tạm thời, không dựng trang "0 bài"
 *  noindex lên chỉ mục); `emLoi` = nuốt lỗi trả [] (sitemap, RSS, llms.txt không vỡ). Công tắc blog_bat tắt → []. */
export async function dsBaiEn({ emLoi = false } = {}): Promise<BaiEnTomTat[]> {
  if (!coCms()) return [];
  try {
    const [tn, r] = await Promise.all([
      tinhNangCms(),
      goiCms<{ docs: BaiEnTomTat[] }>(`/api/bai-viet?${tv({ where: { and: [DA_XB, EN] }, sort: "-publishedAt", limit: 500, depth: 1, select: CHON })}`, { nem: true }),
    ]);
    if (!tn.blog_bat || !r?.docs) return [];
    return r.docs.filter((b) => b.slug && b.tieu_de && b.ngon_ngu === "en");
  } catch (e) {
    if (emLoi && e instanceof LoiCms) return [];
    throw e;
  }
}

/** Một bài tiếng Anh theo slug (bản xuất bản; `nhap` = nháp mới nhất qua khoá Máy đọc). Không có → tra slug cũ để 308. */
export async function baiEn(slug: string, nhap = false): Promise<{ bai: BaiEn } | { chuyen: string } | null> {
  if (!coCms() || !slugEnHopLe(slug)) return null;
  if (!nhap && !(await tinhNangCms()).blog_bat) return null;
  const r = await goiCms<{ docs: BaiEn[] }>(`/api/bai-viet?${tv({
    where: { and: [{ slug: { equals: slug } }, EN] }, limit: 1, depth: 2, ...(nhap ? { draft: "true" } : {}),
  })}`, { nhap, nem: true });
  const bai = r?.docs?.[0];
  if (bai && bai.ngon_ngu === "en" && (nhap || bai._status !== "draft")) return { bai };
  if (nhap) return null;
  const cu = await goiCms<{ docs: { slug: string }[] }>(`/api/bai-viet?${tv({
    where: { and: [{ slug_cu: { in: slug } }, EN, DA_XB] }, limit: 1, depth: 0, select: { slug: true },
  })}`, { nem: true });
  const moi = cu?.docs?.[0]?.slug;
  return moi && moi !== slug ? { chuyen: moi } : null;
}

const idCua = (q: QuanHe): number | null => (typeof q === "number" ? q : q && typeof q === "object" && typeof q.id === "number" ? q.id : null);

/** Slug bài VIỆT tương ứng của một bài Anh (đã xuất bản, không noindex) — cho hreflang + "Read in Vietnamese". */
export async function banVietCuaBaiEn(b: Pick<BaiEn, "id" | "ban_goc">): Promise<string | null> {
  const g = b.ban_goc;
  if (g && typeof g === "object" && g.slug && g.ngon_ngu !== "en" && g._status !== "draft") return g.slug;
  const id = idCua(g);
  const r = await goiCms<{ docs: { slug: string; noindex?: boolean | null }[] }>(`/api/bai-viet?${tv({
    where: { and: [DA_XB, VI, { or: [{ ban_goc: { equals: b.id } }, ...(id ? [{ id: { equals: id } }] : [])] }] },
    limit: 1, depth: 0, select: { slug: true, noindex: true },
  })}`);
  const d = r?.docs?.[0];
  return d?.slug && !d.noindex ? d.slug : null;
}

/** Slug bài ANH tương ứng của một bài Việt (đã xuất bản, không noindex). CMS chưa nối / lỗi → null (trang Việt như cũ). */
export async function banAnhCuaBaiVi(b: { id: number; ban_goc?: QuanHe }): Promise<string | null> {
  if (!coCms()) return null;
  const id = idCua(b.ban_goc);
  const r = await goiCms<{ docs: { slug: string; noindex?: boolean | null }[] }>(`/api/bai-viet?${tv({
    where: { and: [DA_XB, EN, { or: [{ ban_goc: { equals: b.id } }, ...(id ? [{ id: { equals: id } }] : [])] }] },
    limit: 1, depth: 0, select: { slug: true, noindex: true },
  })}`);
  const d = r?.docs?.[0];
  return d?.slug && !d.noindex ? d.slug : null;
}

/** Chuyên mục tiếng Anh (ngon_ngu = en). */
export async function dsChuyenMucEn(): Promise<ChuyenMucCms[]> {
  if (!coCms()) return [];
  const r = await goiCms<{ docs: ChuyenMucCms[] }>(`/api/chuyen-muc?${tv({ where: EN, limit: 100, depth: 0, sort: "ten", select: { ten: true, slug: true, mo_ta: true } })}`);
  return (r?.docs ?? []).filter((c) => c.slug && c.ten);
}

/** Mảng (môn) của bài Anh: `mang` CMS, thiếu → từ khoá tiếng Anh trên tiêu đề / slug / thẻ / mô tả. */
export const mangBaiEn = (b: Pick<BaiCmsTomTat, "mang" | "tieu_de" | "slug" | "the" | "mo_ta_ngan">): MangBlog =>
  mangCuaBai({ mang: b.mang, tieuDe: b.tieu_de, slug: b.slug, the: b.the, moTa: b.mo_ta_ngan });

export const chuyenMucCuaBai = cacChuyenMuc;

/** Bài cùng môn (≤ n), bỏ chính bài đang đọc; thiếu thì bù bài mới nhất. */
export function baiCungMangEn(ds: BaiEnTomTat[], slug: string, mang: MangBlog, n = 3): BaiEnTomTat[] {
  const khac = ds.filter((b) => b.slug !== slug && !b.noindex);
  const cung = khac.filter((b) => mangBaiEn(b) === mang);
  return [...cung, ...khac.filter((b) => !cung.includes(b))].slice(0, n);
}

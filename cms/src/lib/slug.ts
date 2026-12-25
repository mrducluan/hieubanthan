import { APIError, slugField, type CollectionBeforeChangeHook, type Field, type Where } from "payload";
import { slugViet, TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";

export const NGON_NGU = [
  { label: "Tiếng Việt", value: "vi" },
  { label: "English", value: "en" },
];

/** Slug tiếng Việt cho slugField của Payload (kiểu Slugify chưa được export ở gói gốc) (mặc định của Payload không bỏ được "đ").
 *  Tiêu đề tạm "(Chưa đặt tiêu đề)" không sinh slug — nếu không, nháp chưa đặt tên thứ hai sẽ trùng slug với nháp đầu. */
export const taoSlug = ({ valueToSlugify, req }: { valueToSlugify?: unknown; req?: { context?: Record<string, unknown> } }): string | undefined =>
  typeof valueToSlugify === "string" && valueToSlugify.trim() && !valueToSlugify.startsWith(TIEU_DE_TAM)
    // BLOG-3: bài nhập từ NotFair giữ NGUYÊN slug gốc (có thể có dấu) — đối tác kiểm tra đúng URL /blog/{slug} đó.
    ? (req?.context?.giuSlugGoc ? valueToSlugify.trim() : slugViet(valueToSlugify)) : undefined;

/** Slug trống → sinh từ trường tên TRƯỚC khi kiểm "bắt buộc" (slugField chỉ tự sinh ở beforeChange, sau bước kiểm,
 *  nên tạo qua REST/Local API không gửi slug sẽ bị từ chối "Slug không hợp lệ"). */
export const slugTuTruong = (truong: string) =>
  ({ data, originalDoc }: { data?: Record<string, unknown>; originalDoc?: Record<string, unknown> }) => {
    if (!data) return data;
    const slug = String(data.slug ?? originalDoc?.slug ?? "");
    const goc = data[truong] ?? originalDoc?.[truong];
    if (!slug.trim() && typeof goc === "string" && goc.trim()) data.slug = taoSlug({ valueToSlugify: goc });
    return data;
  };

/** Slug không unique toàn cục — tính duy nhất theo cặp (ngon_ngu, slug) qua compound index + hook kiemTrungSlugNgonNgu.
 *  Cho phép bài / chuyên mục bản VI và EN dùng cùng slug (vd /blog/tarot và /en/blog/tarot). */
export function slugTheoNgonNgu(truong: string): Field {
  const f = slugField({ useAsSlug: truong, slugify: taoSlug }) as Field & { fields?: Field[] };
  if (!Array.isArray(f.fields)) return f;
  return {
    ...f,
    fields: f.fields.map((sub) =>
      "name" in sub && sub.name === "slug" ? { ...sub, unique: false, index: true } : sub,
    ),
  } as Field;
}

/** Chặn trùng (ngon_ngu, slug) trong cùng collection trước khi lưu (báo lỗi rõ cho biên tập viên trước khi chạm unique index DB). */
export const kiemTrungSlugNgonNgu = (collection: "bai-viet" | "chuyen-muc"): CollectionBeforeChangeHook =>
  async ({ data, originalDoc, req }) => {
    const slug = String(data.slug ?? (originalDoc as { slug?: unknown } | undefined)?.slug ?? "").trim();
    if (!slug) return data;
    const ngonNgu = String(data.ngon_ngu ?? (originalDoc as { ngon_ngu?: unknown } | undefined)?.ngon_ngu ?? "vi");
    const conds: Where[] = [
      { slug: { equals: slug } },
      { ngon_ngu: { equals: ngonNgu } },
    ];
    const id = (originalDoc as { id?: number | string } | undefined)?.id;
    if (id != null) conds.push({ id: { not_equals: id } });
    const kq = await req.payload.find({
      collection,
      where: { and: conds },
      limit: 1,
      depth: 0,
      ...(collection === "bai-viet" ? { draft: true, trash: true } : {}),
      overrideAccess: true,
      req,
    });
    if (kq.totalDocs > 0) {
      if ((kq.docs[0] as { deletedAt?: string | null }).deletedAt) {
        throw new APIError(`Đường dẫn "${slug}" đang thuộc một bài trong Thùng rác — khôi phục bài đó, xoá vĩnh viễn, hoặc chọn đường dẫn khác.`, 400, null, true);
      }
      throw new APIError(`Đường dẫn "${slug}" đã tồn tại trong ngôn ngữ "${ngonNgu}" — chọn đường dẫn khác.`, 400, null, true);
    }
    return data;
  };

import type { CollectionConfig, Where } from "payload";
import { chiChuBien, docChuyenMuc } from "../access";
import { lamMoiKhiDoi } from "../hooks/lamMoiWeb";
import { kiemTrungSlugNgonNgu, NGON_NGU, slugTheoNgonNgu, slugTuTruong } from "../lib/slug";

export const ChuyenMuc: CollectionConfig = {
  slug: "chuyen-muc",
  labels: { singular: "Chuyên mục", plural: "Chuyên mục" },
  admin: { useAsTitle: "ten", defaultColumns: ["ten", "ngon_ngu", "slug", "updatedAt"], group: "Nội dung" },
  indexes: [{ fields: ["ngon_ngu", "slug"], unique: true }],
  access: { read: docChuyenMuc, create: chiChuBien, update: chiChuBien, delete: chiChuBien },
  hooks: {
    beforeValidate: [slugTuTruong("ten")],
    beforeChange: [kiemTrungSlugNgonNgu("chuyen-muc")],
    afterChange: [lamMoiKhiDoi],
  },
  fields: [
    { name: "ten", label: "Tên chuyên mục", type: "text", required: true },
    { name: "mo_ta", label: "Mô tả ngắn", type: "textarea", maxLength: 300 },
    {
      name: "ngon_ngu", label: "Ngôn ngữ", type: "select", required: true, defaultValue: "vi",
      options: NGON_NGU, index: true,
      admin: { position: "sidebar", description: "Mỗi ngôn ngữ một chuyên mục riêng (vi → /blog/chuyen-muc/{slug}, en → /en/blog/category/{slug})." },
    },
    {
      name: "ban_goc", label: "Chuyên mục tương ứng (hreflang)", type: "relationship", relationTo: "chuyen-muc",
      index: true,
      filterOptions: ({ id, siblingData }) => {
        const nn = (siblingData as { ngon_ngu?: string } | undefined)?.ngon_ngu;
        const conds: Where[] = [];
        if (id) conds.push({ id: { not_equals: id } });
        if (nn === "en") conds.push({ ngon_ngu: { equals: "vi" } });
        else if (nn === "vi") conds.push({ ngon_ngu: { equals: "en" } });
        return conds.length ? { and: conds } : true;
      },
      admin: { position: "sidebar", description: "Nối chuyên mục EN với chuyên mục VI tương ứng (tuỳ chọn) để xuất hreflang." },
    },
    slugTheoNgonNgu("ten"),
  ],
};

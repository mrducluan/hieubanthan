// BLOG-14 — "Kệ theo mùa" trên /blog + dải "Chuẩn bị …" cuối bài cùng mùa (chủ dự án duyệt 29/11/2026).
// Mặc định (chế độ "Theo lịch có sẵn"): web dùng lịch mùa trong code (web/lib/ke-mua.ts — Mùa Tết 2027 từ 1/12/2026 tới
// 15/2/2027). "Tự đặt" = dùng các ô dưới; "Tắt" = không hiện kệ, không hiện dải. Kệ không tạo URL mới và không giữ từ
// khoá của trang nào (SEO-1): chỉ gom bài có sẵn + link về công cụ. Link chỉ trong site; chữ qua luật ranh giới chung.
import { APIError, type GlobalBeforeChangeHook, type GlobalConfig } from "payload";
import { ai, chiChuBien, LICH_SU_CHUNG, nguoiViet } from "../access";
import { lamMoiGlobal } from "../hooks/lamMoiWeb";
import { kiemRanhGioi } from "../kiem-dinh/kiem-dinh";
import { DUONG_TRONG_SITE } from "./DieuHuong";

const kiemChu: GlobalBeforeChangeHook = ({ data }) => {
  const d = data as { ten?: unknown; mo_ta?: unknown; lien_ket?: { nhan?: unknown }[] | null };
  const van = [d.ten, d.mo_ta, ...(d.lien_ket ?? []).map((l) => l.nhan)].filter((x): x is string => typeof x === "string").join("\n");
  const loi = kiemRanhGioi(van).filter((m) => m.chan).map((m) => m.thong_diep);
  if (loi.length) throw new APIError(`Kệ theo mùa: ${loi.join(" · ")}`, 400, undefined, true);
  return data;
};

export const KeMua: GlobalConfig = {
  slug: "ke-mua",
  label: "Kệ theo mùa (blog)",
  admin: {
    group: "Giao diện website",
    description: "Kệ bài theo mùa ở đầu /blog và dải \"Chuẩn bị …\" cuối bài cùng mùa. Mặc định web tự chạy Mùa Tết 2027 (1/12 – 15/2).",
  },
  access: { read: ai, update: chiChuBien, readVersions: nguoiViet },
  versions: LICH_SU_CHUNG,
  hooks: { beforeChange: [kiemChu], afterChange: [lamMoiGlobal] },
  fields: [
    {
      name: "che_do", label: "Chế độ", type: "select", required: true, defaultValue: "mac_dinh",
      options: [
        { label: "Theo lịch có sẵn (Tết hằng năm)", value: "mac_dinh" },
        { label: "Tự đặt (dùng các ô dưới)", value: "tu_dat" },
        { label: "Tắt", value: "tat" },
      ],
    },
    { name: "ten", label: "Tên kệ (vd \"Mùa Tết 2027\", \"Valentine\")", type: "text", maxLength: 60 },
    { name: "mo_ta", label: "Một câu mời", type: "textarea", maxLength: 200 },
    {
      type: "row",
      fields: [
        { name: "tu_ngay", label: "Hiện từ ngày", type: "date", admin: { width: "50%", date: { pickerAppearance: "dayOnly" } } },
        { name: "den_ngay", label: "Tới hết ngày", type: "date", admin: { width: "50%", date: { pickerAppearance: "dayOnly" } } },
      ],
    },
    { name: "ghim", label: "Bài ghim (hiện trước)", type: "relationship", relationTo: "bai-viet", hasMany: true, maxRows: 6 },
    {
      name: "tu_khoa", label: "Từ khoá tự gom bài (cách nhau bằng dấu phẩy)", type: "text", maxLength: 300,
      admin: { description: "Bài có từ khoá này trong tiêu đề / thẻ / mô tả được đưa lên kệ và có dải cuối bài. Vd: tết, xông đất, tam tai, lì xì." },
    },
    { name: "dai_trong_bai", label: "Hiện dải \"Chuẩn bị …\" cuối các bài cùng mùa", type: "checkbox", defaultValue: true },
    {
      name: "lien_ket", label: "Lối đi trong dải (tối đa 6)", type: "array", maxRows: 6,
      fields: [{
        type: "row",
        fields: [
          { name: "nhan", label: "Chữ link", type: "text", required: true, maxLength: 60, admin: { width: "50%" } },
          { name: "duong", label: "Đường dẫn trong site", type: "text", required: true, maxLength: 120, admin: { width: "50%" },
            validate: (v: unknown) => (typeof v === "string" && DUONG_TRONG_SITE.test(v)) || "Chỉ đường dẫn trong site, bắt đầu bằng \"/\"." },
        ],
      }],
    },
  ],
};

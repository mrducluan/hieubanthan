// ND-0 — "Trang website": lớp phủ nội dung theo URL (docs/KIEN-TRUC-NOI-DUNG-TRANG.md, mục 3.1 + mục 8).
// Mỗi URL công khai nhóm công cụ / tĩnh / pháp lý / chủ đề là MỘT tài liệu, do job "dong-bo-so-trang" tạo từ sổ trang
// của web (web/lib/so-trang.ts) — biên tập viên không tạo tay. Trang kiến thức KB không có tài liệu sẵn: muốn chỉnh
// riêng một URL thì tạo "ghi đè theo yêu cầu" (chỉ nhập đường dẫn, phải thuộc một mẫu cụm có thật).
// Ô để trống = web hiện chữ đang chạy trong code (mac_dinh, chỉ đọc). Web đọc ở mọi nhóm: công cụ (ND-2), tĩnh + chủ đề
// + /gioi-thieu, /lien-he (ND-3), pháp lý (ND-4), trang KB qua mẫu cụm + ghi đè (ND-5).
// Quyền: nhóm pháp lý + mục "quy-trinh" của /gioi-thieu chỉ Quản trị/Chủ biên sửa (điều kiện ở access + hook, không chỉ
// ẩn nút); biên tập viên soạn nháp nhóm khác, Chủ biên xuất bản; cộng tác viên không thấy collection.
import { kiemTheLoiDi, truongTheLoiDi } from "../globals/LoiDiTiep";
import { FixedToolbarFeature, HeadingFeature, LinkFeature, lexicalEditor, lexicalHTMLField } from "@payloadcms/richtext-lexical";
import {
  APIError, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type CollectionBeforeChangeHook,
  type CollectionConfig, type Field, type PayloadRequest, type Where,
} from "payload";
import { laChuBien, laCongTacVien, laNguoiViet, laNoiBo } from "../access";
import { KHOI_TRANG, truongKieuChu, VI_TRI_KHOI } from "../blocks/trang";
import { DUONG_TRONG_SITE, truongLienKet } from "../globals/DieuHuong";
import { chuanHoaDuLieu } from "../kiem-dinh/kiem-dinh";
import { bangCua, bangHinhCua, chupHinh, locChuCms } from "../lib/chu-trang";
import { bocTruongHtml, boChuyenHtml } from "../lib/html";
import { coTrangKb, type NguonKb } from "../lib/kb-trang";
import { kiemTrang } from "../lib/noi-dung-trang";
import { regexMau } from "../lib/so-trang";
import { dauVet } from "../lib/o-chu.ts";
import { cuaTinhTrang } from "../lib/tim-toan-site";
import { baoWebLamMoi, linkXemTrang } from "../lib/web";

export const NHOM_TRANG = [
  { label: "Công cụ", value: "cong_cu" }, { label: "Trang tĩnh", value: "tinh" }, { label: "Pháp lý", value: "phap_ly" },
  { label: "Chủ đề kiến thức", value: "chu_de" }, { label: "Trang kiến thức (ghi đè)", value: "kien_thuc" },
  { label: "Tuổi hợp hướng (ghi đè)", value: "tuoi" }, { label: "Lá số mẫu (ghi đè)", value: "la_so_mau" },
  { label: "Khung blog", value: "blog_khung" },
  // ND-7: trang con theo ngày/năm của công cụ (xem ngày tốt, tuổi làm nhà, xông đất, hướng xấu năm, tác giả) — ghi đè.
  { label: "Trang con công cụ (ghi đè)", value: "cong_cu_con" },
];
/** Ô hệ thống: chỉ job đồng bộ (hoặc hook tạo ghi đè) được ghi. */
const HE_THONG = ["duong", "nhom", "ten", "mau", "tren_web", "o", "mac_dinh"] as const;
export const NHOM_GHI_DE = new Set(["kien_thuc", "tuoi", "la_so_mau", "cong_cu_con"]);

type Doc = Record<string, unknown> & { id?: number | string; duong?: string; nhom?: string; o?: unknown; muc?: unknown;
  _status?: string; ngay_hieu_luc?: string | null; loai_sua?: string; mac_dinh?: { ngay_hieu_luc?: string } | null };

const xuatBan = (d: unknown) => (d as { _status?: string } | undefined)?._status === "published";
const dongBo = (req: PayloadRequest) => Boolean(req.context?.dongBo);

/** Ô `o` (ô được phép ở URL này) quyết định tab nào hiện. Ghi đè trang KB / tài liệu đang tạo: chỉ khối. */
const cho = (o: string) => (data: Partial<Doc>) => {
  if (!data?.nhom || NHOM_GHI_DE.has(String(data.nhom))) return o.startsWith("khoi");
  return Array.isArray(data.o) && (data.o as string[]).includes(o);
};
const choKhoi = (data: Partial<Doc>) => ["khoi_tren", "khoi_duoi", "khoi_cuoi"].some((o) => cho(o)(data));

/** dd/mm/yyyy (mặc định trong code) hoặc ISO → mốc NGÀY (0h UTC). So theo ngày lịch: ô ngày "dayOnly" của Payload lưu
 *  12:00 UTC, nếu so cả giờ thì cùng ngày với ngày trong code vẫn bị coi là "mới hơn". */
const ngay = (v: unknown): number | null => {
  if (typeof v !== "string" || !v) return null;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  const t = m ? Date.UTC(+m[3]!, +m[2]! - 1, +m[1]!) : Date.parse(v);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

// ------------------------------------------------------------------ hook

/** Ô hệ thống không nhận từ người sửa; tạo tay chỉ cho "ghi đè theo yêu cầu" một URL thuộc mẫu cụm có thật. */
const giuHeThong: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  if (dongBo(req)) return data;
  if (operation === "update") {
    for (const k of HE_THONG) data[k] = (originalDoc as Doc | undefined)?.[k] ?? null;
    return data;
  }
  const duong = String(data.duong ?? "").trim().replace(/\/+$/, "");
  const mau = await req.payload.find({ collection: "mau-cum", limit: 50, depth: 0, overrideAccess: true, req,
    where: { tren_web: { equals: true } } });
  const khop = mau.docs.find((m) => regexMau(String((m as { mau_duong?: string }).mau_duong)).test(duong));
  if (!khop) throw new APIError("Chỉ tạo ghi đè cho một trang thuộc mẫu cụm có thật (vd /tu-vi/sao-o-cung/tu-vi-cung-menh). Trang công cụ, tĩnh, pháp lý, chủ đề đã có sẵn trong danh sách — bấm \"Đồng bộ ngay\" nếu chưa thấy.", 400, null, true);
  const m = khop as unknown as { id: number; nhom: string; o?: string[]; nguon_kb?: NguonKb | Record<string, never>; mac_dinh?: unknown };
  if (m.nguon_kb && "kieu" in m.nguon_kb && (await coTrangKb(m.nguon_kb as NguonKb, duong.split("/").pop()!)) === false) {
    throw new APIError(`Không có trang ${duong} trên web (engine không tìm thấy).`, 400, null, true);
  }
  const trung = await req.payload.count({ collection: "noi-dung-trang", where: { duong: { equals: duong } }, overrideAccess: true, req });
  if (trung.totalDocs) throw new APIError(`Đã có tài liệu cho ${duong} — mở tài liệu đó để sửa.`, 400, null, true);
  Object.assign(data, { duong, nhom: m.nhom, ten: duong, mau: m.id, tren_web: true, o: m.o ?? ["khoi_tren", "khoi_duoi", "khoi_cuoi"],
    mac_dinh: { chu: bangCua(m.mac_dinh), hinh: bangHinhCua(m.mac_dinh) } });   // ND-7: ghi đè một URL nhận bảng chữ + bảng hình của mẫu
  return data;
};

/** Pháp lý: chỉ Quản trị/Chủ biên. /gioi-thieu mục "quy-trinh" (ai biên soạn, ai thẩm định): chỉ Quản trị/Chủ biên.
 *  Neo (id) mục đã có không đổi được (link #neo từ chân trang, bài viết sẽ gãy). */
const quyenMuc: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (dongBo(req)) return data;
  const cu = (originalDoc ?? {}) as Doc;
  const chuBien = laChuBien(req);
  if (!chuBien && (cu.nhom === "phap_ly" || data.nhom === "phap_ly")) {
    throw new APIError("Trang pháp lý chỉ Quản trị hoặc Chủ biên được sửa.", 403, null, true);
  }
  type Muc = { id?: string; neo?: string; tieu_de?: string; noi_dung?: unknown };
  const moi = (Array.isArray(data.muc) ? data.muc : []) as Muc[];
  const truoc = (Array.isArray(cu.muc) ? cu.muc : []) as Muc[];
  for (const m of moi) {
    const c = truoc.find((x) => x.id && x.id === m.id);
    if (c?.neo && m.neo !== c.neo) throw new APIError(`Không đổi neo "#${c.neo}" đã có — link tới mục này sẽ gãy.`, 400, null, true);
    if (m.neo && !/^[a-z0-9-]{1,60}$/.test(m.neo)) throw new APIError("Neo chỉ gồm chữ thường không dấu, số, gạch ngang.", 400, null, true);
  }
  if (cu.duong === "/gioi-thieu" && !chuBien) {
    const qt = (ds: Muc[]) => JSON.stringify(ds.filter((x) => x.neo === "quy-trinh").map((x) => [x.tieu_de ?? null, x.noi_dung ?? null]));
    if (qt(moi) !== qt(truoc)) throw new APIError("Mục \"Ai biên soạn, ai thẩm định\" chỉ Quản trị hoặc Chủ biên được sửa.", 403, null, true);
  }
  // Trang pháp lý không có khối quảng bá.
  if (cu.nhom === "phap_ly") for (const vt of ["khoi_tren", "khoi_duoi", "khoi_cuoi"]) data[vt] = [];
  return data;
};

/** Pháp lý — hai loại sửa (mục 8.3): "sửa chữ" giữ ngày hiệu lực; "thay đổi nội dung" bắt buộc ngày hiệu lực MỚI, sau
 *  ngày của bản đang xuất bản (hoặc ngày đang ghi trong code nếu chưa xuất bản bản nào). */
const ngayHieuLuc: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const cu = (originalDoc ?? {}) as Doc;
  // Chỉ xét khi Xuất bản: lưu nháp / tự lưu / gỡ xuất bản không bị chặn (loai_sua của lần trước còn lưu trong tài liệu).
  if (dongBo(req) || cu.nhom !== "phap_ly" || !cu.id || !xuatBan(data)) return data;
  const pb = await req.payload.findVersions({ collection: "noi-dung-trang", limit: 1, sort: "-updatedAt", depth: 0, overrideAccess: true, req,
    where: { and: [{ parent: { equals: cu.id } }, { "version._status": { equals: "published" } }] } });
  const dangXb = pb.docs[0]?.version?.ngay_hieu_luc ?? null;
  const moc = Math.max(ngay(dangXb) ?? 0, ngay(cu.mac_dinh?.ngay_hieu_luc) ?? 0);
  if ((data.loai_sua ?? "sua_chu") === "thay_doi_noi_dung") {
    const t = ngay(data.ngay_hieu_luc);
    if (!t || t <= moc) {
      throw new APIError(`"Thay đổi nội dung" cần ngày hiệu lực mới, sau ngày đang áp dụng (${new Date(moc).toLocaleDateString("vi-VN", { timeZone: "UTC" })}).`, 400, null, true);
    }
    data.loai_sua = "sua_chu";   // lần lưu sau mặc định lại "Sửa chữ" — muốn đổi nội dung thì chọn lại có chủ ý
  } else {
    data.ngay_hieu_luc = dangXb;   // sửa chữ: giữ nguyên ngày hiệu lực đang áp dụng
  }
  return data;
};

/** ND-4: xuất bản trang pháp lý phải tích ô xác nhận đối chiếu; tích xong thì bỏ tích (mỗi lần xuất bản xác nhận lại). */
const xacNhanPhapLy: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (dongBo(req) || ((originalDoc ?? {}) as Doc).nhom !== "phap_ly" || !xuatBan(data)) return data;
  if (data.da_doi_chieu_phap_ly !== true) {
    throw new APIError("Trang pháp lý: tích ô \"Tôi đã đối chiếu nội dung…\" trước khi Xuất bản.", 400, null, true);
  }
  data.da_doi_chieu_phap_ly = false;
  return data;
};

/** ND-7: ô "Chữ trên trang" chỉ giữ khoá có trong bảng chữ của URL, chữ thuần, đúng giới hạn (web lọc lại khi đọc). */
export const locChu: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (dongBo(req) || !("chu" in data)) return data;
  data.chu = locChuCms(bangCua(data.mac_dinh ?? (originalDoc as Doc | undefined)?.mac_dinh), data.chu, req?.locale);
  return data;
};

/** ND-7 đợt 2: ô "Hình trên trang" — chỉ khoá có trong bảng hình của URL; mỗi ảnh chụp lại từ Thư viện ảnh (url, alt, cỡ). */
export const locHinh: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if (dongBo(req) || !("hinh" in data)) return data;
  const bang = bangHinhCua(data.mac_dinh ?? (originalDoc as Doc | undefined)?.mac_dinh);
  data.hinh = await chupHinh(bang, data.hinh, (id) => req.payload.findByID({ collection: "media", id, depth: 0, overrideAccess: true, req,
    disableErrors: true }) as Promise<Record<string, unknown> | null>);
  return data;
};

/** CMS-10: ô chép từ chữ gốc rồi để nguyên = chưa sửa → trả về trống, để sau này code đổi chữ thì web đổi theo. Chữ gốc là chữ Việt. */
const boTrungGoc: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (dongBo(req) || req?.locale === "en") return data;
  const md = (data.mac_dinh ?? (originalDoc as Doc | undefined)?.mac_dinh ?? {}) as Record<string, unknown>;
  for (const k of ["tieu_de_seo", "mo_ta_seo", "h1", "loi_dan"]) {
    if (typeof data[k] === "string" && data[k].trim() === String(md[k] ?? "").trim()) data[k] = null;
  }
  type D = Record<string, unknown>;
  const cung = (k: string, doi: (x: D) => unknown) => {
    if (Array.isArray(data[k]) && data[k].length && dauVet((data[k] as D[]).map(doi)) === dauVet(md[k])) data[k] = [];
  };
  cung("doan", (x) => x.chu);
  cung("hoi_dap", (x) => ({ hoi: x.cau_hoi, dap: x.tra_loi }));
  cung("lien_ket", (x) => ({ ten: x.nhan, href: (x.loai ?? "duong_dan") === "duong_dan" ? x.duong_dan : null }));
  return data;
};

const kiemDinh: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  if (req.context?.boQuaKiemDinh) return data;
  const d = { ...(originalDoc ?? {}), ...data } as Doc;
  const locale = req?.locale;
  // CTA-2: chữ thẻ "Lối đi tiếp" qua luật ranh giới chung — chặn cả khi lưu nháp (thẻ không có bản nháp riêng ngoài trang).
  const loiThe = kiemTheLoiDi(((d as { loi_di_tiep?: { ten?: unknown; mo_ta?: unknown }[] }).loi_di_tiep) ?? [], { locale });
  if (loiThe.length) throw new APIError("Chưa lưu được — thẻ Lối đi tiếp: " + loiThe.join(" · "), 400, null, true);
  const kq = kiemTrang(d, { mucNoiQuyTrinh: d.duong === "/gioi-thieu" || d.nhom === "phap_ly", locale });
  if (xuatBan(data) && kq.chan.length) {
    throw new APIError("Chưa xuất bản được — sửa các lỗi sau: " + kq.chan.map((m) => m.thong_diep).join(" · "), 400, null, true);
  }
  data.ghi_chu_kiem_dinh = kq.muc.map((m) => `${m.chan ? "⛔" : "⚠"} ${m.thong_diep}`).join("\n");
  const u = req.user as { id?: number | string; collection?: string } | null;
  if (u?.collection === "bien-tap-vien") data.nguoi_sua = u.id;
  return data;
};

/** Báo web xoá cache khi bản XUẤT BẢN đổi (lưu nháp không báo). */
export const lamMoiTrang: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  if (req.context?.boQuaLamMoi) return doc;
  const moi = doc as Doc, cu = (previousDoc ?? {}) as Doc;
  if (moi._status === "published" || cu._status === "published") await baoWebLamMoi("trang", null, moi.duong ?? cu.duong);
  return doc;
};
const lamMoiKhiXoa: CollectionAfterDeleteHook = async ({ doc }) => {
  await baoWebLamMoi("trang", null, (doc as Doc).duong);
  return doc;
};

// ------------------------------------------------------------------ trường

const docChi = (f: Field): Field => ({ ...f, access: { ...(f as { access?: object }).access, update: () => false } } as Field);

export const tabKhoi = (dieuKien: (d: Partial<Doc>) => boolean, voiCheDo: boolean) => ({
  label: "Khối thêm",
  admin: { condition: dieuKien, description: "Banner, video, đoạn văn, nút mời… đặt quanh nội dung trang (mỗi vị trí ≤ 6 khối)." },
  fields: [
    ...VI_TRI_KHOI.map((v): Field => ({
      name: v.name, label: v.label, labels: { singular: "khối", plural: "khối" }, type: "blocks", blocks: KHOI_TRANG, maxRows: 6, localized: true,
      admin: { initCollapsed: true, condition: (d: Partial<Doc>) => !d?.nhom || cho(v.name)(d) },
    })),
    ...(voiCheDo ? [{
      name: "che_do_mau", label: "Khi trang có mẫu cụm", type: "group",
      admin: { condition: (d: Partial<Doc>) => !d?.nhom || NHOM_GHI_DE.has(String(d.nhom)),
        description: "Khối của mẫu cụm và khối riêng của trang này kết hợp thế nào (từng vị trí)." },
      fields: [{ type: "row", fields: (["tren", "duoi", "cuoi"] as const).map((v): Field => ({
        name: v, label: { tren: "Phía trên", duoi: "Phía dưới", cuoi: "Cuối trang" }[v], type: "select", defaultValue: "thay",
        admin: { width: "33%" },
        options: [{ label: "Thay khối mẫu (nếu trang có khối)", value: "thay" }, { label: "Thêm sau khối mẫu", value: "them_sau" },
          { label: "Ẩn khối mẫu ở trang này", value: "an_mau" }],
      })) }],
    } as Field] : []),
  ],
});

/** ND-7 — tab "Chữ trên trang": hiện khi bảng chữ của URL (mac_dinh.chu, từ sổ trang) có khoá. */
export const tabChu = {
  label: "Chữ trên trang",
  admin: {
    condition: (d: Partial<Doc>) => Object.keys(bangCua(d?.mac_dinh)).length > 0,
    description: "Mọi đoạn chữ cố định của trang (nhãn, tiêu đề mục, nút, bảng…). Gõ chữ mới để thay; để trống = chữ gốc.",
  },
  fields: [{ name: "chu", label: "Chữ trên trang", type: "json", localized: true, admin: { components: { Field: "/components/ChuTrenTrang#ChuTrenTrang" } } } as Field],
};

/** ND-7 đợt 2 — tab "Hình trên trang": hiện khi bảng hình của URL (mac_dinh.hinh, từ sổ trang) có khoá. */
export const tabHinh = {
  label: "Hình trên trang",
  admin: {
    condition: (d: Partial<Doc>) => Object.keys(bangHinhCua(d?.mac_dinh)).length > 0,
    description: "Thay hình vẽ trong code (hình lớn trang chủ, biểu tượng mảng, ảnh chia sẻ của cụm…) bằng ảnh Thư viện ảnh. Bỏ chọn = hình gốc.",
  },
  fields: [{ name: "hinh", label: "Hình trên trang", type: "json", admin: { components: { Field: "/components/HinhTrenTrang#HinhTrenTrang" } } } as Field],
};

/** CTA-2 — tab "Lối đi tiếp": thẻ ưu tiên của riêng URL này cho khối cuối trang thiếu ô (đứng trước nhóm mảng của
 *  global "Lối đi tiếp cuối trang"). Trang pháp lý không có khối cuối → ẩn. */
export const tabLoiDi = {
  label: "Lối đi tiếp",
  admin: {
    condition: (d: Partial<Doc>) => d?.nhom !== "phap_ly",
    description: "Thẻ ưu tiên ở khối cuối trang của URL này (khi khối thiếu ô). Để trống = theo global \"Lối đi tiếp cuối trang\".",
  },
  fields: [{ name: "loi_di_tiep", label: "Thẻ ưu tiên", type: "array", maxRows: 6, labels: { singular: "Thẻ", plural: "Thẻ" },
    admin: { initCollapsed: true }, fields: truongTheLoiDi } as Field],
};

/** CMS-10 — thanh đầu màn sửa + cột "Trên web" ở danh sách (dùng chung với Mẫu cụm). */
export const TRUONG_THANH: Field[] = [
  { type: "ui", name: "thanh_sua", admin: { disableListColumn: true, components: { Field: "/components/ThanhSuaTrang#ThanhSuaTrang" } } },
  { type: "ui", name: "tinh_trang", label: "Trên web", admin: { condition: () => false, components: { Cell: "/components/TinhTrangTrang#OTinhTrang" } } },
];
/** CMS-10 — trang web thật ở chế độ nháp, cạnh form. Link ký giữ nguyên trong từng khung nửa giờ (lib/web.ts) nên tự lưu không làm khung tải lại. */
export const xemTrucTiep = (o: "duong" | "mau_duong"): NonNullable<NonNullable<CollectionConfig["admin"]>["livePreview"]> => ({
  openByDefault: true,
  breakpoints: [{ name: "dien_thoai", label: "Điện thoại", width: 390, height: 844 }, { name: "may_tinh", label: "Máy tính", width: 1280, height: 800 }],
  url: ({ data, locale }) => (typeof data?.[o] === "string" ? linkXemTrang(data[o] as string, locale?.code) : null),
});

export const NoiDungTrang: CollectionConfig = {
  slug: "noi-dung-trang",
  labels: { singular: "Trang website", plural: "Trang website" },
  admin: {
    group: "Giao diện website",
    useAsTitle: "ten",
    defaultColumns: ["ten", "tinh_trang", "duong", "nhom", "updatedAt"],
    listSearchableFields: ["ten", "duong"],
    description: "Mỗi URL của hieuban.com là một dòng (tự đồng bộ). Ô để trống = web hiện chữ đang có trong code. Trang kiến thức: dùng \"Mẫu cụm trang\", hoặc tạo ghi đè cho một URL.",
    hidden: ({ user }) => ["cong_tac_vien", "may_doc"].includes(String((user as { vai_tro?: string } | null)?.vai_tro)),
    // ND-6: mở web ở chế độ nháp (cookie phiên, chỉ trình duyệt này) → thấy bản đang soạn trước khi Xuất bản.
    preview: (doc, { locale }) => (typeof doc.duong === "string" && DUONG_TRONG_SITE.test(doc.duong) ? linkXemTrang(doc.duong, locale) : null),
    components: { edit: { PublishButton: "/components/NutXuatBan#NutXuatBan" }, beforeListTable: ["/components/TinhTrangTrang#TimToanSite", "/components/DongBoSoTrang#DongBoSoTrang"] },
    livePreview: xemTrucTiep("duong"),
    pagination: { defaultLimit: 50 },
  },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 0 }, // 0 = giữ mọi phiên bản (quyết định 8.3: pháp lý giữ bản cũ; tự lưu chỉ cập nhật một bản nháp)
  access: {
    read: ({ req }): boolean | Where => {
      if (laCongTacVien(req)) return false;
      return laNoiBo(req) ? true : { _status: { equals: "published" } };
    },
    create: ({ req, data }) => laChuBien(req) || (laNguoiViet(req) && !xuatBan(data)),
    // Biên tập viên: nháp, trừ nhóm pháp lý — điều kiện lọc ở DB (không sửa được tài liệu pháp lý dù đoán id).
    update: ({ req, data }): boolean | Where => {
      if (laChuBien(req)) return true;
      if (!laNguoiViet(req) || xuatBan(data)) return false;
      return { nhom: { not_equals: "phap_ly" } };
    },
    delete: ({ req }) => laChuBien(req),
    readVersions: ({ req }) => laNguoiViet(req),
  },
  hooks: {
    beforeValidate: [({ data }) => (data ? chuanHoaDuLieu(data) : data)],
    beforeChange: [giuHeThong, quyenMuc, ngayHieuLuc, xacNhanPhapLy, locChu, locHinh, boTrungGoc, kiemDinh],
    afterChange: [lamMoiTrang],
    afterDelete: [lamMoiKhiXoa],
  },
  endpoints: [
    ...cuaTinhTrang("noi-dung-trang", laNguoiViet),
    {
      // Nút "Đồng bộ ngay" trên danh sách: đọc sổ trang của web rồi đồng bộ (như job hằng ngày). Quản trị/Chủ biên.
      path: "/dong-bo", method: "post",
      handler: async (req) => {
        if (!laChuBien(req)) return Response.json({ loi: "Chỉ Quản trị hoặc Chủ biên." }, { status: 403 });
        const { dongBoSoTrang, laySoTrang } = await import("../lib/so-trang");
        try {
          return Response.json({ ok: true, ...(await dongBoSoTrang(req.payload, await laySoTrang())) });
        } catch (e) {
          return Response.json({ loi: (e as Error).message }, { status: 502 });
        }
      },
    },
  ],
  fields: [
    ...TRUONG_THANH,
    {
      name: "duong", label: "Đường dẫn", type: "text", required: true, unique: true, index: true,
      access: { update: () => false },
      admin: { position: "sidebar", description: "Do đồng bộ tạo. Chỉ nhập tay khi tạo ghi đè cho một trang kiến thức (vd /tu-vi/sao-o-cung/tu-vi-cung-menh)." },
      validate: (v: unknown) => (typeof v === "string" && DUONG_TRONG_SITE.test(v.trim())) || "Đường dẫn trong site, bắt đầu bằng /",
    },
    docChi({ name: "ten", label: "Tên trang", type: "text", admin: { readOnly: true, position: "sidebar" } }),
    docChi({ name: "nhom", label: "Nhóm", type: "select", options: NHOM_TRANG, index: true, admin: { readOnly: true, position: "sidebar" } }),
    docChi({ name: "mau", label: "Mẫu cụm", type: "relationship", relationTo: "mau-cum", admin: { readOnly: true, position: "sidebar",
      condition: (d) => NHOM_GHI_DE.has(String(d?.nhom)) } }),
    docChi({ name: "tren_web", label: "Còn trên web", type: "checkbox", defaultValue: true, index: true,
      admin: { readOnly: true, position: "sidebar", description: "Bỏ dấu = URL đã gỡ khỏi web (không tự xoá tài liệu)." } }),
    docChi({ name: "o", label: "Ô được sửa", type: "json", admin: { hidden: true } }),
    {
      type: "ui", name: "xem_kb", label: "Nội dung kho tri thức",
      admin: { condition: (d) => NHOM_GHI_DE.has(String(d?.nhom)) && d?.nhom !== "cong_cu_con", components: { Field: "/components/XemTruocKb#XemTruocKb" } },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Đầu trang", admin: { condition: cho("dau_trang") },
          fields: [
            { name: "h1", label: "Tiêu đề trang (H1)", type: "text", maxLength: 120, localized: true, admin: { components: { afterInput: ["/components/ChuGoc#ChuGoc"] } } },
            { name: "loi_dan", label: "Lời dẫn", type: "textarea", maxLength: 400, localized: true, admin: { components: { afterInput: ["/components/ChuGoc#ChuGoc"] } } },
            truongKieuChu,
          ],
        },
        {
          label: "SEO", admin: { condition: cho("seo") },
          fields: [
            { name: "tieu_de_seo", label: "Tiêu đề SEO", type: "text", maxLength: 70, localized: true,
              admin: { description: "≤ 70 ký tự (kể cả hậu tố thương hiệu).", components: { afterInput: ["/components/ChuGoc#ChuGoc"] } } },
            { name: "mo_ta_seo", label: "Mô tả SEO", type: "textarea", maxLength: 160, localized: true, admin: { description: "≤ 160 ký tự.", components: { afterInput: ["/components/ChuGoc#ChuGoc"] } } },
            { name: "anh_chia_se", label: "Ảnh chia sẻ (OG)", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "Giới thiệu & hỏi đáp", admin: { condition: cho("gioi_thieu"), description: "Phần \"Về công cụ\" cuối trang công cụ (Google + AI đọc được)." },
          fields: [
            { name: "doan", label: "Đoạn giới thiệu", type: "array", maxRows: 6, localized: true, labels: { singular: "Đoạn", plural: "Đoạn" },
              admin: { components: { beforeInput: ["/components/ChuGoc#ChuGocMang"] } },
              fields: [{ name: "chu", label: "Đoạn văn", type: "textarea", required: true, maxLength: 800 }] },
            { name: "hoi_dap", label: "Hỏi đáp (FAQPage)", type: "array", maxRows: 10, localized: true, labels: { singular: "Câu hỏi", plural: "Câu hỏi" },
              admin: { components: { beforeInput: ["/components/ChuGoc#ChuGocMang"] } },
              fields: [
                { name: "cau_hoi", label: "Câu hỏi", type: "text", required: true, maxLength: 160 },
                { name: "tra_loi", label: "Trả lời", type: "textarea", required: true, maxLength: 800 },
              ] },
            { name: "lien_ket", label: "Đọc thêm", type: "array", maxRows: 8, labels: { singular: "Liên kết", plural: "Liên kết" },
              admin: { components: { beforeInput: ["/components/ChuGoc#ChuGocMang"] } },
              fields: truongLienKet },
          ],
        },
        {
          label: "Mục văn bản", admin: { condition: cho("muc"), description: "Từng mục theo neo (#id). Neo đã có không đổi được." },
          fields: [
            {
              name: "loai_sua", label: "Lần lưu này là", type: "radio", defaultValue: "sua_chu",
              admin: { layout: "horizontal", condition: (d) => d?.nhom === "phap_ly",
                description: "Sửa chữ = chính tả, định dạng (giữ ngày hiệu lực). Thay đổi nội dung = bắt buộc ngày hiệu lực mới." },
              options: [{ label: "Sửa chữ", value: "sua_chu" }, { label: "Thay đổi nội dung", value: "thay_doi_noi_dung" }],
            },
            { name: "ngay_hieu_luc", label: "Ngày hiệu lực", type: "date",
              admin: { condition: (d) => d?.nhom === "phap_ly", date: { pickerAppearance: "dayOnly", displayFormat: "dd/MM/yyyy" } } },
            { name: "da_doi_chieu_phap_ly", label: "Tôi đã đối chiếu nội dung với thực tế xử lý dữ liệu / ý kiến pháp lý", type: "checkbox",
              admin: { condition: (d) => d?.nhom === "phap_ly",
                description: "Bắt buộc tích mỗi lần Xuất bản trang pháp lý (tự bỏ tích sau khi xuất bản, lần sau phải xác nhận lại)." } },
            {
              name: "muc", label: "Mục", type: "array", maxRows: 20, labels: { singular: "Mục", plural: "Mục" },
              admin: { initCollapsed: true, components: { beforeInput: ["/components/ChuGoc#ChuGocMang"] } },
              fields: [
                { name: "neo", label: "Neo (id, vd quyen)", type: "text", required: true, maxLength: 60 },
                { name: "tieu_de", label: "Tiêu đề mục (H2)", type: "text", required: true, maxLength: 120, localized: true },
                { name: "noi_dung", label: "Nội dung", type: "richText", localized: true,
                  editor: lexicalEditor({ features: ({ rootFeatures }) => [
                    ...rootFeatures.filter((f) => !["relationship", "heading", "link", "checklist", "blocks"].includes(f.key)),   // ảnh (upload) được phép — ND-4/5
                    HeadingFeature({ enabledHeadingSizes: ["h3", "h4"] }), LinkFeature({ enabledCollections: ["bai-viet"] }), FixedToolbarFeature(),
                  ] }) },
                { ...bocTruongHtml(
                  lexicalHTMLField({ htmlFieldName: "noi_dung_html", lexicalFieldName: "noi_dung", converters: boChuyenHtml }),
                  ({ req }) => (req?.locale === "en" ? "en" : "vi"),
                ), localized: true } as Field,
              ],
            },
          ],
        },
        tabChu,
        tabHinh,
        tabLoiDi,
        tabKhoi(choKhoi, true),
        {
          label: "Mặc định trong code",
          fields: [docChi({ name: "mac_dinh", label: "Chữ đang chạy trong code (chỉ đọc — chép ra để sửa)", type: "json", admin: { readOnly: true, components: { Field: "/components/DocChiJson#DocChiJson" } } })],
        },
      ],
    },
    { name: "ghi_chu_kiem_dinh", label: "Kiểm định", type: "textarea",
      access: { read: ({ req }) => laNguoiViet(req) },   // hook kiemDinh ghi đè mỗi lần lưu
      admin: { readOnly: true, position: "sidebar", description: "⛔ = chặn xuất bản · ⚠ = nên xem lại." } },
    { name: "nguoi_sua", label: "Người sửa cuối", type: "relationship", relationTo: "bien-tap-vien",
      access: { read: ({ req }) => laNguoiViet(req) }, admin: { readOnly: true, position: "sidebar" } },
    { name: "ghi_chu_noi_bo", label: "Ghi chú nội bộ", type: "textarea", maxLength: 1000,
      access: { read: ({ req }) => laNguoiViet(req) }, admin: { position: "sidebar" } },
  ],
};


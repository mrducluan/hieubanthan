// BLOG-6 — tạo bài khởi tạo thành BÀI NHÁP trong CMS (gọi từ migration `bai_khoi_tao`). Không xuất bản, không ký thẩm
// định: Chủ biên đọc, sửa, bấm Xuất bản. Đã có bài cùng slug (kể cả nháp) → bỏ qua, không ghi đè chữ biên tập.
// Ảnh: 4 PNG trong ./anh tải vào Thư viện ảnh (ảnh bìa + 3 ảnh chèn sau tiêu đề mục `vi_tri`). Kho ảnh lỗi → bài vẫn tạo,
// chỗ ảnh thành đoạn "[Ảnh chưa nhập …]" (kiểm định chặn xuất bản tới khi chèn lại) — như nhập bài NotFair.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Payload, PayloadRequest } from "payload";
import { DANH_DAU_ANH, htmlSangKhoi, type NutLexical } from "../lib/html-lexical";
import type { BaiKhoiTao } from "./bai";
import { kiemDinhBai } from "../kiem-dinh/kiem-dinh";
import { trungYDinh, type BaiSo } from "../lib/so-tu-khoa";
import { TEN_MANG_EN, veAnhBia, veAnhCauHoi, type MangAnh } from "../lib/anh-minh-hoa";
import { altAnh, chuThichAnh, veAnhDuLieu, veAnhSoDo } from "../lib/anh-bieu-do";

const THU_MUC = path.dirname(fileURLToPath(import.meta.url));
export const NGUON_ANH = "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (bài khởi tạo BLOG-6)";
export const GHI_CHU = "BLOG-6: bài khởi tạo do hệ thống soạn theo khuôn bài \"Thần số học là gì\". Chủ biên đọc kỹ, sửa giọng, "
  + "thêm trải nghiệm thật (Góc nhìn) rồi mới xuất bản. Nguồn có link: bấm thử trước khi xuất bản.";

/** Một lô bài khởi tạo: thư mục chứa *.json + anh/, nhãn nguồn ảnh (để down xoá đúng ảnh của lô) và ghi chú cho Chủ biên.
 *  Mặc định = lô BLOG-6 (thư mục này). KW-6T tuần 1–2 dùng thư mục con `kw6t/` (xem `LO_KW6T`). */
export type LoBai = { thuMuc: string; nguonAnh: string; ghiChu: string; nhan: string; xuatBan?: boolean;
  /** BLOG-HOP: bài không có ảnh bìa trong repo → vẽ ảnh bìa nền sáng (nhãn mảng theo ngôn ngữ, link + QR về đúng bài) lúc tạo. */
  veBia?: boolean;
  /** BLOG-HOP đợt 2: trước khi tự xuất bản, so ý định tìm kiếm với bài đã đăng cùng ngôn ngữ + sổ từ khoá (BV-1 `trungYDinh`) —
   *  trùng thì giữ nháp "Gửi duyệt" kèm lý do (bài RankYak / NotFair đăng sau lúc viết lô này không có trong repo). */
  kiemYDinh?: boolean };
export const LO_BLOG6: LoBai = { thuMuc: THU_MUC, nguonAnh: NGUON_ANH, ghiChu: GHI_CHU, nhan: "BLOG-6" };
export const LO_KW6T: LoBai = {
  thuMuc: path.join(THU_MUC, "kw6t"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (KW-6T tuần 1–2)",
  ghiChu: "KW-6T tuần 1–2: bài soạn theo khuôn trong docs/KE-HOACH-TU-KHOA-SEO-6-THANG.md mục 6, số liệu tuổi / năm 2027 "
    + "lấy từ engine (cùng hàm các trang /tuoi-xong-dat, /xem-tuoi-lam-nha, /xem-sao-han). Chủ dự án cho đăng ngay "
    + "(2026-11-11) khi bài qua kiểm định; Chủ biên vẫn đọc lại, thêm trải nghiệm thật (Góc nhìn) rồi bấm Xuất bản lại.",
  nhan: "KW-6T",
  // Chủ dự án (2026-11-11): "đưa lên website" → migration xuất bản luôn bài đủ ảnh và không lỗi chặn kiểm định.
  // Bài vẫn "Gửi duyệt" (máy đăng ≠ Chủ biên duyệt — như BLOG-10), chữ ký Ban biên tập, không ký thẩm định.
  xuatBan: true,
};

/** KW-6T tuần 3 (chủ dự án giao 2026-11-17: "viết bài tiếp theo plan SEO dựa trên engine kiến thức"): 4 bài tuần 3 của kế hoạch
 *  — 33 hay 6, thần số có đúng không, không biết giờ sinh, mua nhà cũ. Ảnh WebP vẽ bằng notfair/ve-anh.mjs, số liệu engine. */
export const LO_KW6T_T3: LoBai = {
  thuMuc: path.join(THU_MUC, "kw6t-tuan-3"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (KW-6T tuần 3)",
  ghiChu: "KW-6T tuần 3: bài soạn theo kế hoạch từ khoá 6 tháng (tuần 3), số liệu chạy bằng engine Hiểu Bản Thân ngày 17/11/2026 "
    + "(hai cách cộng Đường đời trên 25.933 ngày sinh, lá số 12 canh giờ, tên Nguyễn Minh Anh, dấu hiệu phong thuỷ trong KB). "
    + "Chủ dự án cho đăng ngay khi qua kiểm định; Chủ biên đọc lại, thêm trải nghiệm thật (Góc nhìn) rồi bấm Xuất bản lại.",
  nhan: "KW-6T tuần 3",
  xuatBan: true,
};

/** HD-TH (#353, chủ dự án giao em chọn hướng 25/11/2026): 12 tình huống hỏi đáp minh hoạ (trước nằm trong một tệp TS của
 *  web và tự lên sitemap) → BÀI NHÁP "Gửi duyệt", KHÔNG tự xuất bản. Đã sửa 5 lỗi dữ kiện soát được; Chủ biên đọc, gắn lá số
 *  mẫu do engine tính (bước tiếp theo, docs/RA-SOAT-PR-347-353.md), thêm ảnh rồi mới xuất bản. */
export const LO_HOI_DAP: LoBai = {
  thuMuc: path.join(THU_MUC, "hoi-dap-tinh-huong"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (tình huống hỏi đáp)",
  ghiChu: "HD-TH: tình huống minh hoạ tổng hợp (không phải chuyện người thật), chuyển từ PR #353. Đã sửa: Tử vi gọi đại hạn, "
    + "lưu nguyệt (không phải lưu niên 12 tháng), Sứ mệnh (không có chỉ số Biểu đạt), hướng vợ chồng tính cho từng người, "
    + "«hoà vi quý» là Luận Ngữ, tháng đại lợi chỉ là tập quán. Trước khi xuất bản: gắn một lá số mẫu do engine tính để bài có "
    + "dữ kiện riêng, thêm ảnh bìa, đọc lại giọng.",
  nhan: "HD-TH",
  xuatBan: false,
};

/** BLOG-EN ý 4 (chủ dự án giao 2026-12-11): 8 bài tiếng Anh đầu cho /en/blog — 4 mảng đã mở bản Anh + góc phong tục Việt.
 *  Số liệu lấy từ engine (Tết 6/2/2027, Lập xuân 4/2/2027, năm Đinh Mùi, mệnh quái ví dụ, Kim lâu, Tam tai, xông đất). NHÁP
 *  "Gửi duyệt", KHÔNG tự xuất bản (QTE-1b: người đọc tiếng Anh bản xứ duyệt trước); `ban_goc` nối bài Việt cùng chủ đề nếu có. */
export const LO_EN_DOT_1: LoBai = {
  thuMuc: path.join(THU_MUC, "en-dot-1"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (blog tiếng Anh đợt 1)",
  ghiChu: "BLOG-EN đợt 1: bài tiếng Anh do ban biên tập soạn, số liệu chạy bằng engine Hiểu Bản Thân ngày 11/12/2026. Trước khi "
    + "xuất bản: nhờ người đọc tiếng Anh bản xứ duyệt giọng văn, gắn ảnh bìa (bấm \"Chuẩn hoá\" để vẽ), kiểm lại link /en/….",
  nhan: "BLOG-EN",
  xuatBan: false,
};

/** BLOG-HOP đợt 1 (chủ dự án duyệt 2026-12-12): 4 bài số liệu, mỗi bài hai bản — Việt trước (để bản Anh nối `ban_goc`), Anh sau.
 *  Số liệu từ hộp dữ kiện `hop/*.json` do engine dựng (test khoá số trong bài ⊂ hộp). Tự xuất bản khi qua kiểm định. */
export const LO_HOP_VI: LoBai = {
  thuMuc: path.join(THU_MUC, "hop-dot-1-vi"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (BLOG-HOP đợt 1)",
  ghiChu: "BLOG-HOP đợt 1: bài số liệu viết từ hộp dữ kiện engine (cms/src/bai-khoi-tao/hop/, script engine/scripts/hop_du_kien_blog.py). "
    + "Chủ dự án duyệt đăng 12/12/2026. Chủ biên đọc lại, thêm Góc nhìn rồi bấm Xuất bản lại; số liệu đổi thì chạy lại script, không sửa tay.",
  nhan: "BLOG-HOP",
  xuatBan: true,
  veBia: true,
  kiemYDinh: true,
};
export const LO_HOP_EN: LoBai = { ...LO_HOP_VI, thuMuc: path.join(THU_MUC, "hop-dot-1-en"), nhan: "BLOG-HOP (en)" };

/** BLOG-HOP đợt 2 (chủ dự án duyệt 2026-12-12: "ưu tiên các trụ huyền học phương Tây trước") — chiêm tinh, thần số học,
 *  tarot, xem tướng, chỉ tay; mỗi chủ đề một hộp dữ kiện, hai bản Việt / Anh. Cùng luật lô đợt 1. */
export const LO_HOP2_VI: LoBai = {
  ...LO_HOP_VI,
  thuMuc: path.join(THU_MUC, "hop-dot-2-vi"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (BLOG-HOP đợt 2)",
  ghiChu: LO_HOP_VI.ghiChu.replace("đợt 1", "đợt 2 (trụ phương Tây)"),
  nhan: "BLOG-HOP đợt 2",
};
export const LO_HOP2_EN: LoBai = { ...LO_HOP2_VI, thuMuc: path.join(THU_MUC, "hop-dot-2-en"), nhan: "BLOG-HOP đợt 2 (en)" };
export const LO_HOP3_VI: LoBai = {
  ...LO_HOP_VI,
  thuMuc: path.join(THU_MUC, "hop-dot-3-vi"),
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (BLOG-HOP đợt 3)",
  ghiChu: LO_HOP_VI.ghiChu.replace("đợt 1", "đợt 3 (các mảng phương Đông)"),
  nhan: "BLOG-HOP đợt 3",
};
/** Bản Anh đợt 3: một agent đọc bản xứ tiếng Anh đã soát và duyệt chữ (chủ dự án giao 2026-12-14). */
export const LO_HOP3_EN: LoBai = {
  ...LO_HOP3_VI, thuMuc: path.join(THU_MUC, "hop-dot-3-en"), nhan: "BLOG-HOP đợt 3 (en)",
  ghiChu: `${LO_HOP3_VI.ghiChu} Chữ tiếng Anh đã qua một lượt soát của agent đọc bản xứ (28 chỗ sửa, duyệt cả 5 bài).`,
};

export function docBaiKhoiTao(lo: LoBai = LO_BLOG6): BaiKhoiTao[] {
  if (!existsSync(lo.thuMuc)) return [];
  return readdirSync(lo.thuMuc).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(path.join(lo.thuMuc, f), "utf8")) as BaiKhoiTao);
}

const chuCua = (n: NutLexical): string => {
  const con = (n as { children?: NutLexical[] }).children ?? [];
  return [(n as { text?: string }).text ?? "", ...con.map(chuCua)].join("");
};

const doanDanhDau = (chu: string): NutLexical => ({
  type: "paragraph", direction: "ltr", format: "", indent: 0, version: 1, textFormat: 0,
  children: [{ type: "text", text: chu, format: 0, detail: 0, mode: "normal", style: "", version: 1 }],
});

/** Chèn ảnh ngay sau tiêu đề (h2/h3) chứa `vi_tri`. id null = kho ảnh lỗi → đoạn đánh dấu đúng chỗ. */
export function chenAnh(khoi: NutLexical[], anh: { vi_tri: string; id: number | string | null; ten_tep: string; alt: string }[]) {
  const ra: NutLexical[] = [];
  for (const k of khoi) {
    ra.push(k);
    if (k.type !== "heading") continue;
    const chu = chuCua(k);
    for (const a of anh) {
      if (!a.vi_tri || a.vi_tri === "bia" || !chu.includes(a.vi_tri)) continue;
      ra.push(a.id == null
        ? doanDanhDau(`${DANH_DAU_ANH} — tải ảnh ${a.ten_tep} (alt: ${a.alt}) vào Thư viện ảnh rồi chèn thay đoạn này]`)
        : { type: "upload", relationTo: "media", value: a.id, fields: null, format: "", version: 3,
            id: Math.random().toString(16).slice(2, 14).padEnd(12, "0") });
    }
  }
  return { root: { type: "root", children: ra, direction: "ltr", format: "", indent: 0, version: 1 } };
}

async function taoAnh(payload: Payload, req: PayloadRequest | undefined, a: NonNullable<BaiKhoiTao["anh"]>[number], kho: { loi: boolean },
  lo: LoBai = LO_BLOG6) {
  const tep = path.join(lo.thuMuc, "anh", a.ten_tep);
  if (kho.loi || !existsSync(tep)) return null;
  try {
    const m = await payload.create({ collection: "media", req, filePath: tep, data: { alt: a.alt.slice(0, 160), nguon_anh: lo.nguonAnh } });
    return m.id;
  } catch (e) {
    kho.loi = true;   // lỗi kho (S3 / ổ đĩa) → bỏ ảnh cho cả lượt, chữ bài vẫn tạo
    payload.logger.warn(`${lo.nhan}: chưa tải được ảnh ${a.ten_tep} — ${(e as Error)?.message ?? e}`);
    return null;
  }
}

export async function taoBaiKhoiTao(payload: Payload, req?: PayloadRequest, lo: LoBai = LO_BLOG6): Promise<string[]> {
  const da: string[] = [];
  const kho = { loi: false };
  const daTai = new Map<string, number | string | null>();   // ảnh dùng chung nhiều bài (bảng tuổi) chỉ tải một lần
  for (const b of docBaiKhoiTao(lo)) {
    const co = await payload.find({ collection: "bai-viet", where: { slug: { equals: b.slug } }, draft: true, limit: 1, depth: 0, req });
    if (co.docs.length) { payload.logger.info(`${lo.nhan}: đã có bài ${b.slug} — bỏ qua`); continue; }
    const anh = [];
    for (const a of b.anh ?? []) {
      if (!daTai.has(a.ten_tep)) daTai.set(a.ten_tep, await taoAnh(payload, req, a, kho, lo));
      anh.push({ ...a, id: daTai.get(a.ten_tep) ?? null });
    }
    let bia = anh.find((a) => a.vi_tri === "bia")?.id ?? undefined;
    if (bia == null && lo.veBia) bia = (await veBia(payload, b, lo, kho)) ?? undefined;
    // BLOG-HOP đợt 2: ảnh trong bài như bài VI chuẩn hoá (biểu đồ số liệu + sơ đồ các phần + ảnh hỏi đáp), cả hai ngôn ngữ.
    if (lo.veBia && !b.anh?.length) anh.push(...await veAnhTrongBai(payload, b, lo, kho));
    // BLOG-EN: bài tiếng Anh nối bài Việt cùng chủ đề (hreflang) khi bài đó đã có — không có thì để trống, Chủ biên nối sau.
    const goc = b.ban_goc_slug ? (await payload.find({ collection: "bai-viet", where: { slug: { equals: b.ban_goc_slug } },
      limit: 1, depth: 0, req })).docs[0]?.id : undefined;
    const khoi = htmlSangKhoi(b.html).filter((k): k is NutLexical => k.type !== "__anh");
    const moi = await payload.create({
      collection: "bai-viet", req, draft: true, context: { boQuaLamMoi: true },
      data: {
        // Thiếu ảnh (đoạn "[Ảnh chưa nhập") thì kiểm định chặn "Gửi duyệt" → để "Đang viết" tới khi chèn ảnh.
        _status: "draft", trang_thai_duyet: anh.every((a) => a.id != null) ? "cho_duyet" : "dang_viet", ghi_chu_duyet: lo.ghiChu,
        tieu_de: b.tieu_de, slug: b.slug, mang: b.mang, loai_bai: b.loai_bai, ngon_ngu: b.ngon_ngu ?? "vi",
        ...(goc ? { ban_goc: goc } : {}),
        mo_ta_ngan: b.mo_ta_ngan, tra_loi_nhanh: b.tra_loi_nhanh,
        noi_dung: chenAnh(khoi, anh),
        hoi_dap: b.hoi_dap, nguon: b.nguon.map((n) => ({ ten: n.ten, ...(n.url ? { url: n.url } : {}) })),
        tu_khoa_chinh: b.tu_khoa_chinh, tu_khoa_phu: b.tu_khoa_phu, the: b.the,
        meta: { title: b.meta.title, description: b.meta.description, ...(bia ? { image: bia } : {}) },
        ...(bia ? { anh_bia: bia } : {}),
        ky_ten: "ban_bien_tap",
      } as never,
    });
    const trung = lo.xuatBan && lo.kiemYDinh ? await yDinhTrung(payload, req, b) : null;
    if (trung) {
      await payload.update({ collection: "bai-viet", id: moi.id, draft: true, overrideAccess: true, req, context: { boQuaLamMoi: true },
        data: { ghi_chu_duyet: `${lo.nhan}: chưa tự xuất bản — ${trung.ly_do}. Nên gộp vào ${trung.chu} hoặc đổi góc bài.\n${lo.ghiChu}`.slice(0, 2000) } as never });
      payload.logger.info(`${lo.nhan}: ${b.slug} — giữ nháp, trùng ý định ${trung.chu}`);
    } else if (lo.xuatBan) {
      const ly_do = await xuatBanNeuSach(payload, req, moi.id, anh.every((a) => a.id != null));
      payload.logger.info(`${lo.nhan}: ${b.slug} — ${ly_do ?? "đã xuất bản"}`);
    }
    da.push(b.slug);
  }
  return da;
}

/** Chữ thuần của một đoạn HTML (chỉ để làm nhãn ảnh): bỏ mọi thứ nằm giữa < và >, không để lại dấu < > nào. */
function chuThuan(html: string): string {
  let ra = "";
  let trongThe = false;
  for (const c of html) {
    if (c === "<") trongThe = true;
    else if (c === ">") trongThe = false;
    else if (!trongThe) ra += c;
  }
  return ra.trim();
}
const tieuDeH2 = (html: string) => [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => chuThuan(m[1]!));
const LA_HOI_DAP = /^(câu hỏi thường gặp|questions about|frequently asked|quick answers)/i;

/** BLOG-HOP đợt 2 (chủ dự án 2026-12-12: "image SEO chuẩn như bản VI, đồng bộ tiêu chí") — ba ảnh trong thân bài theo khuôn
 *  BLOG-11: biểu đồ số liệu engine (khi bài có `bieu_do`), sơ đồ các phần (≥ 3 H2), ảnh câu hỏi thường gặp (≥ 2 câu). Nhãn,
 *  alt, chú thích theo ngôn ngữ của bài; dải chân có link + QR về đúng bài. Lỗi kho → bỏ ảnh, chữ bài vẫn tạo. */
export async function veAnhTrongBai(payload: Payload, b: BaiKhoiTao, lo: LoBai, kho: { loi: boolean }) {
  const en = b.ngon_ngu === "en";
  const mang = b.mang as MangAnh;
  const duong = `${en ? "/en/blog" : "/blog"}/${b.slug}`;
  const h2 = tieuDeH2(b.html);
  const muc = h2.filter((t) => !LA_HOI_DAP.test(t));
  const hoi = b.hoi_dap.map((x) => x.cau_hoi);
  const viec: { ten: string; vi_tri: string; alt: string; chu_thich: string; ve: () => Promise<Buffer> }[] = [];
  if (b.bieu_do) {
    const d = b.bieu_do;
    viec.push({ ten: "so-lieu", vi_tri: d.vi_tri, alt: d.alt, chu_thich: d.chu_thich,
      ve: () => veAnhDuLieu({ tieuDe: d.tieu_de, phu: d.phu, cot: d.cot, nhanManh: d.nhan_manh, mang, duong, en, tenMang: b.nhan_bia }) });
  }
  if (muc.length >= 3) viec.push({ ten: "so-do", vi_tri: muc[0]!, alt: altAnh("so_do", { tieuDe: b.tieu_de, muc, mang, en }),
    chu_thich: chuThichAnh("so_do", { muc, en }), ve: () => veAnhSoDo({ tieuDe: b.tieu_de, muc, mang, duong, en, tenMang: b.nhan_bia }) });
  if (hoi.length >= 2 && h2.length) viec.push({ ten: "hoi-dap", vi_tri: h2[h2.length - 1]!,
    alt: altAnh("hoi_dap", { tieuDe: b.tieu_de, hoi, mang, en }), chu_thich: chuThichAnh("hoi_dap", { en }),
    ve: () => veAnhCauHoi({ tieuDe: b.tieu_de, hoi, mang, duong, en, tenMang: b.nhan_bia }) });
  const ra: { ten_tep: string; alt: string; vi_tri: string; hinh: string; id: number | string | null }[] = [];
  for (const v of viec) {
    if (kho.loi) break;
    try {
      const png = await v.ve();
      const m = await payload.create({ collection: "media", overrideAccess: true,
        file: { data: png, mimetype: "image/png", name: `${v.ten}-${b.slug.slice(0, 56)}.png`, size: png.length },
        data: { alt: v.alt.slice(0, 160), chu_thich: v.chu_thich.slice(0, 200), nguon_anh: lo.nguonAnh } });
      ra.push({ ten_tep: `${v.ten}-${b.slug}.png`, alt: v.alt, vi_tri: v.vi_tri, hinh: v.ten, id: m.id });
    } catch (e) {
      kho.loi = true;
      payload.logger.warn(`${lo.nhan}: chưa vẽ được ảnh ${v.ten} cho ${b.slug} — ${(e as Error)?.message ?? e}`);
    }
  }
  return ra;
}

/** Vẽ ảnh bìa nền sáng cho bài khởi tạo chưa có ảnh bìa (BLOG-HOP; dùng lại khuôn ảnh bìa BLOG-7). Nhãn mảng + alt theo
 *  ngôn ngữ của bài; dải chân có link + QR về đúng `/blog/<slug>` hoặc `/en/blog/<slug>`. Lỗi kho → null (bài vẫn tạo). */
export async function veBia(payload: Payload, b: Pick<BaiKhoiTao, "slug" | "tieu_de" | "mang" | "ngon_ngu" | "nhan_bia">, lo: LoBai,
  kho: { loi: boolean }): Promise<number | string | null> {
  if (kho.loi) return null;
  const en = b.ngon_ngu === "en";
  const mang = b.mang as MangAnh;
  try {
    const png = await veAnhBia({ tieuDe: b.tieu_de, mang, duong: `${en ? "/en/blog" : "/blog"}/${b.slug}`, ...(b.nhan_bia ? { nhan: b.nhan_bia } : en ? { nhan: TEN_MANG_EN[mang] } : {}) });
    const alt = en ? `${b.tieu_de} — cover image for a Hieuban article on ${b.nhan_bia ?? TEN_MANG_EN[mang]}`
      : `${b.tieu_de} — ảnh bìa bài viết của Hiểu Bản Thân`;
    // Không truyền `req`: ảnh tạo trong giao dịch riêng (lỗi kho không huỷ cả lượt migration).
    const m = await payload.create({ collection: "media", overrideAccess: true,
      file: { data: png, mimetype: "image/png", name: `bia-${b.slug.slice(0, 60)}.png`, size: png.length },
      data: { alt: alt.slice(0, 160), chu_thich: chuThichAnh("bia", { en }), nguon_anh: lo.nguonAnh } });
    return m.id;
  } catch (e) {
    kho.loi = true;
    payload.logger.warn(`${lo.nhan}: chưa vẽ được ảnh bìa ${b.slug} — ${(e as Error)?.message ?? e}`);
    return null;
  }
}

/** Đợt 0 (chủ dự án duyệt 2026-12-12): XUẤT BẢN các bài của lô đang là nháp chưa từng xuất bản. Bài thiếu ảnh bìa được vẽ
 *  ảnh bìa trước. Tiêu đề / tiêu đề SEO chỉ đổi khi bản nháp còn đúng chữ cũ (`doiTieuDe`: slug → [cũ, mới, meta cũ, meta mới])
 *  — Chủ biên đã sửa tay thì giữ. Bài Chủ biên đã đánh dấu "Cần sửa" không đụng. Trả danh sách slug đã xuất bản. */
export async function xuatBanLo(payload: Payload, req: PayloadRequest | undefined, lo: LoBai,
  doiTieuDe: Record<string, [string, string, string, string]> = {}): Promise<string[]> {
  const da: string[] = [];
  const kho = { loi: false };
  for (const b of docBaiKhoiTao(lo)) {
    const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: b.slug } }, draft: true, limit: 1, depth: 0,
      overrideAccess: true, req });
    const d = r.docs[0] as unknown as { id: number | string; _status?: string; publishedAt?: string | null; trang_thai_duyet?: string;
      tieu_de?: string; anh_bia?: unknown; meta?: { title?: string; image?: unknown } } | undefined;
    if (!d) { payload.logger.info(`${lo.nhan}: chưa có bài ${b.slug} — bỏ qua`); continue; }
    if (d._status === "published" || d.publishedAt || d.trang_thai_duyet === "can_sua") continue;
    const sua: Record<string, unknown> = {};
    const doi = doiTieuDe[b.slug];
    if (doi && d.tieu_de === doi[0]) sua.tieu_de = doi[1];
    const meta = { ...(d.meta ?? {}) };
    if (doi && meta.title === doi[2]) meta.title = doi[3];
    let bia = d.anh_bia ?? null;
    if (bia == null) bia = await veBia(payload, { ...b, tieu_de: String(sua.tieu_de ?? d.tieu_de ?? b.tieu_de) }, lo, kho);
    if (bia != null) { sua.anh_bia = bia; if (meta.image == null) meta.image = bia; }
    sua.meta = meta;
    sua.ghi_chu_duyet = [`${lo.nhan}: chủ dự án duyệt xuất bản ${new Date().toISOString().slice(0, 10)} (đợt 0 chiến lược blog VI ⇔ EN). `
      + "Chưa qua người đọc tiếng Anh bản xứ: nhờ người duyệt đọc lại, sửa xong bấm Xuất bản.",
      String((d as { ghi_chu_duyet?: string }).ghi_chu_duyet ?? "")].filter(Boolean).join("\n").slice(0, 2000);
    await payload.update({ collection: "bai-viet", id: d.id, draft: true, overrideAccess: true, req,
      context: { giuSlugGoc: true, boQuaLamMoi: true }, data: sua as never });
    const ly_do = await xuatBanNeuSach(payload, req, d.id, true);
    payload.logger.info(`${lo.nhan}: ${b.slug} — ${ly_do ?? "đã xuất bản"}`);
    if (!ly_do) da.push(b.slug);
  }
  return da;
}

/** Xuất bản bài vừa tạo khi đủ ảnh và kiểm định không có lỗi chặn. Trả lý do KHÔNG xuất bản (null = đã xuất bản). */
async function yDinhTrung(payload: Payload, req: PayloadRequest | undefined, b: BaiKhoiTao) {
  const ngon = b.ngon_ngu ?? "vi";
  const ds = (await payload.find({ collection: "bai-viet", overrideAccess: true, depth: 0, pagination: false, req,
    where: { and: [{ _status: { equals: "published" } }, { ngon_ngu: { equals: ngon } }] },
    select: { slug: true, tieu_de: true, tu_khoa_chinh: true } as never })).docs as unknown as BaiSo[];
  return trungYDinh({ slug: b.slug, tieu_de: b.tieu_de, tu_khoa_chinh: b.tu_khoa_chinh, ngon_ngu: ngon }, ds);
}

async function xuatBanNeuSach(payload: Payload, req: PayloadRequest | undefined, id: number | string, duAnh: boolean) {
  if (!duAnh) return "chưa xuất bản: kho ảnh lỗi, còn đoạn [Ảnh chưa nhập";
  const bai = await payload.findByID({ collection: "bai-viet", id, draft: true, depth: 0, overrideAccess: true, req });
  const kd = kiemDinhBai(bai as never);
  if (kd.loi_chan.length) return `chưa xuất bản: ${kd.loi_chan.map((m) => m.thong_diep).join(" · ")}`.slice(0, 300);
  await payload.update({ collection: "bai-viet", id, overrideAccess: true, req, context: { giuSlugGoc: true },
    data: { _status: "published" } as never });
  return null;
}

/** BLOG-HOP đợt 2 (chủ dự án 2026-12-12: ảnh bài EN chuẩn như bản VI, đồng bộ tiêu chí) — bổ sung ảnh trong thân bài cho bài
 *  của lô ĐÃ đăng mà chưa có ảnh nào trong thân (biểu đồ số liệu khi có `bieu_do`, sơ đồ các phần, ảnh hỏi đáp). Bài tiếng Anh
 *  vẽ lại ảnh bìa của lô (dải chân cũ ghi chữ Việt "Quét để đọc bài"). Chỉ đụng bài mà bản mới nhất là bản đã xuất bản (Chủ
 *  biên đang sửa nháp thì bỏ qua). Trả slug đã bổ sung. Lỗi kho ảnh → dừng lô, không đổi bài. */
export async function boSungAnhLo(payload: Payload, req: PayloadRequest | undefined, lo: LoBai): Promise<string[]> {
  const da: string[] = [];
  const kho = { loi: false };
  for (const b of docBaiKhoiTao(lo)) {
    if (kho.loi) break;
    const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: b.slug } }, draft: true, limit: 1, depth: 0,
      overrideAccess: true, req });
    const d = r.docs[0] as unknown as { id: number | string; _status?: string; anh_bia?: number | string | null; ghi_chu_duyet?: string;
      meta?: Record<string, unknown>; noi_dung?: { root?: { children?: NutLexical[] } } } | undefined;
    if (!d || d._status !== "published") continue;
    const khoi = d.noi_dung?.root?.children ?? [];
    if (JSON.stringify(khoi).includes('"type":"upload"')) continue;
    const anh = await veAnhTrongBai(payload, b, lo, kho);
    if (!anh.length || kho.loi) continue;
    const sua: Record<string, unknown> = { noi_dung: chenAnh(khoi, anh) };
    if (b.ngon_ngu === "en" && d.anh_bia != null) {
      const cu = await payload.findByID({ collection: "media", id: d.anh_bia, depth: 0, overrideAccess: true }).catch(() => null) as { nguon_anh?: string } | null;
      if (cu?.nguon_anh === lo.nguonAnh) {
        const bia = await veBia(payload, b, lo, kho);
        if (bia != null) { sua.anh_bia = bia; sua.meta = { ...(d.meta ?? {}), image: bia }; }
      }
    }
    sua.ghi_chu_duyet = [`${lo.nhan}: bổ sung ${anh.length} ảnh trong bài (biểu đồ / sơ đồ / hỏi đáp) ${new Date().toISOString().slice(0, 10)} — BLOG-HOP đợt 2.`,
      d.ghi_chu_duyet ?? ""].filter(Boolean).join("\n").slice(0, 2000);
    await payload.update({ collection: "bai-viet", id: d.id, overrideAccess: true, req, context: { giuSlugGoc: true },
      data: { ...sua, _status: "published" } as never });
    da.push(b.slug);
  }
  return da;
}

/** Down: xoá bài khởi tạo CHƯA từng xuất bản (Chủ biên đã đăng thì giữ) + ảnh do BLOG-6 tải lên không còn bài nào dùng. */
export async function xoaBaiKhoiTao(payload: Payload, req?: PayloadRequest, lo: LoBai = LO_BLOG6): Promise<void> {
  for (const b of docBaiKhoiTao(lo)) {
    const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: b.slug } }, draft: true, limit: 1, depth: 0, req });
    const d = r.docs[0] as { id: number | string; _status?: string; publishedAt?: string | null } | undefined;
    // Lô tự xuất bản (KW-6T): xoá cả bài đã đăng, trừ bài Chủ biên đã duyệt ("Đã duyệt" = có công biên tập).
    const xoa = d && (lo.xuatBan ? (d as { trang_thai_duyet?: string }).trang_thai_duyet !== "da_duyet" : d._status !== "published" && !d.publishedAt);
    if (d && xoa) await payload.delete({ collection: "bai-viet", id: d.id, req, context: { boQuaLamMoi: true } });
  }
  const conBai = await payload.count({ collection: "bai-viet", where: { slug: { in: docBaiKhoiTao(lo).map((b) => b.slug) } }, req });
  if (conBai.totalDocs === 0) await payload.delete({ collection: "media", where: { nguon_anh: { equals: lo.nguonAnh } }, req });
}

/** 2026-10-26 (chủ dự án: "bổ sung link web, QR code web cho hình ảnh bài viết"): 12 ảnh trong repo đã gắn link + QR về đúng
 *  bài. Bài khởi tạo đã nhập trước đó → thay TỆP của ảnh cũ trong Thư viện ảnh (giữ nguyên id, bài không phải sửa). Tìm theo
 *  nguồn ảnh BLOG-6 + tên tệp (Payload đổi đuôi sang .webp, có thể thêm hậu tố "-1" khi trùng tên).
 *  KHÔNG truyền `req` vào lệnh thay (như notfair.ts / chuan-hoa-notfair.ts): mỗi ảnh một giao dịch riêng — plugin kho ảnh tải
 *  tệp mới rồi XOÁ tệp cũ ngay, nên nếu dùng chung giao dịch migration, một ảnh sau lỗi kho sẽ rollback DB của các ảnh đã thay
 *  trước trong khi tệp cũ đã bị xoá → ảnh hỏng. Ảnh lỗi chỉ ghi log, ảnh khác vẫn thay. Trả {thay, loi}. */
export async function capNhatAnhKhoiTao(payload: Payload, req?: PayloadRequest): Promise<{ thay: number; loi: number }> {
  const kq = { thay: 0, loi: 0 };
  for (const b of docBaiKhoiTao()) {
    for (const a of b.anh ?? []) {
      const tep = path.join(THU_MUC, "anh", a.ten_tep);
      if (!existsSync(tep)) continue;
      const goc = a.ten_tep.replace(/\.png$/, "");
      const r = await payload.find({ collection: "media", req, depth: 0, limit: 5, overrideAccess: true,
        where: { and: [{ nguon_anh: { equals: NGUON_ANH } }, { filename: { like: goc } }] } });
      for (const m of r.docs) {
        if (!new RegExp(`^${goc}(-\\d+)?\\.[a-z]+$`).test(String(m.filename ?? ""))) continue;   // Media đổi sang .webp
        try {
          await payload.update({ collection: "media", id: m.id, overrideAccess: true, filePath: tep, data: {} });
          kq.thay++;
        } catch (e) {
          kq.loi++;
          payload.logger.warn(`Ảnh QR bài khởi tạo: chưa thay ${a.ten_tep} — ${(e as Error)?.message ?? e} (ảnh cũ giữ nguyên)`);
        }
      }
    }
  }
  return kq;
}

// CMS-10 — "Dán một câu thấy trên web → sửa ở đâu?" cho TOÀN site: trang website, mẫu cụm, chữ dùng chung, menu, chân trang, banner,
// bài viết, trang sự kiện. Chỉ đọc, so chuỗi tất định (lib/o-chu.ts), không AI, không gửi câu đi đâu. Kèm bảng tình trạng cho danh sách.
import type { GlobalSlug, Payload, PayloadRequest } from "payload";
import { MENU_MAC_DINH } from "../globals/DieuHuong";
import { MENU_DAU_MAC_DINH } from "../globals/MenuDauTrang";
import { duongTuLink } from "./o-chu.ts";
import { regexMau } from "./so-trang";
import { webUrl } from "./web";
import { daSua, demO, diemKhop, dsOChu, thayDoi, timCau } from "./o-chu";
import { chuTrongKhoi } from "./noi-dung-trang";

export type NoiSua = { noi: string; o: string; chu: string; mo: string; diem: number; khongSua?: string };
type Dong = Record<string, unknown> & { id: number | string };
type Loc = "vi" | "en";

const tatCa = async (payload: Payload, collection: "noi-dung-trang" | "mau-cum", draft: boolean, locale: Loc, req?: PayloadRequest) =>
  (await payload.find({ collection, limit: 0, pagination: false, depth: 0, draft, locale, fallbackLocale: false, overrideAccess: true, req })).docs as unknown as Dong[];

const CHUNG: { slug: GlobalSlug; ten: string; macDinh?: unknown }[] = [
  { slug: "menu-dau-trang", ten: "Menu đầu trang", macDinh: MENU_DAU_MAC_DINH }, { slug: "dieu-huong", ten: "Điều hướng chân trang", macDinh: MENU_MAC_DINH },
  { slug: "trang-chu", ten: "Trang chủ & banner" }, { slug: "loi-di-tiep", ten: "Lối đi tiếp cuối trang" }, { slug: "ke-mua", ten: "Kệ theo mùa" },
];
const cat = (s: string) => (s.length > 140 ? `${s.slice(0, 137)}…` : s);

export async function timToanSite(payload: Payload, cau: string[], locale: Loc, req?: PayloadRequest): Promise<NoiSua[]> {
  const ds = cau.map((c) => c.trim().slice(0, 400)).filter((c) => c.length > 1).slice(0, 5);
  if (!ds.length) return [];
  const ra: NoiSua[] = [];
  const [trang, mau, chung] = await Promise.all([tatCa(payload, "noi-dung-trang", true, locale, req), tatCa(payload, "mau-cum", true, locale, req),
    payload.findGlobal({ slug: "chu-chung", depth: 0, locale, fallbackLocale: false, overrideAccess: true, req })]);
  const them = (kieu: string, d: Dong, ten: string, mo: string) => {
    for (const k of timCau(dsOChu(d, locale), ds, 3)) ra.push({ noi: `${kieu}${ten}`, o: k.o.nhan, chu: cat((k.o.nay.length ? k.o.nay : k.o.goc).join(" · ")), diem: k.diem,
      mo: `${mo}?o=${encodeURIComponent(k.o.o)}`, ...(k.o.khongSua ? { khongSua: k.o.khongSua } : {}) });
  };
  for (const d of trang) if (d.tren_web !== false) them("", d, `${d.ten ?? ""} (${d.duong})`, `/admin/collections/noi-dung-trang/${d.id}`);
  for (const d of mau) if (d.tren_web !== false) them("Cả cụm ", d, `${d.ten ?? ""}`, `/admin/collections/mau-cum/${d.id}`);
  them("", chung as unknown as Dong, "Chữ dùng chung", "/admin/globals/chu-chung");

  await Promise.all(CHUNG.map(async (g) => {
    const d = await payload.findGlobal({ slug: g.slug, depth: 0, locale, overrideAccess: true, req });
    let tot = 0, chu = "";
    for (const s of [...chuTrongKhoi(d), ...(locale === "vi" ? chuTrongKhoi(g.macDinh) : [])]) ds.forEach((c, b) => {
      const k = diemKhop(c, s), p = b === 0 || k >= 90 ? k - b * 4 : 0; if (p > tot) { tot = p; chu = s; } });
    if (tot > 0) ra.push({ noi: g.ten, o: "", chu: cat(chu), diem: tot, mo: `/admin/globals/${g.slug}` });
  }));

  // Bài viết / trang sự kiện: tìm theo tiêu đề + sapo (thân bài dài, trang bài đã có nút Sửa riêng).
  const cauDai = ds.find((c) => c.length >= 6);
  if (cauDai) {
    const [bai, sk] = await Promise.all([
      payload.find({ collection: "bai-viet", limit: 5, depth: 0, draft: true, overrideAccess: true, req, select: { tieu_de: true, mo_ta_ngan: true },
        where: { or: [{ tieu_de: { like: cauDai } }, { mo_ta_ngan: { like: cauDai } }] } }),
      payload.find({ collection: "trang-dich", limit: 5, depth: 0, draft: true, overrideAccess: true, req, where: { tieu_de: { like: cauDai } } }),
    ]);
    for (const b of bai.docs) ra.push({ noi: "Bài viết", o: "", chu: cat(String(b.tieu_de ?? "")), diem: 60, mo: `/admin/collections/bai-viet/${b.id}` });
    for (const b of sk.docs as { id: number | string; tieu_de?: unknown }[]) ra.push({ noi: "Trang sự kiện", o: "", chu: cat(String(b.tieu_de ?? "")), diem: 60, mo: `/admin/collections/trang-dich/${b.id}` });
  }
  return ra.sort((a, b) => b.diem - a.diem).slice(0, 12);
}

export type TinhTrang = { tong: number; /** ô CMS đang chạy trên web */ chay: number; /** thay đổi chưa xuất bản */ nhap: number };
/** Tình trạng THẬT của mọi trang cho cột danh sách: `_status` của Payload nói về bản nháp, không nói web đang chạy gì. */
export async function tinhTrang(payload: Payload, collection: "noi-dung-trang" | "mau-cum", locale: Loc, req?: PayloadRequest): Promise<Record<string, TinhTrang>> {
  const [chinh, nhap] = await Promise.all([tatCa(payload, collection, false, locale, req), tatCa(payload, collection, true, locale, req)]);
  const dang = new Map(chinh.filter((d) => d._status === "published").map((d) => [String(d.id), dsOChu(d, locale)]));
  return Object.fromEntries(nhap.map((d) => {
    const o = dsOChu(d, locale), c = dang.get(String(d.id)) ?? null;
    return [String(d.id), { tong: demO(o), chay: (c ?? []).filter(daSua).length, nhap: thayDoi(o, c).length }];
  }));
}

export type KetQuaMo = { mo?: string; ten?: string; duong?: string; mau?: { ten: string; mo: string }; loi?: string };
/** Dán link một trang → nơi sửa trang đó: tài liệu đã có, bài viết, hoặc mẫu cụm (kèm khả năng tạo bản sửa riêng cho URL). */
export async function moTheoLink(req: PayloadRequest, link: string, tao: boolean): Promise<KetQuaMo> {
  const duong = duongTuLink(link, webUrl());
  if (!duong) return { loi: "Link này không thuộc hieuban.com." };
  if (duong === "/en" || duong.startsWith("/en/")) return { loi: "Trang tiếng Anh sửa chung chỗ với trang tiếng Việt: dán link bản Việt, rồi chọn English ở góc trên." };
  const { payload } = req;
  const slug = /^\/blog\/([a-z0-9-]+)$/.exec(duong)?.[1];
  if (slug) {
    const b = (await payload.find({ collection: "bai-viet", limit: 1, depth: 0, draft: true, overrideAccess: true, req, where: { slug: { equals: slug } }, select: { tieu_de: true } })).docs[0];
    return b ? { mo: `/admin/collections/bai-viet/${b.id}`, ten: String(b.tieu_de ?? slug), duong } : { loi: `Không có bài viết nào ở ${duong}.` };
  }
  const co = (await payload.find({ collection: "noi-dung-trang", limit: 1, depth: 0, draft: true, overrideAccess: true, req, where: { duong: { equals: duong } } })).docs[0] as unknown as Dong | undefined;
  if (co) return { mo: `/admin/collections/noi-dung-trang/${co.id}`, ten: String(co.ten ?? duong), duong };
  const mau = (await tatCa(payload, "mau-cum", true, "vi", req)).find((m) => m.tren_web !== false && regexMau(String(m.mau_duong)).test(duong));
  if (!mau) return { loi: `CMS chưa quản lý trang ${duong}. Trang mới thêm trên web thì bấm "Đồng bộ ngay" rồi thử lại.` };
  if (!tao) return { duong, mau: { ten: String(mau.ten), mo: `/admin/collections/mau-cum/${mau.id}` } };
  // Qua đúng quyền + hook của người đang đăng nhập (kiểm mẫu, trang có thật trên web, chưa trùng).
  const d = await payload.create({ collection: "noi-dung-trang", draft: true, overrideAccess: false, user: req.user, req, data: { duong, _status: "draft" } as never });
  return { mo: `/admin/collections/noi-dung-trang/${d.id}`, ten: duong, duong };
}

const loc = (v: unknown): Loc => (v === "en" ? "en" : "vi");
/** GET /tinh-trang + POST /tim-cau — gắn vào collection; chỉ ban biên tập. */
export const cuaTinhTrang = (collection: "noi-dung-trang" | "mau-cum", laNguoiViet: (r: PayloadRequest) => boolean) => [
  { path: "/tinh-trang", method: "get" as const, handler: async (req: PayloadRequest) => {
    if (!laNguoiViet(req)) return Response.json({ loi: "Cần đăng nhập ban biên tập." }, { status: 403 });
    return Response.json(await tinhTrang(req.payload, collection, loc(req.searchParams?.get("locale") ?? req.locale), req), { headers: { "cache-control": "no-store" } });
  } },
  { path: "/tim-cau", method: "post" as const, handler: async (req: PayloadRequest) => {
    if (!laNguoiViet(req)) return Response.json({ loi: "Cần đăng nhập ban biên tập." }, { status: 403 });
    const b = (await req.json?.().catch(() => null)) as { cau?: unknown; locale?: unknown } | null;
    const cau = (Array.isArray(b?.cau) ? b.cau : [b?.cau]).filter((x): x is string => typeof x === "string");
    return Response.json({ ds: await timToanSite(req.payload, cau, loc(b?.locale), req) });
  } },
  { path: "/mo-link", method: "post" as const, handler: async (req: PayloadRequest) => {
    if (!laNguoiViet(req)) return Response.json({ loi: "Cần đăng nhập ban biên tập." }, { status: 403 });
    const b = (await req.json?.().catch(() => null)) as { link?: unknown; tao?: unknown } | null;
    try { return Response.json(await moTheoLink(req, String(b?.link ?? ""), b?.tao === true)); }
    catch (e) { return Response.json({ loi: (e as Error).message }, { status: 400 }); }
  } },
];

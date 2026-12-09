// QTE-1b — kiểm thử tích hợp localization (vi mặc định, en) trên Postgres THẬT sau `payload migrate`:
//   · global giao diện + Trang website + Mẫu cụm: ghi / đọc riêng từng locale, bản Việt không đổi khi ghi bản Anh,
//     đọc KHÔNG nêu locale = bản Việt (đúng cách web đang gọi);
//   · Bài viết / Chuyên mục: mỗi ngôn ngữ một tài liệu (`ngon_ngu`, mặc định vi), slug duy nhất theo (ngon_ngu, slug);
//   · lượt đọc của web không nêu ngôn ngữ không bao giờ lẫn bài / chuyên mục tiếng Anh.
// Chạy: DATABASE_URI=postgres://…/cms_test npm run test:tich-hop   (chạy sau tests/tich-hop.ts; tự dọn dữ liệu nó tạo)
import assert from "node:assert/strict";
import { getPayload, type Payload, type PayloadRequest } from "payload";
import config from "../src/payload.config";
import { locNgonNguWeb } from "../src/access";
import { dongBoSoTrang, kiemSoTrang } from "../src/lib/so-trang";

const chu = (text: string) => ({ type: "text", text, format: 0, detail: 0, mode: "normal", style: "", version: 1 });
const doan = (...children: unknown[]) =>
  ({ type: "paragraph", children, direction: "ltr", format: "", indent: 0, textFormat: 0, textStyle: "", version: 1 });
const h = (tag: string, text: string) => ({ type: "heading", tag, children: [chu(text)], direction: "ltr", format: "", indent: 0, version: 1 });
const goc = (...children: unknown[]) => ({ root: { type: "root", children, direction: "ltr", format: "", indent: 0, version: 1 } });
const tu = (n: number) => Array.from({ length: n }, (_, i) => `chữ${i % 7}`).join(" ");
const tuRieng = (khoa: string, n: number) => Array.from({ length: n }, (_, i) => `${khoa.replace(/\W/g, "")}${i}`).join(" ");

let dat = 0;
async function ca(ten: string, f: () => Promise<void>) {
  try { await f(); dat++; console.log(`  ✓ ${ten}`); }
  catch (e) { console.error(`  ✕ ${ten}\n`, e); process.exitCode = 1; }
}

const payload: Payload = await getPayload({ config });
const dau = `nn${Date.now().toString(36)}`;
type Tao = { collection: "bai-viet" | "chuyen-muc" | "bien-tap-vien" | "noi-dung-trang" | "mau-cum"; id: number | string };
const tao: Tao[] = [];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Moi = any;

const cb = await payload.create({
  collection: "bien-tap-vien", overrideAccess: true,
  data: { email: `${dau}@vidu.vn`, password: "mat-khau-du-dai-123", ten_hien_thi: "Chủ biên thử", vai_tro: "chu_bien" } as never,
});
tao.push({ collection: "bien-tap-vien", id: cb.id });
const user = { ...cb, collection: "bien-tap-vien" } as never;

const baiViet = (slug: string) => ({
  tieu_de: `Số chủ đạo 7 là gì ${slug}`, slug, mang: "than_so", tu_khoa_chinh: "số chủ đạo 7",
  tra_loi_nhanh: "Số chủ đạo 7 là con số của sự tìm hiểu. " + tu(40),
  mo_ta_ngan: "Mô tả ngắn của bài.",
  noi_dung: goc(doan(chu("Số chủ đạo 7 là con số của người thích tìm hiểu.")), h("h2", "Số chủ đạo 7 là gì?"), doan(chu(tuRieng(slug, 480)))),
  hoi_dap: [{ cau_hoi: "Số 7 hợp nghề gì?", tra_loi: "Nghiên cứu." }, { cau_hoi: "Có đổi được không?", tra_loi: "Không đổi." }],
  nguon: [{ ten: "Thần số học Pythagoras hiện đại" }],
  meta: { title: "Số chủ đạo 7 là gì? Ý nghĩa và cách hiểu", description: "Mô tả SEO của bài viết về số chủ đạo, đủ dài để qua kiểm định độ dài tối thiểu bảy mươi ký tự nhé." },
});

// ---------- Bài viết / Chuyên mục: mỗi ngôn ngữ một tài liệu ----------
await ca("bài tạo KHÔNG nêu ngôn ngữ (như máy nhập RankYak / NotFair) mặc định là vi", async () => {
  const b = await payload.create({ collection: "bai-viet", overrideAccess: true, draft: true, data: { tieu_de: `Bài ${dau}`, slug: `${dau}-mac-dinh` } as never }) as Moi;
  tao.push({ collection: "bai-viet", id: b.id });
  assert.equal(b.ngon_ngu, "vi");
  const c = await payload.create({ collection: "chuyen-muc", overrideAccess: true, data: { ten: `Mục ${dau}`, slug: `${dau}-muc` } as never }) as Moi;
  tao.push({ collection: "chuyen-muc", id: c.id });
  assert.equal(c.ngon_ngu, "vi");
});

let idVi: number, idEn: number;
await ca("cùng slug: vi + en được, trùng trong một ngôn ngữ bị chặn", async () => {
  const slug = `${dau}-cung-slug`;
  const vi = await payload.create({ collection: "bai-viet", user, overrideAccess: false, data: { ...baiViet(slug), _status: "published" } as never }) as Moi;
  tao.push({ collection: "bai-viet", id: vi.id }); idVi = vi.id;
  assert.equal(vi.ngon_ngu, "vi"); assert.equal(vi._status, "published");
  const en = await payload.create({ collection: "bai-viet", overrideAccess: true, draft: true,
    data: { tieu_de: "Life Path 7 guide", slug, ngon_ngu: "en", ban_goc: vi.id } as never }) as Moi;
  tao.push({ collection: "bai-viet", id: en.id }); idEn = en.id;
  assert.equal(en.ngon_ngu, "en"); assert.equal(en.slug, slug);
  assert.equal(typeof en.ban_goc === "object" ? en.ban_goc.id : en.ban_goc, vi.id);
  await assert.rejects(payload.create({ collection: "bai-viet", overrideAccess: true, draft: true, data: { tieu_de: "Trùng", slug, ngon_ngu: "en" } as never }));
  await assert.rejects(payload.create({ collection: "bai-viet", overrideAccess: true, draft: true, data: { tieu_de: "Trùng", slug } as never }));
  // bài Việt không có ô nào theo locale: đọc locale nào cũng ra cùng chữ
  for (const locale of ["vi", "en"] as const) {
    const d = await payload.findByID({ collection: "bai-viet", id: vi.id, overrideAccess: true, locale, depth: 0 }) as Moi;
    assert.equal(d.tieu_de, vi.tieu_de); assert.equal(d.meta.title, vi.meta.title); assert.ok(d.noi_dung_html.includes("<h2"));
  }
});

await ca("chuyên mục: cùng slug vi + en được, trùng trong một ngôn ngữ bị chặn", async () => {
  const slug = `${dau}-cm`;
  const vi = await payload.create({ collection: "chuyen-muc", overrideAccess: true, data: { ten: `Thần số ${dau}`, slug } as never }) as Moi;
  tao.push({ collection: "chuyen-muc", id: vi.id });
  const en = await payload.create({ collection: "chuyen-muc", overrideAccess: true, data: { ten: `Numerology ${dau}`, slug, ngon_ngu: "en", ban_goc: vi.id } as never }) as Moi;
  tao.push({ collection: "chuyen-muc", id: en.id });
  assert.equal(en.ngon_ngu, "en");
  await assert.rejects(payload.create({ collection: "chuyen-muc", overrideAccess: true, data: { ten: "Trùng", slug, ngon_ngu: "en" } as never }));
});

await ca("lượt đọc của web không nêu ngôn ngữ → chỉ bản Việt; nêu ngon_ngu = en hoặc locale en → thấy bản Anh", async () => {
  const req = (them: Record<string, unknown>) => ({ user: null, payloadAPI: "REST", headers: new Headers(), ...them }) as unknown as PayloadRequest;
  assert.deepEqual(locNgonNguWeb(req({})), { ngon_ngu: { not_equals: "en" } });
  assert.deepEqual(locNgonNguWeb(req({ query: { where: { slug: { equals: "x" } } } })), { ngon_ngu: { not_equals: "en" } });
  assert.equal(locNgonNguWeb(req({ query: { where: { ngon_ngu: { equals: "en" } } } })), null);
  assert.equal(locNgonNguWeb(req({ query: { where: { and: [{ slug: { equals: "x" } }, { ngon_ngu: { not_equals: "en" } }] } } })), null);
  assert.equal(locNgonNguWeb(req({ locale: "en" })), null);
  assert.equal(locNgonNguWeb(req({ user: { ...cb, collection: "bien-tap-vien" }, payloadAPI: "local" })), null);   // ban biên tập thấy hết

  // khách (không đăng nhập) qua đúng lớp phân quyền của REST
  const cmKhach = await payload.find({ collection: "chuyen-muc", overrideAccess: false, where: { slug: { equals: `${dau}-cm` } }, depth: 0 });
  assert.equal(cmKhach.totalDocs, 1); assert.equal((cmKhach.docs[0] as Moi).ngon_ngu, "vi");
  const cmEn = await payload.find({ collection: "chuyen-muc", overrideAccess: false, depth: 0,
    where: { and: [{ slug: { equals: `${dau}-cm` } }, { ngon_ngu: { equals: "en" } }] },
    req: { query: { where: { ngon_ngu: { equals: "en" } } } } as never });
  assert.equal(cmEn.totalDocs, 1); assert.equal((cmEn.docs[0] as Moi).ngon_ngu, "en");

  // bài tiếng Anh ĐÃ XUẤT BẢN (đặt thẳng trạng thái, bỏ qua kiểm định) vẫn không lẫn vào truy vấn theo slug của web
  await payload.db.updateOne({ collection: "bai-viet", id: idEn, data: { _status: "published" } as never });
  const theoSlug = await payload.find({ collection: "bai-viet", overrideAccess: false, where: { slug: { equals: `${dau}-cung-slug` } }, depth: 0 });
  assert.deepEqual(theoSlug.docs.map((d) => d.id), [idVi]);
  const tatCa = await payload.find({ collection: "bai-viet", overrideAccess: false, depth: 0, limit: 500, pagination: false });
  assert.ok(tatCa.docs.every((d) => (d as Moi).ngon_ngu !== "en"));
  const en = await payload.find({ collection: "bai-viet", overrideAccess: false, depth: 0, where: { ngon_ngu: { equals: "en" } },
    req: { query: { where: { ngon_ngu: { equals: "en" } } } } as never });
  assert.ok(en.docs.some((d) => d.id === idEn));
  await assert.rejects(payload.findByID({ collection: "bai-viet", id: idEn, overrideAccess: false, depth: 0 }));
  await payload.db.updateOne({ collection: "bai-viet", id: idEn, data: { _status: "draft" } as never });
});

// ---------- Trang website + Mẫu cụm ----------
const so = kiemSoTrang({
  trang: [{ duong: `/thu/${dau}`, nhom: "cong_cu", ten: `Trang ${dau}`, o: ["seo", "dau_trang", "gioi_thieu", "khoi_tren", "khoi_duoi", "khoi_cuoi", "muc"],
    mac_dinh: { chu: { "dau.chip_1": { nhan: "Chip", mac_dinh: "30 giây", toi_da: 40 } } } }],
  mau: [{ mau_duong: `/thu/${dau}/{slug}`, nhom: "kien_thuc", ten: `Cụm ${dau}`, bien: ["tieu_de"], o: ["khoi_tren", "khoi_duoi"], nguon_kb: {},
    mac_dinh: { chu: { "dau.nhan_tren": { nhan: "Nhỏ", mac_dinh: "Trang {tieu_de}" } } } }],
  chung: {},
});
const tim = async (c: "noi-dung-trang" | "mau-cum", k: string, v: string) =>
  (await payload.find({ collection: c, overrideAccess: true, draft: true, where: { [k]: { equals: v } }, limit: 1, depth: 0 })).docs[0] as Moi;

await ca("Trang website: chữ + khối riêng từng locale, bản Việt giữ nguyên khi ghi bản Anh", async () => {
  // chỉ đồng bộ trang / mẫu thử: `chung` rỗng nên không đụng chữ dùng chung; trang khác trong sổ không bị ẩn vì DB thử không có
  await dongBoSoTrang(payload, so);
  const t = await tim("noi-dung-trang", "duong", `/thu/${dau}`);
  assert.ok(t, "đồng bộ sổ trang phải tạo trang thử"); tao.push({ collection: "noi-dung-trang", id: t.id });
  await payload.update({ collection: "noi-dung-trang", id: t.id, user, overrideAccess: false, locale: "vi", data: {
    tieu_de_seo: "Tiêu đề tiếng Việt", mo_ta_seo: "Mô tả tiếng Việt.", h1: "Trang thử là gì?", loi_dan: "Lời dẫn tiếng Việt.",
    doan: [{ chu: "Đoạn một." }, { chu: "Đoạn hai." }], hoi_dap: [{ cau_hoi: "Có miễn phí không?", tra_loi: "Có." }],
    lien_ket: [{ nhan: "Tử vi", loai: "duong_dan", duong_dan: "/tu-vi" }], loi_di_tiep: [{ duong: "/bat-tu", ten: "Bát tự", mo_ta: "Xem ngũ hành." }],
    chu: { "dau.chip_1": "Nhanh lắm" },
    muc: [{ neo: "su-menh", tieu_de: "Sứ mệnh", noi_dung: goc(doan(chu("Đoạn sứ mệnh."))) }],
    khoi_tren: [{ blockType: "banner", tieu_de: "Banner Việt", nut_chu: "Xem", nut_link: "/than-so" }, { blockType: "cong_cu", tieu_de: "Công cụ", ds: ["than_so", "tu_vi"] }],
    khoi_duoi: [{ blockType: "bai_viet", tieu_de: "Bài nên đọc", bai: [idVi], so_bai: 1 }, { blockType: "hoi_dap", ds: [{ cau_hoi: "Câu một?", tra_loi: "Đáp một." }] }],
    _status: "published" } as never });

  const viTruoc = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, locale: "vi", depth: 0 }) as Moi;
  const enTrong = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, locale: "en", fallbackLocale: false, depth: 0 }) as Moi;
  assert.equal(viTruoc.h1, "Trang thử là gì?"); assert.equal(viTruoc.khoi_tren.length, 2); assert.deepEqual(viTruoc.khoi_duoi[0].bai, [idVi]);
  assert.equal(viTruoc.muc[0].tieu_de, "Sứ mệnh"); assert.ok(String(viTruoc.muc[0].noi_dung_html).includes("Đoạn sứ mệnh."));
  // bản Anh chưa có gì: ô theo locale trống (fallback tắt), phần KHÔNG theo locale (đường dẫn, neo, link) dùng chung
  for (const k of ["tieu_de_seo", "mo_ta_seo", "h1", "loi_dan", "chu"]) assert.ok(enTrong[k] == null, `en.${k} phải trống`);
  assert.equal((enTrong.doan ?? []).length, 0); assert.equal((enTrong.khoi_tren ?? []).length, 0); assert.equal((enTrong.khoi_duoi ?? []).length, 0);
  assert.equal(enTrong.duong, `/thu/${dau}`); assert.equal(enTrong.lien_ket[0].duong_dan, "/tu-vi"); assert.ok(enTrong.lien_ket[0].nhan == null);
  assert.equal(enTrong.muc[0].neo, "su-menh"); assert.ok(enTrong.muc[0].tieu_de == null);
  // không tắt fallback: ô chưa dịch rơi về chữ Việt (mặc định của Payload) — bản Anh của web phải gọi kèm fallback-locale=none
  const enRoi = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, locale: "en", depth: 0 }) as Moi;
  assert.equal(enRoi.h1, "Trang thử là gì?");

  await payload.update({ collection: "noi-dung-trang", id: t.id, user, overrideAccess: false, locale: "en", data: {
    tieu_de_seo: "English title", h1: "What is the test page?", loi_dan: "English lead.",
    doan: [{ chu: "Paragraph one." }], chu: { "dau.chip_1": "Very fast" },
    lien_ket: [{ id: viTruoc.lien_ket[0].id, nhan: "Zi Wei Dou Shu", loai: "duong_dan", duong_dan: "/tu-vi" }],
    muc: [{ id: viTruoc.muc[0].id, neo: "su-menh", tieu_de: "Mission", noi_dung: goc(doan(chu("Mission paragraph."))) }],
    // mảng dùng chung có ô bắt buộc theo locale: lưu bản Anh phải điền nhãn Anh cho từng thẻ đang có (thiếu → Payload chặn)
    loi_di_tiep: [{ id: viTruoc.loi_di_tiep[0].id, duong: "/bat-tu", ten: "BaZi", mo_ta: "See your five elements." }],
    khoi_tren: [{ blockType: "banner", tieu_de: "English banner", nut_chu: "Open", nut_link: "/than-so" }],
    _status: "published" } as never });
  const vi = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, locale: "vi", depth: 0 }) as Moi;
  const en = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, locale: "en", fallbackLocale: false, depth: 0 }) as Moi;
  const khongNeu = await payload.findByID({ collection: "noi-dung-trang", id: t.id, overrideAccess: true, depth: 0 }) as Moi;
  assert.equal(en.h1, "What is the test page?"); assert.equal(en.doan.length, 1); assert.equal(en.khoi_tren.length, 1);
  assert.equal(en.khoi_tren[0].tieu_de, "English banner"); assert.equal(en.lien_ket[0].nhan, "Zi Wei Dou Shu");
  assert.equal(en.muc[0].tieu_de, "Mission"); assert.ok(String(en.muc[0].noi_dung_html).includes("Mission paragraph."));
  assert.deepEqual(en.chu, { "dau.chip_1": "Very fast" });
  assert.equal(en.loi_di_tiep[0].ten, "BaZi"); assert.equal(vi.loi_di_tiep[0].ten, "Bát tự");
  for (const k of ["tieu_de_seo", "mo_ta_seo", "h1", "loi_dan", "chu", "doan", "hoi_dap", "khoi_tren", "khoi_duoi", "lien_ket", "loi_di_tiep", "muc"])
    assert.deepEqual(vi[k], viTruoc[k], `vi.${k} không được đổi khi ghi bản Anh`);
  for (const k of ["tieu_de_seo", "h1", "loi_dan", "chu", "doan", "khoi_tren", "khoi_duoi", "lien_ket", "muc"])
    assert.deepEqual(khongNeu[k], vi[k], `đọc không nêu locale phải ra bản Việt (${k})`);
});

await ca("Mẫu cụm: chữ + khối riêng từng locale", async () => {
  const m = await tim("mau-cum", "mau_duong", `/thu/${dau}/{slug}`);
  assert.ok(m, "đồng bộ sổ trang phải tạo mẫu thử"); tao.push({ collection: "mau-cum", id: m.id });
  await payload.update({ collection: "mau-cum", id: m.id, user, overrideAccess: false, locale: "vi", data: {
    chu: { "dau.nhan_tren": "Về {tieu_de}" },
    khoi_tren: [{ blockType: "ghi_chu", kieu: "luu_y", noi_dung: "Xem {tieu_de}" }, { blockType: "cong_cu", tieu_de: "Thử ngay", ds: ["kinh_dich"] }],
    khoi_duoi: [{ blockType: "hoi_dap", ds: [{ cau_hoi: "Hỏi {tieu_de}?", tra_loi: "Đáp." }] }], _status: "published" } as never });
  await payload.update({ collection: "mau-cum", id: m.id, user, overrideAccess: false, locale: "en", data: {
    chu: { "dau.nhan_tren": "About {tieu_de}" }, khoi_tren: [{ blockType: "ghi_chu", kieu: "luu_y", noi_dung: "See {tieu_de}" }], _status: "published" } as never });
  const vi = await payload.findByID({ collection: "mau-cum", id: m.id, overrideAccess: true, locale: "vi", depth: 0 }) as Moi;
  const en = await payload.findByID({ collection: "mau-cum", id: m.id, overrideAccess: true, locale: "en", fallbackLocale: false, depth: 0 }) as Moi;
  const khongNeu = await payload.findByID({ collection: "mau-cum", id: m.id, overrideAccess: true, depth: 0 }) as Moi;
  assert.deepEqual(vi.chu, { "dau.nhan_tren": "Về {tieu_de}" }); assert.equal(vi.khoi_tren.length, 2); assert.deepEqual(vi.khoi_tren[1].ds, ["kinh_dich"]);
  assert.equal(vi.khoi_duoi[0].ds[0].cau_hoi, "Hỏi {tieu_de}?");
  assert.deepEqual(en.chu, { "dau.nhan_tren": "About {tieu_de}" }); assert.equal(en.khoi_tren.length, 1); assert.equal((en.khoi_duoi ?? []).length, 0);
  assert.deepEqual(khongNeu.chu, vi.chu); assert.deepEqual(khongNeu.khoi_tren, vi.khoi_tren);
});

// ---------- Global giao diện ----------
await ca("global: chữ riêng từng locale, bản Việt giữ nguyên, đọc không nêu locale = bản Việt", async () => {
  const doc = (slug: Moi, locale?: "vi" | "en") =>
    payload.findGlobal({ slug, overrideAccess: true, depth: 0, ...(locale ? { locale, fallbackLocale: false } : {}) } as never) as Promise<Moi>;
  const goc0 = { tc: await doc("trang-chu", "vi"), cc: await doc("chu-chung", "vi"), menu: await doc("menu-dau-trang", "vi") };

  await payload.updateGlobal({ slug: "trang-chu", overrideAccess: true, locale: "vi", data: { thong_bao: { bat: true, chu: "Thông báo tiếng Việt", link: "/hom-nay" } } as never });
  await payload.updateGlobal({ slug: "trang-chu", overrideAccess: true, locale: "en", data: { thong_bao: { bat: true, chu: "English notice", link: "/hom-nay" } } as never });
  assert.equal((await doc("trang-chu", "vi")).thong_bao.chu, "Thông báo tiếng Việt");
  assert.equal((await doc("trang-chu", "en")).thong_bao.chu, "English notice");
  assert.equal((await doc("trang-chu")).thong_bao.chu, "Thông báo tiếng Việt");
  assert.equal((await doc("trang-chu", "en")).thong_bao.link, "/hom-nay");   // ô không theo locale dùng chung

  await payload.updateGlobal({ slug: "chu-chung", overrideAccess: true, locale: "en", data: { chu: {} } as never });
  assert.deepEqual((await doc("chu-chung", "vi")).chu ?? null, goc0.cc.chu ?? null);

  // menu: mảng dùng chung, NHÃN theo locale — ghi nhãn Anh theo id mục, nhãn Việt + cấu trúc giữ nguyên
  await payload.updateGlobal({ slug: "menu-dau-trang", overrideAccess: true, locale: "vi", data: { muc: [
    { nhan: "Bản thân", loai: "duong_dan", duong_dan: "/ban-than", bieu_tuong: "lap_lanh", tab_duoi: true,
      con: [{ nhan: "Hôm nay của bạn", loai: "duong_dan", duong_dan: "/hom-nay", mo_ta: "Ngày cá nhân và một câu tự soi" }] },
    { nhan: "Huyền học", loai: "duong_dan", duong_dan: "/huyen-hoc", bieu_tuong: "la_ban", tab_duoi: true, con: [] },
  ] } as never });
  const viMenu = await doc("menu-dau-trang", "vi");
  assert.equal(viMenu.muc.length, 2); assert.equal(viMenu.muc[0].con[0].nhan, "Hôm nay của bạn");
  // bản Anh chưa có nhãn: mục vẫn có (mảng dùng chung), nhãn trống
  const enTruoc = await doc("menu-dau-trang", "en");
  assert.equal(enTruoc.muc.length, 2); assert.ok(enTruoc.muc[0].nhan == null); assert.equal(enTruoc.muc[0].duong_dan, "/ban-than");
  await payload.updateGlobal({ slug: "menu-dau-trang", overrideAccess: true, locale: "en", data: {
    muc: viMenu.muc.map((x: Moi, i: number) => ({ ...x, nhan: `Menu ${i}`, con: (x.con ?? []).map((c: Moi, j: number) => ({ ...c, nhan: `Sub ${i}.${j}`, mo_ta: null })) })) } as never });
  const enMenu = await doc("menu-dau-trang", "en"); const viSau = await doc("menu-dau-trang", "vi"); const khongNeu = await doc("menu-dau-trang");
  assert.equal(enMenu.muc[0].nhan, "Menu 0"); assert.equal(enMenu.muc.length, viMenu.muc.length);
  const nhan = (m: Moi) => m.muc.map((x: Moi) => [x.id, x.duong_dan, x.nhan, (x.con ?? []).map((c: Moi) => [c.id, c.duong_dan, c.nhan, c.mo_ta ?? null])]);
  assert.deepEqual(nhan(viSau), nhan(viMenu)); assert.deepEqual(nhan(khongNeu), nhan(viMenu));
  assert.equal(enMenu.muc[0].con[0].nhan, "Sub 0.0");

  // trả lại như trước khi thử
  await payload.updateGlobal({ slug: "trang-chu", overrideAccess: true, locale: "vi", data: { thong_bao: goc0.tc.thong_bao } as never });
  await payload.updateGlobal({ slug: "trang-chu", overrideAccess: true, locale: "en", data: { thong_bao: { ...goc0.tc.thong_bao, chu: null } } as never });
  await payload.updateGlobal({ slug: "menu-dau-trang", overrideAccess: true, locale: "vi", data: { muc: goc0.menu.muc ?? [] } as never });
});

// dọn
for (const t of tao.reverse()) {
  await payload.delete({ collection: t.collection, id: t.id, overrideAccess: true }).catch(() => {});
}
console.log(`${dat} ca đạt${process.exitCode ? " — CÓ CA HỎNG" : ""}`);
process.exit(process.exitCode ?? 0);

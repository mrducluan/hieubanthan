// BV-1 — thử trên Postgres THẬT với bản sao 76 bài blog tiếng Việt (REST CMS ?depth=0): nạp, chạy apDungBv1, kiểm, chạy lại
// (không đổi thêm), rồi hoàn tác. KHÔNG chạy trong CI (cần tệp dữ liệu ngoài repo).
// Chạy: DATABASE_URI=… BV1_JSON=/đường/dẫn/bai.json npx payload run tests/bv1-du-lieu-that.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getPayload } from "payload";
import sharp from "sharp";
import config from "../src/payload.config";
import { apDungBv1, DAU_BV1, KE_BV1 } from "../src/lib/blog-vi-cum";
import { hoanTacKw6t } from "../src/lib/kw6t-bai-cu";
import { kiemDinhBai } from "../src/kiem-dinh/kiem-dinh";

const payload = await getPayload({ config });
const ds = JSON.parse(readFileSync(process.env.BV1_JSON!, "utf8")) as any[];
await payload.delete({ collection: "bai-viet", where: { id: { exists: true } }, overrideAccess: true });
const png = await sharp({ create: { width: 160, height: 90, channels: 3, background: "#f4efe4" } }).png().toBuffer();
const anh = new Map<unknown, number | string>();
const taoAnh = async (v: any) => {
  const k = typeof v === "object" && v ? v.id : v;
  if (k == null) return null;
  if (!anh.has(k)) anh.set(k, (await payload.create({ collection: "media", overrideAccess: true,
    file: { data: png, mimetype: "image/png", name: `bv1-${k}.png`, size: png.length }, data: { alt: "ảnh" } as never })).id);
  return anh.get(k)!;
};
const doiAnh = async (n: any) => { if (n.type === "upload") n.value = await taoAnh(n.value); for (const c of n.children ?? []) await doiAnh(c); };
const id = new Map<string, number | string>();
const diemTruoc = new Map<string, number>();
for (const b of ds) {
  await doiAnh(b.noi_dung.root);
  const bia = await taoAnh(b.anh_bia);
  diemTruoc.set(b.slug, kiemDinhBai(b).diem);
  const r = await payload.create({ collection: "bai-viet", overrideAccess: true, locale: "vi",
    context: { giuSlugGoc: true, boQuaKiemDinh: true, boQuaLamMoi: true },
    data: { _status: "published", tieu_de: b.tieu_de, slug: b.slug, generateSlug: false, slug_cu: b.slug_cu, anh_bia: bia,
      mo_ta_ngan: b.mo_ta_ngan, tra_loi_nhanh: b.tra_loi_nhanh, noi_dung: b.noi_dung, ngon_ngu: "vi",
      hoi_dap: b.hoi_dap?.map(({ cau_hoi, tra_loi }: any) => ({ cau_hoi, tra_loi })),
      nguon: b.nguon?.map(({ ten, url }: any) => ({ ten, url })), tu_khoa_chinh: b.tu_khoa_chinh, tu_khoa_phu: b.tu_khoa_phu,
      meta: { title: b.meta?.title, description: b.meta?.description, image: bia }, mang: b.mang, loai_bai: b.loai_bai,
      the: b.the, ky_ten: "ban_bien_tap", publishedAt: b.publishedAt } as never });
  id.set(b.slug, r.id);
}
console.log(`nạp ${ds.length} bài, ${anh.size} ảnh`);

const kq = await apDungBv1(payload);
const loi = kq.filter((r) => !r.ok);
for (const r of loi) console.log("  CHƯA:", r.slug, r.viec, r.ly_do);
assert.equal(loi.length, 0);
const doc = async (slug: string) => await payload.findByID({ collection: "bai-viet", id: id.get(slug)!, depth: 0, overrideAccess: true, locale: "vi" }) as any;
let tong = 0, truoc = 0, n = 0;
for (const ke of KE_BV1) {
  const b = await doc(ke.slug);
  assert.ok(String(b.ghi_chu_duyet).includes(DAU_BV1), ke.slug);
  if (ke.gopVao) {
    assert.equal(b._status, "draft", `${ke.slug} phải thôi xuất bản`);
    const tru = await doc(ke.gopVao);
    assert.ok(tru.slug_cu?.includes(ke.slug), `${ke.gopVao} thiếu slug_cu ${ke.slug}`);
  } else {
    assert.equal(b._status, "published", ke.slug);
    if (ke.tuKhoa) assert.equal(b.tu_khoa_chinh, ke.tuKhoa.replace(/thủy/g, "thuỷ"));
    const d = kiemDinhBai(b).diem;
    tong += d; truoc += diemTruoc.get(ke.slug)!; n++;
    assert.ok(!kiemDinhBai(b).loi_chan.length, `${ke.slug}: lỗi chặn`);
  }
}
console.log(`điểm TB ${n} bài giữ: ${(truoc / n).toFixed(1)} → ${(tong / n).toFixed(1)}`);
const lai = await apDungBv1(payload);
assert.ok(lai.filter((r) => r.viec === "sửa").every((r) => r.ly_do === "đã sửa từ trước"), "chạy lại không đổi thêm");
const hoan = await hoanTacKw6t(payload, DAU_BV1);
console.log(`hoàn tác ${hoan} bài`);
for (const ke of KE_BV1) {
  const b = await doc(ke.slug);
  assert.equal(b._status, "published", `${ke.slug} sau hoàn tác`);
  assert.ok(!String(b.ghi_chu_duyet ?? "").includes(DAU_BV1), ke.slug);
}
console.log("✓ BV-1 dữ liệu thật: gộp, điền trường, chạy lại, hoàn tác");
process.exit(0);

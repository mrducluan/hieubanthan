// BV-2 — thử trên Postgres THẬT với bản sao 76 bài blog tiếng Việt (REST CMS ?depth=0): nạp, chạy BV-1 (trạng thái
// production), rồi vietLaiTru; kiểm 13 bài trụ đã xuất bản bản mới, ảnh cũ còn đúng chỗ, chạy lại không đổi, hoàn tác.
// KHÔNG chạy trong CI (cần tệp dữ liệu ngoài repo).
// Chạy: DATABASE_URI=… BV1_JSON=/đường/dẫn/bai.json npx payload run tests/bv2-du-lieu-that.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getPayload } from "payload";
import sharp from "sharp";
import config from "../src/payload.config";
import { apDungBv1 } from "../src/lib/blog-vi-cum";
import { vietLaiTru, DAU_BV2 } from "../src/lib/blog-vi-tru";
import { docBaiTru } from "../src/lib/blog-vi-tru-thuan";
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
    file: { data: png, mimetype: "image/png", name: `bv2-${k}.png`, size: png.length }, data: { alt: "ảnh" } as never })).id);
  return anh.get(k)!;
};
const doiAnh = async (n: any) => { if (n.type === "upload") n.value = await taoAnh(n.value); for (const c of n.children ?? []) await doiAnh(c); };
const id = new Map<string, number | string>();
for (const b of ds) {
  await doiAnh(b.noi_dung.root);
  const bia = await taoAnh(b.anh_bia);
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
const bv1 = await apDungBv1(payload);
assert.equal(bv1.filter((r) => !r.ok).length, 0, "BV-1 phải chạy sạch trước");

const anhTrong = (n: any, ra: unknown[] = []) => { if (n?.type === "upload") ra.push(typeof n.value === "object" ? n.value?.id : n.value);
  for (const c of n?.children ?? []) anhTrong(c, ra); return ra; };
const doc = async (slug: string, draft = false) => await payload.findByID({ collection: "bai-viet", id: id.get(slug)!, depth: 0,
  overrideAccess: true, locale: "vi", draft }) as any;
const anhTruoc = new Map<string, unknown[]>();
for (const b of docBaiTru()) anhTruoc.set(b.slug, anhTrong((await doc(b.slug)).noi_dung?.root));

const kq = await vietLaiTru(payload);
for (const r of kq) console.log(" ", r.xuat_ban ? "✓" : "✗", r.slug, r.ly_do ?? "");
for (const b of docBaiTru()) {
  const x = await doc(b.slug);
  assert.equal(x._status, "published", b.slug);
  assert.equal(x.tieu_de, b.tieu_de, `${b.slug}: bản xuất bản phải là bản mới`);
  assert.ok(String(x.ghi_chu_duyet).includes(DAU_BV2), b.slug);
  const cu = anhTruoc.get(b.slug)!, moi = anhTrong(x.noi_dung?.root);
  for (const a of cu) assert.ok(moi.includes(a), `${b.slug}: mất ảnh cũ ${a}`);
  const k = kiemDinhBai(x);
  assert.ok(!k.loi_chan.length && k.diem >= 85, `${b.slug}: ${k.diem} ${k.loi_chan.map((m: any) => m.ma)}`);
}
const lai = await vietLaiTru(payload);
assert.ok(lai.every((r) => !r.xuat_ban), "chạy lại không đổi thêm");
const hoan = await hoanTacKw6t(payload, DAU_BV2);
console.log(`hoàn tác ${hoan} bài`);
for (const b of docBaiTru()) {
  const x = await doc(b.slug);
  assert.equal(x._status, "published", `${b.slug} sau hoàn tác`);
  assert.ok(!String(x.ghi_chu_duyet ?? "").includes(DAU_BV2), b.slug);
}
console.log("✓ BV-2 dữ liệu thật: viết lại 13 bài trụ, tự xuất bản, giữ ảnh, chạy lại, hoàn tác");
process.exit(0);

// BV-2 — 13 bài trụ viết lại: qua bộ kiểm định CMS như bài khởi tạo (0 lỗi, điểm ≥ 85), mọi con số > 31 có trong hộp dữ
// kiện engine (hoặc ghi rõ ở `so_ngoai_hop`), đúng 13 slug bài trụ BV-1, link chỉ trong site / nguồn ngoài ở mục Nguồn.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kiemDinhBai } from "../kiem-dinh/kiem-dinh.ts";
import { KE_BV1 } from "./blog-vi-cum.ts";
import { anhCu, docBaiTru, thanMoi } from "./blog-vi-tru-thuan.ts";
import { trungYDinh } from "./so-tu-khoa.ts";

const DS = docBaiTru();
const HOP = new URL("../bai-khoi-tao/hop/", import.meta.url);
const DUOC_CANH_BAO = new Set(["anh_bia", "chuyen_gia"]);
const upload = (n: number) => ({ type: "upload", relationTo: "media", value: n, fields: null, format: "", version: 3, id: `a${n}` });

function soTrongHop(hop: unknown): Set<string> {
  const ra = new Set<string>();
  const them = (s: string) => {
    ra.add(s);
    const n = Number(s);
    if (Number.isInteger(n) && Math.abs(n) >= 1000) {
      const t = String(Math.abs(n));
      ra.add(t.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
    }
    if (s.includes(".")) ra.add(s.replace(".", ","));
  };
  const di = (v: unknown): void => {
    if (typeof v === "number") them(String(Math.abs(v)));
    else if (typeof v === "string") for (const m of v.match(/\d+(?:\.\d+)?/g) ?? []) { them(m); them(String(Number(m))); }
    else if (Array.isArray(v)) v.forEach(di);
    else if (v && typeof v === "object") Object.values(v).forEach(di);
  };
  di(hop);
  return ra;
}

const TRU = new Set(KE_BV1.filter((k) => !k.gopVao && [17, 2, 97, 31, 51, 12, 1, 65, 89, 103, 14, 13, 10].includes(k.id)).map((k) => k.slug));

test("BV-2: đúng 13 bài trụ, mỗi bài một tệp", () => {
  assert.equal(DS.length, 13);
  assert.deepEqual(new Set(DS.map((b) => b.slug)), TRU);
});

test("thanMoi: {{anh:N}} lấy đúng ảnh thứ N của thân cũ, ảnh thiếu thì bỏ đoạn", () => {
  const cu = anhCu({ root: { children: [{ type: "paragraph", children: [] }, upload(7), { type: "quote", children: [upload(9)] }] } });
  assert.deepEqual(cu.map((a) => a.value), [7, 9]);
  const { khoi, dung } = thanMoi("<h2>A</h2><p>{{anh:2}}</p><p>x</p><p>{{anh:5}}</p>", cu);
  assert.deepEqual(khoi.map((k) => k.type), ["heading", "upload", "paragraph"]);
  assert.deepEqual(dung, [2]);
});

for (const b of DS) {
  test(`kiểm định CMS: ${b.slug}`, () => {
    let n = 0;
    const html = b.html.replace(/<p>\{\{anh:(\d+)\}\}<\/p>/g, () => `<p>{{anh:${++n}}}</p>`);
    const { khoi } = thanMoi(html, Array.from({ length: n }, (_, i) => upload(i + 1)));
    const kq = kiemDinhBai({ ...b, noi_dung: { root: { type: "root", children: khoi, direction: "ltr", format: "", indent: 0, version: 1 } },
      ky_ten: "ban_bien_tap", anh_bia: 1 } as never);
    const loi = kq.muc.filter((m) => m.muc_do === "loi" || m.chan);
    assert.deepEqual(loi.map((m) => `${m.ma}: ${m.thong_diep}`), []);
    const cb = kq.muc.filter((m) => m.muc_do === "canh_bao" && !DUOC_CANH_BAO.has(m.ma));
    assert.deepEqual(cb.map((m) => `${m.ma}: ${m.thong_diep}`), []);
    assert.ok(kq.diem >= 85, `điểm ${kq.diem}`);
  });

  test(`số liệu có nguồn: ${b.slug}`, () => {
    const co = b.hop ? soTrongHop(JSON.parse(readFileSync(new URL(`${b.hop}.json`, HOP), "utf8"))) : new Set<string>();
    for (const s of b.so_ngoai_hop ?? []) co.add(s);
    const chu = [b.tieu_de, b.mo_ta_ngan, b.tra_loi_nhanh, b.meta.title, b.meta.description, b.html,
      ...b.hoi_dap.flatMap((h) => [h.cau_hoi, h.tra_loi]),
      ...(b.bieu_do ? [b.bieu_do.tieu_de, b.bieu_do.phu, b.bieu_do.alt, b.bieu_do.chu_thich,
        ...b.bieu_do.cot.flatMap((c) => [c.nhan, c.nhan_so ?? "", String(c.gia_tri)])] : [])].join(" ")
      .replace(/href="[^"]*"/g, " ").replace(/<[^>]+>/g, " ").replace(/\{\{anh:\d+\}\}/g, " ");
    const la = (chu.match(/\d+(?:[.,]\d+)*/g) ?? []).filter((s) => !(Number(s.replace(/[.,]/g, "")) <= 31 && !/[.,]/.test(s)) && !co.has(s));
    assert.deepEqual([...new Set(la)], [], `${b.slug}: số không có trong hộp ${b.hop ?? "(không hộp)"} / so_ngoai_hop`);
  });

  test(`khuôn dữ liệu: ${b.slug}`, () => {
    assert.ok(b.hoi_dap.length >= 4 && b.hoi_dap.length <= 10, `hỏi đáp ${b.hoi_dap.length}`);
    assert.ok(b.tra_loi_nhanh.length <= 700 && b.mo_ta_ngan.length <= 300);
    for (const m of b.html.matchAll(/href="([^"]+)"/g)) assert.match(m[1]!, /^\/[a-z0-9\-/#?=&.]*$/, m[1]);
    assert.equal(trungYDinh({ slug: b.slug, tieu_de: b.tieu_de, tu_khoa_chinh: b.tu_khoa_chinh, ngon_ngu: "vi" }, []), null, b.slug);
  });
}

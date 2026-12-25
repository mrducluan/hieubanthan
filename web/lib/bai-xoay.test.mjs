import test from "node:test";
import assert from "node:assert/strict";
import { chonBaiTheoTrang } from "./bai-xoay.ts";

const ds = Array.from({ length: 25 }, (_, i) => ({ slug: `bai-${String(i).padStart(2, "0")}` }));

test("không có đường dẫn hoặc ít bài → bài mới nhất như cũ", () => {
  assert.deepEqual(chonBaiTheoTrang(ds, 3).map((b) => b.slug), ["bai-00", "bai-01", "bai-02"]);
  assert.deepEqual(chonBaiTheoTrang(ds.slice(0, 2), 3, "/tu-vi").length, 2);
});

test("ô đầu luôn là bài mới nhất, không lặp bài, cùng trang ra cùng kết quả", () => {
  const a = chonBaiTheoTrang(ds, 3, "/tu-vi/sao-o-cung/tu-vi-cung-menh");
  assert.equal(a[0].slug, "bai-00");
  assert.equal(new Set(a.map((b) => b.slug)).size, 3);
  assert.deepEqual(a, chonBaiTheoTrang(ds, 3, "/tu-vi/sao-o-cung/tu-vi-cung-menh"));
});

test("168 trang kiến thức rải link tới MỌI bài của mảng", () => {
  const co = new Set();
  for (let i = 0; i < 168; i++) for (const b of chonBaiTheoTrang(ds, 3, `/tu-vi/sao-o-cung/trang-${i}`)) co.add(b.slug);
  assert.equal(co.size, ds.length);
});

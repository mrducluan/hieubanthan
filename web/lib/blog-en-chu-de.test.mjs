// BLOG-EN — luật đường dẫn của blog tiếng Anh (hàm thuần).
import test from "node:test";
import assert from "node:assert/strict";
import { CHU_DE_EN, THU_TU_CHU_DE_EN, duongChuDeEn, duongTrangEn, mangTuSlugEn, slugEnHopLe } from "./blog-en-chu-de.ts";

test("slug bài tiếng Anh: chữ thường không dấu, chặn tên dành riêng", () => {
  assert.equal(slugEnHopLe("what-is-bazi"), true);
  for (const s of ["page", "topic", "category", "rss.xml", "Bazi", "bát-tự", "", "a/b"]) assert.equal(slugEnHopLe(s), false, s);
});

test("chủ đề: slug hai chiều, mỗi môn một slug, đủ thứ tự", () => {
  const slugs = Object.values(CHU_DE_EN).map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const m of Object.keys(CHU_DE_EN)) assert.equal(mangTuSlugEn(CHU_DE_EN[m].slug), m);
  assert.equal(mangTuSlugEn("khong-co"), null);
  assert.equal(new Set(THU_TU_CHU_DE_EN).size, Object.keys(CHU_DE_EN).length);
  assert.equal(duongChuDeEn("bat_tu"), "/en/blog/topic/bazi");
});

test("phân trang: trang 1 là gốc, trang sau /page/n", () => {
  assert.equal(duongTrangEn("/en/blog", 1), "/en/blog");
  assert.equal(duongTrangEn("/en/blog/topic/bazi", 3), "/en/blog/topic/bazi/page/3");
});

// SEC-DEP3: bộ lọc HTML bài viết từ xa — khoá hành vi để lần nâng `sanitize-html` sau không nới lỏng âm thầm.
import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeNotFairArticleHtml as loc } from "./notfair-article.ts";

test("SMIL đổi href thành javascript: bị bỏ (GHSA-8g6g-w2rq-xcmc)", () => {
  for (const ten of ["href", "xlink:href", "xlink:href:x"]) {
    const ra = loc(`<svg><a href="#"><animate attributeName="${ten}" values="javascript:alert(1)"/>x</a></svg>`);
    assert.doesNotMatch(ra, /javascript:|<animate|<svg/i, ten);
  }
});

test("script, sự kiện nội dòng, javascript: và style bị bỏ; chữ + link thật còn", () => {
  const ra = loc('<p style="color:red" onclick="x()">Chào <a href="javascript:alert(1)">a</a> <a href="https://hieuban.com/tu-vi">b</a></p><script>x()</script>');
  assert.doesNotMatch(ra, /javascript:|onclick|style=|<script/i);
  assert.match(ra, /<a href="https:\/\/hieuban\.com\/tu-vi"[^>]*>b<\/a>/);
  assert.match(ra, /Chào/);
});

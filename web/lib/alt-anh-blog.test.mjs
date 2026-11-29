import { test } from "node:test";
import assert from "node:assert/strict";
import { altAnhBia } from "./alt-anh-blog.ts";

test("alt tốt giữ nguyên; rỗng / lặp tiêu đề / quá ngắn → mô tả có tiêu đề + môn", () => {
  const td = "Cách tính thần số học từ ngày sinh và họ tên";
  assert.equal(altAnhBia({ alt: "Biểu đồ số chữ từng phần của bài cách tính thần số học", tieuDe: td, mon: "Thần số học" }),
    "Biểu đồ số chữ từng phần của bài cách tính thần số học");
  for (const alt of ["", null, undefined, td, td.toUpperCase(), "ảnh"]) {
    const r = altAnhBia({ alt, tieuDe: td, mon: "Thần số học" });
    assert.ok(r.startsWith(td) && r.endsWith("ảnh bìa bài viết Thần số học"), r);
    assert.ok(r.length <= 125, r);
  }
});

test("tiêu đề rất dài vẫn ≤ 125 ký tự và còn đuôi mô tả; alt quá dài bị cắt ở ranh giới từ", () => {
  const dai = "Ngoài 30 tuổi muốn đổi việc khi công việc hiện tại ổn định nhưng cạn hứng thú: nhìn từ Tử vi và Bát tự ra sao thì hợp lý?";
  const r = altAnhBia({ alt: null, tieuDe: dai, mon: "Tử vi" });
  assert.ok(r.length <= 125 && r.endsWith("ảnh bìa bài viết Tử vi"), r);
  assert.ok(altAnhBia({ alt: dai + " " + dai, tieuDe: "x", mon: null }).length <= 125);
});

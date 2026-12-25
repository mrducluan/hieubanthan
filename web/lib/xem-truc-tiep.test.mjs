import assert from "node:assert/strict";
import { test } from "node:test";
import { cacCau, chuanCau, khitNhat } from "./xem-truc-tiep.ts";

test("chuẩn hoá: dấu nhấn, khoảng trắng, hoa thường, tổ hợp dấu", () => {
  assert.equal(chuanCau("  Bạn là\n *Số Mấy?*  "), "bạn là số mấy?");
  assert.equal(chuanCau("Tử vi".normalize("NFD")), chuanCau("tử vi"));
});
test("câu gửi về: gần nhất trước, bỏ trống / trùng / quá dài", () => {
  assert.deepEqual(cacCau(["số mấy?", "", "Bạn là số mấy?", "Bạn  là số mấy?", "x".repeat(500)]), ["số mấy?", "Bạn là số mấy?"]);
});
test("tìm phần tử khít nhất chứa câu; câu quá ngắn phải trùng hẳn", () => {
  assert.equal(khitNhat(["cả trang Xem Tử vi online và hơn nữa", "Xem Tử vi online", "khác"], "xem tử vi online"), 1);
  assert.equal(khitNhat(["Gói Sao nhỏ"], "Sao"), -1);
  assert.equal(khitNhat(["Sao"], "sao"), 0);
});

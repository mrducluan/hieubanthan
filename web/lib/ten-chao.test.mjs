import test from "node:test";
import assert from "node:assert/strict";
import { tenChao } from "./ten-chao.ts";

test("tên cuối trùng từ xưng hô thì chào bằng hai tiếng cuối", () => {
  assert.equal(tenChao({ ho_ten: "Trần Minh Anh" }), "Minh Anh");
  assert.equal(tenChao({ ho_ten: "Nguyễn Thị Em" }), "Thị Em");
  assert.equal(tenChao({ ho_ten: "  Lê   Ngọc  Bà " }), "Ngọc Bà");
});

test("tên thường giữ một tiếng cuối; tên một tiếng giữ nguyên", () => {
  assert.equal(tenChao({ ho_ten: "Nguyễn Đức Luân" }), "Luân");
  assert.equal(tenChao({ ho_ten: "Anh" }), "Anh");
});

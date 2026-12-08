import { test } from "node:test";
import assert from "node:assert/strict";
import { coPhienTrongChuoi } from "./phien-may.ts";

test("khách không có cookie / khoá phiên → không có phiên", () => {
  assert.equal(coPhienTrongChuoi("_ga=GA1.1; hbt.theme=dark", ["hbt.theme", "hbt.ho_so.v1"]), false);
});
test("cookie sb-*-auth-token → có phiên", () => {
  assert.equal(coPhienTrongChuoi("a=1; sb-abcd-auth-token=xyz", []), true);
  assert.equal(coPhienTrongChuoi("sb-abcd-auth-token.0=xyz", []), true);
});
test("khoá localStorage sb-*-auth-token → có phiên", () => {
  assert.equal(coPhienTrongChuoi("", ["sb-proj-auth-token"]), true);
});
test("tên gần giống không tính", () => {
  assert.equal(coPhienTrongChuoi("xsb-a-auth-token=1", ["sb-proj-code-verifier"]), false);
});

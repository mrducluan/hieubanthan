import { test } from "node:test";
import assert from "node:assert/strict";
import { locChuongThe } from "./cach-doc-loc.ts";

const ds = [{ ma: "tong_quan", cach_doc: 1 }, { ma: "su_nghiep", cach_doc: 2 }, { ma: "tien_bac", cach_doc: 3 }];

test("SAO-2: chưa mở toàn bộ → chỉ chương trong tập được đọc; mở toàn bộ → đủ", () => {
  assert.deepEqual(locChuongThe(ds, { daMoToanBo: false, chuongMo: new Set(["tong_quan"]) }).map((c) => c.ma), ["tong_quan"]);
  assert.deepEqual(locChuongThe(ds, { daMoToanBo: false }).map((c) => c.ma), []);
  assert.equal(locChuongThe(ds, { daMoToanBo: true }).length, 3);
});

import assert from "node:assert/strict";
import test from "node:test";
import { SLUG_VIEC_EN, duoiLichViet } from "./duoi-lich.ts";

test("đuôi URL Xem ngày tốt: bản Anh → bản Việt", () => {
  assert.equal(duoiLichViet("2027-02-06"), "2027-02-06");
  assert.equal(duoiLichViet("2027-02"), "thang-2-2027");
  assert.equal(duoiLichViet("weddings-2027-10"), "cuoi-hoi-thang-10-2027");
  assert.equal(duoiLichViet("buying-a-car-2027-01"), "mua-xe-thang-1-2027");
  for (const [ma, en] of Object.entries(SLUG_VIEC_EN)) assert.equal(duoiLichViet(`${en}-2027-03`), `${ma.replaceAll("_", "-")}-thang-3-2027`);
  for (const sai of ["2027-13", "khong-co-2027-02", "thang-2-2027", ""]) assert.equal(duoiLichViet(sai), null);
});

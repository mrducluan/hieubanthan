import test from "node:test";
import assert from "node:assert/strict";
import { mocThang, viTri90 } from "./chin-muoi-ngay.ts";

const truc = { tu: "2026-12-26", den: "2027-03-25", so_ngay: 90 };
test("viTri90: phủ kín trục, tính cả ngày cuối", () => {
  assert.deepEqual(viTri90(truc.tu, truc.den, truc), { trai: 0, rong: 100, ngay: 90 });
  const a = viTri90("2026-12-26", "2027-01-04", truc), b = viTri90("2027-01-05", "2027-03-25", truc);
  assert.equal(a.ngay, 10);
  assert.ok(Math.abs(a.rong - b.trai) < 1e-9 && Math.abs(b.trai + b.rong - 100) < 1e-9);
});
test("mocThang: mùng 1 các tháng trong trục, qua năm mới", () => {
  assert.deepEqual(mocThang(truc).map((x) => x.ngay), ["2027-01-01", "2027-02-01", "2027-03-01"]);
  assert.deepEqual(mocThang({ tu: "2027-01-01", den: "2027-03-31", so_ngay: 90 }).map((x) => x.ngay), ["2027-02-01", "2027-03-01"]);
});

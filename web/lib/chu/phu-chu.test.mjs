import test from "node:test";
import assert from "node:assert/strict";
import { phuChu, traiChu } from "./phu-chu.ts";

const GOC = { a: "A", n: { b: "B" }, f: (x, y) => `${x} of ${y}`, ds: [1] };
test("lớp phủ thay từng lá, hàm điền {0} {1}, đoạn có số 0 bỏ đi, thiếu khoá giữ chữ gốc", () => {
  const c = phuChu(GOC, { "n.b": "비", f: "[[{0}개 ]][[{1}곳]]" });
  assert.deepEqual([c.a, c.n.b, c.f(2, 0), c.f(0, 3), c.ds], ["A", "비", "2개", "3곳", [1]]);
  assert.equal(phuChu(GOC, undefined), GOC);
});
test("trải bảng lộ khuôn câu của hàm", () => assert.deepEqual(traiChu(GOC), { a: "A", "n.b": "B", f: "{0} of {1}" }));

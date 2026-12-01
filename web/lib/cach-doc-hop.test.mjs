import test from "node:test";
import assert from "node:assert/strict";
import { phaiHop, ghiPhieu } from "./cach-doc-hop.ts";

const p = (ds) => Object.fromEntries(ds.map(([ma, phai, kq]) => [ma, [phai, kq]]));

test("chưa đủ 3 phiếu đúng thì chưa kết luận", () => {
  assert.equal(phaiHop(p([["a", "to_hop", "dung"], ["b", "to_hop", "dung"]])), null);
});

test("phái dẫn đầu hơn phái nhì ít nhất 2 điểm", () => {
  assert.equal(phaiHop(p([["a", "to_hop", "dung"], ["b", "to_hop", "dung"], ["c", "to_hop", "dung"], ["d", "duong_bay", "dung"]])), "to_hop");
  assert.equal(phaiHop(p([["a", "to_hop", "dung"], ["b", "to_hop", "dung"], ["c", "to_hop", "dung"],
    ["d", "duong_bay", "dung"], ["e", "duong_bay", "dung"]])), null);
});

test("phiếu chưa đúng trừ điểm", () => {
  assert.equal(phaiHop(p([["a", "to_hop", "dung"], ["b", "to_hop", "dung"], ["c", "to_hop", "dung"], ["d", "to_hop", "chua_dung"],
    ["e", "duong_bay", "dung"]])), null);
});

test("đổi ý ở cùng thẻ thì ghi đè, không cộng dồn", () => {
  let x = {};
  for (const kq of ["dung", "dung", "dung"]) x = ghiPhieu(x, "a", "to_hop", kq);
  assert.equal(Object.keys(x).length, 1);
  x = ghiPhieu(x, "a", "to_hop", "chua_dung");
  assert.deepEqual(x.a, ["to_hop", "chua_dung"]);
});

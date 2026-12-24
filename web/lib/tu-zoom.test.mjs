import test from "node:test";
import assert from "node:assert/strict";
import { vungQuanh, nenPhong, coKhung, veGoc, vungThu } from "./tu-zoom.ts";

const LE = { tren: 0.3, duoi: 0.3, ngang: 0.3 };
const hop = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];

test("vùng cắt bao trọn điểm, nới lề, kẹp trong ảnh", () => {
  const v = vungQuanh(hop(0.4, 0.4, 0.6, 0.7), LE);
  assert.ok(Math.abs(v.x - 0.34) < 1e-9 && Math.abs(v.w - 0.32) < 1e-9 && Math.abs(v.y - 0.31) < 1e-9 && Math.abs(v.h - 0.48) < 1e-9);
  const sat = vungQuanh(hop(0.0, 0.1, 0.9, 1.0), LE);
  assert.ok(sat.x === 0 && sat.y >= 0 && sat.x + sat.w <= 1 && sat.y + sat.h <= 1);
  assert.equal(vungQuanh([{ x: 0.1, y: 0.1 }], LE), null);
});

test("chỉ phóng khi có lợi: chủ thể nhỏ trong khung, hoặc ảnh gốc bị thu nhỏ nhiều", () => {
  const nho = vungQuanh(hop(0.4, 0.4, 0.6, 0.6), LE);
  assert.equal(nenPhong(nho, 1000, 1000, 1280), true);                       // chiếm 32 % khung
  const day = vungQuanh(hop(0.1, 0.1, 0.9, 0.9), LE);
  assert.equal(nenPhong(day, 1200, 1200, 1280), false);                      // đầy khung, ảnh không bị thu nhỏ
  const vua = { x: 0.15, y: 0.15, w: 0.7, h: 0.7 };
  assert.equal(nenPhong(vua, 4000, 3000, 1280), true);                       // 12 MP: cắt từ gốc được thêm điểm ảnh thật
  assert.equal(nenPhong({ x: 0, y: 0, w: 0.02, h: 0.02 }, 4000, 3000, 1280), false);
});

test("khung vẽ không phóng quá điểm ảnh gốc, không vượt trần", () => {
  assert.deepEqual(coKhung({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, 800, 600, 1280), { w: 400, h: 300, sx: 200, sy: 150, sw: 400, sh: 300 });
  const k = coKhung({ x: 0, y: 0, w: 1, h: 1 }, 4000, 3000, 1280);
  assert.equal(k.w, 1280); assert.equal(k.h, 960);
});

test("đổi toạ độ vùng cắt về ảnh gốc là phép ngược của phép cắt", () => {
  const v = { x: 0.2, y: 0.1, w: 0.5, h: 0.4 };
  const p = veGoc({ x: 0.5, y: 0.25 }, v);
  assert.ok(Math.abs(p.x - 0.45) < 1e-12 && Math.abs(p.y - 0.2) < 1e-12);
});

test("vùng thử nằm trong ảnh và phủ kín khung", () => {
  const ds = vungThu();
  for (const v of ds) assert.ok(v.x >= 0 && v.y >= 0 && v.x + v.w <= 1 + 1e-9 && v.y + v.h <= 1 + 1e-9);
  for (const [x, y] of [[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99], [0.5, 0.5]])
    assert.ok(ds.some((v) => x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h));
});

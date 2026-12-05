import { test } from "node:test";
import assert from "node:assert/strict";
import { leTooltip } from "./vi-tri-noi.ts";

const trong = (trai, rong, khung) => { const x = trai + leTooltip(trai, rong, khung); return x >= 16 && x + rong <= khung - 16; };

test("hộp 288px luôn nằm trọn khung 360 / 390 / 1280 với mọi vị trí thuật ngữ", () => {
  for (const khung of [360, 390, 1280]) {
    const rong = Math.min(288, khung - 32);
    for (let trai = 0; trai <= khung; trai += 7) assert.ok(trong(trai, rong, khung), `khung ${khung}, trái ${trai}`);
  }
});

test("thuật ngữ ở đầu dòng không bị dời; sát mép phải dời sang trái vừa đủ", () => {
  assert.equal(leTooltip(40, 288, 390), 0);
  assert.equal(300 + leTooltip(300, 288, 390), 390 - 16 - 288);
  assert.equal(5 + leTooltip(5, 288, 390), 16);
});

import { viTriNoi } from "./vi-tri-noi.ts";

test("hộp đặt dưới thuật ngữ; sát đáy thì lật lên trên; không đủ chỗ trên thì giữ dưới", () => {
  const hop = { rong: 288, cao: 140 };
  const man = { khung: 390, day: 736 };
  assert.deepEqual(viTriNoi({ trai: 40, tren: 100, duoi: 120 }, hop, man), { left: 40, top: 126, len: false });
  const sat = viTriNoi({ trai: 40, tren: 640, duoi: 660 }, hop, man);
  assert.equal(sat.len, true);
  assert.equal(sat.top + hop.cao, 640 - 6);
  assert.equal(viTriNoi({ trai: 40, tren: 60, duoi: 700 }, hop, man).len, false);
  assert.equal(viTriNoi({ trai: 330, tren: 100, duoi: 120 }, hop, man).left, 390 - 16 - 288);
});

test("không lật lên nếu chui dưới thanh đầu trang", () => {
  const v = viTriNoi({ trai: 40, tren: 200, duoi: 690 }, { rong: 288, cao: 140 }, { khung: 390, day: 736, dinh: 120 });
  assert.equal(v.len, false);
});

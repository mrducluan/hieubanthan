import test from "node:test";
import assert from "node:assert/strict";
import { lopODeu, luoiMucLuc } from "./luoi.ts";

const span = (s, bp) => Number((s.match(new RegExp(`${bp}:col-span-(\\d)`)) ?? [])[1] ?? 1);

test("lopODeu: lưới 6 phần (lg) và 2 cột (md) luôn kín hàng, không ô mồ côi", () => {
  for (let n = 1; n <= 12; n++) {
    const lop = Array.from({ length: n }, (_, i) => lopODeu(i, n));
    // lg: tổng phần chia hết cho 6, mỗi hàng ≥ 2 thẻ khi n ≥ 2
    let hang = 0, the = 0;
    for (const l of lop) {
      hang += span(l, "lg"); the++;
      if (hang === 6) { if (n > 1) assert.ok(the >= 2, `n=${n}: hàng một thẻ`); hang = 0; the = 0; }
      assert.ok(hang < 6 || hang === 0, `n=${n}: tràn hàng`);
    }
    assert.equal(hang, 0, `n=${n}: hở ô lg`);
    // md: tổng phần chẵn
    assert.equal(lop.reduce((t, l) => t + Math.min(2, span(l, "md")), 0) % 2, 0, `n=${n}: hở ô md`);
  }
});

test("luoiMucLuc: hàng cuối luôn kín ở sm (2 cột) và lg", () => {
  for (let n = 2; n <= 14; n++) {
    const { ol, cuoi } = luoiMucLuc(n);
    const c = Number(ol.match(/lg:grid-cols-(\d)/)[1]);
    assert.equal((n - 1 + span(cuoi, "lg")) % c, 0, `n=${n} lg`);
    assert.equal((n - 1 + span(cuoi, "sm")) % 2, 0, `n=${n} sm`);
  }
  assert.equal(luoiMucLuc(4).ol, "lg:grid-cols-4");
});

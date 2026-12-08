import { test } from "node:test";
import assert from "node:assert/strict";
import { THANH_BEN, conMoi, dangMo, ghiGanDay, homNayVn, maDangMo } from "./thanh-ben.ts";

test("mã mục duy nhất, đường dẫn trong site", () => {
  const ma = THANH_BEN.flatMap((n) => n.muc.map((m) => m.ma));
  assert.equal(new Set(ma).size, ma.length);
  for (const n of THANH_BEN) for (const m of n.muc) assert.match(m.duong, /^\/[a-z0-9-/]*$/);
});

test("mục đang mở: trang con thuộc mục cha, đường dẫn dài nhất thắng", () => {
  assert.equal(maDangMo("/tu-vi/sao-o-cung/tu-vi-cung-menh"), "tu_vi");
  assert.equal(maDangMo("/co-van-kinh-doanh"), "co_van_kd");
  assert.equal(maDangMo("/co-van"), "co_van");
  assert.equal(maDangMo("/blog"), null);
  assert.equal(dangMo("/tu-vi-x", "/tu-vi"), false);
});

test("nhãn Mới tự hết hạn theo ngày", () => {
  assert.equal(conMoi({ moi_den: "2026-12-31" }, "2026-12-08"), true);
  assert.equal(conMoi({ moi_den: "2026-12-31" }, "2026-12-31"), true);
  assert.equal(conMoi({ moi_den: "2026-12-31" }, "2027-01-01"), false);
  assert.equal(conMoi({}, "2026-12-08"), false);
  assert.equal(conMoi({ moi_den: "sai" }, "2026-12-08"), false);
});

test("Vừa xem: mới nhất đầu, không trùng, tối đa 3, bỏ mã lạ", () => {
  assert.deepEqual(ghiGanDay(null, "tu_vi"), ["tu_vi"]);
  assert.deepEqual(ghiGanDay(["bat_tu", "tu_vi"], "tu_vi"), ["tu_vi", "bat_tu"]);
  assert.deepEqual(ghiGanDay(["a_la", "bat_tu", "than_so", "tarot"], "ky_mon"), ["ky_mon", "bat_tu", "than_so"]);
  assert.deepEqual(ghiGanDay(["bat_tu"], "khong_co"), ["bat_tu"]);
});

test("ngày theo giờ Việt Nam", () => {
  assert.equal(homNayVn(new Date("2026-12-31T18:00:00Z")), "2027-01-01");
  assert.equal(homNayVn(new Date("2026-12-31T16:00:00Z")), "2026-12-31");
});

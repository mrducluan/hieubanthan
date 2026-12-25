import assert from "node:assert/strict";
import { test } from "node:test";
import { cauHinhNhip, cuaNhipDang, duoiLyDo, laGiuTheoNhip } from "./nhip-dang.ts";

const C = { nguong: 60, tuan: 3 };
test("dưới 60 % bài vào chỉ mục → giữ nháp, nói rõ con số", () => {
  const k = cuaNhipDang({ tong: 100, da_lap: 40 }, 0, C);
  assert.equal(k.cho, false);
  assert.match((k as { ly_do: string }).ly_do, /^nhịp đăng: Google mới giữ 40 \/ 100 bài.*40 %, cần 60 %/);
  assert.ok(laGiuTheoNhip(`BLOG-10: chưa tự xuất bản: ${(k as { ly_do: string }).ly_do}`));
});
test("đủ 60 % → cho đăng, nhưng tối đa 3 bài trong 7 ngày", () => {
  assert.deepEqual(cuaNhipDang({ tong: 100, da_lap: 60 }, 2, C), { cho: true });
  assert.match((cuaNhipDang({ tong: 100, da_lap: 90 }, 3, C) as { ly_do: string }).ly_do, /7 ngày qua đã đăng 3 bài mới/);
});
test("không có số Google hoặc quá ít bài → chỉ xét giới hạn tuần", () => {
  assert.deepEqual(cuaNhipDang(null, 0, C), { cho: true });
  assert.deepEqual(cuaNhipDang({ tong: 10, da_lap: 0 }, 1, C), { cho: true });
  assert.equal(cuaNhipDang(null, 5, C).cho, false);
});
test("env chỉnh được, 0 là tắt", () => {
  assert.deepEqual(cauHinhNhip({}), { nguong: 60, tuan: 3 });
  assert.deepEqual(cauHinhNhip({ NHIP_DANG_CHI_MUC: "0", NHIP_DANG_BAI_TUAN: "0" }), { nguong: 0, tuan: 0 });
  assert.deepEqual(cuaNhipDang({ tong: 100, da_lap: 0 }, 99, { nguong: 0, tuan: 0 }), { cho: true });
  assert.match(duoiLyDo("nhịp đăng: x"), /máy tự đăng/);
  assert.match(duoiLyDo("điểm 70 < 85"), /sửa rồi/);
});

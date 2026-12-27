// UI-6: thêm chữ ở trang dùng chung mà quên ba bản 繁體 · 简体 · 한국어 → đỏ ngay ở `npm test` (trước chỉ e2e bắt, ở trạng thái mặc định).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { loi, nguon } from "../scripts/chu-ban.mjs";

const THU = new URL("./ban/phu/", import.meta.url);
test("chữ giao diện của ba bản đủ và đúng biến", async () => {
  const ds = await nguon(), sai = [];
  for (const m of ["zh-hant", "zh-hans", "ko"]) {
    const p = JSON.parse(readFileSync(new URL(`${m}.json`, THU), "utf8"));
    for (const x of ds) { const k = x.i.split("|")[0], e = loi(m, x.en, p[k]?.[x.i.slice(k.length + 1)]); if (e) sai.push(`${m} ${x.i.slice(0, 70)}: ${e}`); }
  }
  assert.deepEqual(sai.slice(0, 20), []);
});
test("không tệp sinh nào mang tên undefined / null", () => {
  assert.deepEqual(readdirSync(THU).filter((t) => /undefined|null/.test(t)), []);
});

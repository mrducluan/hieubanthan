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

test("D() chỉ được gọi từ tệp \"use client\" (máy chủ gọi thì trang 500 ở bản build)", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const goc = new URL("..", import.meta.url).pathname, sai = [];
  const di = (d) => { for (const t of readdirSync(d)) { const p = join(d, t); if (t === "node_modules" || t.startsWith(".")) continue;
    if (statSync(p).isDirectory()) di(p); else if (/\.tsx?$/.test(t)) { const s = readFileSync(p, "utf8");
      if (/from "@\/components\/khung\/cau"|from "\.\/cau"/.test(s) && !/^\s*"use client"/.test(s) && !p.endsWith("khung/cau.ts")) sai.push(p.slice(goc.length)); } } };
  for (const d of ["app", "components", "lib"]) di(join(goc, d));
  assert.deepEqual(sai, []);
});

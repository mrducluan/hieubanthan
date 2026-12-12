// HARNESS đợt 1 — test cửa ngân sách (scripts/kiem-ngan-sach.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { demFontFace, soNganSach } from "../scripts/kiem-ngan-sach.mjs";

test("đếm @font-face theo phông, bỏ phông dự phòng", () => {
  const css = "@font-face{font-family:Noto Serif TC;font-weight:600}@font-face{font-family:'Noto Serif TC';font-weight:400}"
    + "@font-face{font-family:Noto Serif TC Fallback;src:local(Arial)}@font-face{font-family:Newsreader}";
  assert.deepEqual(demFontFace(css), { "Noto Serif TC": 2, Newsreader: 1 });
});

test("thêm một độ đậm phông Hán (như PR #449: 108 → 216 khai báo) bị chặn", () => {
  const ns = { css_bo_cuc_gz: 69000, js_bo_cuc_gz: 266000, font_face: { "Noto Serif TC": 108 } };
  const loi = soNganSach({ css_bo_cuc_gz: 102000, js_bo_cuc_gz: 259000, font_face: { "Noto Serif TC": 216 } }, ns);
  assert.equal(loi.length, 2);
  assert.match(loi.join("\n"), /css_bo_cuc_gz/);
  assert.match(loi.join("\n"), /Noto Serif TC/);
  assert.deepEqual(soNganSach({ css_bo_cuc_gz: 67000, js_bo_cuc_gz: 259000, font_face: { "Noto Serif TC": 108 } }, ns), []);
  assert.equal(soNganSach({ css_bo_cuc_gz: 1, js_bo_cuc_gz: 1, font_face: { Lạ: 1 } }, ns).length, 1);
});

test("kiemTenPhongHan: tên phông chữ Hán viết tay phải có trong CSS bản build", async () => {
  const { kiemTenPhongHan } = await import("../scripts/kiem-ngan-sach.mjs");
  const ts = 'export const PHONG_HAN = `"Noto Serif TC", "Noto Serif TC Fallback", serif`;';
  assert.equal(kiemTenPhongHan(ts, "@font-face{font-family:Noto Serif TC;src:url(a)}"), null);
  assert.equal(kiemTenPhongHan(ts, "@font-face{font-family:'Noto Serif TC';}"), null);
  assert.match(kiemTenPhongHan(ts, "@font-face{font-family:__Noto_x;}"), /không có trong CSS/);
  assert.match(kiemTenPhongHan("const X = 1;", ""), /Không đọc được/);
});

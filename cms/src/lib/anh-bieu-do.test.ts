// BLOG-11 — ảnh biểu đồ / sơ đồ + chữ SEO đi kèm. Chạy: node --test --experimental-strip-types src/lib/anh-bieu-do.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { CO_ANH } from "./anh-minh-hoa.ts";
import { altAnh, chuThichAnh, veAnhBieuDo, veAnhSoDo } from "./anh-bieu-do.ts";
import { soChuTungMuc } from "./chuan-hoa-bai.ts";

const coPng = (b: Buffer) => [b.readUInt32BE(16), b.readUInt32BE(20)];
const muc = [
  { ten: "Số chủ đạo là gì", so_chu: 180 }, { ten: "Cách tính số chủ đạo từ ngày sinh", so_chu: 320 },
  { ten: "Ý nghĩa từng số từ 1 đến 9", so_chu: 540 }, { ten: "Sai lầm thường gặp", so_chu: 140 },
];

test("biểu đồ cột + sơ đồ vẽ đúng cỡ, có link/QR khi có đường dẫn", async () => {
  const bd = await veAnhBieuDo({ tieuDe: "Số chủ đạo là gì và cách tính", muc, mang: "than_so", duong: "/blog/so-chu-dao" });
  const sd = await veAnhSoDo({ tieuDe: "Số chủ đạo là gì và cách tính", muc: muc.map((m) => m.ten), mang: "than_so", duong: "/blog/so-chu-dao" });
  const khong = await veAnhBieuDo({ tieuDe: "Số chủ đạo là gì và cách tính", muc, mang: "than_so" });
  assert.deepEqual(coPng(bd), [CO_ANH.width, CO_ANH.height]);
  assert.deepEqual(coPng(sd), [CO_ANH.width, CO_ANH.height]);
  assert.notDeepEqual(bd, khong);
  if (process.env.ANH_RA) { writeFileSync(`${process.env.ANH_RA}/bieu-do.png`, bd); writeFileSync(`${process.env.ANH_RA}/so-do.png`, sd); }
});

test("alt: giữ tiền tố nhận diện, ≤ 160 ký tự, nêu chủ đề, không nhồi từ khoá", () => {
  const tieuDe = "Số chủ đạo là gì và cách tính từ ngày sinh";
  const a = {
    bieu_do: altAnh("bieu_do", { tieuDe, muc: muc.map((m) => m.ten), mang: "than_so" }),
    so_do: altAnh("so_do", { tieuDe, muc: muc.map((m) => m.ten), mang: "than_so" }),
    hoi_dap: altAnh("hoi_dap", { tieuDe, hoi: ["Số chủ đạo có thay đổi theo thời gian không?"], mang: "than_so" }),
    bia: altAnh("bia", { tieuDe, mang: "than_so" }),
  };
  assert.match(a.bieu_do, /^Tóm tắt nhanh:/);
  assert.match(a.so_do, /^Lộ trình bài viết:/);
  assert.match(a.hoi_dap, /^Câu hỏi thường gặp:/);
  for (const s of Object.values(a)) { assert.ok(s.length <= 160 && s.length >= 30, s); assert.doesNotMatch(s, /^Hình ảnh/i); }
  assert.match(a.bia, /Số chủ đạo/);
  for (const l of ["bia", "bieu_do", "so_do", "hoi_dap"] as const) assert.ok(chuThichAnh(l, { muc: muc.map((m) => m.ten) }).length <= 200);
});

test("soChuTungMuc: đếm chữ thật theo H2, bỏ mục < 20 chữ", () => {
  const p = (t: string) => ({ type: "paragraph", children: [{ type: "text", text: t }] });
  const h2 = (t: string) => ({ type: "heading", tag: "h2", children: [{ type: "text", text: t }] });
  const dai = Array.from({ length: 30 }, (_, i) => `chu${i}`).join(" ");
  const r = soChuTungMuc([h2("A"), p(dai), p(dai), h2("B"), p("ngắn quá"), h2("C"), p(dai)] as never);
  assert.deepEqual(r, [{ ten: "A", so_chu: 60 }, { ten: "C", so_chu: 30 }]);
});

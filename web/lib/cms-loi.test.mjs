// Sự cố 10/12/2026: CMS sập (500) → web coi "không có bài" → /blog/<slug> trả 404.
// 404 = không có bài (null); CMS lỗi / quá hạn / 5xx = ném LoiCms khi gọi với nem=true.
import test from "node:test";
import assert from "node:assert/strict";
import { LoiCms, xuLyLoiCms } from "./cms-loi.ts";

test("404 là 'không có bài' → null, kể cả khi nem", () => {
  assert.equal(xuLyLoiCms("/api/bai-viet?x=1", true, 404), null);
});
test("5xx / lỗi mạng / quá hạn: nem=true ném LoiCms (trang bài thành 5xx, không phải 404)", () => {
  for (const st of [500, 502, 503, 401, undefined]) assert.throws(() => xuLyLoiCms("/api/bai-viet", true, st), LoiCms);
});
test("nem=false: giữ hành vi cũ — im lặng, khối phụ không làm vỡ trang", () => {
  for (const st of [404, 500, undefined]) assert.equal(xuLyLoiCms("/api/globals/x", false, st), null);
});
test("thông điệp lỗi không lộ query", () => {
  const e = new LoiCms("/api/bai-viet?where[slug]=bi-mat", 500);
  assert.equal(e.message, "CMS lỗi 500: /api/bai-viet");
});

import { chonBaiDuPhong } from "./cms-loi.ts";
const ban = { tao_luc: "x", bai: [
  { slug: "bai-moi", slug_cu: ["bai-cu", { slug: "bai-co-dau-đ" }], _status: "published" },
  { slug: "nhap-dang-viet", _status: "draft" },
] };
test("bản chụp dự phòng: đúng slug → bài; slug cũ → chuyển hướng; nháp / lạ → null", () => {
  assert.equal(chonBaiDuPhong(ban, "bai-moi").bai.slug, "bai-moi");
  assert.deepEqual(chonBaiDuPhong(ban, "bai-cu"), { chuyen: "bai-moi" });
  assert.deepEqual(chonBaiDuPhong(ban, "bai-co-dau-đ"), { chuyen: "bai-moi" });
  assert.equal(chonBaiDuPhong(ban, "nhap-dang-viet"), null);
  assert.equal(chonBaiDuPhong(ban, "khong-co"), null);
});

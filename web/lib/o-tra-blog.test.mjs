import assert from "node:assert/strict";
import test from "node:test";
import { chenMocOTra, loaiOTra, MOC_O_TRA } from "./o-tra-blog.ts";

test("loại ô theo mảng và ô CMS", () => {
  assert.equal(loaiOTra("tu_dong", "than_so"), "so_chu_dao");
  assert.equal(loaiOTra(null, "chiem_tinh"), "cung_hoang_dao");
  assert.equal(loaiOTra(undefined, "xem_ngay"), "nam_theo_tuoi");
  assert.equal(loaiOTra("tu_dong", "phong_thuy"), "huong_hop_tuoi");
  assert.equal(loaiOTra("tu_dong", "bat_tu"), null);
  assert.equal(loaiOTra("tat", "than_so"), null);
  assert.equal(loaiOTra("cung_hoang_dao", "bat_tu"), "cung_hoang_dao");
  assert.equal(loaiOTra("la", "than_so"), "so_chu_dao");
});

test("chèn mốc trước tiêu đề mục gần 40 % bài, một lần", () => {
  const p = "<p>" + "chữ ".repeat(200) + "</p>";
  const html = `<h2>A</h2>${p}<h2>B</h2>${p}<h3>C</h3>${p}<h2>D</h2>${p}`;
  const kq = chenMocOTra(html);
  assert.ok(kq);
  assert.equal(kq.split(MOC_O_TRA).length, 2);
  const i = kq.indexOf(MOC_O_TRA);
  assert.ok(i >= html.length * 0.4 && i <= html.length * 0.85);
  assert.ok(kq.slice(i + MOC_O_TRA.length).startsWith("<h"));
  assert.equal(kq.replace(MOC_O_TRA, ""), html);
});

test("bài ngắn hoặc không có tiêu đề mục ở giữa → không chèn", () => {
  assert.equal(chenMocOTra("<p>ngắn</p>"), null);
  assert.equal(chenMocOTra("<p>" + "x ".repeat(3000) + "</p>"), null);
  assert.equal(chenMocOTra("<h2>A</h2>" + "<p>" + "x ".repeat(3000) + "</p>"), null);
});

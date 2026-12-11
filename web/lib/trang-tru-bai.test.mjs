import { test } from "node:test";
import assert from "node:assert/strict";
import { trangTruCuaBai } from "./trang-tru-bai.ts";

test("bài số N thần số → trang Ý nghĩa số N", () => {
  assert.equal(trangTruCuaBai({ tieuDe: "Thần số học số 7: ý nghĩa, tính cách", slug: "than-so-hoc-so-7", mang: "than_so" })?.duong, "/than-so/y-nghia-so/so-7");
  assert.equal(trangTruCuaBai({ tieuDe: "Con số 11 trong thần số học", slug: "x", mang: "than_so" })?.duong, "/than-so/y-nghia-so/so-11");
  assert.equal(trangTruCuaBai({ tieuDe: "Ý nghĩa đầy đủ", slug: "than-so-hoc-so-9", mang: "than_so" })?.duong, "/than-so/y-nghia-so/so-9");
});

test("mơ hồ hoặc không có trang → null", () => {
  assert.equal(trangTruCuaBai({ tieuDe: "Số 5 và số 7 có hợp nhau không", slug: "so-5-va-so-7", mang: "than_so" }), null);
  assert.equal(trangTruCuaBai({ tieuDe: "Thần số học là gì? Cách đọc 4 con số", slug: "than-so-hoc-la-gi", mang: "than_so" })?.duong, "/than-so");
  assert.equal(trangTruCuaBai({ tieuDe: "Số 10 có ý nghĩa gì", slug: "so-10", mang: "than_so" }), null);
  assert.equal(trangTruCuaBai({ tieuDe: "Mẹo đặt bàn làm việc", slug: "meo", mang: "phong_thuy" }), null);
});

test("X là gì → trang trụ đúng môn", () => {
  assert.equal(trangTruCuaBai({ tieuDe: "Bát tự là gì? Cách đọc tứ trụ cho người mới", slug: "bat-tu-la-gi", mang: "bat_tu" })?.duong, "/bat-tu");
  assert.equal(trangTruCuaBai({ tieuDe: "Phong thủy là gì?", slug: "phong-thuy-la-gi", mang: "phong_thuy" })?.duong, "/phong-thuy");
  // "là gì" nằm sau một cụm khác: chỉ xét phần trước "là gì"
  assert.equal(trangTruCuaBai({ tieuDe: "Dụng thần là gì trong Bát tự", slug: "dung-than", mang: "bat_tu" }), null);
});

test("soát PR #505: chỉ số khác không trỏ trang Ý nghĩa số; 'là gì' chỉ khi đúng tên môn", () => {
  assert.equal(trangTruCuaBai({ tieuDe: "Năm cá nhân số 7 nên làm gì", mang: "than_so" }), null);
  assert.equal(trangTruCuaBai({ tieuDe: "Thử thách số 3 trong thần số học", mang: "than_so" }), null);
  assert.equal(trangTruCuaBai({ tieuDe: "Cung Mệnh trong Tử vi là gì?", mang: "tu_vi" }), null);
  assert.equal(trangTruCuaBai({ tieuDe: "Số 7 trong gia đình: người cha số 7", mang: "than_so" })?.duong, "/than-so/y-nghia-so/so-7");
  assert.equal(trangTruCuaBai({ tieuDe: "Thần số học là gì? Cách tính cho người mới", mang: "than_so" })?.duong, "/than-so");
});

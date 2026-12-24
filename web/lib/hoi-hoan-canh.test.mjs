import test from "node:test";
import assert from "node:assert/strict";
import { dangDeSau, luaChonTheoTuoi, tuoiTron } from "./hoi-hoan-canh.ts";

test("tuổi tròn theo sinh nhật", () => {
  assert.equal(tuoiTron({ ngay: 14, thang: 9, nam: 1992 }, new Date(2026, 11, 24)), 34);
  assert.equal(tuoiTron({ ngay: 25, thang: 12, nam: 2010 }, new Date(2026, 11, 24)), 15);
  assert.equal(tuoiTron({ ngay: 24, thang: 12, nam: 2010 }, new Date(2026, 11, 24)), 16);
});

test("lựa chọn theo tuổi: dưới 16 không hỏi, con đã lớn từ 30, nghỉ hưu từ 40", () => {
  assert.deepEqual(luaChonTheoTuoi("tinh_trang", 15), []);
  assert.equal(luaChonTheoTuoi("con_cai", 25).includes("con_lon"), false);
  assert.equal(luaChonTheoTuoi("con_cai", 30).includes("con_lon"), true);
  assert.equal(luaChonTheoTuoi("cong_viec", 39).includes("nghi_huu"), false);
  assert.equal(luaChonTheoTuoi("cong_viec", 64).includes("nghi_huu"), true);
});

test("để sau: 30 ngày không hỏi lại, mốc hỏng hoặc ở tương lai thì hỏi", () => {
  const nay = new Date("2026-12-24T03:00:00Z");
  assert.equal(dangDeSau("2026-12-01T00:00:00Z", nay), true);
  assert.equal(dangDeSau("2026-11-01T00:00:00Z", nay), false);
  assert.equal(dangDeSau(null, nay), false);
  assert.equal(dangDeSau("rác", nay), false);
  assert.equal(dangDeSau("2027-01-01T00:00:00Z", nay), false);
});

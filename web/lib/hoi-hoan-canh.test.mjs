import test from "node:test";
import assert from "node:assert/strict";
import { dangDeSau, luaChonTheoTuoi, tuoiTron, hoanCanhDeLuu, tuoiNhap } from "./hoi-hoan-canh.ts";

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

test("lưu: chỉ giữ điều hợp lệ và hợp tuổi; dưới 16 tuổi bỏ hết; giá trị cũ vẫn giữ", () => {
  assert.deepEqual(hoanCanhDeLuu({ tinh_trang: "ket_hon", con_cai: "con_lon", cong_viec: "nghi_huu" }, 24), { tinh_trang: "ket_hon" });
  assert.deepEqual(hoanCanhDeLuu({ tinh_trang: "co_doi", con_cai: "lạ" }, 40), { tinh_trang: "co_doi" });
  assert.deepEqual(hoanCanhDeLuu({ tinh_trang: "doc_than" }, 15), {});
});
test("tuổi đang nhập: ngày âm cộng một tháng, chưa đủ ngày thì -1", () => {
  const nay = new Date("2027-01-01T03:00:00Z");
  assert.equal(tuoiNhap("duong", 15, 12, 2010, nay), 16);
  assert.equal(tuoiNhap("am", 15, 12, 2010, nay), 15);
  assert.equal(tuoiNhap("duong", 0, 0, 2010, nay), -1);
});

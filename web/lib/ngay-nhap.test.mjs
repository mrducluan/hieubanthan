import test from "node:test";
import assert from "node:assert/strict";
import { NGAY_TRONG, duO, isoDuong, ngayDu, raDuong, tachNgay, tuIso } from "./ngay-nhap.ts";

const nay = new Date("2027-01-01T05:00:00Z");
const n = (ngay, thang, nam, lich = "duong") => ({ ...NGAY_TRONG, ngay, thang, nam, lich });

test("dán cả ngày: mọi cách viết hay gặp", () => {
  for (const s of ["24/10/1988", "24-10-1988", "24.10.1988", "24 10 1988", "24101988", "1988-10-24", " 24 / 10 / 1988 "]) assert.deepEqual(tachNgay(s), { ngay: "24", thang: "10", nam: "1988" }, s);
  for (const s of ["24", "241019", "40/10/1988", "24/13/1988", "abc"]) assert.equal(tachNgay(s), null, s);
});
test("nhảy ô đúng lúc: 4 ở ô ngày là đủ, 1 thì chờ", () => {
  assert.deepEqual(["1", "3", "4", "15"].map((v) => duO("ngay", v)), [false, false, true, true]);
  assert.deepEqual(["1", "2", "12"].map((v) => duO("thang", v)), [false, true, true]);
  assert.deepEqual(["198", "1988"].map((v) => duO("nam", v)), [false, true]);
});
test("ngày đủ và có thật; âm lịch tối đa 30; không ở tương lai", () => {
  assert.equal(ngayDu(n("31", "2", "1990"), nay), false);
  assert.equal(ngayDu(n("29", "2", "1988"), nay), true);
  assert.equal(ngayDu(n("30", "2", "1990", "am"), nay), true);
  assert.equal(ngayDu(n("31", "1", "1990", "am"), nay), false);
  assert.equal(ngayDu(n("2", "1", "2027"), nay), false);
  assert.equal(ngayDu(n("2", "1", "27"), nay), false);
});
test("ISO hai chiều; đang nhập âm thì không coi là ngày dương", () => {
  assert.equal(isoDuong(tuIso("1988-02-09")), "1988-02-09");
  assert.equal(isoDuong(n("9", "2", "1988", "am")), "");
  assert.deepEqual(tuIso(""), NGAY_TRONG);
});
test("ngày âm hỏi engine, ngày dương không gọi gì", async () => {
  const goi = [];
  const gia = async (url, than) => { goi.push([url, than]); return { duong: { ngay: 2, thang: 12, nam: 1988 } }; };
  assert.equal(await raDuong(n("9", "2", "1988"), gia), "1988-02-09");
  assert.equal(goi.length, 0);
  assert.equal(await raDuong({ ...n("24", "10", "1988", "am"), nhuan: true }, gia, "ha-noi"), "1988-12-02");
  assert.deepEqual(goi[0][1], { chieu: "am_sang_duong", ngay: 24, thang: 10, nam: 1988, nhuan: true, noi_sinh: "ha-noi" });
});

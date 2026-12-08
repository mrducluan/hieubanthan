import test from "node:test";
import assert from "node:assert/strict";
import { docNgaySinh, gioHopLe } from "./ngay-sinh-nha.ts";

const H = "2026-12-07";
const d = (lich, ngay, thang, nam) => docNgaySinh({ lich, ngay, thang, nam, homNay: H });

test("chỉ nhớ năm: để trống ngày và tháng", () => {
  assert.deepEqual(d("duong", "", "", "1965"), { ok: true, chiNam: true, nam: 1965 });
  assert.deepEqual(d("am", " ", "", "1965"), { ok: true, chiNam: true, nam: 1965 });
});

test("thiếu một trong hai ô ngày / tháng → báo, không đoán", () => {
  assert.equal(d("duong", "17", "", "1990").loi, "thieu_ngay_thang");
  assert.equal(d("duong", "", "5", "1990").loi, "thieu_ngay_thang");
});

test("năm sai / thiếu", () => {
  assert.equal(d("duong", "", "", "").loi, "thieu_nam");
  assert.equal(d("duong", "", "", "65").loi, "nam_sai");
  assert.equal(d("duong", "", "", "1900").loi, "nam_sai");
  assert.equal(d("duong", "", "", "2027").loi, "nam_sai");
});

test("ngày dương có thật, không ở tương lai", () => {
  assert.deepEqual(d("duong", "17", "05", "1990"), { ok: true, chiNam: false, lich: "duong", ngay: 17, thang: 5, nam: 1990 });
  assert.equal(d("duong", "31", "02", "1990").loi, "ngay_sai");
  assert.equal(d("duong", "29", "02", "2023").loi, "ngay_sai");
  assert.equal(d("duong", "29", "02", "2024").ok, true);
  assert.equal(d("duong", "08", "12", "2026").loi, "tuong_lai");
  assert.equal(d("duong", "07", "12", "2026").ok, true);
});

test("ngày âm: tối đa 30, engine kiểm tiếp", () => {
  assert.equal(d("am", "30", "12", "1988").ok, true);
  assert.equal(d("am", "31", "1", "1988").loi, "ngay_sai");
  assert.equal(d("am", "1", "13", "1988").loi, "ngay_sai");
});

test("giờ HH:MM", () => {
  assert.ok(gioHopLe("23:59")); assert.ok(gioHopLe("00:00"));
  assert.ok(!gioHopLe("24:00")); assert.ok(!gioHopLe("7:30"));
});

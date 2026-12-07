import { test } from "node:test";
import assert from "node:assert/strict";
import { khoaNguoiMacDinh, ngayVnLui, taoKhoaVinhVien } from "./sao-xem-truoc.ts";

const BM = "secret_key_16_chars_min";
const ls = { birth_date: "1988-12-02", birth_time: "23:00", gender: "nam", noi_sinh: "ha_noi" };
const k = (d, ngay = "2026-12-07", mo = "tuvi") => taoKhoaVinhVien(BM, mo, khoaNguoiMacDinh(d, ngay));

test("MV-1: cùng người → cùng khoá mọi ngày, mọi lựa chọn xem", () => {
  const goc = k({ la_so: ls });
  assert.match(goc, /^lg:v:[0-9a-f]{40}$/);              // giữ tiền tố lg: cho 0025 (quà tặng chương)
  assert.equal(k({ la_so: ls }, "2027-05-01"), goc);       // ngày khác
  assert.equal(k({ la_so: { ...ls, lich: "trung", hoa_linh: "trung", luu_nguyet: "tieu_han", gio_sinh: "mat_troi" } }), goc);
  assert.equal(k({ la_so: { ...ls, noi_sinh: "tp_ho_chi_minh", tinh_trang: "ket_hon", con_cai: "con_nho" } }), goc);
});

test("MV-1: người khác / mảng khác → khoá khác", () => {
  const goc = k({ la_so: ls });
  assert.notEqual(k({ la_so: { ...ls, birth_date: "1988-12-03" } }), goc);
  assert.notEqual(k({ la_so: { ...ls, birth_time: "21:00" } }), goc);
  assert.notEqual(k({ la_so: { ...ls, gender: "nu" } }), goc);
  assert.notEqual(k({ la_so: { ...ls, do_tin_gio: "unknown" } }), goc);
  assert.notEqual(k({ la_so: ls }, "2026-12-07", "battu"), goc);
});

test("MV-1: Thời gian tới theo năm; thiếu năm → theo ngày như cũ", () => {
  const a = k({ ngay_sinh: "1988-12-02", nam: 2027, la_so: ls }, "2026-12-07", "thoi_gian");
  assert.equal(k({ ngay_sinh: "1988-12-02", nam: 2027 }, "2027-03-01", "thoi_gian"), a);
  assert.notEqual(k({ ngay_sinh: "1988-12-02", nam: 2028 }, "2026-12-07", "thoi_gian"), a);
  assert.notEqual(k({ ngay_sinh: "1988-12-02" }, "2026-12-07", "thoi_gian"), k({ ngay_sinh: "1988-12-02" }, "2026-12-08", "thoi_gian"));
});

test("ngayVnLui theo giờ Việt Nam", () => {
  const d = new Date("2026-12-06T18:30:00Z");              // 01:30 ngày 7/12 giờ VN
  assert.equal(ngayVnLui(d, 0), "2026-12-07");
  assert.equal(ngayVnLui(d, 1), "2026-12-06");
});

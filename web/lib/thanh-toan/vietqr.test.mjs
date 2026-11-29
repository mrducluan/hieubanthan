import test from "node:test";
import assert from "node:assert/strict";
import { chuoiVietQr, crc16, docTlv, nganHang } from "./vietqr.ts";
import { maHoaQr } from "../qr.ts";

test("crc16: giá trị kiểm chuẩn CCITT-FALSE", () => {
  assert.equal(crc16("123456789"), "29B1");
});

test("chuoiVietQr: đủ trường, CRC khớp, đọc lại đúng số tiền + nội dung", () => {
  const s = chuoiVietQr({ bin: "970416", soTaiKhoan: "13917081", soTien: 59000, noiDung: "HBT0100014" });
  const t = docTlv(s);
  assert.equal(t["00"], "01");
  assert.equal(t["01"], "12");
  assert.equal(t["53"], "704");
  assert.equal(t["54"], "59000");
  assert.equal(t["58"], "VN");
  assert.equal(docTlv(t["62"])["08"], "HBT0100014");
  const tk = docTlv(t["38"]);
  assert.equal(tk["00"], "A000000727");
  assert.equal(tk["02"], "QRIBFTTA");
  assert.deepEqual(docTlv(tk["01"]), { "00": "970416", "01": "13917081" });
  assert.equal(t["63"], crc16(s.slice(0, -4)));
  assert.ok(maHoaQr(s).phienBan <= 10);
});

test("chuoiVietQr: từ chối đầu vào lạ (nơi gọi rơi về trang Pay2S)", () => {
  assert.throws(() => chuoiVietQr({ bin: "97041", soTaiKhoan: "1391", soTien: 1, noiDung: "HBT1" }));
  assert.throws(() => chuoiVietQr({ bin: "970416", soTaiKhoan: "13917081", soTien: 0, noiDung: "HBT1" }));
  assert.throws(() => chuoiVietQr({ bin: "970416", soTaiKhoan: "13917081", soTien: 1, noiDung: "HBT-1" }));
});

test("nganHang: mã Pay2S hay gặp ra BIN, mã lạ → null", () => {
  assert.equal(nganHang("acb")?.bin, "970416");
  assert.equal(nganHang("MBB")?.bin, "970422");
  assert.equal(nganHang("XYZ"), null);
});

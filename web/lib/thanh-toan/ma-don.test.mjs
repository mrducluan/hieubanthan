import test from "node:test";
import assert from "node:assert/strict";
import { maDonTrongNoiDung, maPay2s } from "./ma-don.ts";

test("nội dung chuyển khoản gõ tay chữ O thay số 0 vẫn ra đúng đơn (đơn 100028, 26/12/2026)", () => {
  assert.equal(maDonTrongNoiDung("HBTO100028 GD 6360MSCBS2QQFWEG 261226-11:55:11"), 100028);
  assert.equal(maDonTrongNoiDung("MBVCB.123.hbto100028.CT tu 0123"), 100028);
});

test("mọi mã có số 0: đổi từng số 0, hay tất cả, thành chữ O đều đọc ra đúng đơn", () => {
  for (const ma of [100001, 100020, 100028, 100100, 101010, 200000, 999999, 1000000, 9000009]) {
    const so = maPay2s(ma).slice(3);
    const kieu = [so.replaceAll("0", "O"), ...[...so].flatMap((c, i) => (c === "0" ? [`${so.slice(0, i)}O${so.slice(i + 1)}`] : []))];
    for (const k of kieu) for (const nd of [`HBT${k}`, `HBT${k} GD 9`, `QR - hbt ${k.toLowerCase()} 123456`])
      assert.equal(maDonTrongNoiDung(nd), ma, nd);
  }
});

test("không đọc nhầm sang đơn khác", () => {
  assert.equal(maDonTrongNoiDung("HBT0100028OCB"), 100028);     // chữ O của tên ngân hàng dính liền không thành số 0
  assert.equal(maDonTrongNoiDung("HBTO100028OCB"), 100028);
  assert.equal(maDonTrongNoiDung("HBT01000012 GD 9"), 1000012); // mã dài hơn giữ như cũ
  for (const x of ["HBTO1000289", "HBTOOOOOOO", "HBTO10002", "ung ho HBT", "DOIXU119052 GD 6276", "", null])
    assert.equal(maDonTrongNoiDung(x), null, String(x));
});

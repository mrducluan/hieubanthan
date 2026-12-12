import test from "node:test";
import assert from "node:assert/strict";
import { utcTuPhutLech, nhanUtc, noiTuMuiGio, nhanMuiGio, datBanHien, docBanHien, ngheBanHien } from "./mui-gio-may.ts";

test("độ lệch từ getTimezoneOffset, làm tròn 15 phút, giới hạn −12…+14", () => {
  assert.equal(utcTuPhutLech(-420), 7);      // Việt Nam
  assert.equal(utcTuPhutLech(-300), 5);      // Pakistan (ảnh chủ dự án gửi: GMT+5)
  assert.equal(utcTuPhutLech(-330), 5.5);    // Ấn Độ
  assert.equal(utcTuPhutLech(-345), 5.75);   // Nepal
  assert.equal(utcTuPhutLech(480), -8);      // Los Angeles giờ chuẩn
  assert.equal(utcTuPhutLech(0), 0);
  assert.equal(utcTuPhutLech(-900), null);
});

test("nhãn UTC đọc được", () => {
  assert.equal(nhanUtc(7), "UTC+7");
  assert.equal(nhanUtc(5.5), "UTC+5:30");
  assert.equal(nhanUtc(-3), "UTC−3");
  assert.equal(nhanUtc(-9.5), "UTC−9:30");
  assert.equal(nhanUtc(0), "UTC");
});

test("tên nơi từ múi giờ IANA", () => {
  assert.equal(noiTuMuiGio("Asia/Karachi"), "Karachi");
  assert.equal(noiTuMuiGio("America/Argentina/Buenos_Aires"), "Buenos Aires");
  assert.equal(noiTuMuiGio("Etc/GMT-5"), null);
  assert.equal(noiTuMuiGio("UTC"), null);
  assert.equal(nhanMuiGio(5, "Asia/Karachi"), "UTC+5 · Karachi");
  assert.equal(nhanMuiGio(7, "Asia/Ho_Chi_Minh"), "UTC+7");
});

test("kho bàn đang hiện báo cho người nghe", () => {
  let lan = 0;
  const bo = ngheBanHien(() => { lan += 1; });
  datBanHien({ ban: { x: 1 }, utc: 5, iana: "Asia/Karachi" });
  assert.equal(lan, 1);
  assert.equal(docBanHien().utc, 5);
  bo();
  datBanHien(null);
  assert.equal(lan, 1);
  assert.equal(docBanHien(), null);
});

test("làm tròn kinh độ 0,1° (không giữ vị trí chính xác)", async () => {
  const { lamTronKinhDo } = await import("./mui-gio-may.ts");
  assert.equal(lamTronKinhDo(76.94567), 76.9);
  assert.equal(lamTronKinhDo(-122.419), -122.4);
});

import test from "node:test";
import assert from "node:assert/strict";
import { dungIcs, gapDong, khungUtc } from "./ics.ts";
import { suKien90 } from "./chin-muoi-ngay.ts";

const kq = (tu) => ({ tu, den: "2027-03-25", so_ngay: 90, tom: "", hang: [], thieu: [], cach_doc: "",
  dang_de_y: [{ kieu: "cung_thuan", tu, den: "2027-01-07", tieu_de: "Hai lá số cùng thuận", viec: "Bắt đầu; rồi giữ nhịp, đều tay.", moc: [] },
    { kieu: "mot_cham", tu: "2027-03-10", den: "2027-03-25", tieu_de: "Tử vi: cân bằng", viec: "Chừa thời gian.", moc: [] }],
  moc: [{ ngay: "2027-02-28", ten: "Thổ tinh vuông Mặt Trời", ky_hieu: "", huong: "cang", ve: "sức lực", loi: "Làm chậm lại." }] });
const chu = { sao: "Chiêm tinh", ve: (v) => `Nói về: ${v}.`, den: (d) => `đến ${d}`, ghiChu: "Nhịp gợi ý." };
const U = "https://hieuban.com/thoi-gian-toi";

test("sự kiện: ngày cuối tính trọn, qua tháng, có báo 9 giờ, không chiếm lịch", () => {
  const s = dungIcs(suKien90(kq("2026-12-27"), { quang: true, sao: true }, chu, U), new Date("2026-12-27T03:04:05Z"));
  assert.equal(s.match(/BEGIN:VEVENT/g).length, 3);
  assert.match(s, /DTSTART;VALUE=DATE:20261227\r\nDTEND;VALUE=DATE:20270108\r\n/);
  assert.match(s, /DTSTART;VALUE=DATE:20270228\r\nDTEND;VALUE=DATE:20270301\r\n/);
  assert.match(s, /DTSTAMP:20261227T030405Z/);
  assert.equal(s.match(/TRIGGER:PT9H/g).length, 3);
  assert.equal(s.match(/TRANSP:TRANSPARENT/g).length, 3);
  assert.match(s, /DTSTART;VALUE=DATE:20270310\r\nDTEND;VALUE=DATE:20270311\r\nSUMMARY:Tử vi: cân bằng \(đến 2027-03-25\)/);   // quãng 16 ngày → một ngày
  assert.ok(s.endsWith("END:VCALENDAR\r\n"));
});
test("dấu ; , và xuống dòng được thoát; không dòng nào quá 75 byte; ghép lại nguyên chữ", () => {
  const s = dungIcs(suKien90(kq("2026-12-27"), { quang: true, sao: true }, chu, U));
  for (const d of s.split("\r\n")) assert.ok(Buffer.byteLength(d) <= 75, d);
  assert.match(s.replace(/\r\n /g, ""), /DESCRIPTION:Bắt đầu\\; rồi giữ nhịp\\, đều tay\.\\n\\nNhịp gợi ý\.\\nhttps:/);
  const dai = "Đ".repeat(200);
  assert.equal(gapDong(dai).replace(/\r\n /g, ""), dai);
});
test("tải lại hôm sau: cùng mã sự kiện (lịch không nhân đôi); mã không trùng nhau", () => {
  const ma = (tu) => suKien90(kq(tu), { quang: true, sao: true }, chu, U).map((x) => x.uid);
  assert.deepEqual(ma("2026-12-27"), ma("2026-12-28"));
  assert.equal(new Set(ma("2026-12-27")).size, 3);
  // quãng chạm mép 90 ngày: hôm sau mép lùi thêm một ngày, vẫn là cùng sự kiện
  const mai = kq("2026-12-28"); mai.den = "2027-03-26"; mai.dang_de_y[1].den = "2027-03-26";
  assert.deepEqual(suKien90(mai, { quang: true, sao: true }, chu, U).map((x) => x.uid), ma("2026-12-27"));
});
test("chỉ xuất nhóm đã chọn", () => {
  assert.equal(suKien90(kq("2026-12-27"), { quang: false, sao: true }, chu, U).length, 1);
  assert.equal(suKien90(kq("2026-12-27"), { quang: false, sao: false }, chu, U).length, 0);
});
test("khung giờ → thời điểm thật theo múi giờ; qua nửa đêm; nhắc trước 30 phút", () => {
  const iso = (k) => k && [k.tu.toISOString(), k.den.toISOString()];
  assert.deepEqual(iso(khungUtc("2026-12-27", "09:00–11:00", 7)), ["2026-12-27T02:00:00.000Z", "2026-12-27T04:00:00.000Z"]);
  assert.deepEqual(iso(khungUtc("2026-12-27", "23:00–24:00", -8)), ["2026-12-28T07:00:00.000Z", "2026-12-28T08:00:00.000Z"]);
  assert.deepEqual(iso(khungUtc("2026-12-27", "23:00–01:00", 5.5)), ["2026-12-27T17:30:00.000Z", "2026-12-27T19:30:00.000Z"]);
  assert.equal(khungUtc("2026-12-27", "lạ", 7), null);
  const s = dungIcs([{ uid: "a", tu: "2026-12-27", gio: khungUtc("2026-12-27", "09:00–11:00", 7), ten: "x", moTa: "y", url: U }]);
  assert.match(s, /DTSTART:20261227T020000Z\r\nDTEND:20261227T040000Z\r\n/);
  assert.match(s, /TRIGGER:-PT30M/);
});

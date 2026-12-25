import assert from "node:assert/strict";
import { test } from "node:test";
import { giaTriForm, khacNhau, khopTim, neoNhom } from "./cai-dat-qt.ts";

test("số: 5 và ' 5 ' như nhau; xoá trống là có đổi; bật tắt so đúng kiểu", () => {
  const so = { loai: "so" }, bat = { loai: "bat_tat" }, chu = { loai: "chu" };
  assert.equal(khacNhau(so, " 5 ", 5), false); assert.equal(khacNhau(so, "6", 5), true); assert.equal(khacNhau(so, "", 5), true);
  assert.equal(khacNhau(so, "0", 5), true); assert.equal(khacNhau(so, "", 0), true);
  assert.equal(khacNhau(bat, false, undefined), false); assert.equal(khacNhau(bat, true, false), true);
  assert.equal(khacNhau(chu, "Tết ", "Tết"), false); assert.equal(giaTriForm(chu, null), "");
});
test("tìm không cần dấu, đủ mọi từ; neo nhóm gọn", () => {
  const c = { ten: "Giá luận giải", moTa: "Số Sao mỗi báo cáo", nhom: "Luận giải toàn bộ", khoa: "luan_giai.gia_sao" };
  assert.equal(khopTim(c, "gia sao"), true); assert.equal(khopTim(c, "hội viên"), false); assert.equal(khopTim(c, ""), true);
  assert.equal(neoNhom("LÌ XÌ TẾT 2027"), "nhom-li-xi-tet-2027"); assert.equal(neoNhom("Đi & về"), "nhom-di-ve");
});

import test from "node:test";
import assert from "node:assert/strict";
import { buoiCuaPhut, gocCuaSo, nhipTuNeo, soTrenMat, NEO_NHIP } from "./nhip-trang.ts";

test("neo của nhịp và của khối trong nhịp mở đúng nhịp", () => {
  assert.equal(nhipTuNeo("#ve-toi"), "toi");
  assert.equal(nhipTuNeo("#huy-hieu"), "toi");          // /ban-than#huy-hieu cũ
  assert.equal(nhipTuNeo("#tuan-nay"), "tuan");         // thông báo sáng thứ Hai
  assert.equal(nhipTuNeo("tuan-thang"), "tuan");
  assert.equal(nhipTuNeo("#thang-nay-nha"), "tuan");    // thông báo giao tiết có nhà đã lưu
  for (const n of ["#the-hom-nay", "#hom-qua", "#nhac-hom-nay", "#ba-la", "#hoi-sau-30"]) assert.equal(nhipTuNeo(n), "hom_nay");
  for (const [k, v] of Object.entries(NEO_NHIP)) assert.equal(nhipTuNeo(`#${v}`), k);
});
test("neo lạ, rỗng, có ký tự lạ → null (không tự nhảy nhịp)", () => {
  for (const n of ["", "#", null, undefined, "#khong-biet", "#<script>", "#A", "#" + "a".repeat(60)]) assert.equal(nhipTuNeo(n), null);
});
test("buổi theo phút trong ngày; không biết giờ → null", () => {
  assert.equal(buoiCuaPhut(0), "sang");
  assert.equal(buoiCuaPhut(659), "sang");
  assert.equal(buoiCuaPhut(660), "trua");
  assert.equal(buoiCuaPhut(1079), "trua");
  assert.equal(buoiCuaPhut(1080), "toi");
  assert.equal(buoiCuaPhut(1439), "toi");
  for (const p of [null, undefined, -1, 1440, NaN]) assert.equal(buoiCuaPhut(p), null);
});
test("chỉ số 1–9 engine trả mới được chấm trên mặt số; số kép không rút gọn ở web", () => {
  for (let n = 1; n <= 9; n++) assert.equal(soTrenMat(n), n);
  for (const n of [0, 10, 11, 22, 33, 4.5, "4", null, undefined]) assert.equal(soTrenMat(n), null);
});
test("góc trên mặt số: 9 ở đỉnh, mỗi số cách nhau 40°", () => {
  assert.equal(gocCuaSo(9), 0);
  assert.equal(gocCuaSo(1), 40);
  assert.equal(gocCuaSo(5), 200);
  assert.equal(gocCuaSo(8), 320);
});

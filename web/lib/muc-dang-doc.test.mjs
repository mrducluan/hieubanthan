import test from "node:test";
import assert from "node:assert/strict";
import { mucDangDoc } from "./muc-dang-doc.ts";

test("chưa cuộn tới mục nào → mục đầu tiên có trên trang", () => {
  assert.equal(mucDangDoc([{ id: "a", top: null }, { id: "b", top: 300 }, { id: "c", top: 900 }], 200), "b");
});
test("mục cuối cùng đã qua vạch thắng — khối không có mục riêng thuộc mục đứng trước", () => {
  const moc = [{ id: "guong", top: -3000 }, { id: "luan", top: -2000 }, { id: "ban-do", top: 150 }, { id: "la-so", top: 900 }];
  assert.equal(mucDangDoc(moc, 200), "ban-do");
  assert.equal(mucDangDoc(moc, 100), "luan");
});
test("khối lồng nhau: lá số chứa lưu nguyệt → tới lưu nguyệt thì lưu nguyệt sáng", () => {
  assert.equal(mucDangDoc([{ id: "la-so", top: -1500 }, { id: "luu-nguyet", top: 120 }, { id: "cong-cu", top: 700 }], 200), "luu-nguyet");
});
test("khối đang ẩn bị bỏ qua; không có khối nào → chuỗi rỗng", () => {
  assert.equal(mucDangDoc([{ id: "a", top: -10 }, { id: "b", top: null }], 200), "a");
  assert.equal(mucDangDoc([], 200), "");
});

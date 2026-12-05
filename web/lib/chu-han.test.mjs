import { test } from "node:test";
import assert from "node:assert/strict";
import { coHan, tachHan } from "./chu-han.ts";

test("câu lẫn Việt – Hán: chỉ khối chữ Hán (kể cả dấu câu CJK giữa / cuối) là đoạn Hán", () => {
  const d = tachHan("Sách xưa ghi nguyên văn «世爲己﹐應爲人» — nghĩa là…");
  assert.deepEqual(d, [
    { chu: "Sách xưa ghi nguyên văn «", han: false },
    { chu: "世爲己﹐應爲人", han: true },
    { chu: "» — nghĩa là…", han: false },
  ]);
  assert.deepEqual(tachHan("「坎宮為正福德宮」"), [{ chu: "「坎宮為正福德宮」", han: true }]);
});

test("không có chữ Hán → một đoạn Việt; chuỗi rỗng → rỗng; nhiều khối Hán tách riêng", () => {
  assert.deepEqual(tachHan("Hoàn toàn chữ Việt."), [{ chu: "Hoàn toàn chữ Việt.", han: false }]);
  assert.deepEqual(tachHan(""), []);
  const d = tachHan("A 生 b 延年 c");
  assert.deepEqual(d.filter((x) => x.han).map((x) => x.chu), ["生", "延年"]);
  assert.equal(d.map((x) => x.chu).join(""), "A 生 b 延年 c");
});

test("coHan", () => {
  assert.equal(coHan("Thiên Y 天乙"), true);
  assert.equal(coHan("Thiên Y"), false);
});

test("CJK Ext-B+ và dấu câu CJK liên tiếp kề chữ Hán vẫn gom vào đoạn Hán; dấu đứng một mình giữ đoạn Việt", () => {
  assert.deepEqual(tachHan("「世爲己。」"), [{ chu: "「世爲己。」", han: true }]);
  assert.deepEqual(tachHan("Sách 《𠀀字》 ghi."), [
    { chu: "Sách ", han: false },
    { chu: "《𠀀字》", han: true },
    { chu: " ghi.", han: false },
  ]);
  assert.equal(coHan("𠀀"), true);
  assert.deepEqual(tachHan("Chỉ có dấu「」không có Hán"), [{ chu: "Chỉ có dấu「」không có Hán", han: false }]);
});

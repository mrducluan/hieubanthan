import test from "node:test";
import assert from "node:assert/strict";
import { lanHopLe, laTrung, thanGui } from "./tarot-lap-lai.ts";

const l = (...m) => m.map((id) => ({ id, nguoc: false }));
const a = { trai_bai: "ba_la_loi_khuyen", la: l("dai_1", "coc_5", "gay_3"), chu_de: "cong_viec", cau: "Tôi có nên nghỉ việc?", id: "1" };
const b = { trai_bai: "mot_la", la: l("coc_5"), chu_de: null, cau: "", id: "2" };

test("lá trùng giữa hai lần rút", () => { assert.deepEqual(laTrung([a, b]), ["coc_5"]); assert.deepEqual(laTrung([a]), []); });
test("bản lưu thiếu lá hoặc trùng lá bị bỏ", () => {
  assert.equal(lanHopLe([a, b, { ...a, la: l("dai_1") }, { ...a, la: l("dai_1", "dai_1", "dai_2") }], { mot_la: 1, ba_la_loi_khuyen: 3 }).length, 2);
});
test("thân gửi đi không mang câu hỏi", () => {
  const s = JSON.stringify(thanGui([a, b]));
  assert.ok(!s.includes("nghỉ việc") && !s.includes("cau"));
  assert.deepEqual(Object.keys(thanGui([b]).lan[0]), ["trai_bai", "la"]);
});

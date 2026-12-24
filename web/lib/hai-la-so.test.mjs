import test from "node:test";
import assert from "node:assert/strict";
import { locDong } from "./hai-la-so.ts";

test("chỉ giữ mảng cả hai lá số có mức, gắn cùng / khác", () => {
  const d = locDong([
    { ma: "cong_viec", ten: "Công việc", muc: { tuvi: "thuan", battu: "thuan", nhantuong: null } },
    { ma: "tien_bac", ten: "Tiền bạc", muc: { tuvi: "thuan", battu: "can_chu_dong", nhantuong: "can_bang" } },
    { ma: "suc_khoe", ten: "Sức khoẻ", muc: { tuvi: "can_bang", battu: null } },
    { ma: "la", ten: "Lạ", muc: { tuvi: "tot", battu: "xau" } },
  ]);
  assert.deepEqual(d.map((x) => [x.ma, x.kieu]), [["cong_viec", "cung"], ["tien_bac", "khac"]]);
});

test("đầu vào lạ → rỗng", () => {
  assert.deepEqual(locDong(null), []);
  assert.deepEqual(locDong([null, 3, {}]), []);
});

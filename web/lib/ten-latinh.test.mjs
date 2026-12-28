import test from "node:test";
import assert from "node:assert/strict";
import { coChuCai } from "./chu-cai.ts";
import { goiYLatinh } from "./ten-latinh.ts";
test("tên Hàn gợi sẵn cách viết hộ chiếu: họ trước, tên viết liền", () => {
  for (const [a, b] of [["김민지", "Kim Minji"], ["이서연", "Lee Seoyeon"], ["박 지훈", "Park Jihun"], ["최윤", "Choi Yun"], ["남궁민수", "Namgung Minsu"], ["정하늘", "Jung Haneul"]]) assert.equal(goiYLatinh(a), b);
  for (const x of ["林怡君", "Kim Minji", "김", ""]) assert.equal(goiYLatinh(x), "");
});
test("chỉ tên có chữ cái mới tính được theo tên", () => {
  assert.ok(coChuCai("Đỗ Ân") && coChuCai("Kim Minji"));
  assert.ok(!coChuCai("김민지") && !coChuCai("林怡君") && !coChuCai("A"));
});

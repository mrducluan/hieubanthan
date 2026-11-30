import test from "node:test";
import assert from "node:assert/strict";
import { tachCauDau } from "./cau-dau.ts";

test("tách câu đầu ở dấu chấm có khoảng trắng sau", () => {
  assert.deepEqual(tachCauDau("Ngày sinh của bạn có sức khá mạnh. Cân theo sức ấy, nên bớt Hỏa."),
    ["Ngày sinh của bạn có sức khá mạnh.", "Cân theo sức ấy, nên bớt Hỏa."]);
});

test("thẻ một câu: không in đậm, giữ nguyên", () => {
  const loi = "Có anh em khéo nói, được người lớn quý; anh em giữ lễ với nhau; bản thân giữ chữ tín.";
  assert.deepEqual(tachCauDau(loi), ["", loi]);
});

test("câu đầu quá ngắn hoặc quá dài thì không tách", () => {
  assert.deepEqual(tachCauDau("Tốt. Còn lại dài hơn nhiều."), ["", "Tốt. Còn lại dài hơn nhiều."]);
  const dai = `${"chữ ".repeat(60)}hết. Câu sau.`;
  assert.deepEqual(tachCauDau(dai), ["", dai.trim()]);
});

test("số thập phân / dấu chấm không có khoảng trắng sau không bị cắt", () => {
  const loi = "Tỉ lệ hành Thủy khoảng 1.5 lần hành Hỏa trong lá. Nên bù Hỏa.";
  assert.deepEqual(tachCauDau(loi), ["Tỉ lệ hành Thủy khoảng 1.5 lần hành Hỏa trong lá.", "Nên bù Hỏa."]);
});

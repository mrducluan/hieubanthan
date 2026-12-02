import test from "node:test";
import assert from "node:assert/strict";
import { tachCauDau } from "./cau-dau.ts";

test("tách câu đầu ở dấu chấm có khoảng trắng sau", () => {
  assert.deepEqual(tachCauDau("Ngày sinh của bạn có sức khá mạnh. Cân theo sức ấy, nên bớt Hỏa."),
    ["Ngày sinh của bạn có sức khá mạnh.", "Cân theo sức ấy, nên bớt Hỏa."]);
});

test("thẻ một câu nối bằng dấu chấm phẩy: vế đầu thành ý chính, phần sau viết hoa đầu", () => {
  const loi = "Có anh em khéo nói, được người lớn quý; anh em giữ lễ với nhau; bản thân giữ chữ tín.";
  assert.deepEqual(tachCauDau(loi), ["Có anh em khéo nói, được người lớn quý.", "Anh em giữ lễ với nhau; bản thân giữ chữ tín."]);
});

test("thẻ một câu không dấu chấm phẩy, hoặc vế đầu quá ngắn: giữ nguyên, không in đậm", () => {
  const loi = "Ngại vận động nhưng đời sống đủ đầy và nhà cửa yên ổn.";
  assert.deepEqual(tachCauDau(loi), ["", loi]);
  assert.deepEqual(tachCauDau("Ngắn; phần còn lại của thẻ dài hơn nhiều."), ["", "Ngắn; phần còn lại của thẻ dài hơn nhiều."]);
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

test("thẻ sách xưa: tách câu sách khỏi lời khuyên Nên … (cả dạng '; nên ' chữ thường)", async () => {
  const { tachSach } = await import("./cau-dau.ts");
  assert.deepEqual(tachSach("Sách ghi: Tham Lang vào chỗ sáng thì có hai anh chị em; ở chỗ hãm thì nên là anh em khác mẹ. Nên chú ý giữ công bằng."),
    ["Sách ghi: Tham Lang vào chỗ sáng thì có hai anh chị em; ở chỗ hãm thì nên là anh em khác mẹ.", "Nên chú ý giữ công bằng."]);
  assert.deepEqual(tachSach("Sách ghi: dễ thay đổi ý định; nên tập trung hoàn thành từng việc trước khi mở việc mới."),
    ["Sách ghi: dễ thay đổi ý định.", "Nên tập trung hoàn thành từng việc trước khi mở việc mới."]);
  assert.deepEqual(tachSach("Sách ghi: chỉ có câu sách."), ["Sách ghi: chỉ có câu sách.", ""]);
});

test("không in đậm câu đầu khi phần còn lại quá ngắn (< 10 ký tự)", () => {
  const loi = "Đây là câu mở đầu đủ dài để khớp ngưỡng hai mươi bốn ký tự. Hết rồi.";
  assert.deepEqual(tachCauDau(loi), ["", loi]);
});

import assert from "node:assert/strict";
import test from "node:test";
import { cauHoiTuTen, suaCauHoiFaq, suaHoiDap } from "./faq-sua.ts";

test("câu FAQ lỗi thật trên production được sửa đúng ngữ pháp", () => {
  // Bốn câu của /blog/than-so-hoc-so-7 và các mục của /blog/bazi-bat-tu (đọc ngày 2026-12-11).
  assert.equal(suaCauHoiFaq("Vì sao nên hiểu số 7 trong thần số học là gì?"), "Vì sao nên hiểu số 7 trong thần số học?");
  assert.equal(suaCauHoiFaq("Con số 7 đại diện cho điều gì là gì?"), "Con số 7 đại diện cho điều gì?");
  assert.equal(suaCauHoiFaq("Hiểu số 7 giúp bạn được gì là gì?"), "Hiểu số 7 giúp bạn được gì?");
  assert.equal(suaCauHoiFaq("Cách tính và tra cứu thần số học số 7 là gì?"), "Cách tính và tra cứu thần số học số 7 như thế nào?");
  assert.equal(suaCauHoiFaq("Vì sao nên tìm hiểu bát tự là gì?"), "Vì sao nên tìm hiểu bát tự?");
  assert.equal(suaCauHoiFaq("Nên kỳ vọng gì ở bát tự là gì?"), "Nên kỳ vọng gì ở bát tự?");
  assert.equal(suaCauHoiFaq("Mỗi trụ nói về mảng nào là gì?"), "Mỗi trụ nói về mảng nào?");
});

test("cụm danh từ giữ 'là gì?', câu vô nghĩa thì bỏ", () => {
  assert.equal(suaCauHoiFaq("Thập thần, dụng thần và đại vận là gì?"), "Thập thần, dụng thần và đại vận là gì?");
  assert.equal(suaCauHoiFaq("Dấu hiệu nên dừng lại là gì?"), "Dấu hiệu nên dừng lại là gì?");
  assert.equal(suaCauHoiFaq("Bắt đầu từ lá số của chính bạn là gì?"), null);
  assert.equal(suaCauHoiFaq("Từ ngũ hành đến thân cường, thân nhược là gì?"), null);
  assert.equal(suaCauHoiFaq("Nhật chủ là trung tâm của lá số là gì?"), null);
});

test("câu biên tập viết tay (không kết thúc 'là gì?') giữ nguyên", () => {
  assert.equal(suaCauHoiFaq("Thần số học có chính xác không?"), "Thần số học có chính xác không?");
  assert.equal(suaCauHoiFaq("Bát tự là gì?"), "Bát tự là gì?");
});

test("dựng câu từ tên mục (luật dùng chung với CMS)", () => {
  assert.equal(cauHoiTuTen("Dấu hiệu nên dừng lại"), "Dấu hiệu nên dừng lại là gì?");
  assert.equal(cauHoiTuTen("Cách tự kiểm tra trước khi trả tiền"), "Cách tự kiểm tra trước khi trả tiền như thế nào?");
  assert.equal(cauHoiTuTen("Khi nào nên xem lại lá số:"), "Khi nào nên xem lại lá số?");
  assert.equal(cauHoiTuTen("Vì sao người xưa tránh tuổi Kim lâu"), "Vì sao người xưa tránh tuổi Kim lâu?");
});

test("danh sách: sửa, bỏ câu không cứu được, bỏ trùng sau khi sửa", () => {
  const ds = suaHoiDap([
    { cau_hoi: "Vì sao nên hiểu số 7 là gì?", tra_loi: "a" },
    { cau_hoi: "Vì sao nên hiểu số 7?", tra_loi: "b" },
    { cau_hoi: "Bắt đầu từ lá số của bạn là gì?", tra_loi: "c" },
    { cau_hoi: "Số 7 hợp nghề gì?", tra_loi: "" },
  ]);
  assert.deepEqual(ds.map((h) => h.cau_hoi), ["Vì sao nên hiểu số 7?"]);
});

// Soát PR #505: tiền tố động từ không ranh giới từ từng bỏ câu đúng ("Lập xuân", "Thử thách số 3"…). Bảng đóng băng —
// cms/src/lib/chuan-hoa-bai.test.ts giữ CÙNG bảng cho cauHoiTuMuc (hai bản phải trả cùng kết quả).
const THUAT_NGU_GIU = ["Lập xuân", "Thử thách số 3", "Tính cách số 7", "Xem ngày tốt", "Chọn ngày", "Đọc lá số", "Tìm hiểu bản thân"];
test("thuật ngữ mở bằng động từ vẫn là câu hỏi 'là gì?'", () => {
  for (const t of THUAT_NGU_GIU) {
    assert.equal(suaCauHoiFaq(`${t} là gì?`), `${t} là gì?`, t);
    assert.equal(cauHoiTuTen(t), `${t} là gì?`, t);
  }
  // Lời mời nói với người đọc vẫn bỏ.
  assert.equal(cauHoiTuTen("Xem lá số của bạn"), null);
  assert.equal(cauHoiTuTen("Tính con số của mình"), null);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { conThieuThe, gopTheVaoBai } from "./cach-doc-gop.ts";

test("gộp thẻ vào đúng chương đang ở dạng tóm; chương khác giữ nguyên", () => {
  const bai = { mo_dun: "tuvi", chuong: [
    { ma: "su_nghiep", cach_doc: { tai: true, so_the: 2, cung_chieu: 2, chieu: { to_hop: "cung_chieu" } } },
    { ma: "tien_bac", cach_doc: { tai: true, so_the: 1 } },
    { ma: "nam_nay" },
  ] };
  const ra = gopTheVaoBai(bai, { su_nghiep: { the: [{ phai: "to_hop" }], gap_nhau: null } });
  // RS-5: phần tóm (cung_chieu, chieu) giữ lại cho bài lưu; cờ `tai` bỏ (bài lưu không tải lại thẻ).
  assert.deepEqual(ra.chuong[0].cach_doc, { so_the: 2, cung_chieu: 2, chieu: { to_hop: "cung_chieu" }, the: [{ phai: "to_hop" }], gap_nhau: null });
  assert.deepEqual(ra.chuong[1].cach_doc, { tai: true, so_the: 1 });   // máy chủ không trả (chưa có quyền) → giữ tóm
  assert.deepEqual(ra.chuong[2], { ma: "nam_nay" });
  assert.equal(bai.chuong[0].cach_doc.tai, true);                      // không sửa bản gốc
});

test("conThieuThe: qua 0 giờ VN máy chủ trả thiếu chương mở → phải báo thiếu (true), đủ thì false", () => {
  const bai = { mo_dun: "tuvi", chuong: [
    { ma: "tong_quan", cach_doc: { tai: true, so_the: 2 } },
    { ma: "su_nghiep", cach_doc: { tai: true, so_the: 2 } },
    { ma: "tien_bac", khoa: true },                                     // chương khoá không tính là thiếu
    { ma: "nam_nay" },                                                  // chương không có cach_doc
  ] };
  assert.equal(conThieuThe(bai, null), true);
  // Qua 0 giờ: /cach-doc trả HTTP 200 nhưng chỉ còn chương miễn phí tong_quan, bỏ su_nghiep vào khoa[]
  assert.equal(conThieuThe(bai, { tong_quan: { the: [{ phai: "to_hop" }] } }), true);
  // Nhận đủ cả hai chương mở
  assert.equal(conThieuThe(bai, {
    tong_quan: { the: [{ phai: "to_hop" }] },
    su_nghiep: { the: [{ phai: "duong_bay" }] },
  }), false);
  // Bài không có chương nào cần tải thẻ (đã gộp sẵn hoặc không có khối) → false kể cả khi the = null
  const baiKhongCan = { mo_dun: "thanso", chuong: [{ ma: "tong_quan" }] };
  assert.equal(conThieuThe(baiKhongCan, null), false);
});

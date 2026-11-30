import { test } from "node:test";
import assert from "node:assert/strict";
import { gopTheVaoBai } from "./cach-doc-gop.ts";

test("gộp thẻ vào đúng chương đang ở dạng tóm; chương khác giữ nguyên", () => {
  const bai = { mo_dun: "tuvi", chuong: [
    { ma: "su_nghiep", cach_doc: { tai: true, so_the: 2 } },
    { ma: "tien_bac", cach_doc: { tai: true, so_the: 1 } },
    { ma: "nam_nay" },
  ] };
  const ra = gopTheVaoBai(bai, { su_nghiep: { the: [{ phai: "to_hop" }], gap_nhau: null } });
  assert.deepEqual(ra.chuong[0].cach_doc, { the: [{ phai: "to_hop" }], gap_nhau: null });
  assert.deepEqual(ra.chuong[1].cach_doc, { tai: true, so_the: 1 });   // máy chủ không trả (chưa có quyền) → giữ tóm
  assert.deepEqual(ra.chuong[2], { ma: "nam_nay" });
  assert.equal(bai.chuong[0].cach_doc.tai, true);                      // không sửa bản gốc
});

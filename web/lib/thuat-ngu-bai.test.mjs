import { test } from "node:test";
import assert from "node:assert/strict";
import { moRongBaoCao, moRongThuatNgu } from "./thuat-ngu-bai.ts";
import { catThuatNguBai } from "./sao-xem-truoc.ts";

const PQ = { ma: "pha_quan", ten: "Phá Quân", han: "破軍", mo_dun: "tuvi", de_hieu: "…", vi_du: null, khop: ["Phá Quân"] };
const MIEU = { ma: "mieu", ten: "Miếu", han: "廟", mo_dun: "tuvi", de_hieu: "…", vi_du: null, khop: ["Miếu"] };

test("mã → mục đầy đủ theo đúng thứ tự; mã lạ bỏ; mục đầy đủ (bài lưu cũ) giữ nguyên", () => {
  assert.deepEqual(moRongThuatNgu(["mieu", "khong_co", "pha_quan"], { pha_quan: PQ, mieu: MIEU }), [MIEU, PQ]);
  assert.deepEqual(moRongThuatNgu([PQ], null), [PQ]);
  assert.equal(moRongThuatNgu(undefined, { pha_quan: PQ }), undefined);
});

test("moRongBaoCao: chương mang mục đầy đủ, bỏ thuat_ngu_bai, không sửa bản gốc; bài không có từ điển → trả nguyên", () => {
  const bc = { mo_dun: "tuvi", thuat_ngu_bai: { pha_quan: PQ }, chuong: [{ ma: "a", thuat_ngu: ["pha_quan"] }, { ma: "b", khoa: true }] };
  const ra = moRongBaoCao(bc);
  assert.deepEqual(ra.chuong[0].thuat_ngu, [PQ]);
  assert.deepEqual(ra.chuong[1], { ma: "b", khoa: true });
  assert.equal("thuat_ngu_bai" in ra, false);
  assert.deepEqual(bc.chuong[0].thuat_ngu, ["pha_quan"]);
  const cu = { chuong: [{ ma: "a", thuat_ngu: [PQ] }] };
  assert.equal(moRongBaoCao(cu), cu);
});

test("catThuatNguBai (SAO-2): chỉ giữ thuật ngữ chương mở dùng tới", () => {
  const bai = { pha_quan: PQ, mieu: MIEU };
  assert.deepEqual(catThuatNguBai(bai, [{ thuat_ngu: ["mieu"] }]), { mieu: MIEU });
  assert.deepEqual(catThuatNguBai(bai, []), {});
  assert.equal(catThuatNguBai(undefined, []), undefined);
});

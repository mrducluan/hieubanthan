import test from "node:test";
import assert from "node:assert/strict";
import { CHUONG_MIEN_PHI_MAC_DINH, chuongMienPhiCho } from "./chuong-mien-phi.ts";

test("MP-3: mặc định ba chương; bài ngắn không quá nửa số chương", () => {
  assert.equal(CHUONG_MIEN_PHI_MAC_DINH, 3);
  assert.equal(chuongMienPhiCho(3, 13), 3);     // Tử vi, Bát tự
  assert.equal(chuongMienPhiCho(3, 9), 3);      // Chân dung tổng hợp
  assert.equal(chuongMienPhiCho(3, 4), 2);      // Bản đồ con số, Thời gian tới
  assert.equal(chuongMienPhiCho(1, 13), 1);     // quản trị hạ xuống vẫn theo cài đặt
  assert.equal(chuongMienPhiCho(0, 13), 0);
  assert.equal(chuongMienPhiCho(3, 1), 0);
  assert.equal(chuongMienPhiCho(Number.NaN, 13), 3);
});

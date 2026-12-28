// Phiếu "Đúng với mình" phải nhận mọi ngôn ngữ đang có trang (BA-3: ba bản từng bị 422 nên mất phiếu âm thầm).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MA_NGON_NGU_PHIEU } from "./kiem-chung.ts";

test("phiếu nhận mọi ngôn ngữ trong sổ và khớp ràng buộc cột ngon_ngu", () => {
  const so = JSON.parse(fs.readFileSync(new URL("../../engine/app/ngon_ngu.json", import.meta.url), "utf8"));
  const ma = Object.keys(so.ngon_ngu ?? so);
  assert.ok(ma.length >= 5, `sổ ngôn ngữ: ${ma}`);
  for (const m of [...ma, "en-us"]) {
    assert.match(m, MA_NGON_NGU_PHIEU);
    assert.match(m, /^[a-z]{2}(-[a-z]{2,4})?$/, "ràng buộc của migration 0034");
  }
  for (const m of ["fr", "zh", "EN", "ko-kr", ""]) assert.doesNotMatch(m, MA_NGON_NGU_PHIEU);
});

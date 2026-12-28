import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MO_DUN_MIEN_PHI_BAN, mienPhiTheoMa } from "./mien-phi-ban.ts";

test("bản Việt không bao giờ miễn phí nhờ header", () => {
  for (const m of ["battu", "tuvi", "thanso"]) assert.equal(mienPhiTheoMa("", "luan_giai", m), false);
});
test("mã ko / zh chỉ mở Bát tự, Tử vi — môn engine chưa có lời bằng tiếng ấy vẫn qua cổng Sao", () => {
  for (const nn of ["ko", "zh-hant", "zh-hans"]) {
    assert.equal(mienPhiTheoMa(nn, "luan_giai", "battu"), true);
    assert.equal(mienPhiTheoMa(nn, "hoi", "tuvi"), true);
    for (const m of ["thanso", "thoi_gian"]) assert.equal(mienPhiTheoMa(nn, "luan_giai", m), false, `${nn} ${m}`);
    for (const m of ["thanso", "kinhdich", "phongthuy"]) assert.equal(mienPhiTheoMa(nn, "hoi", m), false, `${nn} ${m}`);
  }
  assert.equal(mienPhiTheoMa("en", "luan_giai", "thanso"), true);
});
test("môn miễn phí của ba bản phải có route engine đã mở cho ngôn ngữ ấy", () => {
  const so = JSON.parse(readFileSync(new URL("../../engine/app/ngon_ngu.json", import.meta.url), "utf8")).ngon_ngu;
  const DUONG = { battu: "/v1/battu/", tuvi: "/v1/tuvi/", chan_dung: "/v1/chan-dung" };
  for (const nn of ["ko", "zh-hant", "zh-hans"]) for (const loai of ["luan_giai", "hoi"]) for (const m of MO_DUN_MIEN_PHI_BAN[loai]) {
    assert.ok(DUONG[m], `chưa khai đường engine của môn ${m}`);
    assert.ok(so[nn].mo || so[nn].duong_mo.includes(DUONG[m]), `${nn}: engine chưa mở ${DUONG[m]}`);
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CAN_EN, CHI_EN, chiRoEn, truEn } from "./con-giap-en.ts";

const cc = JSON.parse(readFileSync(new URL("../../engine/app/kb/data/ten_en.json", import.meta.url), "utf8")).can_chi;

test("nhãn can / chi tiếng Anh trùng bảng tên của engine", () => {
  for (const [bang, goc] of [[CAN_EN, cc.can], [CHI_EN, cc.chi]])
    assert.deepEqual(bang, Object.fromEntries(Object.entries(goc).map(([k, v]) => [k, v.nghia])));
});

test("ghép trụ và làm rõ chi trùng chữ", () => {
  assert.equal(truEn("Bính", "Ngọ"), "Fire Horse");
  assert.equal(truEn("lạ", "Ngọ"), "");
  assert.equal(chiRoEn("Ngọ", "Wu"), "Wu (Horse)");
  assert.equal(chiRoEn("Dậu", "You (Rooster)"), "You (Rooster)");
});

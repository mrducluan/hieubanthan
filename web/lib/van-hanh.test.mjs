import { test } from "node:test";
import assert from "node:assert/strict";
import { dsLinkHttps, vanHanh } from "./van-hanh.ts";

test("ENT-1: dsLinkHttps chỉ giữ link https hợp lệ, bỏ trùng, tách dấu phẩy / khoảng trắng", () => {
  assert.deepEqual(dsLinkHttps(null), []);
  assert.deepEqual(dsLinkHttps(" https://www.wikidata.org/wiki/Q1 , http://x.vn,https://www.wikidata.org/wiki/Q1\njavascript:alert(1) https://masothue.com/a "),
    ["https://www.wikidata.org/wiki/Q1", "https://masothue.com/a"]);
});

test("ENT-1: THUC_THE_SAME_AS chỉ vào thucTheSameAs, không thành nút kênh chân trang", () => {
  process.env.THUC_THE_SAME_AS = "https://www.wikidata.org/wiki/Q123";
  try {
    const vh = vanHanh();
    assert.deepEqual(vh.thucTheSameAs, ["https://www.wikidata.org/wiki/Q123"]);
    assert.ok(!vh.mangXaHoi.some((m) => m.url.includes("wikidata")));
  } finally { delete process.env.THUC_THE_SAME_AS; }
});

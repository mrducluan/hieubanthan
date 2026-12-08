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

test("ENT-1: LinkedIn Company Page có sẵn khi chưa đặt env; env ghi đè được", () => {
  delete process.env.MXH_LINKEDIN;
  assert.ok(vanHanh().mangXaHoi.some((m) => m.ten === "LinkedIn" && m.url === "https://www.linkedin.com/company/hieuban/"));
  process.env.MXH_LINKEDIN = "https://www.linkedin.com/company/khac/";
  try {
    assert.ok(vanHanh().mangXaHoi.some((m) => m.url === "https://www.linkedin.com/company/khac/"));
  } finally { delete process.env.MXH_LINKEDIN; }
});

test("mỗi kênh mạng xã hội có logo thương hiệu (chân trang chỉ hiện logo)", async () => {
  const { KENH_MXH } = await import("./van-hanh.ts");
  const { LOGO_MXH } = await import("./logo-mxh.ts");
  for (const [ten] of KENH_MXH) {
    assert.ok(LOGO_MXH[ten], `thiếu logo cho kênh ${ten}`);
    assert.match(LOGO_MXH[ten].d, /^M[\d.\s,-]/);
    assert.match(LOGO_MXH[ten].mau, /^#[0-9A-Fa-f]{6}$/);
  }
});

test("env kênh đặt sai (không https) → dùng link mặc định, không mất kênh", () => {
  const cu = process.env.MXH_LINKEDIN;
  process.env.MXH_LINKEDIN = "linkedin.com/company/sai";
  assert.ok(vanHanh().mangXaHoi.some((m) => m.ten === "LinkedIn" && m.url === "https://www.linkedin.com/company/hieuban/"));
  if (cu === undefined) delete process.env.MXH_LINKEDIN; else process.env.MXH_LINKEDIN = cu;
});

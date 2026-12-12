// BLOG-HOP (chủ dự án duyệt 2026-12-12) — bài viết từ hộp dữ kiện chỉ được nói con số CÓ trong hộp (engine tính), để bài
// blog không nói khác trang công cụ. Hộp khớp engine do test engine `tests/test_hop_du_kien_blog.py` giữ.
// Số ≤ 31 (ngày, tháng, giờ, số đếm nhỏ) được tự do; số khác phải xuất hiện trong hộp (kể cả dạng 18.263 / 18,263 / 3,9 / 3.9).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import type { BaiKhoiTao } from "./bai.ts";
import { SO_TU_KHOA, SO_TU_KHOA_EN, trungYDinh } from "../lib/so-tu-khoa.ts";

const THU_MUC = new URL(".", import.meta.url);
const doc = (thu: string): BaiKhoiTao[] => readdirSync(new URL(thu, THU_MUC)).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(new URL(`${thu}${f}`, THU_MUC), "utf8")) as BaiKhoiTao);
const LO = readdirSync(THU_MUC).filter((d) => /^hop-dot-\d+-(vi|en)$/.test(d)).sort();
const VI = LO.filter((d) => d.endsWith("-vi")).flatMap((d) => doc(`${d}/`));
const EN = LO.filter((d) => d.endsWith("-en")).flatMap((d) => doc(`${d}/`));

/** Mọi con số trong hộp, kèm các cách viết hàng nghìn / thập phân của hai ngôn ngữ. */
export function soTrongHop(hop: unknown): Set<string> {
  const ra = new Set<string>();
  const them = (s: string) => {
    ra.add(s);
    const n = Number(s);
    if (Number.isInteger(n) && Math.abs(n) >= 1000) {
      const t = String(Math.abs(n));
      ra.add(t.replace(/\B(?=(\d{3})+(?!\d))/g, ".")); ra.add(t.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
    }
    if (s.includes(".")) ra.add(s.replace(".", ","));
  };
  const di = (v: unknown): void => {
    if (typeof v === "number") them(String(Math.abs(v)));
    else if (typeof v === "string") for (const m of v.match(/\d+(?:\.\d+)?/g) ?? []) { them(m); them(String(Number(m))); }
    else if (Array.isArray(v)) v.forEach(di);
    else if (v && typeof v === "object") Object.values(v).forEach(di);
  };
  di(hop);
  return ra;
}

/** Con số trong chữ bài (bỏ thẻ HTML, bỏ đường dẫn). */
export function soTrongBai(b: BaiKhoiTao): string[] {
  const chu = [b.tieu_de, b.mo_ta_ngan, b.tra_loi_nhanh, b.meta.title, b.meta.description, b.html,
    ...b.hoi_dap.flatMap((h) => [h.cau_hoi, h.tra_loi]),
    // BLOG-HOP đợt 2: chữ + số của biểu đồ trong bài cũng phải có trong hộp.
    ...(b.bieu_do ? [b.bieu_do.tieu_de, b.bieu_do.phu, b.bieu_do.alt, b.bieu_do.chu_thich,
      ...b.bieu_do.cot.flatMap((c) => [c.nhan, c.nhan_so ?? "", String(c.gia_tri)])] : [])].join(" ")
    .replace(/href="[^"]*"/g, " ").replace(/<[^>]+>/g, " ").replace(/UTC[+−-]\d+/g, " ");
  return chu.match(/\d+(?:[.,]\d+)*/g) ?? [];
}

for (const b of [...VI, ...EN]) {
  test(`số trong bài có trong hộp dữ kiện: ${b.slug}`, () => {
    assert.ok(b.hop, `${b.slug}: thiếu trường hop`);
    const hop = JSON.parse(readFileSync(new URL(`hop/${b.hop}.json`, THU_MUC), "utf8"));
    const co = soTrongHop(hop);
    const la = soTrongBai(b).filter((s) => !(Number(s.replace(/[.,]/g, "")) <= 31 && !/[.,]/.test(s)) && !co.has(s));
    assert.deepEqual([...new Set(la)], [], `${b.slug}: số không có trong hộp ${b.hop}`);
  });
}

test("BLOG-HOP: mỗi hộp có đủ hai bản, bản Anh nối hreflang về đúng bản Việt cùng hộp", () => {
  assert.ok(VI.length >= 9, `chỉ có ${VI.length} bài Việt`); assert.equal(VI.length, EN.length);
  for (const e of EN) {
    assert.equal(e.ngon_ngu, "en");
    const v = VI.find((x) => x.slug === e.ban_goc_slug);
    assert.ok(v, `${e.slug}: ban_goc_slug không trỏ bài Việt của lô`);
    assert.equal(v!.hop, e.hop, `${e.slug}: hai bản viết từ hai hộp khác nhau`);
    assert.ok(!/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(JSON.stringify(e)), `${e.slug}: còn chữ có dấu`);
    for (const m of e.html.matchAll(/href="([^"]+)"/g)) assert.match(m[1]!, /^\/en\//, `${e.slug}: link ${m[1]}`);
  }
  for (const v of VI) for (const m of v.html.matchAll(/href="([^"]+)"/g)) assert.doesNotMatch(m[1]!, /^\/en\//, v.slug);
});

test("BLOG-HOP: bài hộp dữ kiện không tranh ý định với trang khác trong sổ từ khoá, và đã đứng tên trong sổ", () => {
  for (const b of [...VI, ...EN]) {
    const so = b.ngon_ngu === "en" ? SO_TU_KHOA_EN : SO_TU_KHOA;
    assert.equal(trungYDinh({ slug: b.slug, tieu_de: b.tieu_de, tu_khoa_chinh: b.tu_khoa_chinh, ngon_ngu: b.ngon_ngu ?? "vi" }, []), null, b.slug);
    const duong = `${b.ngon_ngu === "en" ? "/en/blog" : "/blog"}/${b.slug}`;
    assert.ok(Object.values(so).includes(duong), `${b.slug}: chưa có dòng trong sổ từ khoá`);
  }
});

// BV-1 — kế hoạch gộp + điền trường blog tiếng Việt: tính nhất quán của kế hoạch và hàm thuần trên Lexical.
import assert from "node:assert/strict";
import { test } from "node:test";
import { boDau } from "../kiem-dinh/kiem-dinh.ts";
import { htmlSangKhoi } from "./html-lexical.ts";
import { chuCua, type Nut } from "./kw6t-bai-cu.ts";
import { apBv1, doiDauNut, KE_BV1 } from "./blog-vi-cum.ts";
import { SO_TU_KHOA } from "./so-tu-khoa.ts";

const giu = KE_BV1.filter((k) => !k.gopVao);
const gop = KE_BV1.filter((k) => k.gopVao);
const slugGiu = new Set(giu.map((k) => k.slug));
const slugGop = new Set(gop.map((k) => k.slug));

test("mỗi bài một dòng; bài phụ gộp vào bài trụ có trong kế hoạch và đang giữ", () => {
  assert.equal(new Set(KE_BV1.map((k) => k.slug)).size, KE_BV1.length);
  for (const k of gop) assert.ok(slugGiu.has(k.gopVao!), `${k.slug} gộp vào bài không giữ: ${k.gopVao}`);
  assert.equal(gop.length, 17);
  assert.equal(new Set(gop.map((k) => k.gopVao)).size, 13);
});

test("không gộp bài số 5 / 7 / 9 (luồng khác đang xử lý trùng với trang /than-so/y-nghia-so)", () => {
  for (const s of ["than-so-hoc-so-5", "than-so-hoc-so-7", "than-so-hoc-so-9"]) {
    assert.ok(slugGiu.has(s) && !slugGop.has(s));
    assert.ok(!gop.some((k) => k.gopVao === s));
  }
});

test("từ khoá chính không trùng giữa hai bài; có trong tiêu đề mới; tiêu đề SEO ≤ 60, mô tả 70–160", () => {
  const da = new Map<string, string>();
  for (const k of giu) {
    if (k.tuKhoa) {
      const key = boDau(k.tuKhoa);
      assert.ok(!da.has(key), `"${k.tuKhoa}" hai bài: ${da.get(key)} và ${k.slug}`);
      da.set(key, k.slug);
      if (k.tieuDe) assert.ok(boDau(k.tieuDe).includes(key.replace(/ la gi$/, "")), `${k.slug}: tiêu đề thiếu "${k.tuKhoa}"`);
    }
    if (k.metaTitle) assert.ok(k.metaTitle.length <= 60, `${k.slug}: tiêu đề SEO ${k.metaTitle.length} ký tự`);
    if (k.moTa) assert.ok(k.moTa.length >= 70 && k.moTa.length <= 160, `${k.slug}: mô tả ${k.moTa.length} ký tự`);
    if (k.altBia) assert.ok(k.altBia.length <= 160);
  }
});

test("bài liên quan chỉ trỏ bài đang giữ, không trỏ chính nó, ≤ 4", () => {
  for (const k of giu) {
    assert.ok((k.lienQuan ?? []).length <= 4, k.slug);
    for (const s of k.lienQuan ?? []) {
      assert.ok(s !== k.slug, `${k.slug} tự liên quan`);
      assert.ok(slugGiu.has(s), `${k.slug} → ${s} không phải bài đang giữ`);
    }
    for (const [u] of k.docTiep ?? []) if (u.startsWith("/blog/")) assert.ok(slugGiu.has(u.slice(6)), `${k.slug}: Đọc tiếp → ${u}`);
  }
});

test("sổ từ khoá trỏ bài trụ đang giữ (không trỏ bài đã gộp)", () => {
  for (const [y, chu] of Object.entries(SO_TU_KHOA)) {
    if (!chu.startsWith("/blog/")) continue;
    // Bài ngoài kế hoạch BV-1 (bài hộp dữ kiện BLOG-HOP viết sau) được đứng tên; chỉ cấm trỏ bài đã gộp đi.
    assert.ok(!slugGop.has(chu.slice(6)), `"${y}" → ${chu}`);
  }
});

const lex = (html: string) => ({ root: { type: "root", children: htmlSangKhoi(html) as Nut[] } as Nut });

test("kiểu dấu hoà / thuỷ đổi ở chữ thường, giữ nguyên chữ gắn link (đối tác kiểm chữ link)", () => {
  const nd = lex(`<p>Mệnh thủy hòa hợp. <a href="https://x.vn">phong thủy nhà ở</a></p>`);
  assert.ok(doiDauNut(nd.root) >= 1);
  const s = JSON.stringify(nd);
  assert.ok(s.includes("Mệnh thuỷ hoà hợp"));
  assert.ok(s.includes("phong thủy nhà ở"));
});

test("apBv1: từ khoá, tiêu đề SEO theo tiêu đề mới, đoạn 'Đọc tiếp' thêm một lần", () => {
  const bai = { slug: "a", tieu_de: "Cách Đọc Trụ Tháng", meta: { title: "cách đọc trụ tháng", description: "Phong thủy và bát tự" },
    noi_dung: lex("<p>Mở bài.</p>") };
  const ke = { id: 1, slug: "a", tuKhoa: "trụ tháng", phu: ["nguyệt lệnh", "nguyệt lệnh"], tieuDe: "Cách đọc trụ tháng",
    docTiep: [["/bat-tu", "xem Bát tự"]] as [string, string][] };
  const d = apBv1(bai, ke) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  assert.equal(d.tieu_de, "Cách đọc trụ tháng");
  assert.equal(d.meta.title, "Cách đọc trụ tháng");
  assert.equal(d.meta.description, "Phong thuỷ và bát tự");
  assert.equal(d.tu_khoa_chinh, "trụ tháng");
  assert.deepEqual(d.tu_khoa_phu, ["nguyệt lệnh"]);
  const cuoi = (d.noi_dung.root.children as Nut[]).map(chuCua);
  assert.ok(cuoi.at(-1)!.startsWith("Đọc tiếp:"));
  const lai = apBv1({ ...bai, noi_dung: d.noi_dung }, ke) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  assert.equal((lai.noi_dung.root.children as Nut[]).filter((n) => chuCua(n).startsWith("Đọc tiếp")).length, 1);
});

test("apBv1: tiêu đề SEO tự đặt (khác tiêu đề cũ) được giữ", () => {
  const bai = { slug: "a", tieu_de: "A B C", meta: { title: "Tiêu đề SEO riêng" }, noi_dung: lex("<p>x</p>") };
  const d = apBv1(bai, { id: 1, slug: "a", tieuDe: "A b c" }) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  assert.equal(d.meta.title, "Tiêu đề SEO riêng");
});

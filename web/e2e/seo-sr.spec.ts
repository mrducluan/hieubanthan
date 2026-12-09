// SEO-SR (Semrush 2026-12-08): cửa chặn tái phát ba lỗi kỹ thuật Semrush báo.
//  1. Không trang nào khai WebApplication / SoftwareApplication thiếu aggregateRating / review (Google bắt buộc → Semrush báo lỗi).
//  2. <title> không trùng nguyên văn H1 (Semrush "duplicate H1 and title").
//  3. Link /co-van?cau=… là biến thể của /co-van: canonical về /co-van và robots không cho bot đi theo.
import { expect, test } from "@playwright/test";
import { TRANG } from "./trang-chinh";

// &amp; giải mã SAU CÙNG (giải trước thì "&amp;quot;" thành dấu nháy — giải mã hai lần, CodeQL).
const giaiMa = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** Bỏ thẻ để so chữ (không render): bỏ cặp <…> rồi bỏ mọi dấu < > còn sót — không chuỗi nào ghép lại thành thẻ (CodeQL). */
const boThe = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/[<>]/g, "");

test("mọi trang chính: không WebApplication thiếu đánh giá, <title> khác H1", async ({ request }) => {
  const ds = [...new Set(["/", ...TRANG, "/co-van", "/chi-tay", "/chiem-tinh", "/quan-ly-nhan-su",
    "/tu-vi/sao-o-cung/liem-trinh-cung-tu-nu", "/en/tarot/cards/the-fool", "/en/numerology/life-path/7"])];
  for (const duong of ds) {
    const r = await request.get(duong);
    if (r.status() !== 200) continue;
    const html = await r.text();
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const goi = JSON.parse(m[1] ?? "{}");
      for (const n of goi["@graph"] ?? [goi]) {
        const loai = [n["@type"]].flat();
        if (loai.some((x: string) => x === "WebApplication" || x === "SoftwareApplication" || x === "MobileApplication"))
          expect(n.aggregateRating ?? n.review, `${duong}: ${loai} thiếu aggregateRating/review`).toBeTruthy();
      }
    }
    const t = giaiMa(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "");
    const h1 = giaiMa(boThe(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? ""));
    if (h1) expect(t, `${duong}: <title> trùng H1`).not.toBe(h1);
    expect(t.length, `${duong}: ${t}`).toBeLessThanOrEqual(70);
  }
});

test("/co-van?cau=… canonical về /co-van; robots chặn biến thể ?cau=", async ({ request }) => {
  const html = await (await request.get("/co-van?cau=" + encodeURIComponent("Năm sau tôi có nên kết hôn không?"))).text();
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/co-van"/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /co-van?cau=");
  expect(robots).toContain("Disallow: /kinh-dich?cach=");
  expect(robots).not.toMatch(/Disallow: [^\n]*[?&]tu=/);   // ?tu= chia sẻ giữ mở (ảnh xem trước)
});

test("/tu-dien: thuật ngữ có trang riêng → 'Đọc kỹ' + DefinedTerm.url trỏ trang sở hữu; định nghĩa trong <dfn>", async ({ request }) => {
  const html = await (await request.get("/tu-dien")).text();
  expect(html).toContain('href="/tu-vi/chinh-tinh/sao-thien-co"');
  expect(html).toMatch(/<dfn[^>]*>Thiên Cơ<\/dfn>/);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1] ?? "{}"));
  const tap = ld.flatMap((g) => g["@graph"] ?? [g]).find((n) => n["@type"] === "DefinedTermSet");
  const tc = tap.hasDefinedTerm.find((t: { name: string }) => t.name === "Thiên Cơ");
  expect(tc.url).toMatch(/\/tu-vi\/chinh-tinh\/sao-thien-co$/);
  expect(tc["@id"]).toMatch(/\/tu-dien#thien_co$/);
  // Thuật ngữ không có trang riêng: không bịa url.
  expect(tap.hasDefinedTerm.filter((t: { url?: string }) => t.url).length).toBeLessThan(tap.hasDefinedTerm.length);
});

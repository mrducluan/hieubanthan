// SEO-SR (Semrush 2026-12-08): cửa chặn tái phát ba lỗi kỹ thuật Semrush báo.
//  1. Không trang nào khai WebApplication / SoftwareApplication thiếu aggregateRating / review (Google bắt buộc → Semrush báo lỗi).
//  2. <title> không trùng nguyên văn H1 (Semrush "duplicate H1 and title").
//  3. Link /co-van?cau=… là biến thể của /co-van: canonical về /co-van và robots không cho bot đi theo.
import { expect, test } from "@playwright/test";
import { TRANG } from "./trang-chinh";

const giaiMa = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

test("mọi trang chính: không WebApplication thiếu đánh giá, <title> khác H1", async ({ request }) => {
  const ds = [...new Set(["/", ...TRANG, "/co-van", "/chi-tay", "/chiem-tinh", "/quan-ly-nhan-su"])];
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
    const h1 = giaiMa((/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, ""));
    if (h1) expect(t, `${duong}: <title> trùng H1`).not.toBe(h1);
    expect(t.length, `${duong}: ${t}`).toBeLessThanOrEqual(70);
  }
});

test("/co-van?cau=… canonical về /co-van; robots chặn biến thể ?cau=", async ({ request }) => {
  const html = await (await request.get("/co-van?cau=" + encodeURIComponent("Năm sau tôi có nên kết hôn không?"))).text();
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/co-van"/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /co-van?");
});

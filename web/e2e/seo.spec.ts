// SEO-B: trang kiến thức render phía server (HTML đủ nội dung + schema) · robots/sitemap/llms.txt cho bot tìm kiếm & AI.
import { test, expect } from "@playwright/test";

test("trang số: HTML server có h1, trả lời nhanh, JSON-LD Article + FAQPage + Breadcrumb, canonical", async ({ request }) => {
  const r = await request.get("/than-so/y-nghia-so/so-7");
  expect(r.status()).toBe(200);
  const html = await r.text();
  expect(html).toMatch(/<h1[^>]*>Số 7 trong thần số học/);
  expect(html).toContain("Trả lời nhanh");
  expect(html).toContain('rel="canonical" href="http://localhost:3000/than-so/y-nghia-so/so-7"');
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]!));
  const loai = ld.flatMap((x) => x["@graph"] ?? [x]).map((n: { "@type": string }) => n["@type"]);
  for (const t of ["Article", "FAQPage", "BreadcrumbList", "Organization", "WebSite"]) expect(loai).toContain(t);
});

test("trang chưa thẩm định vẫn index, ghi Ban biên tập + Chủ biên", async ({ page }) => {
  await page.goto("/kinh-dich/que/que-1-can");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Càn");
  await expect(page.locator("[data-dong-tac-gia]")).toContainText("Ban biên tập Hiểu Bản Thân");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
  await page.getByRole("link", { name: "Quẻ Khôn" }).first().click();   // AUD: khối Cấu trúc quẻ cũng link Khôn (thác quái của Càn)
  await expect(page).toHaveURL(/que-2-khon/);
});

test("robots, sitemap, llms.txt cho máy tìm kiếm và AI", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  // BM-2: bot AI trả lời/tìm kiếm được vào; bot huấn luyện bị chặn toàn site
  expect(robots).toMatch(/User-Agent: OAI-SearchBot[\s\S]*?Allow: \//);
  expect(robots).toMatch(/User-Agent: GPTBot[\s\S]*?Disallow: \/\n/);
  // AUD-Q6 (chủ dự án 2026-11-03): mở Google-Extended (Gemini trích dẫn / grounding) — nằm trong nhóm được vào, không trong nhóm chặn.
  const nhom = robots.split(/\n\s*\n/).find((k) => k.includes("User-Agent: Google-Extended")) ?? "";
  expect(nhom).toContain("Allow: /");
  expect(nhom).not.toMatch(/Disallow: \/\n/);
  expect(robots).not.toContain("llms-full");
  expect(robots).toContain("Disallow: /tai-khoan");
  expect(robots).toContain("Sitemap: http://localhost:3000/sitemap.xml");
  const sm = await (await request.get("/sitemap.xml")).text();
  expect(sm).toContain("/than-so/y-nghia-so/so-33");
  expect(sm).toContain("/tu-vi/chinh-tinh/sao-tham-lang");
  expect(sm).toContain("/tu-vi/cung/cung-phu-the");
  expect(sm).toContain("/bat-tu/thap-than/chinh-quan");
  expect(sm).toContain("/bat-tu/nhat-chu/nhat-chu-giap");
  expect(sm).not.toContain("/tai-khoan");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms.startsWith("# Hiểu Bản Thân")).toBe(true);
  expect(llms).toContain("/kinh-dich/que/que-1-can)");   // AUD-P0: thư viện một dòng mỗi cụm — ví dụ quẻ 1, không liệt kê đủ 64
  // BM-2: llms.txt chỉ gợi ý + dẫn link trang HTML; không còn bản toàn văn
  expect(llms).not.toContain(".md)");
  expect(llms).toContain("Công cụ miễn phí");
  expect(llms.length).toBeLessThan(15_000);
  expect((await request.get("/llms-full.txt")).status()).toBe(404);
});

test("trang không tồn tại → 404; từ thẻ số trong bài đọc có link sang thư viện", async ({ page, request }) => {
  expect((await request.get("/than-so/y-nghia-so/so-10")).status()).toBe(404);
  await page.addInitScript(() => localStorage.setItem("hbt.hoso.v1", JSON.stringify({ v: 1, ho_ten: "Nguyễn Đức Luân", ngay: 24, thang: 10, nam: 1988, tao_luc: "x" })));
  await page.addInitScript(() => localStorage.setItem("hbt.thanso_phai", "pitago"));
  await page.goto("/than-so");
  await expect(page.getByTestId("the-duong_doi").getByRole("link", { name: "Đọc thêm về số 6" })).toHaveAttribute("href", "/than-so/y-nghia-so/so-6");
});

test("SEO-C: trang cung Tử vi, thập thần, nhật chủ render phía server", async ({ request }) => {
  for (const [duong, h1] of [["/tu-vi/cung/cung-phu-the", "Cung Phu Thê"], ["/bat-tu/thap-than/chinh-quan", "Chính Quan"],
                             ["/bat-tu/nhat-chu/nhat-chu-giap", "Nhật chủ Giáp"], ["/tu-vi/cung", "12 cung Tử vi"]] as const) {
    const r = await request.get(duong);
    expect(r.status()).toBe(200);
    const html = await r.text();
    expect(html).toMatch(new RegExp(`<h1[^>]*>[^<]*${h1}`));
  }
});

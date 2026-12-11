// BLOG-EN — bài tiếng Anh từ CMS giả (ngon_ngu = en, ban_goc = bài Việt) + hai sửa bản Việt của audit:
// chữ ký chỉ nói "nguồn" khi bài có mục Nguồn; bài trùng từ khoá với trang trụ trỏ về trang trụ ngay đầu bài.
import { expect, test } from "@playwright/test";

// Bản build có thể đã nhớ "chưa có bài" (dựng khi chưa có CMS) → làm mới cache CMS như khi CMS bấm Xuất bản.
test.beforeEach(async ({ page }) => {
  await fetch("http://127.0.0.1:4666/__dat", { method: "POST", body: JSON.stringify({ datLai: true }) });
  for (const ngon_ngu of ["vi", "en"]) {
    const r = await page.request.post("/api/cms/lam-moi", { headers: { "x-cms-bi-mat": "e2e-cms-webhook" }, data: { ngon_ngu } });
    expect(r.ok()).toBe(true);
  }
});

test("bài tiếng Anh: H1, hreflang vi ↔ en, link bản Việt, mục Sources", async ({ page }) => {
  const r = await page.goto("/en/blog/what-is-bazi");
  expect(r?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("What is BaZi? A plain-English guide to the Four Pillars");
  await expect(page.locator('link[rel="alternate"][hreflang="vi"]')).toHaveAttribute("href", /\/blog\/bat-tu-la-gi$/);
  await expect(page.getByRole("link", { name: "Read in Vietnamese" })).toHaveAttribute("href", "/blog/bat-tu-la-gi");
  await expect(page.locator("#sources")).toHaveText("Sources");
  await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
});

test("danh sách /en/blog có bài tiếng Anh, không có bài tiếng Việt", async ({ page }) => {
  await page.goto("/en/blog");
  await expect(page.locator('a[href="/en/blog/what-is-bazi"]').first()).toBeVisible();
  await expect(page.locator('a[href^="/blog/"]')).toHaveCount(0);
});

test("bài Việt trùng từ khoá trang trụ → link về trang trụ ngay sau Trả lời nhanh", async ({ page }) => {
  await page.goto("/blog/bat-tu-la-gi");
  const tru = page.getByTestId("trang-tru");
  await expect(tru.getByRole("link")).toHaveAttribute("href", "/bat-tu");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join(" ")).toContain('"about":{"@type":"Thing","name":"Bát tự (Tứ trụ)"');
});

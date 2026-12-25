// Chuyên mục đã gỡ khỏi CMS (link cũ còn trên Google / chỗ đã chia sẻ) → 308 về trang chuyên đề của đúng môn, không 404.
// Bài không gắn chuyên mục: cấp giữa của đường dẫn là trang chuyên đề của môn (link thật, có trong BreadcrumbList).
import { test, expect } from "@playwright/test";

test("chuyên mục đã gỡ → 308 về chuyên đề của môn; slug không rõ môn giữ 404; chuyên mục còn thì mở bình thường", async ({ request }) => {
  for (const cu of ["/blog/chuyen-muc/than-so-ung-dung", "/blog/chuyen-muc/than-so-ung-dung/trang/2"]) {
    const r = await request.get(cu, { maxRedirects: 0 });
    expect(r.status(), cu).toBe(308);
    expect(new URL(r.headers()["location"]!, "http://x").pathname).toBe("/blog/mang/than-so-hoc");
  }
  expect((await request.get("/blog/chuyen-muc/than-so-ung-dung")).status()).toBe(200);
  expect((await request.get("/blog/chuyen-muc/khong-co-that")).status()).toBe(404);
  const con = await request.get("/blog/chuyen-muc/huong-dan", { maxRedirects: 0 });
  expect(con.status()).toBe(200);
});

test("CMS lỗi khi đọc chuyên mục → 5xx tạm thời, không chuyển hướng vĩnh viễn", async ({ request }) => {
  const dat = async (d: object) => {
    await fetch("http://127.0.0.1:4666/__dat", { method: "POST", body: JSON.stringify(d) });
    expect((await request.post("/api/cms/lam-moi", { headers: { "x-cms-bi-mat": "e2e-cms-webhook" }, data: {} })).ok()).toBe(true);
  };
  await dat({ cmLoi: true });
  try {
    expect((await request.get("/blog/chuyen-muc/huong-dan", { maxRedirects: 0 })).status()).toBeGreaterThanOrEqual(500);
  } finally { await dat({ cmLoi: false }); }
});

test("bài không gắn chuyên mục: đường dẫn trỏ trang chuyên đề của môn, thẻ mời ghi đúng việc của công cụ", async ({ page }) => {
  await page.goto("/blog/bat-tu-la-gi");
  await expect(page.locator('article nav[aria-label="Đường dẫn"]').getByRole("link", { name: "Bát tự", exact: true })).toHaveAttribute("href", "/blog/mang/bat-tu");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
  expect(ld).toContain('"articleSection":"Bát tự"');
  expect(ld).toContain("/blog/mang/bat-tu");
  await expect(page.getByTestId("cta-ben").first()).toContainText("Xem Bát tự của tôi");
});

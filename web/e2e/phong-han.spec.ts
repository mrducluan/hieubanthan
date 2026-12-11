// Tốc độ điện thoại 2026-12-11: phông chữ Hán (Noto Serif TC, ~100 khai báo @font-face) rời bố cục gốc.
// Trang không có chữ Hán không được tải CSS phông này; trang có chữ Hán (lá số mẫu, câu sách) vẫn vẽ bằng nó.
import { test, expect, type Page } from "@playwright/test";

const soQuyNoto = (page: Page) => page.evaluate(() => [...document.styleSheets].reduce((n, s) => {
  try { return n + [...s.cssRules].filter((r) => r.cssText.includes("Noto Serif TC")).length; } catch { return n; }
}, 0));

for (const duong of ["/", "/than-so", "/blog", "/gioi-thieu"]) {
  test(`${duong} không tải CSS phông chữ Hán`, async ({ page }) => {
    await page.goto(duong);
    await page.waitForLoadState("networkidle");
    expect(await soQuyNoto(page)).toBe(0);
  });
}

test("lá số mẫu Tử vi vẫn vẽ chữ Hán bằng Noto Serif TC", async ({ page }) => {
  await page.goto("/tu-vi/la-so-mau/tu-phu-dong-cung");
  await page.waitForLoadState("networkidle");
  expect(await soQuyNoto(page)).toBeGreaterThan(50);
  const han = page.locator('[lang="zh-Hant"]').first();
  await expect(han).toBeVisible();
  expect(await han.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Noto Serif TC");
  // Lát phông của chữ đang hiện phải tải xong (không rơi âm thầm về phông hệ thống).
  await expect.poll(() => page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes("Noto Serif TC") && f.status === "loaded");
  })).toBe(true);
});

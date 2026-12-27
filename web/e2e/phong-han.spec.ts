// Tốc độ điện thoại 2026-12-11: phông chữ Hán (Noto Serif TC, ~100 khai báo @font-face) rời bố cục gốc.
// Trang không có chữ Hán không được tải CSS phông này; trang có chữ Hán (lá số mẫu, câu sách) vẫn vẽ bằng nó.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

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
  const han = page.locator('main [lang="zh-Hant"]').first();
  await expect(han).toBeVisible();
  expect(await han.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Noto Serif TC");
  // Lát phông của chữ đang hiện phải tải xong (không rơi âm thầm về phông hệ thống).
  await expect.poll(() => page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes("Noto Serif TC") && f.status === "loaded");
  })).toBe(true);
});

// Trang dựng phía trình duyệt (có hồ sơ): lá số vẽ bằng component client — NapPhongHan phải nằm trong cây ấy.
for (const duong of ["/tu-vi", "/bat-tu"]) {
  test(`${duong} có hồ sơ: chữ Hán trên lá số nạp Noto Serif TC`, async ({ page }) => {
    await napHoSo(page);
    await page.goto(duong);
    // Chữ Hán có thể nằm trong khối gập (lá số chi tiết) — chỉ cần component đã vẽ.
    await page.locator('main [lang="zh-Hant"]').first().waitFor({ state: "attached", timeout: 30_000 });
    await expect.poll(() => soQuyNoto(page), { timeout: 15_000 }).toBeGreaterThan(50);
  });
}

test("trang kiến thức có hình minh hoạ không tải CSS phông chữ Hán", async ({ page }) => {
  await page.goto("/tu-vi/chinh-tinh/sao-tu-vi");
  await page.waitForLoadState("networkidle");
  expect(await soQuyNoto(page)).toBe(0);
});

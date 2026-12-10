// CN-EN — Cẩm nang 5 trụ bản Anh (/en/business-advisor, tab đầu): nhập mẫu → sơ đồ 9 ô + 4 trụ + ngày khai trương, toàn chữ Anh
// (hiển thị + aria + title + placeholder), lối đi chỉ trong /en, kích thước điện thoại không cuộn ngang.
import { test, expect, type Page } from "@playwright/test";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

async function chuViet(page: Page, vung: string): Promise<string[]> {
  const chu = (await page.locator(vung).first().innerText()).replace(/caf\u00e9/gi, "cafe").split("\n").filter((l) => VIET.test(l));
  const thuocTinh = await page.$$eval(`${vung} [aria-label], ${vung} [title], ${vung} [placeholder], ${vung} [alt]`, (els) =>
    els.flatMap((e) => ["aria-label", "title", "placeholder", "alt"].map((a) => e.getAttribute(a) ?? "")));
  return [...chu, ...thuocTinh.map((a) => a.replace(/caf\u00e9/gi, "cafe")).filter((a) => VIET.test(a)).map((a) => `@${a}`)];
}

test("EN: Cẩm nang 5 trụ là tab đầu, mở sẵn, chữ Anh", async ({ page }) => {
  await page.goto("/en/business-advisor");
  const kv = page.getByTestId("cam-nang-kinh-doanh");
  await expect(kv).toBeVisible();
  await expect(page.getByTestId("tab-cvkd-cam-nang")).toHaveAttribute("aria-selected", "true");
  expect(await chuViet(page, '[data-testid="cam-nang-kinh-doanh"]')).toEqual([]);
});

test("EN: mẫu 2 mặt bằng → sơ đồ, 4 trụ, ngày khai trương — không chữ Việt, link trong /en", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/en/business-advisor");
  await page.getByTestId("cam-nang-nap-2-mat-bang").click();
  await page.getByTestId("cam-nang-nut-lap").click();
  await expect(page.getByTestId("cn-tru-1-thi-truong")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("so-do-mat-bang").locator("button")).toHaveCount(9);
  await expect(page.getByTestId("cn-bang-so-sanh")).toBeVisible();
  await expect(page.getByTestId("cn-ngay-khai-truong")).toBeVisible();
  const sai = await chuViet(page, '[data-testid="cam-nang-kinh-doanh"]');
  expect(sai, sai.join("\n")).toEqual([]);
  const hrefs = await page.getByTestId("cam-nang-kinh-doanh").locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.filter((h) => h.startsWith("/") && !h.startsWith("/en"))).toEqual([]);
  // bấm một ô sơ đồ → chi tiết ô cũng tiếng Anh
  await page.getByTestId("so-do-mat-bang").locator("button").nth(1).click();
  await expect(page.getByTestId("so-do-chi-tiet")).toBeVisible();
  expect(await chuViet(page, '[data-testid="so-do-chi-tiet"]')).toEqual([]);
});

test("EN: điện thoại 390px không cuộn ngang ở màn hình nhập và kết quả", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/business-advisor");
  await page.getByTestId("cam-nang-nap-2-mat-bang").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await page.getByTestId("cam-nang-nut-lap").click();
  await expect(page.getByTestId("cn-tru-1-thi-truong")).toBeVisible({ timeout: 30_000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

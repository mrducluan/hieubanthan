// NEO-1 — link "#khối" tới các trang có hồ sơ: khối nằm dưới bài luận tải sau, nên phải tới ĐÚNG khối và ở lại đó khi trang
// dài thêm. Trước đây mục menu "Xem lá số 2 người" (/tu-vi#hop-tham) dừng cách khối ~2.600px.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

const mep = (page: Page, id: string) => page.evaluate((i) => {
  const e = document.getElementById(i);
  return e ? Math.round(e.getBoundingClientRect().top) : null;
}, id);
/** Khối nằm ở phần trên màn hình ở HAI lần đo cách nhau 1,5 giây sau khi bài luận đã hiện. */
async function oDung(page: Page, id: string) {
  await expect(page.locator(`#${id}`)).toBeVisible({ timeout: 40_000 });
  await expect.poll(async () => {
    const a = await mep(page, id); await page.waitForTimeout(1500); const b = await mep(page, id);
    return a !== null && a === b && b >= 0 && b < 420;
  }, { timeout: 40_000, message: `#${id} phải nằm ở đầu màn hình` }).toBe(true);
}

test.describe("neo tới khối dựng sau", () => {
  test.setTimeout(150_000);
  test("/tu-vi#hop-tham: mở công cụ, dừng đúng khối sau khi bài luận tải xong; bấm lại từ menu khi đang ở trang", async ({ page }) => {
    await napHoSo(page);
    await page.goto("/tu-vi#hop-tham");
    await expect(page.locator('[id^="lg-"]').first()).toBeVisible({ timeout: 60_000 });
    await expect(page.locator("#hop-tham > button")).toHaveAttribute("aria-expanded", "true");
    await oDung(page, "hop-tham");
    // Người dùng tự cuộn → thôi giữ, không kéo ngược lại.
    await page.mouse.wheel(0, -2500);
    await page.waitForTimeout(600);
    const y = await page.evaluate(() => scrollY);
    await page.waitForTimeout(1500);
    expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(5);
    // Đang ở /tu-vi, đóng công cụ rồi bấm lại link menu: Next không phát hashchange.
    await page.evaluate(() => (document.querySelector("#hop-tham > button") as HTMLButtonElement).click());
    await expect(page.locator("#hop-tham > button")).toHaveAttribute("aria-expanded", "false");
    await page.evaluate(() => ([...document.querySelectorAll("a")].find((a) => a.getAttribute("href") === "/tu-vi#hop-tham") as HTMLAnchorElement).click());
    await expect(page.locator("#hop-tham > button")).toHaveAttribute("aria-expanded", "true");
    await oDung(page, "hop-tham");
  });
  for (const [duong, id] of [["/tu-vi", "truong-phai"], ["/bat-tu", "truong-phai-bat-tu"], ["/than-so", "ban-do-con-so"]] as const) {
    test(`${duong}#${id}: khối có thật và nằm ở đầu màn hình`, async ({ page }) => {
      await napHoSo(page);
      await page.goto(`${duong}#${id}`);
      await oDung(page, id);
      if (id.startsWith("truong-phai")) await expect(page.locator(`#${id}`)).toHaveAttribute("data-mo", "1");
    });
  }
});

// ZH-1 — bản thử phồn thể: khung riêng, chưa cho index, hai công cụ chạy, không lọt chữ Việt, không tràn ngang.
import { expect, test, type Page } from "@playwright/test";

const VIET = /[À-ỹĐđ]/;
async function lap(page: Page, duong: string) {
  await page.goto(`/zh-hant/${duong}`);
  const f = page.getByTestId("form-zh");
  await f.getByLabel("年（西元）").fill("1992");
  await f.getByLabel("月", { exact: true }).selectOption("9");
  await f.getByLabel("日", { exact: true }).selectOption("14");
  await f.getByLabel("時", { exact: true }).selectOption("8");
  await f.getByText("女", { exact: true }).click();
  await f.getByRole("button").click();
}
const tran = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test("mọi loại trang: chữ phồn thể, noindex, một H1, không tràn ngang ở 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const d of ["", "/ziwei", "/bazi", "/ziwei/palaces", "/ziwei/palaces/fu-qi", "/bazi/ten-gods/zheng-cai", "/about", "/privacy"]) {
    const r = await page.goto(`/zh-hant${d}`);
    expect(r?.status(), d).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await tran(page), d).toBeLessThanOrEqual(0);
    expect(await page.locator("main").innerText(), d).not.toMatch(VIET);
    expect(await page.title(), d).not.toMatch(VIET);
  }
});

test("Tử vi: bấm một cung → lời của đúng cung ấy", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await lap(page, "ziwei");
  const kq = page.getByTestId("kq-tuvi-zh");
  await expect(kq.getByRole("heading", { level: 2 }).first()).toContainText("天梁");
  await page.getByTestId("ban-zh").locator('button[data-chi="Thìn"]').click();
  await expect(page.getByTestId("chi-tiet-cung").getByRole("heading", { level: 3 })).toContainText("兄弟宮");
  await expect(page.getByTestId("chi-tiet-cung")).toContainText("紫微");
  expect(await tran(page)).toBeLessThanOrEqual(0);
  expect(await kq.innerText()).not.toMatch(VIET);
});

test("Bát tự: bốn trụ đúng, thiếu dữ kiện thì báo bằng chữ Hán", async ({ page }) => {
  await page.goto("/zh-hant/bazi");
  await page.getByTestId("form-zh").getByRole("button").click();
  await expect(page.getByTestId("form-zh").getByRole("alert")).toContainText("出生日期");
  await lap(page, "bazi");
  const tru = page.getByTestId("tru-zh");
  for (const c of ["壬", "申", "己", "酉", "癸", "巳", "丙", "辰"]) await expect(tru.getByText(c, { exact: true }).first()).toBeVisible();
  expect(await page.getByTestId("kq-battu-zh").innerText()).not.toMatch(VIET);
});

test("trang lạ → 404 chữ Hán; chưa bật index → không có sitemap riêng", async ({ page, request }) => {
  const r = await page.goto("/zh-hant/khong-co");
  expect(r?.status()).toBe(404);
  await expect(page.getByTestId("khong-tim-thay-zh")).toBeVisible();
  expect((await request.get("/sitemap-zh-hant.xml")).status()).toBe(404);
  expect(await (await request.get("/robots.txt")).text()).not.toContain("sitemap-zh-hant");
});

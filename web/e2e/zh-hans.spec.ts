// ZH-3 — bản giản thể sinh từ bản phồn thể: đúng lối chữ trên trang thật, công cụ chạy, sitemap riêng.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const { cam_phon } = JSON.parse(readFileSync("../engine/fixtures/gian_the.json", "utf8")) as { cam_phon: string };
const PHON = new Set(cam_phon), sai = (s: string) => [...new Set([...s].filter((c) => PHON.has(c)))].join("");
const VIET = /[À-ỹĐđ]/;

test("mọi loại trang: chữ giản thể, cho index, một H1, không tràn ngang ở 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const d of ["", "/ziwei", "/bazi", "/ziwei/palaces", "/ziwei/palaces/fu-qi", "/bazi/ten-gods/zheng-cai", "/about", "/privacy"]) {
    const r = await page.goto(`/zh-hans${d}`);
    expect(r?.status(), d).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/zh-hans${d}$`));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), d).toBeLessThanOrEqual(0);
    const chu = (await page.title()) + (await page.locator("main").innerText()) + (await page.locator("footer").innerText()).replace("繁體", "");
    expect(sai(chu), d).toBe("");
    expect(await page.locator("main").innerText(), d).not.toMatch(VIET);
  }
});

test("Bát tự: sinh ở Malaysia, kết quả toàn chữ giản thể", async ({ page }) => {
  await page.goto("/zh-hans/bazi");
  const f = page.getByTestId("form-ban");
  await f.locator("button[type=submit]").click();
  expect(sai(await f.getByRole("alert").innerText())).toBe("");
  await expect(f.getByLabel("出生地")).toHaveValue("吉隆坡");
  await f.getByLabel("年（公元）").fill("1992");
  await f.getByLabel("月", { exact: true }).selectOption("9");
  await f.getByLabel("日", { exact: true }).selectOption("14");
  await f.getByLabel("时（24 小时制）", { exact: true }).selectOption("8");
  await f.getByText("女", { exact: true }).click();
  await f.locator("button[type=submit]").click();
  const kq = page.locator("main");
  await expect(kq).toContainText("白话解读", { timeout: 30_000 });
  await expect(kq).toContainText("日主身强", { timeout: 30_000 });
  expect(sai(await kq.innerText())).toBe("");
});

test("trang lạ → 404 giản thể; sitemap riêng khai trong robots", async ({ page, request }) => {
  expect((await page.goto("/zh-hans/khong-co"))?.status()).toBe(404);
  await expect(page.getByTestId("khong-tim-thay-zh")).toContainText("找不到这一页");
  expect(await (await request.get("/sitemap-zh-hans.xml")).text()).toContain("/zh-hans/ziwei/stars/zi-wei</loc>");
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap-zh-hans.xml");
});

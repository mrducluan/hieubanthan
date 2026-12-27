// UI-5 — ba bản dùng kho lời riêng (繁體 · 简体 · 한국어) phải có CÙNG khung và cùng loại khối với bản Việt / Anh, và không lộ một chữ Việt / Anh
// nào của component dùng chung (thiếu chữ phủ thì component rơi về tiếng Anh — bộ quét dưới đây bắt).
import { expect, test, type Page } from "@playwright/test";

const BAN = [
  { goc: "/zh-hant", trang: ["", "/ziwei", "/bazi", "/ziwei/stars", "/ziwei/stars/zi-wei", "/bazi/day-masters/jia-mu", "/about"], cc: ["/ziwei", "/bazi"], nu: "女", soMenu: 4, soForm: 2 },
  { goc: "/zh-hans", trang: ["", "/ziwei", "/bazi", "/ziwei/palaces", "/ziwei/palaces/fu-qi", "/about"], cc: ["/ziwei", "/bazi"], nu: "女", soMenu: 4, soForm: 2 },
  { goc: "/ko", trang: ["", "/saju", "/saju/day-masters", "/saju/day-masters/gap-mok", "/about"], cc: ["/saju"], nu: "여자", soMenu: 3, soForm: 0 },
];
/** Chữ Latin được phép: tên site, tên ngôn ngữ, tên công cụ đo lường, pháp nhân, email. */
const CHO_PHEP = /All rights reserved|Hieuban|hieuban\.com|Hieu Ban Co Ltd|contact@\S+|Tiếng Việt|English|Google Analytics|PostHog|Cookie|LinkedIn|\bAI\b|\bVI\b|\bEN\b|Facebook|YouTube|TikTok|Zalo|Instagram|Threads|\bQR\b/g;
async function chuLa(page: Page): Promise<string[]> {
  const s = await page.evaluate(() => {
    const ds: string[] = [document.title];
    for (const e of document.querySelectorAll("body *")) {
      if (e.closest("script,style,noscript,[lang=en],[lang=vi],[data-nextjs-toast]")) continue;
      for (const a of ["aria-label", "title", "alt", "placeholder"]) { const v = e.getAttribute(a); if (v) ds.push(v); }
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent?.trim()) ds.push(n.textContent.trim());
    }
    return ds;
  });
  return [...new Set(s.map((x) => x.replace(CHO_PHEP, "").replace(/\/[a-z\/-]+/g, "")).filter((x) => /[A-Za-zÀ-ỹĐđ]{2,}|\{[a-z_]+\}/.test(x)))];
}
const tran = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function gui(page: Page, nu: string) {
  const f = page.getByTestId("form-ban"), s = f.locator("select");
  await f.locator("input[inputmode=numeric]").fill("1992");
  await s.nth(0).selectOption("9"); await s.nth(1).selectOption("14"); await s.nth(2).selectOption("8"); await s.nth(3).selectOption("20");
  await f.locator("label").filter({ hasText: nu }).click();
  await f.locator("button[type=submit]").click();
}

for (const b of BAN) {
  test(`${b.goc}: khung đủ mảnh như bản Việt / Anh, không lộ chữ lạ, không tràn ngang`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const [w, h] of [[1366, 900], [360, 760]] as const) {
      await page.setViewportSize({ width: w, height: h });
      for (const d of b.trang) {
        expect((await page.goto(b.goc + d))?.status(), d).toBe(200);
        await expect(page.locator("h1"), d).toHaveCount(1);
        await expect(page.getByTestId("chan-trang")).toHaveCount(1);
        if (w > 1000) {
          await expect(page.locator("[data-thanh-dau] nav > *").first()).toBeVisible();
          await expect(page.locator("[data-thanh-ben]"), d).toBeVisible();
        } else await expect(page.locator("[data-thanh-duoi]"), d).toBeVisible();
        if (/^\/(ziwei|bazi|saju)/.test(d)) await expect(page.locator("[data-thanh-mang]"), d).toBeVisible();
        expect(await chuLa(page), `${w} ${d}`).toEqual([]);
        expect(await tran(page), `${w} ${d}`).toBeLessThanOrEqual(0);
      }
    }
  });

  test(`${b.goc}: công cụ ra lá số đầy đủ + bài đọc theo chương, toàn chữ của bản`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const d of b.cc) for (const w of [1366, 360]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(b.goc + d);
      await gui(page, b.nu);
      const tv = d === "/ziwei", kq = page.getByTestId(tv ? "kq-tuvi" : "kq-battu");
      await expect(kq).toBeVisible();
      await expect(kq.getByTestId(tv ? "la-so-tu-vi" : "tu-tru")).toBeVisible();
      if (tv) await expect(kq.getByTestId("dong-hoa-han")).toBeVisible();
      const ch = kq.getByTestId("chuong-ban");
      await expect(ch).toHaveCount(tv ? 8 : 5);
      await expect(ch.first()).toHaveAttribute("data-mo", "1");
      await expect(ch.nth(1)).toHaveAttribute("data-mo", "0");
      await kq.getByTestId("bai-doc-ban").getByRole("navigation").getByRole("button").last().click();   // mở hết
      for (const c of await ch.all()) await expect(c).toHaveAttribute("data-mo", "1");
      expect(await chuLa(page), `${w} ${d}`).toEqual([]);
      expect(await tran(page), `${w} ${d}`).toBeLessThanOrEqual(0);
    }
  });

  test(`${b.goc}: gõ ở trang chủ → mở công cụ và ra kết quả, địa chỉ không mang ngày sinh, không lưu trên máy`, async ({ page }) => {
    await page.goto(b.goc);
    await gui(page, b.nu);
    await page.waitForURL((u) => u.pathname === b.goc + b.cc[0]);
    await expect(page.locator("[data-testid^=kq-]").first()).toBeVisible();
    expect(page.url()).not.toMatch(/1992|\?/);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain("1992");
  });
}

test("đại vận / đại hạn: bấm một giai đoạn → lá số đổi sang năm của giai đoạn ấy", async ({ page }) => {
  await page.goto("/zh-hant/bazi");
  await gui(page, "女");
  await page.getByTestId("tu-tru").getByRole("button").filter({ hasText: "2034–2043" }).click();
  await expect(page.getByTestId("luu-nien-bat-tu")).toContainText("2034 年流年");
  await page.goto("/zh-hant/ziwei");
  await gui(page, "女");
  await page.getByTestId("dai-han-nhay").getByRole("button").filter({ hasText: "2047" }).click();
  await expect(page.getByTestId("dong-hoa-han")).toContainText("2047 年");
});

test("bảng chọn ngôn ngữ: bốn lá cờ là tệp ảnh có thật, bản phồn thể dùng quả địa cầu", async ({ page, request }) => {
  for (const d of ["/", "/en", "/zh-hant", "/zh-hans", "/ko"]) {
    await page.goto(d);
    await expect(async () => { if (!(await page.getByTestId("bang-ngon-ngu").isVisible())) await page.getByTestId("nut-ngon-ngu").click(); await expect(page.getByTestId("bang-ngon-ngu")).toBeVisible({ timeout: 500 }); }).toPass();
    const co = page.getByTestId("bang-ngon-ngu").locator("img");
    await expect(co, d).toHaveCount(4);
    await expect(page.getByTestId("bang-ngon-ngu").getByTestId("dia-cau-zh"), d).toBeVisible();
    for (const s of await co.evaluateAll((ds) => ds.map((x) => x.getAttribute("src")!))) expect((await request.get(s)).headers()["content-type"], s).toContain("svg");
  }
});

test("link sang bản ngôn ngữ khác tải lại trang: khung đổi theo ngôn ngữ mới", async ({ page }) => {
  await page.goto("/ko");
  await page.locator('main a[href="/en/tarot"]').first().click();
  await page.waitForURL((u) => u.pathname === "/en/tarot");
  await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
  await expect(page.getByTestId("chan-trang")).not.toContainText("무료");
});

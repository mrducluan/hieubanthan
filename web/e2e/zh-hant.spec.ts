// ZH-1 — bản thử phồn thể: khung riêng, cho index (ZH-2), hai công cụ chạy, không lọt chữ Việt, không tràn ngang.
import { expect, test, type Page } from "@playwright/test";

const VIET = /[À-ỹĐđ]/;
async function lap(page: Page, duong: string) {
  await page.goto(`/zh-hant/${duong}`);
  const f = page.getByTestId("form-ban");
  await f.getByLabel("年（西元）").fill("1992");
  await f.getByLabel("月", { exact: true }).selectOption("9");
  await f.getByLabel("日", { exact: true }).selectOption("14");
  await f.getByLabel("時（24 小時制）", { exact: true }).selectOption("8");
  await f.getByText("女", { exact: true }).click();
  await f.getByRole("button").click();
}
const tran = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test("mọi loại trang: chữ phồn thể, cho index, một H1, không tràn ngang ở 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const d of ["", "/ziwei", "/bazi", "/ziwei/palaces", "/ziwei/palaces/fu-qi", "/bazi/ten-gods/zheng-cai", "/about", "/privacy"]) {
    const r = await page.goto(`/zh-hant${d}`);
    expect(r?.status(), d).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await tran(page), d).toBeLessThanOrEqual(0);
    expect(await page.locator("main").innerText(), d).not.toMatch(VIET);
    expect(await page.title(), d).not.toMatch(VIET);
  }
});

test("Tử vi: bấm một cung → lời của đúng cung ấy", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await lap(page, "ziwei");
  const kq = page.getByTestId("kq-tuvi");
  await expect(kq.getByRole("heading", { level: 2 }).first()).toContainText("天梁");
  await page.getByTestId("la-so-tu-vi").getByRole("button", { name: /^兄弟宮/ }).click();
  await expect(page.getByTestId("chi-tiet-cung").getByRole("heading", { level: 4 }).first()).toContainText("兄弟宮");
  await expect(page.getByTestId("chi-tiet-cung")).toContainText("紫微");
  expect(await tran(page)).toBeLessThanOrEqual(0);
  expect(await kq.innerText()).not.toMatch(VIET);
});

test("Bát tự: bốn trụ đúng, thiếu dữ kiện thì báo bằng chữ Hán", async ({ page }) => {
  await page.goto("/zh-hant/bazi");
  await page.getByTestId("form-ban").getByRole("button").click();
  await expect(page.getByTestId("form-ban").getByRole("alert")).toContainText("出生日期");
  await lap(page, "bazi");
  const tru = page.getByTestId("tru-ban");
  for (const c of ["壬", "申", "己", "酉", "癸", "巳", "丙", "辰"]) await expect(tru.getByText(c, { exact: true }).first()).toBeVisible();
  expect(await page.getByTestId("kq-battu").innerText()).not.toMatch(VIET);
});

test("trang lạ → 404 chữ Hán; có sitemap riêng khai trong robots", async ({ page, request }) => {
  const r = await page.goto("/zh-hant/khong-co");
  expect(r?.status()).toBe(404);
  await expect(page.getByTestId("khong-tim-thay-zh")).toBeVisible();
  const sm = await request.get("/sitemap-zh-hant.xml");
  expect(sm.status()).toBe(200);
  expect(await sm.text()).toContain("/zh-hant/ziwei/stars/zi-wei</loc>");
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap-zh-hant.xml");
});

// ZH-2 — nút biểu tượng ngôn ngữ trên thanh đầu trang của cả ba bản: đi đúng trang tương đương, khép kín ba chiều.
const BA = { vi: "/tu-vi/chinh-tinh/sao-tu-vi", en: "/en/zi-wei-dou-shu/stars/zi-wei", zh: "/zh-hant/ziwei/stars/zi-wei", hans: "/zh-hans/ziwei/stars/zi-wei" };
test("trang tương đương: hreflang trỏ đủ bốn bản, nút ngôn ngữ dẫn đúng trang", async ({ page, request }) => {
  for (const d of Object.values(BA)) {
    const html = await (await request.get(d)).text();
    for (const [hl, h] of [["vi", BA.vi], ["en", BA.en], ["zh-Hant", BA.zh], ["zh-Hans", BA.hans], ["x-default", BA.vi]] as const)
      expect(html, `${d} ${hl}`).toMatch(new RegExp(`hreflang="${hl}" href="[^"]*${h}"`, "i"));
  }
  await page.goto(BA.vi);
  const bang = page.getByTestId("chon-ngon-ngu");
  await expect(bang).toHaveCount(1);
  for (const [id, h] of [["doi-tieng-hoa", BA.zh], ["doi-gian-the", BA.hans], ["doi-tieng-anh", BA.en], ["doi-tieng-viet", BA.vi]] as const) {
    await bang.getByTestId("nut-ngon-ngu").click();
    await expect(bang.getByTestId(id)).toHaveAttribute("href", h);
    await bang.getByTestId(id).click();
    await page.waitForURL((u) => u.pathname === h);
    await expect(bang).toHaveCount(1);
  }
});

test("nút ngôn ngữ: vùng chạm đủ lớn, bảng không tràn màn hình 360px, Esc đóng và trả con trỏ về nút", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const d of ["/", "/en", "/zh-hant", "/zh-hans", "/ko"]) {
    await page.goto(d);
    await expect(page.getByTestId("chon-ngon-ngu")).toHaveCount(1);
    const nut = page.getByTestId("nut-ngon-ngu");
    const o = (await nut.boundingBox())!;
    expect(Math.min(o.width, o.height), d).toBeGreaterThanOrEqual(44);
    await expect(async () => { if (!(await page.getByTestId("bang-ngon-ngu").isVisible())) await nut.click(); await expect(page.getByTestId("bang-ngon-ngu")).toBeVisible({ timeout: 500 }); }).toPass();
    const b = (await page.getByTestId("bang-ngon-ngu").boundingBox())!;
    expect(b.x, d).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width, d).toBeLessThanOrEqual(360);
    expect(await tran(page), d).toBeLessThanOrEqual(0);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("bang-ngon-ngu")).toBeHidden();
    await expect(nut).toBeFocused();
  }
});

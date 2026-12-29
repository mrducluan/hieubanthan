// KO-1 — bản thử tiếng Hàn (chỉ 사주): khung riêng, công cụ chạy, không lọt chữ Việt, không tràn ngang, đổi ngôn ngữ đúng trang.
import { expect, test, type Page } from "@playwright/test";

const VIET = /[À-ỹĐđ]/;
const tran = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function lap(page: Page, gio = "9", phut = "20") {
  const f = page.getByTestId("form-ban");
  await f.getByLabel("년", { exact: true }).fill("1992");
  await f.getByLabel("월", { exact: true }).selectOption("9");
  await f.getByLabel("일", { exact: true }).selectOption("14");
  await f.getByLabel("시", { exact: true }).selectOption(gio);
  await f.getByLabel("분", { exact: true }).selectOption(phut);
  await f.getByText("여자", { exact: true }).click();
  await f.locator("button[type=submit]").click();
}

test("mọi loại trang: tiếng Hàn, cho index, một H1, không tràn ngang ở 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const d of ["", "/saju", "/saju/day-masters", "/saju/day-masters/gap-mok", "/saju/ten-gods/jeong-jae", "/about", "/privacy"]) {
    const r = await page.goto(`/ko${d}`);
    expect(r?.status(), d).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/ko${d}$`));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await tran(page), d).toBeLessThanOrEqual(0);
    expect((await page.title()) + (await page.locator("main").innerText()) + (await page.locator("footer").innerText()).replace("Tiếng Việt", ""), d).not.toMatch(VIET);
    expect(await page.locator("h1").innerText()).toMatch(/[가-힣]/);
  }
});

test("사주: chỉnh giờ theo Seoul đổi trụ giờ, tắt chỉnh thì theo đồng hồ; thiếu dữ kiện báo bằng tiếng Hàn", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ko/saju");
  await page.getByTestId("form-ban").locator("button[type=submit]").click();
  await expect(page.getByTestId("form-ban").getByRole("alert")).toContainText("생년월일");
  await lap(page);
  const tru = page.getByTestId("battu-tu-tru-tom");
  await expect(tru).toContainText(/병(丙)?\s?진/);                    // 09:20 → 08:48 ở Seoul: giờ Thìn
  expect(await tran(page)).toBeLessThanOrEqual(0);
  expect(await page.locator("main").innerText()).not.toMatch(/[ăâđêôơưạ-ỹ{}]|\((이|은|을|으로)\//);
  await page.getByRole("button", { name: "다른 생년월일로 보기" }).click();
  await page.getByRole("checkbox").uncheck();
  await lap(page);
  await expect(tru).toContainText(/정(丁)?\s?사/);
});

test("trang tương đương: hreflang có tiếng Hàn ở Bát tự và Tử vi; nút ngôn ngữ tới đúng trang", async ({ page, request }) => {
  const ko = "/ko/saju/ten-gods/jeong-jae";
  for (const d of ["/bat-tu/thap-than/chinh-tai", "/en/bazi/ten-gods/direct-wealth", "/zh-hant/bazi/ten-gods/zheng-cai", ko]) {
    const r = await request.get(d);
    if (r.status() === 404) continue;                            // slug bản khác do engine đặt: chỉ xét trang có thật
    expect(await r.text(), d).toMatch(new RegExp(`hreflang="ko" href="[^"]*${ko}"`, "i"));
  }
  expect(await (await request.get("/tu-vi")).text()).toMatch(/hreflang="ko" href="[^"]*\/ko\/jamidusu"/i);
  await page.goto("/zh-hant/bazi/ten-gods/zheng-cai");
  await page.getByTestId("nut-ngon-ngu").click();
  await page.getByTestId("chon-ngon-ngu").getByTestId("doi-tieng-han").click();
  await page.waitForURL((u) => u.pathname === ko);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("trang lạ → 404 tiếng Hàn; sitemap riêng khai trong robots", async ({ page, request }) => {
  expect((await page.goto("/ko/khong-co"))?.status()).toBe(404);
  await expect(page.getByTestId("khong-tim-thay-ko")).toBeVisible();
  const sm = await (await request.get("/sitemap-ko.xml")).text();
  expect(sm.match(/<loc>/g)).toHaveLength(36);   // BA-3: /ko/tarot, /ko/year-ahead · BA-4: /ko/gimundungap · BA-5: /ko/juyeok · BA-6: /ko/pungsu · BA-7: /ko/gwansang · BA-8: /ko/songeum · BA-9: /ko/subihak · BA-10: /ko/jeomseongsul
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap-ko.xml");
});

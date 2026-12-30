import { expect, test } from "@playwright/test";

// BA-12 — việc còn tồn của ba bản: dòng cho người mở link thẻ của bạn, mốc Seollal ở Phong thuỷ bản Hàn, khối giờ Kỳ Môn ở trang ngày.
const LA = /[À-ỹĐđ]/;
for (const [duong, mau] of [["/ko/saju", "친구가"], ["/zh-hant/tarot", "朋友把"], ["/zh-hans/ziwei", "朋友把"]] as const) {
  test(`${duong}: mở link thẻ của bạn thì có dòng nói vì sao; link thường và link chia sẻ trang thì không`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${duong}?tu=tm.abcdef1234`);
    const o = page.getByTestId("nguoi-nhan-the");
    await expect(o).toContainText(mau);
    await o.getByRole("button").click();
    await expect(o).not.toBeInViewport();                      // cuộn qua đầu trang, tới công cụ
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    for (const q of ["", "?tu=tr.abcdef1234"]) {
      await page.goto(duong + q, { waitUntil: "networkidle" });
      await expect(o).toHaveCount(0);
    }
  });
}

for (const goc of ["/ko", "/zh-hant", "/zh-hans"]) {
  test(`${goc}/auspicious-dates: chọn việc thì có khung giờ và hướng, không lọt chữ Việt`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${goc}/auspicious-dates?ngay=2027-02-08`);
    const o = page.getByTestId("ky-mon-theo-ngay");
    await expect(o.locator("li").first()).toBeVisible({ timeout: 20_000 });
    const truoc = await o.locator("ul").first().innerText();
    await o.getByRole("button", { pressed: false }).first().click();
    await expect.poll(() => o.locator("ul").first().innerText()).not.toBe(truoc);
    expect(await o.innerText()).not.toMatch(LA);
    await expect(o.locator(`a[href^="${goc}/"]`)).toHaveCount(1);
  });
}

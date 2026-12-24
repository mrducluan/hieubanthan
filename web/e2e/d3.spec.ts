// D3 (đợt 3): "chạm vào sao" (vai trò của sao + câu sách của đúng cung) · khối "Hai lá số giống và khác ở đâu" · hộp
// "Bước ngoặt" do engine dựng (kiểm ở engine). Engine thật.
import { expect, test } from "@playwright/test";
import { napHoSo } from "./_hoso";

test("D3 /tu-vi: bấm sao trong chi tiết cung thấy vai trò; cung có câu sách thì mở được ngay tại cung", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const ct = page.locator("#chi-tiet-cung");
  await expect(ct.getByTestId("chon-sao").first()).toBeVisible({ timeout: 90_000 });
  await ct.getByTestId("chon-sao").first().click();
  const the = ct.getByTestId("the-sao");
  await expect(the).toBeVisible();
  const vt = the.getByTestId("vai-tro-sao");
  await expect(vt).toBeVisible();
  await expect(vt).toContainText("Thế mạnh:");
  await expect(vt).toContainText("Cần lưu ý:");
  await expect(vt).toContainText("Gợi ý:");
  // Câu sách của đúng cung đang xem (engine chọn): gập sẵn, mở ra có ít nhất một câu.
  const sach = ct.getByTestId("ct-sach-cung");
  if (await sach.count()) {
    await sach.locator("summary").click();
    await expect(sach.locator("li[data-nhom]").first()).toBeVisible();
  }
});

for (const duong of ["/tu-vi", "/bat-tu"]) {
  test(`D3 ${duong}: khối "Hai lá số giống và khác ở đâu" chỉ vẽ mức hai lá số, có lối sang Chân dung`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await napHoSo(page);
    await page.goto(duong);
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 90_000 });
    const k = page.getByTestId("hai-la-so");
    await page.getByTestId("hai-la-so-cho").scrollIntoViewIfNeeded();        // khối chỉ gọi máy chủ khi cuộn tới gần
    await expect(k).toBeVisible({ timeout: 60_000 });
    await k.scrollIntoViewIfNeeded();
    await expect(k).toBeVisible();
    const dong = k.locator("li[data-kieu]");
    expect(await dong.count()).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < (await dong.count()); i++) {
      await expect(dong.nth(i).locator(".chip-muc")).toHaveCount(2);     // đúng hai mức: Tử vi + Bát tự
      const kieu = await dong.nth(i).getAttribute("data-kieu");
      const muc = await dong.nth(i).locator(".chip-muc").evaluateAll((ds) => ds.map((e) => e.getAttribute("data-muc")));
      expect(kieu).toBe(muc[0] === muc[1] ? "cung" : "khac");
    }
    await expect(k.getByTestId("hai-la-so-tom")).toContainText(/cùng mức ở \d mảng/);
    await expect(k.getByTestId("hai-la-so-link")).toHaveAttribute("href", "/chan-dung");
    const rong = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(rong[0]).toBeLessThanOrEqual(rong[1]!);
  });
}

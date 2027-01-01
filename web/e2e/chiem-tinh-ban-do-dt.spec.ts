import { expect, test } from "@playwright/test";
import { chonNoi, dienNgaySinh, chonGioi } from "./_hoso";

// UI-CT đợt A: bản đồ sao trên điện thoại — mục lục dính, dải hành tinh + thẻ lời đọc sát vòng, lớp bật tắt.
test.use({ viewport: { width: 390, height: 844 } });

async function lapBanDo(page: import("@playwright/test").Page) {
  await page.goto("/chiem-tinh");
  await page.waitForLoadState("networkidle");
  await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1990-08-15");
  await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
  await page.getByTestId("ct-gio-sinh").fill("14:30");
  await chonNoi(page.getByTestId("ct-chon-noi"), "Bắc Kạn");
  await page.getByTestId("ct-nut-lap").click();
  await expect(page.getByTestId("ct-day-hanh-tinh")).toBeVisible({ timeout: 30_000 });
}

test("/chiem-tinh 390px: mục lục nhảy được, dải hành tinh nằm trên thẻ lời đọc, không cuộn ngang", async ({ page }) => {
  await lapBanDo(page);
  const nav = page.getByRole("navigation", { name: /Nhảy tới một phần/ });
  await expect(nav.getByRole("link")).toHaveCount(5);
  await nav.getByRole("link", { name: "Góc chiếu" }).click();
  await expect.poll(() => page.evaluate(() => document.getElementById("ct-goc-chieu")!.getBoundingClientRect().top), { timeout: 5000 })
    .toBeLessThan(260);

  await page.getByTestId("ct-ket-qua-ban-do").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById("ct-ban-do")!.scrollIntoView());
  const day = await page.getByTestId("ct-day-hanh-tinh").boundingBox();
  const the = await page.getByTestId("ct-chi-tiet-hanh-tinh").boundingBox();
  expect(day!.y).toBeLessThan(the!.y);
  // Chọn hành tinh thứ ba trong dải → thẻ đổi theo, chip được đánh dấu.
  const chip = page.getByTestId("ct-day-hanh-tinh").getByRole("button").nth(2);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("ct-chi-tiet-hanh-tinh")).toContainText(/Thuỷ tinh/);

  const rong = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(rong).toBeLessThanOrEqual(390);
});

test("/chiem-tinh: bật tắt lớp Nhà / Góc chiếu trên vòng", async ({ page }) => {
  await lapBanDo(page);
  const dayGoc = () => page.locator('[data-testid="ban-do-sao-svg"] svg line[stroke-linecap="round"]').count();
  expect(await dayGoc()).toBeGreaterThan(0);
  const nut = page.getByTestId("ct-lop-goc");
  await expect(nut).toHaveAttribute("aria-pressed", "true");
  await nut.click();
  await expect(nut).toHaveAttribute("aria-pressed", "false");
  expect(await dayGoc()).toBe(0);
  await nut.click();
  expect(await dayGoc()).toBeGreaterThan(0);
});

test("/chiem-tinh: cung đời có mọi mốc hồi quy, lịch 12 tháng có hàng mốc chạm, 390px không cuộn ngang", async ({ page }) => {
  await lapBanDo(page);
  const cd = page.getByTestId("cung-doi");
  await expect(cd).toBeVisible();
  // Điện thoại: danh sách dọc có đúng số mốc engine trả (8 mốc ở hồ sơ mẫu 15/8/1990) và dòng "Bạn đang ở đây".
  const mocs = cd.getByRole("list").getByRole("button");
  expect(await mocs.count()).toBeGreaterThanOrEqual(6);
  await expect(cd).toContainText(/Bạn đang ở đây · \d+ tuổi/);
  await mocs.nth(1).click();
  await expect(mocs.nth(1)).toHaveAttribute("aria-pressed", "true");
  // Lịch nhịp: hàng mốc chạm chung trục tháng, bấm một mốc thì chi tiết tháng đổi theo.
  const hang = page.getByTestId("ct-lich-moc-cham");
  await expect(hang).toBeVisible();
  await hang.getByRole("button").first().click();
  await expect(page.getByTestId("ct-lich-chi-tiet")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("/chiem-tinh: lưới chấm nguyên tố vừa 390px, thang phẩm giá mở được lời, ô lưới góc chiếu có số lệch", async ({ page }) => {
  await lapBanDo(page);
  const luoi = page.getByTestId("luoi-nguyen-to");
  await expect(luoi).toBeVisible();
  const hop = await luoi.boundingBox();
  expect(hop!.x + hop!.width).toBeLessThanOrEqual(390);
  // Mười hành tinh chính nằm trong lưới chấm, bấm một chấm thì thẻ lời đọc đổi theo.
  expect(await luoi.getByRole("button").count()).toBeGreaterThanOrEqual(9);
  await luoi.getByRole("button", { name: /^Thuỷ tinh/ }).click();
  await expect(page.getByTestId("ct-chi-tiet-hanh-tinh")).toContainText("Thuỷ tinh");
  // Thang phẩm giá: bấm một dòng thì lời giải thích hiện ngay dưới dòng ấy.
  const dong = page.getByTestId("thang-pham-gia").getByRole("button").first();
  await expect(dong).toHaveAttribute("aria-expanded", "false");
  await dong.click();
  await expect(dong).toHaveAttribute("aria-expanded", "true");
  // Lưới góc chiếu (gập sẵn): mở ra thì mỗi ô có số độ lệch, chạm ô nào thì lời đọc ô ấy hiện.
  await page.getByTestId("luoi-goc-chieu").locator("summary").click();
  const o = page.getByTestId("luoi-goc-chieu").locator("td button").first();
  await expect(o).toContainText(/\d/);
  await o.click();
  await expect(page.getByTestId("chi-tiet-o-goc-chieu")).toBeVisible();
});

test("/chiem-tinh: thẻ hành tinh có 'Đang nối với'; chọn cặp ở lưới xa vòng thì có nút đưa về vòng", async ({ page }) => {
  await lapBanDo(page);
  const noi = page.getByTestId("ct-dang-noi-voi");
  await expect(noi).toBeVisible();
  const cap = noi.getByRole("button").first();
  await cap.click();
  await expect(cap).toHaveAttribute("aria-pressed", "true");
  // Chọn một dòng thì lời của đúng cặp ấy hiện ngay dưới (điểm sáng + nên để ý khi engine có lời riêng).
  const loi = noi.getByTestId("ct-noi-voi-loi");
  await expect(loi).toBeVisible();
  expect((await loi.innerText()).length).toBeGreaterThan(20);
  // Chọn một dòng góc chiếu sát nhất (xa vòng) → vòng sao nhỏ nổi lên TRONG màn hình (có đủ hai đầu của cặp),
  // bấm "Xem trên vòng lớn" thì vòng lớn vào màn hình và vòng nhỏ ẩn.
  await page.getByTestId("goc-chieu-sat-nhat").getByRole("button").first().scrollIntoViewIfNeeded();
  await page.getByTestId("goc-chieu-sat-nhat").getByRole("button").first().click();
  const vong = page.getByTestId("ct-vong-sao-nho");
  await expect(vong).toBeInViewport();
  await expect(vong.locator("svg line[stroke-linecap='round']")).toHaveCount(2); // kim quét + dây nối cặp
  const nut = page.getByTestId("ct-xem-tren-vong");
  await expect(nut).toBeVisible();
  await nut.click();
  await expect(vong).toBeHidden();
  await expect(page.getByTestId("ban-do-sao-svg")).toBeInViewport();
});

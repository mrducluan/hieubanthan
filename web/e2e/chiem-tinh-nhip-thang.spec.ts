// CT-NT — lịch nhịp 12 tháng của Báo cáo chiêm tinh: nền cả giai đoạn tách khỏi nhịp tháng, mỗi ô có lời riêng
// (Điểm tốt · Cần lưu ý · Việc nên làm), thêm mảng Sức khoẻ. Lỗi gốc: Thổ tinh nằm một nhà cả năm → 12 ô cùng một câu.
import { expect, test } from "@playwright/test";
import { chonNoi, dienNgaySinh, chonGioi } from "./_hoso";

test("/chiem-tinh: lịch nhịp 6 mảng, ô tháng có lời riêng, dải nền nằm riêng", async ({ page }) => {
  await page.goto("/chiem-tinh");
  // Điền lại cho tới khi form đã sẵn sàng nhận (bản dev hydrate chậm có thể nuốt lần điền đầu).
  await expect(async () => {
    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1990-03-14");
    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("09:30");
    await chonNoi(page.getByTestId("ct-chon-noi"), "Hà Nội");
    await expect(page.getByTestId("ct-nut-lap")).toBeEnabled({ timeout: 1_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByTestId("ct-nut-lap").click();
  const lich = page.getByTestId("ct-lich-nhip");
  await expect(lich).toBeVisible({ timeout: 30_000 });
  await lich.scrollIntoViewIfNeeded();
  // 2 hàng hành tinh + 6 mảng (có Sức khoẻ & nếp sống); hàng "mốc chạm" nằm riêng, không tính
  await expect(lich.locator('tbody tr:not([data-testid="ct-lich-moc-cham"])')).toHaveCount(8);
  await expect(lich).toContainText("Sức khoẻ & nếp sống");
  // Bấm lần lượt 12 ô của mảng Tiền bạc, gom lời từng ô: không được cùng một lời cho cả năm.
  const hang = lich.locator("tbody tr").nth(2);
  const loi = new Set<string>();
  let coBaPhan = false;
  for (let i = 0; i < 12; i++) {
    await hang.locator("button").nth(i).click();
    const chiTiet = page.getByTestId("ct-lich-chi-tiet");
    const tin = chiTiet.getByTestId("ct-tin-hieu");
    const chu = (await tin.count()) ? await tin.innerText() : "";
    loi.add(chu);
    if (/Điểm tốt:/.test(chu) && /Cần lưu ý:/.test(chu) && /Việc nên làm:/.test(chu)) coBaPhan = true;
  }
  expect(loi.size).toBeGreaterThanOrEqual(6);
  expect(coBaPhan).toBe(true);
  // Mảng tiền bạc luôn kèm câu ranh giới (không phải lời khuyên đầu tư).
  await expect(page.getByTestId("ct-lich-chi-tiet")).toContainText("không phải lời khuyên đầu tư");
});

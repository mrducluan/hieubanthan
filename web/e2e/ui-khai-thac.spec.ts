// Khai thác dữ kiện engine đã tính mà giao diện chưa dùng (2026-12-24):
//   KM-LUOI   /ky-mon      bảng 13 khung giờ × 8 hướng — "tôi phải đi về hướng X, đi lúc nào?"
//   CT-MOC    /chiem-tinh  thẻ chu kỳ Thổ tinh nói đúng mốc đã qua + mốc vừa qua / sắp tới
//   TS-PH-SAU /than-so     phái Phillips (mặc định) cũng có Biểu đồ ngày sinh, Năm cá nhân, số theo tên
import { expect, test } from "@playwright/test";
import { chonNoi, napHoSo, dienNgaySinh, chonGioi } from "./_hoso";

test("KM-LUOI: bảng hướng × giờ khớp 13 khung giờ, bấm một ô mở đúng hướng ở đúng giờ", async ({ page }) => {
  await page.goto("/ky-mon");
  const luoi = page.getByTestId("km-luoi");
  await expect(luoi.locator("tbody tr")).toHaveCount(13);
  await expect(luoi.locator("tbody button")).toHaveCount(13 * 8);
  await expect(luoi.locator('tbody tr[data-dang="1"]')).toHaveCount(1);
  // Số giờ thuận cuối cột = số ô "thuận" của cột ấy (engine đếm, web chỉ in).
  const so = await luoi.getByTestId("km-luoi-so").allInnerTexts();
  for (let c = 0; c < 8; c++) {
    await expect(luoi.locator(`tbody tr td:nth-child(${c + 2}) button[data-muc="thuan"]`)).toHaveCount(Number(so[c]));
  }
  // Ô thuận của lưới khớp thẻ khung giờ phía trên: giờ nào thẻ ghi "nên chậm" thì hàng ấy không có ô thuận.
  const the = page.getByTestId("km-13-gio").locator("button");
  for (let i = 0; i < 13; i++) {
    if ((await the.nth(i).getAttribute("data-muc")) !== "thuan") await expect(luoi.locator("tbody tr").nth(i).locator('button[data-muc="thuan"]')).toHaveCount(0);
  }
  // Bấm ô hàng 3 (giờ Dần), cột Đông (cột thứ 3): la bàn chuyển sang giờ ấy và mở chi tiết hướng Đông.
  await luoi.locator("tbody tr").nth(2).locator("button").nth(2).click();
  await expect(page.getByTestId("km-chi-tiet")).toContainText("Hướng Đông", { timeout: 20_000 });
  await expect(luoi.locator("tbody tr").nth(2)).toHaveAttribute("data-dang", "1");
  await expect(luoi.locator('tbody button[aria-pressed="true"]')).toHaveCount(1);
});

test("KM-LUOI: điện thoại 390px không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ky-mon");
  await page.getByTestId("km-luoi").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  const o = await page.getByTestId("km-luoi").locator("tbody button").first().boundingBox();
  expect(o!.width).toBeGreaterThanOrEqual(24);
  expect(o!.height).toBeGreaterThanOrEqual(24);
});

test("CT-MOC: người 34 tuổi không nhận câu \"Chưa tới mốc Thổ tinh\"; có mốc vừa qua và mốc sắp tới", async ({ page }) => {
  await page.goto("/chiem-tinh");
  await expect(async () => {
    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1992-09-14");
    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("08:00");
    await chonNoi(page.getByTestId("ct-chon-noi"), "Hà Nội");
    await expect(page.getByTestId("ct-nut-lap")).toBeEnabled({ timeout: 1_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByTestId("ct-nut-lap").click();
  const vh = page.getByTestId("ct-van-han");
  await expect(vh).toBeVisible({ timeout: 30_000 });
  await expect(vh).not.toContainText("Chưa tới mốc Thổ tinh");
  await expect(vh).toContainText("Đã qua mốc Thổ tinh hồi quy lần 1");
  const moc = vh.getByTestId("ct-moc-gan");
  await expect(moc).toContainText("Mốc vừa qua");
  await expect(moc).toContainText("Mốc sắp tới");
  // CT-VT: vòng tuổi đang đi + vòng tới, mỗi vòng một nhà, đủ hai vế và việc nên làm; có nút nhắc ngày bắt đầu vòng tới.
  const vt = vh.getByTestId("ct-vong-tuoi");
  await expect(vt.getByTestId("ct-vong-dang-di")).toContainText(/Nhà \d+ · /);
  await expect(vt.getByTestId("ct-vong-dang-di").getByTestId("ct-hai-ve")).toContainText("Nên để ý");
  await expect(vt.getByTestId("ct-vong-dang-di").getByTestId("ct-viec-lam")).toBeVisible();
  await expect(vt.getByTestId("ct-vong-sap-toi")).toContainText("Vòng tới, từ");
  await expect(vt.getByTestId("ct-vong-sap-toi").getByRole("button").first()).toBeVisible();
  // Câu chung "ngoài vị trí gốc" (ai cũng nhận) không còn khi Mộc tinh không hồi quy.
  await expect(vh).not.toContainText("ngoài vị trí gốc");
});

test("TS-PH-SAU: phái Phillips có Biểu đồ ngày sinh, Năm cá nhân, số theo tên; không lặp tab giai đoạn đời", async ({ page }) => {
  await napHoSo(page, { v: 1, ho_ten: "Nguyễn Minh Anh", ngay: 14, thang: 9, nam: 1992, tao_luc: "2026-09-30T00:00:00Z" });
  await page.goto("/than-so");
  const sau = page.getByTestId("ph-chieu-sau");
  await expect(sau).toBeVisible({ timeout: 60_000 });
  await expect(sau.getByRole("tab")).toHaveText(["Năm cá nhân", "Biểu đồ ngày sinh", /.+/, /.+/]);
  await expect(sau.getByRole("tab", { selected: true })).toHaveText("Biểu đồ ngày sinh");
  await expect(sau).toContainText("Số vắng trong ngày sinh");
  await sau.getByTestId("tab-theo-ten").click();
  await expect(sau).toContainText("Đam mê ẩn");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

// CT-VT ở Hôm nay: trong 30 ngày trước sinh nhật, nhịp "Tuần & tháng" nhắc vòng tuổi mới dồn về mảng nào (số ngày engine đếm).
const hoSoSinhSau = (soNgay: number) => {
  const d = new Date(Date.now() + 7 * 3600_000 + soNgay * 86_400_000);    // ngày theo giờ Việt Nam
  return { v: 1, ho_ten: "Nguyễn Minh Anh", ngay: d.getUTCDate(), thang: d.getUTCMonth() + 1, nam: 1990, gio: "08:00", gioi_tinh: "nu", noi_sinh: "ha-noi", tao_luc: "2026-09-30T00:00:00Z" };
};

test("CT-VT Hôm nay: sinh nhật còn 10 ngày → có thẻ nhắc vòng tuổi mới với hai vế và lối sang bản đồ sao", async ({ page }) => {
  await napHoSo(page, hoSoSinhSau(10));
  await page.goto("/hom-nay#tuan-thang");
  const nhac = page.getByTestId("nhac-vong-tuoi");
  await expect(nhac).toBeVisible({ timeout: 30_000 });
  await expect(nhac).toContainText(/Còn (9|10|11) ngày nữa/);
  await expect(nhac).toContainText("Chủ đề của vòng tuổi tới:");
  await expect(nhac.getByTestId("ct-hai-ve")).toContainText("Nên để ý");
  await expect(nhac.getByRole("link")).toHaveAttribute("href", /\/chiem-tinh#ct-van-han$/);
});

test("CT-VT Hôm nay: sinh nhật còn 100 ngày → không nhắc", async ({ page }) => {
  await napHoSo(page, hoSoSinhSau(100));
  await page.goto("/hom-nay#tuan-thang");
  await expect(page.getByTestId("tuan-nay").or(page.getByTestId("bau-troi-thang-nay")).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2500);
  await expect(page.getByTestId("nhac-vong-tuoi")).toHaveCount(0);
});

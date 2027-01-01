// BA-11 — một ô nơi sinh cho mọi form: gõ là gợi ý cả trong nước lẫn nước ngoài, gõ trúng hẳn thì tự nhận, bàn phím dùng được.
import { expect, test } from "@playwright/test";
import { chonNoi, HO_SO_MAU, napDongY, napHoSo } from "./_hoso";

test("ô nơi sinh: chạm hiện nơi hay chọn; tên quen, tự nhận khi rời ô, phím mũi tên + Enter, nút xoá", async ({ page }) => {
  await napDongY(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/bat-tu");
  const o = page.getByTestId("hs-chon-noi"), khoi = page.getByTestId("hs-noi-sinh");
  await o.click();
  await expect(khoi.getByRole("option")).toHaveCount(6);
  await expect(khoi.getByRole("option").first()).toHaveText("Hà Nội");

  await o.fill("sài gòn");                                     // tên quen → tỉnh; rời ô là nhận, không cần bấm
  await expect(khoi.getByRole("option").first()).toContainText("TP Hồ Chí Minh");
  await page.getByLabel("Giới tính").first().getByRole("button").last().focus();
  await expect(o).toHaveValue("TP Hồ Chí Minh");
  await expect(o).toHaveAttribute("data-ma", "tp-ho-chi-minh");

  await khoi.getByRole("button", { name: "Xoá chữ đã gõ" }).click();
  await expect(o).toHaveValue("");
  await expect(o).not.toHaveAttribute("data-ma", /./);
  await o.fill("paris");
  await expect(khoi.getByRole("option").first()).toContainText("Pháp");
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowUp"); await page.keyboard.press("Enter");
  await expect(o).toHaveAttribute("data-ma", "gn-2988507");
  await expect(page.getByTestId("noi-sinh-nuoc-ngoai")).toBeVisible();
  await chonNoi(o, "quảng trị", "Quảng Trị");
  await expect(page.getByTestId("noi-sinh-nuoc-ngoai")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("hồ sơ đã lưu mở lại hiện tên nơi sinh; người sinh ở Quảng Trị trước 1975 được hỏi thêm miền", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, nam: 1968, gio: undefined, noi_sinh: "quang-tri" });
  await page.goto("/bat-tu");
  await expect(page.getByTestId("hs-chon-noi")).toHaveValue("Quảng Trị", { timeout: 15_000 });
  await expect(page.locator("#vung")).toBeVisible();
});

test("gõ nhanh rồi Tab ngay (trước khi gợi ý kịp về) vẫn nhận nơi gõ trúng; gợi ý của chữ gõ trước không bị dùng nhầm", async ({ page }) => {
  await page.goto("/ko/saju");
  const o = page.getByTestId("form-ban").locator("input[role=combobox]");
  await o.click();
  await o.fill("");
  await o.pressSequentially("부산", { delay: 15 });
  await o.press("Tab");
  await expect(o).toHaveAttribute("data-ma", "gn-1838524", { timeout: 10_000 });
  await expect(page.locator("[role=listbox]")).toHaveCount(0);
});

// MASTER-1 / 1c — các khối giao diện mới chỉ VẼ dữ kiện engine đã trả: hào đại diện + link trang quẻ + dải mức từng cách
// đọc (Kinh Dịch); lĩnh vực · mười năm · ba tháng tới theo phía (Huyền Không); lá của ngày có từ khoá + lĩnh vực (Tarot).
import { test, expect } from "@playwright/test";
import { hoi, napHoSo } from "./_hoso";

test("Kinh Dịch: dải mức từng cách đọc dưới kết luận, hào đại diện không lặp tiêu đề, link sang trang quẻ", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/kinh-dich");
  await page.getByLabel("Cách ra quẻ").selectOption("gieo_tay");
  await page.getByLabel("Sáu hào tự gieo").fill("7 9 8 6 7 8");
  const a = await hoi(page, "Tôi có nên nghỉ việc để mở quán cà phê trong năm tới không?");
  await a.waitFor({ timeout: 60_000 });
  const dai = a.getByTestId("ba-cach-dai");
  await expect(dai).toBeVisible();
  expect(await dai.locator("[data-phai-dai]").count()).toBeGreaterThanOrEqual(2);
  const hd = a.getByTestId("hao-dai-dien");
  await expect(hd).toBeVisible();
  const td = (await hd.locator(".eyebrow").innerText()).toLowerCase();
  expect(td.split("hào đại diện").length - 1).toBe(1);
  await expect(a.getByTestId("link-trang-que").locator("a")).toHaveAttribute("href", /\/kinh-dich\/que\/que-\d+-/);
});

test("Huyền Không: bấm một ô thấy lĩnh vực, mười năm và ba tháng tới ở phía đó", async ({ page }) => {
  await napHoSo(page);
  await page.addInitScript((h) => localStorage.setItem("hbt.nha.v1", h), JSON.stringify({ v: 1, theo: "cua", huong_do: 170, huong: "Nam", nam_xay: 2010,
    loai_nha: "nha_pho", cap_nhat_luc: "2026-11-20T00:00:00.000Z" }));
  await page.goto("/phong-thuy");
  const hk = page.getByTestId("ban-huyen-khong");
  await hk.waitFor({ timeout: 60_000 });
  await hk.getByRole("cell", { name: /^Tốn/ }).click();
  const bt = page.getByTestId("hk-ba-thang");
  await expect(bt).toBeVisible();
  await expect(bt.locator("li")).toHaveCount(3);
  await expect(bt.locator("li[data-muc]")).toHaveCount(3);
  expect(await bt.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
});

test("Tarot: lá của ngày lật ra có từ khoá, hình trên lá và lời theo lĩnh vực", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tarot");
  const l = page.getByTestId("la-ngay");
  await l.waitFor({ timeout: 30_000 });
  await l.getByRole("button").first().click();
  await expect(l.getByTestId("la-ngay-tu-khoa")).toBeVisible();
  await expect(l.getByTestId("la-ngay-hinh")).toBeVisible();
  const lv = l.getByTestId("la-ngay-linh-vuc");
  const nut = lv.getByRole("button");
  expect(await nut.count()).toBeGreaterThanOrEqual(3);
  await nut.nth(1).click();
  await expect(nut.nth(1)).toHaveAttribute("aria-pressed", "true");
});

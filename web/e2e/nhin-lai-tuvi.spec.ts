// NLTV — "Nhìn lại những năm đã qua" ở Tử vi: hỏi trước, lá số nói sau; tổng kết theo luật; nhớ theo người; vi + en cùng khối.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
test.beforeEach(async ({ page }) => {
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: false, gia: 10 } }));
  await page.route("**/api/kiem-chung/ty-le**", (r) => r.fulfill({ json: {} }));
  await napHoSo(page);
});
async function mo(page: Page, duong: string) {
  const cho = page.waitForResponse((r) => r.url().includes("/api/tuvi/nhin-lai"), { timeout: 45_000 });
  await page.goto(duong);
  const k = page.getByTestId("nhin-lai");
  await k.scrollIntoViewIfNeeded({ timeout: 45_000 });
  const d = (await (await cho).json()) as { cau: { nam: number; muc: string }[] };
  await expect(k.getByTestId("nl-cau")).toBeVisible();
  return { k, d };
}
const NGUOC: Record<string, string> = { thuan: "can_chu_dong", can_chu_dong: "thuan", can_bang: "thuan" };
const keHet = async (k: ReturnType<Page["getByTestId"]>, muc: string[]) => { for (const m of muc) await k.getByTestId(`nl-tra-${m}`).click(); };

test("kể xong mới lộ lá số, câu trả lời khoá; tải lại vẫn nhớ; kể ngược → gợi xem lại giờ sinh; 390px không tràn", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { k, d } = await mo(page, "/tu-vi");
  await expect(k.getByTestId("nl-mo")).toHaveCount(0);
  const goi: string[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/tuvi/")) goi.push(r.url()); });
  await keHet(k, d.cau.map((c) => c.muc));                          // bấm trả lời là tự sang năm kế
  await expect(k.getByTestId("nl-dong")).toHaveCount(0);
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "khop");
  await expect(k.getByTestId("nl-diem")).toContainText(`Khớp ${d.cau.length} trên ${d.cau.length}`);
  await expect(k.getByTestId("nl-ke")).toHaveCount(0);
  expect(goi).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const cho = page.waitForResponse((r) => r.url().includes("/api/tuvi/nhin-lai"), { timeout: 45_000 });
  await page.reload();
  await k.scrollIntoViewIfNeeded({ timeout: 45_000 });
  await cho;
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "khop");
  await k.getByTestId("nl-lam-lai").click();
  await keHet(k, d.cau.map((c) => NGUOC[c.muc]!));
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "lech");
  await k.getByTestId("nl-dinh-gio").click();
  await expect(page.locator("#noi-dung-dinh-gio")).toBeVisible();
});

test("bản Anh: cùng năm, cùng mức với bản Việt, không lẫn chữ Việt ở cả hai chặng", async ({ page }) => {
  const { d: vi } = await mo(page, "/tu-vi");
  const { k, d: en } = await mo(page, "/en/zi-wei-dou-shu");
  expect(en.cau.map((c) => [c.nam, c.muc])).toEqual(vi.cau.map((c) => [c.nam, c.muc]));
  expect(await k.innerText()).not.toMatch(VIET);
  await keHet(k, en.cau.map((c) => c.muc));
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toContainText("Chart:");
  expect(await k.innerText()).not.toMatch(VIET);
});

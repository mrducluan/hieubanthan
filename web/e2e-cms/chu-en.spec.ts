// LANG-2 (mục 5) — chữ trên trang BẢN ANH đọc từ CMS (ô `chu`, locale en, không rơi về tiếng Việt) với CMS GIẢ:
// trang chủ /en, chữ dùng chung (form hồ sơ), trang năm; bản Việt không bị chữ Anh lọt vào; CMS chưa có chữ Anh → chữ Anh trong code.
import { test, expect, type Page } from "@playwright/test";

const CMS = "http://127.0.0.1:4666";
const BI_MAT = "e2e-cms-webhook";
const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

async function datCms(page: Page, trangThai: Record<string, unknown>, duong?: string) {
  await fetch(`${CMS}/__dat`, { method: "POST", body: JSON.stringify(trangThai) });
  const r = await page.request.post("/api/cms/lam-moi", { headers: { "x-cms-bi-mat": BI_MAT }, data: duong ? { duong } : {} });
  expect(r.ok()).toBe(true);
}

test.beforeEach(async ({ page }) => { await datCms(page, { datLai: true }); });

test("trang chủ /en: chữ CMS tiếng Anh thay chữ Anh trong code; bản Việt không bị ảnh hưởng", async ({ page }) => {
  await datCms(page, { trangEn: { "/": { chu: { "dau.chip_1": "Zero sign-up, zero cost", "dau.khong_co_khoa": "bỏ qua" } } } }, "/");
  await page.goto("/en");
  await expect(page.getByTestId("hero-diem")).toContainText("Zero sign-up, zero cost");
  await expect(page.getByTestId("hero-diem")).toContainText("You decide what rings true");   // chip chưa sửa: chữ Anh trong code
  expect(await page.locator("main").innerText()).not.toMatch(VIET);                           // không chữ Việt nào lọt vào bản Anh
  await page.goto("/");
  await expect(page.getByTestId("hero-diem")).toContainText("Không cần tài khoản");
  await expect(page.getByTestId("hero-diem")).not.toContainText("Zero sign-up");
});

test("trang chủ /en: chữ CMS chỉ có bản Việt KHÔNG lọt sang bản Anh", async ({ page }) => {
  await datCms(page, { trang: { "/": { chu: { "dau.chip_1": "Chữ tiếng Việt do biên tập gõ" } } } }, "/");
  await page.goto("/en");
  await expect(page.getByTestId("hero-diem")).toContainText("No account needed");
  await expect(page.getByTestId("hero-diem")).not.toContainText("Chữ tiếng Việt");
  await page.goto("/");
  await expect(page.getByTestId("hero-diem")).toContainText("Chữ tiếng Việt do biên tập gõ");
});

test("chữ dùng chung bản Anh: form hồ sơ đọc global chu-chung locale en", async ({ page }) => {
  await datCms(page, { chuChungEn: { "cua_vao.tieu_de": "Just a name and a birth date" }, chuChung: { "cua_vao.tieu_de": "Chỉ hai thứ thôi" } });
  await page.goto("/en");
  await expect(page.getByText("Just a name and a birth date")).toBeVisible();
  await expect(page.getByText("Chỉ hai thứ thôi")).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByText("Chỉ hai thứ thôi")).toBeVisible();
});

test("trang năm /en/year/…: chữ CMS tiếng Anh áp qua noiDungTheo; chữ Anh gõ sai chỗ (khoá lạ) bị bỏ", async ({ page }) => {
  const nam = new Date().getFullYear();
  await page.goto(`/en/year/${nam}`);
  const goc = await page.getByRole("heading", { level: 1 }).innerText();
  expect(goc.length).toBeGreaterThan(3);
  await datCms(page, { trangEn: { [`/nam/${nam}`]: { chu: { "khoa.la.khong.co": "XSS <b>x</b>" } } } }, `/nam/${nam}`);
  await page.goto(`/en/year/${nam}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(goc);
  await expect(page.locator("body")).not.toContainText("XSS");
});

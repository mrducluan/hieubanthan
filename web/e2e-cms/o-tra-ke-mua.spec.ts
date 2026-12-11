// BLOG-14 — ô tra giữa bài (tự cài theo mảng, ô CMS ghi đè) + "Kệ theo mùa" trên /blog và dải cuối bài cùng mùa.
// Chạy với CMS giả (playwright.cms.config.ts) + engine thật.
import { test, expect, type Page } from "@playwright/test";

const CMS = "http://127.0.0.1:4666";
const BI_MAT = "e2e-cms-webhook";
const BAI = "/blog/bat-tu-la-gi";

async function dat(page: Page, o: Record<string, unknown>) {
  await fetch(`${CMS}/__dat`, { method: "POST", body: JSON.stringify(o) });
  const r = await page.request.post("/api/cms/lam-moi", { headers: { "x-cms-bi-mat": BI_MAT }, data: {} });
  expect(r.ok()).toBe(true);
}

test.beforeEach(async ({ page }) => { await dat(page, { datLai: true }); });

/** BLOG-EN ý 2: ô tra chỉ tải JS khi người đọc cuộn gần mốc giữa bài → test cuộn tới mốc như người đọc thật. */
async function toiO(page: Page) {
  await page.locator("#than-bai [data-o-tra]").scrollIntoViewIfNeeded();
  return page.getByTestId("o-tra");
}

test("Thần số: ô tra nằm giữa thân bài, gõ ngày sinh ra số chủ đạo + link trang số", async ({ page }) => {
  await dat(page, { mang: "than_so" });
  await page.goto(BAI);
  const o = await toiO(page);
  await expect(o).toHaveAttribute("data-loai", "so_chu_dao");
  // Nằm giữa hai mục của thân bài, không ở đầu / cuối.
  const y = (await o.boundingBox())!.y;
  expect(y).toBeGreaterThan((await page.locator("#than-bai h2").first().boundingBox())!.y);
  expect(y).toBeLessThan((await page.locator("#than-bai h2").last().boundingBox())!.y);
  await o.getByLabel("Ngày", { exact: true }).fill("12");
  await o.getByLabel("Tháng").fill("5");
  await o.getByLabel("Năm sinh").fill("1990");
  await o.getByRole("button", { name: "Xem ngay" }).click();
  await expect(o).toContainText("Số chủ đạo (đường đời) của bạn là");
  await expect(o.getByRole("link", { name: /Đọc số chủ đạo \d+/ })).toHaveAttribute("href", /\/than-so\/y-nghia-so\/so-\d+$/);
});

test("Có hồ sơ trên máy → tự tra, không phải gõ", async ({ page }) => {
  await dat(page, { mang: "chiem_tinh" });
  await page.addInitScript(() => localStorage.setItem("hbt.hoso.v1", JSON.stringify(
    { v: 1, ho_ten: "Nguyễn An", ngay: 12, thang: 5, nam: 1990, tao_luc: "2026-11-01T00:00:00Z" })));
  await page.goto(BAI);
  const o = await toiO(page);
  await expect(o).toContainText("Kim Ngưu");
  await expect(o).toContainText("Theo hồ sơ của");
  await expect(o.getByRole("link", { name: "Đọc về cung Kim Ngưu" })).toHaveAttribute("href", "/chiem-tinh/cung-hoang-dao/kim-nguu");
});

test("Ngày sinh sai → báo lỗi, không gọi engine", async ({ page }) => {
  await dat(page, { mang: "than_so" });
  await page.goto(BAI);
  const o = await toiO(page);
  await o.getByLabel("Ngày", { exact: true }).fill("31");
  await o.getByLabel("Tháng").fill("2");
  await o.getByLabel("Năm sinh").fill("1990");
  await o.getByRole("button", { name: "Xem ngay" }).click();
  await expect(o.getByRole("alert")).toContainText("Ngày sinh chưa đúng");
});

test("Ô CMS: Tắt thì không có ô; Bát tự (không có ô mặc định) chọn tay thì có", async ({ page }) => {
  await dat(page, { mang: "than_so", oTra: "tat" });
  await page.goto(BAI);
  await expect(page.locator("#than-bai h2").first()).toBeVisible();
  await expect(page.locator("#than-bai [data-o-tra]")).toHaveCount(0);
  await dat(page, { mang: null, oTra: null });
  await page.goto(BAI);
  await expect(page.locator("#than-bai [data-o-tra]")).toHaveCount(0);
  await dat(page, { oTra: "nam_theo_tuoi" });
  await page.goto(BAI);
  await expect(await toiO(page)).toHaveAttribute("data-loai", "nam_theo_tuoi");
});

test("Kệ theo mùa: tự đặt → kệ đầu /blog gom bài khớp từ khoá + lối đi; dải cuối bài cùng mùa; Tắt thì không có", async ({ page }) => {
  const keMua = {
    che_do: "tu_dat", ten: "Mùa thử", mo_ta: "Gom bài thử.", tu_ngay: "2000-01-01T00:00:00Z", den_ngay: "2099-12-31T00:00:00Z",
    tu_khoa: "bát tự, thần số", dai_trong_bai: true, lien_ket: [{ nhan: "Sao hạn theo tuổi", duong: "/xem-sao-han" }, { nhan: "Ngoài", duong: "https://x.com" }],
  };
  await dat(page, { keMua });
  await page.goto("/blog");
  const ke = page.getByTestId("ke-mua");
  await expect(ke.getByRole("heading", { name: "Mùa thử" })).toBeVisible();
  await expect(ke.getByRole("link", { name: /Thần số học là gì/ })).toBeVisible();
  await expect(ke.getByRole("link", { name: "Sao hạn theo tuổi" })).toHaveAttribute("href", "/xem-sao-han");
  await expect(ke.getByRole("link", { name: "Ngoài" })).toHaveCount(0);
  // Bài đã lên kệ không lặp ở lưới dưới.
  await expect(page.getByTestId("luoi-bai").getByRole("link", { name: /Thần số học là gì/ })).toHaveCount(0);

  await page.goto(BAI);
  await expect(page.getByTestId("dai-mua")).toContainText("Mùa thử");
  await expect(page.getByTestId("moc-mua")).toHaveCount(0);           // kệ không phải Tết → không đếm ngày

  await dat(page, { keMua: { ...keMua, che_do: "tat" } });
  await page.goto("/blog");
  await expect(page.getByTestId("luoi-bai")).toBeVisible();
  await expect(page.getByTestId("ke-mua")).toHaveCount(0);
  await page.goto(BAI);
  await expect(page.getByTestId("dai-mua")).toHaveCount(0);
});

test("Kệ tên 'Mùa Tết 2027': đếm ngày thật tới Tết + dòng 'của riêng' theo hồ sơ trên máy", async ({ page }) => {
  await dat(page, { keMua: { che_do: "tu_dat", ten: "Mùa Tết 2027", tu_ngay: "2000-01-01T00:00:00Z", den_ngay: "2099-12-31T00:00:00Z",
    tu_khoa: "than so", lien_ket: [{ nhan: "Tuổi xông đất Tết 2027", duong: "/tuoi-xong-dat/2027" }] } });
  await page.addInitScript(() => localStorage.setItem("hbt.hoso.v1", JSON.stringify(
    { v: 1, ho_ten: "Nguyễn An", ngay: 12, thang: 5, nam: 1990, tao_luc: "2026-11-01T00:00:00Z" })));
  await page.goto("/blog");
  await expect(page.getByTestId("moc-mua")).toContainText(/Tết|Mùng|mùng/);
  await expect(page.getByTestId("ke-mua-cua-ban")).toHaveAttribute("href", "/nam/2027/tuoi-1990");
});

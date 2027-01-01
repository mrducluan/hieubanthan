// SAT-BAN (2027-01-01) — "Sát với bạn lúc này" + câu hỏi gợi ý theo hoàn cảnh (engine thật).
import { expect, test, type Page } from "@playwright/test";
import { HO_SO_MAU, napHoSo } from "./_hoso";

const KINH_DOANH = { ...HO_SO_MAU, tinh_trang: "ket_hon", con_cai: "con_nho", cong_viec: "kinh_doanh" };
const khoi = (p: Page) => p.getByTestId("sat-voi-ban");
/** Khối chỉ gọi engine khi cuộn gần tới; khung chờ có thể đổi thành khối thật đúng lúc đang cuộn → cuộn lại. */
const cuonToi = (p: Page) => expect(() => p.getByTestId("sat-ban-cho").or(khoi(p)).first().scrollIntoViewIfNeeded({ timeout: 5_000 })).toPass({ timeout: 30_000 });

test("/tu-vi: việc theo điều khai, câu hỏi hợp hoàn cảnh đứng đầu khung chat; không gửi tên", async ({ page }) => {
  const req = page.waitForRequest((r) => r.url().endsWith("/api/sat-ban"));
  await napHoSo(page, KINH_DOANH);
  await page.goto("/tu-vi");
  await cuonToi(page);
  const than = (await req).postData() ?? "";
  expect(than).not.toContain("Nguyễn");
  expect(JSON.parse(than)).toMatchObject({ co_ten: true, cong_viec: "kinh_doanh" });
  const the = khoi(page).getByTestId("sat-ban-the");
  await expect(the).toHaveCount(3, { timeout: 30_000 });
  await expect(the.first()).toContainText("Bạn đang tự kinh doanh");
  await expect(the.nth(1)).toContainText("Bạn đã lập gia đình");
  await expect(page.getByTestId("goi-y-sat-ban").first()).toHaveText("Năm nay việc kinh doanh của tôi thế nào?");
  await expect(page.getByTestId("goi-y-sat-ban")).toHaveCount(4);
});

test("/ban-than: chưa khai → việc theo tuổi, một nút thêm; khai xong khối đổi ngay; bấm thẻ mở đúng việc ở Thời gian tới", async ({ page }) => {
  await page.goto("/ban-than");
  await page.evaluate((h) => localStorage.setItem("hbt.hoso.v1", h), JSON.stringify(HO_SO_MAU));
  await page.reload();
  await cuonToi(page);
  await expect(khoi(page)).toContainText("Việc hay được hỏi ở tuổi này", { timeout: 30_000 });
  await khoi(page).getByTestId("sat-ban-them-hoan_canh").click();
  await khoi(page).locator('button[data-gia-tri="tim_viec"]').click();
  await khoi(page).getByTestId("sat-ban-luu").click();
  const the = khoi(page).getByTestId("sat-ban-the").first();
  await expect(the).toContainText("Bạn đang tìm việc", { timeout: 30_000 });
  await the.getByRole("link", { name: /Xem đủ 12 tháng/ }).click();
  await expect(page.getByTestId("kh-chip-doi_viec")).toHaveAttribute("aria-pressed", "true", { timeout: 30_000 });
  await expect(page.getByTestId("ke-hoach-thang").getByRole("heading", { level: 2 })).toBeInViewport();
});

test("/kinh-dich, /than-so: câu gợi ý đúng loại của mảng", async ({ page }) => {
  await napHoSo(page, KINH_DOANH);
  await page.goto("/kinh-dich");
  await expect(page.getByTestId("goi-y-sat-ban").first()).toHaveText("Tôi có nên ký hợp đồng này không?", { timeout: 30_000 });
  await page.goto("/than-so");
  await expect(page.getByTestId("goi-y-sat-ban").first()).toHaveText("Năm nay việc kinh doanh của tôi thế nào?", { timeout: 30_000 });
});

test("xem lá số người thân: không có khối, không có câu theo hoàn cảnh, không lượt nào về lá số ấy mang điều chủ máy khai", async ({ page }) => {
  const than: string[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/tuvi/")) than.push(r.postData() ?? ""); });
  await napHoSo(page, KINH_DOANH);
  await page.addInitScript((v) => localStorage.setItem("hbt.nguoi_than.v1", v), JSON.stringify({ v: 1, ds: [{
    id: "nt_me0001", ten_goi: "Mẹ", quan_he: "gia_dinh", lich_nhap: "duong", ngay: 12, thang: 8, nam: 1965, gio: "08:15", do_tin_gio: "exact",
    gioi_tinh: "nu", noi_sinh: "ha-noi", tao_luc: "2026-11-01T00:00:00Z" }] }));
  await page.goto("/tu-vi");
  await cuonToi(page);
  await expect(khoi(page)).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("nguoi-than-mo").click();
  await page.getByTestId("nguoi-than-xem").first().click();
  await expect(khoi(page)).toHaveCount(0);
  await expect(page.getByTestId("goi-y-sat-ban")).toHaveCount(0);
  await expect.poll(() => than.filter((x) => x.includes("1965-08-12")).length).toBeGreaterThan(2);
  expect(than.filter((x) => x.includes("1965-08-12") && /cong_viec|tinh_trang|con_cai/.test(x))).toEqual([]);
});

test("chưa cuộn tới khối thì không gọi engine", async ({ page }) => {
  let lan = 0;
  page.on("request", (r) => { if (r.url().endsWith("/api/sat-ban")) lan++; });
  await page.setViewportSize({ width: 360, height: 640 });
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("sat-ban-cho")).toBeAttached({ timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  const xa = await page.getByTestId("sat-ban-cho").evaluate((e) => e.getBoundingClientRect().top - innerHeight);
  expect(xa).toBeGreaterThan(600);
  expect(lan).toBe(0);
  await cuonToi(page);
  await expect(khoi(page)).toBeVisible({ timeout: 30_000 });
  expect(lan).toBe(1);
});

// KM-TZ — người xem ở múi giờ khác Việt Nam: Kinh Dịch đọc quẻ theo giờ nơi gieo, Xem ngày tốt đánh dấu giờ theo đồng hồ máy.
// Máy ở Việt Nam: yêu cầu gửi engine y như trước (không kèm giờ).
import { expect, test, type Request } from "@playwright/test";
import { hoi } from "./_hoso";

const TZ = "Asia/Karachi";   // UTC+5, không giờ mùa hè
const gioTai = (tz: string) => new Intl.DateTimeFormat("sv-SE", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).replace(" ", "T");   // "YYYY-MM-DDTHH:MM"
const lechPhut = (a: string, b: string) => Math.abs(new Date(`${a}:00Z`).getTime() - new Date(`${b}:00Z`).getTime()) / 60000;

test.describe("ở UTC+5", () => {
  test.use({ timezoneId: TZ });

  test("Kinh Dịch: gửi giờ treo tường của máy, dòng giờ gieo ghi giờ nơi bạn ở", async ({ page }) => {
    await page.goto("/kinh-dich");
    await page.getByLabel("Cách ra quẻ").selectOption("gieo_tay");
    await page.getByLabel("Sáu hào tự gieo").fill("7 7 8 7 7 9");
    const yc = page.waitForRequest((r) => r.url().includes("/api/kinhdich/hoi") && r.method() === "POST");
    const ans = await hoi(page, "Tôi có nên nhận lời làm quản lý không?");
    const than = JSON.parse((await yc).postData() ?? "{}") as { thoi_diem?: string };
    expect(than.thoi_diem).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
    expect(lechPhut(than.thoi_diem!.slice(0, 16), gioTai(TZ))).toBeLessThanOrEqual(3);
    await expect(ans.getByTestId("gio-gieo")).toContainText("giờ nơi bạn ở, UTC+5 · Karachi");
  });

  test("Xem ngày tốt: thẻ hôm nay ghi giờ theo đồng hồ nơi bạn ở", async ({ page }) => {
    await page.goto(`/xem-ngay-tot/${gioTai(TZ).slice(0, 10)}`);
    await expect(page.getByTestId("gio-theo-may")).toContainText("UTC+5 · Karachi");
    // kim của vòng giờ: theo giờ Karachi (23:xx đã là Tý của ngày mai → không có kim)
    const h = Number(gioTai(TZ).slice(11, 13));
    await expect(page.getByTestId("kim-gio").first()).toHaveCount(h === 23 ? 0 : 1);
  });
});

test.describe("Kỳ Môn giờ mặt trời (Almaty)", () => {
  test.use({ timezoneId: "Asia/Almaty", geolocation: { latitude: 43.24, longitude: 76.94 }, permissions: ["geolocation"] });
  test("bật giờ mặt trời: gửi kinh độ đã làm tròn, hiện độ lệch + khung theo đồng hồ, tải lại vẫn nhớ", async ({ page }) => {
    await page.goto("/ky-mon");
    await expect(page.getByTestId("km-mui-gio")).toContainText("Almaty");
    const ct = page.getByTestId("km-cach-tinh");
    await ct.locator("summary").click();
    const yc = page.waitForRequest((r) => r.url().includes("/api/ky-mon/ban") && (r.postData() ?? "").includes("mat_troi"));
    await page.getByTestId("km-gio-lap").selectOption("mat_troi");
    const than = JSON.parse((await yc).postData() ?? "{}") as { kinh_do?: number; gio?: string };
    expect(than).toMatchObject({ gio: "mat_troi", kinh_do: 76.9 });
    await expect(page.getByTestId("km-mat-troi")).toContainText(/sớm hơn đồng hồ \d+ phút/);
    await expect(page.getByTestId("km-khung-dong-ho").first()).toContainText("đồng hồ");
    await page.reload();
    await expect(page.getByTestId("km-mat-troi")).toBeVisible();
    // về giờ đồng hồ
    await page.getByTestId("km-cach-tinh").locator("summary").click();
    await page.getByTestId("km-gio-lap").selectOption("dong_ho");
    await expect(page.getByTestId("km-mat-troi")).toHaveCount(0);
  });
});

test.describe("ở Việt Nam", () => {
  test.use({ timezoneId: "Asia/Ho_Chi_Minh" });
  test("Kinh Dịch: không kèm giờ (engine tự lấy giờ Việt Nam, như trước)", async ({ page }) => {
    await page.goto("/kinh-dich");
    await page.getByLabel("Cách ra quẻ").selectOption("gieo_tay");
    await page.getByLabel("Sáu hào tự gieo").fill("7 7 8 7 7 9");
    let gui: Request | null = null;
    page.on("request", (r) => { if (r.url().includes("/api/kinhdich/hoi") && r.method() === "POST") gui = r; });
    const ans = await hoi(page, "Tôi có nên nhận lời làm quản lý không?");
    await expect(ans.getByTestId("gio-gieo")).toContainText("giờ Việt Nam");
    expect(JSON.parse((gui as Request | null)?.postData() ?? "{}")).not.toHaveProperty("thoi_diem");
    await page.goto(`/xem-ngay-tot/${gioTai("Asia/Ho_Chi_Minh").slice(0, 10)}`);
    await expect(page.getByTestId("hoang-lich-hom-nay").or(page.getByTestId("vong-gio")).first()).toBeVisible();
    await expect(page.getByTestId("gio-theo-may")).toHaveCount(0);
  });
});

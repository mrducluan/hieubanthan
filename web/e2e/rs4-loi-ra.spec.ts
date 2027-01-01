// RS-4 — rà soát lối ra các trang nâng cấp (chiêm tinh, Cố vấn, Kỳ Môn, Hôm nay): không giờ bịa, nơi sinh có tác dụng, khối
// cuối bài chuẩn, lời Việt không thuật ngữ tiếng Anh, ba điểm nổi bật, hướng hợp mệnh trên Kỳ Môn, bầu trời tháng này.
import { expect, test } from "@playwright/test";
import { HO_SO_MAU, napHoSo } from "./_hoso";

test("chiêm tinh: khách chưa có hồ sơ — form trống, không điền sẵn ngày giờ của ai", async ({ page }) => {
  await page.goto("/chiem-tinh");
  for (const o of await page.getByTestId("ct-ngay-sinh").locator('input[inputmode="numeric"]').all()) await expect(o).toHaveValue("");
  await expect(page.getByTestId("ct-gioi-tinh")).toHaveAttribute("data-gia-tri", ""); // không chọn sẵn "Nam"
  await expect(page.getByTestId("ct-gio-sinh")).toHaveValue("");
});

test("chiêm tinh: hồ sơ 'không biết giờ' — không bịa giờ, không Cung Mọc, bản đồ tự lập", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, gio: "12:00", do_tin_gio: "unknown" });
  await page.goto("/chiem-tinh");
  await expect(page.getByTestId("ct-ket-qua-ban-do")).toBeVisible({ timeout: 20_000 });   // tự lập, không cần bấm
  await expect(page.getByTestId("ct-gio-sinh")).toHaveValue("");
  const ba = page.getByTestId("ct-ba-diem");
  await expect(ba).toContainText("Mặt Trời ở");
  await expect(ba).not.toContainText("Cung Mọc");
});

test("chiêm tinh: có giờ — ba điểm nổi bật có Cung Mọc, góc chiếu sát nhất trước lưới, lời Việt không thuật ngữ Anh, khối cuối bài", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/chiem-tinh");
  const kq = page.getByTestId("ct-ket-qua-ban-do");
  await expect(kq).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("ct-ba-diem")).toContainText("Cung Mọc");
  await expect(page.getByTestId("goc-chieu-sat-nhat").getByRole("button")).toHaveCount(5);
  await expect(page.getByTestId("luoi-goc-chieu")).not.toHaveAttribute("open", /.*/);   // lưới gập sẵn
  const chu = await kq.innerText();
  for (const tu of ["Ascendant", "orb ", "Detriment", "Exaltation", "Domicile", "Synastry", "Solar Return", "Tetrabiblos"]) expect(chu, tu).not.toContain(tu);
  // Mốc Mặt Trời quay về theo giờ Việt Nam, không chuỗi giờ quốc tế thô.
  await expect(page.getByTestId("ct-solar-return")).toContainText("giờ Việt Nam");
  await expect(page.getByTestId("ct-solar-return")).not.toContainText("Z");
  // Khối cuối bài chuẩn: mốc đọc xong + góp ý + "Đọc tiếp về bạn" cá nhân hoá từ ngày sinh.
  await expect(page.getByTestId("doc-xong-chiem_tinh")).toHaveCount(1);
  await expect(page.getByTestId("cuoi-phan-xem")).toBeVisible();
});

test("trang Chiêm tinh: link sang Cố vấn mang tên 'Hỏi một quyết định'", async ({ page }) => {
  await page.goto("/chiem-tinh");
  await expect(page.locator("main").getByRole("link", { name: "Hỏi một quyết định" }).first()).toHaveAttribute("href", "/co-van");
  await expect(page.locator("main")).not.toContainText("Cố vấn Tam Tài");
});

test("Cố vấn: ô nơi sinh hiện tên tỉnh của hồ sơ, gửi mã tỉnh cho engine", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/co-van");
  await expect(page.getByTestId("cv-chon-noi")).toHaveValue("Hà Nội");
  const yc = page.waitForRequest((r) => r.url().endsWith("/api/co-van") && r.method() === "POST");
  await page.locator("textarea").first().fill("Năm sau tôi có nên mở quán cà phê không?");
  await page.getByRole("button", { name: /Xem ba cách nhìn/ }).click();
  const than = (await yc).postDataJSON() as Record<string, unknown>;
  expect(than.noi_sinh).toBe("ha-noi");
  await expect(page.getByTestId("co-van-tra-loi-cau")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("doc-xong-tam_tai")).toHaveCount(1);
});

test("Kỳ Môn: có hồ sơ đủ giới tính → khối giờ thuận cho bốn hướng hợp mệnh; khối cuối bài", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/ky-mon");
  await expect(page.getByTestId("ky-mon-huong-hop")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("ky-mon-huong-hop")).toContainText("bốn hướng hợp mệnh");
  await expect(page.getByTestId("doc-xong-kymon")).toHaveCount(1);
});

test("Hôm nay: hồ sơ có nơi sinh → mục 'Bầu trời tháng này của bạn'", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay#tuan-thang");   // HN-GOP: bầu trời tháng ở nhịp Tuần & tháng
  await expect(page.getByTestId("bau-troi-thang-nay")).toBeVisible({ timeout: 30_000 });
});

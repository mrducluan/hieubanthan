// UI-D2 (đợt 2): hỏi hoàn cảnh trước bài luận · khối "Năm … của bạn" · chương 1 đứng trước các khối tóm tắt · đuôi trang gập
// khi đã có hồ sơ. Engine thật (báo cáo đang miễn phí ở máy thử → mọi chương mở).
import { expect, test } from "@playwright/test";
import { napHoSo } from "./_hoso";

const y = async (page: import("@playwright/test").Page, id: string) => (await page.getByTestId(id).first().boundingBox())!.y;

for (const duong of ["/bat-tu", "/tu-vi"]) {
  test(`UI-D2 ${duong}: chương 1 trước khối tóm tắt, khối năm chỉ vẽ dữ liệu engine, đuôi trang gập`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await napHoSo(page);
    await page.goto(duong);
    const bc = page.getByTestId("luan-giai-toan-bo");
    await expect(bc).toBeVisible({ timeout: 90_000 });
    // Khối năm: 1–3 mảng, mỗi mảng có tên + mức + nút đọc chương (bấm mở đúng chương).
    const nam = bc.getByTestId("lg-nam-cua-ban");
    await expect(nam).toBeVisible();
    await expect(nam.getByRole("heading")).toHaveText(/^Năm \d{4} của bạn$/);
    const mang = nam.getByTestId("ncb-mang");
    expect(await mang.count()).toBeGreaterThanOrEqual(1);
    expect(await mang.count()).toBeLessThanOrEqual(3);
    await expect(mang.first().getByTestId("chip-muc").or(mang.first().locator(".chip-muc")).first()).toBeVisible();
    // Thứ tự: khối năm → chương 1 → "Điều quan trọng nhất" → mục lục.
    expect(await y(page, "lg-nam-cua-ban")).toBeLessThan(await y(page, "lg-chuong-dau"));
    expect(await y(page, "lg-chuong-dau")).toBeLessThan(await y(page, "lg-tom-tat-dan"));
    expect(await y(page, "lg-tom-tat-dan")).toBeLessThan(await y(page, "lg-muc-luc"));
    // Hộp đã có trong chương 1 không lặp lại ở "Điều quan trọng nhất".
    const maDau = await bc.getByTestId("lg-chuong-dau").locator("[data-testid=hop-noi-bat][data-ma-mau]").evaluateAll((ds) => ds.map((e) => e.getAttribute("data-ma-mau")));
    const maCot = await bc.getByTestId("lg-cot-loi").locator("[data-testid=hop-noi-bat][data-ma-mau]").evaluateAll((ds) => ds.map((e) => e.getAttribute("data-ma-mau")));
    expect(maCot.filter((m) => maDau.includes(m))).toEqual([]);
    const chuong = await mang.first().getAttribute("data-chuong");
    await mang.first().getByRole("button").click();
    await expect(page.getByTestId(`lg-chuong-${chuong}`)).toHaveAttribute("data-mo", "1");
    // Đuôi trang (giới thiệu, kiến thức, hỏi đáp chung) gập sau một nút; nội dung vẫn nằm trong trang.
    const duoi = page.getByTestId("duoi-trang");
    await expect(duoi).toHaveAttribute("data-gap", "1");
    await expect(duoi).toBeHidden();
    await page.getByTestId("duoi-trang-mo").click();
    await expect(duoi).toHaveAttribute("data-gap", "0");
    await expect(duoi).toBeVisible();
    const rong = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(rong[0]).toBeLessThanOrEqual(rong[1]!);
  });
}

test("UI-D2: hỏi hoàn cảnh trước bài luận — chọn rồi lưu thì bài tự đọc lại, ô hỏi biến mất; 'Để sau' ẩn 30 ngày", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  await page.goto("/bat-tu");
  const hoi = page.getByTestId("hoi-hoan-canh");
  await expect(hoi).toBeVisible({ timeout: 90_000 });
  expect(await y(page, "hoi-hoan-canh")).toBeLessThan(await y(page, "luan-giai-toan-bo"));
  // Điện thoại: thu gọn, bấm mới bung; không lựa chọn nào được chọn sẵn; chưa chọn thì nút lưu khoá.
  await page.getByTestId("hoi-hoan-canh-mo").click();
  await expect(hoi.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.getByTestId("hoi-hoan-canh-luu")).toBeDisabled();
  await hoi.locator('[data-gia-tri="ket_hon"]').click();
  await hoi.locator('[data-gia-tri="lam_cong"]').click();
  await page.getByTestId("hoi-hoan-canh-luu").click();
  await expect(hoi).toHaveCount(0);
  await expect(page.getByTestId("khai-hoan-canh").first()).toContainText("Đã kết hôn", { timeout: 60_000 });
  // MP-3b: chương 1 có thêm MỘT câu trả lời thẳng chọn theo điều vừa khai (đã kết hôn → câu về hôn nhân), chép từ chương gốc.
  const mau = page.getByTestId("lh-cau-mau-khai");
  await expect(mau).toBeVisible();
  await expect(mau).toContainText("Theo hoàn cảnh bạn khai");
  await expect(mau).toContainText(/[Hh]ôn nhân/);
  const luu = await page.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1")!));
  expect(luu).toMatchObject({ tinh_trang: "ket_hon", cong_viec: "lam_cong" });
  expect(luu.con_cai).toBeUndefined();
});

test("UI-D2: bấm 'Để sau' thì ô hỏi hoàn cảnh không hiện lại khi tải lại trang", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  await expect(page.getByTestId("hoi-hoan-canh")).toBeVisible({ timeout: 90_000 });
  await page.getByTestId("hoi-hoan-canh-de-sau").click();
  await expect(page.getByTestId("hoi-hoan-canh")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 90_000 });
  await expect(page.getByTestId("hoi-hoan-canh")).toHaveCount(0);
});

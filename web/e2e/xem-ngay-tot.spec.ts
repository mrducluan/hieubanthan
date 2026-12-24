// HL-1 — "Xem ngày tốt": trang hôm nay + trang ngày/tháng dựng ở máy chủ (H1 trong HTML), cá nhân hoá tuổi từ hồ sơ
// trên máy, tìm ngày đẹp theo việc, trang chủ có khối hoàng lịch ngay dưới hồ sơ, Hôm nay có hoàng lịch + quẻ ngày.
import { test, expect } from "@playwright/test";
import { napHoSo } from "./_hoso";
import { docDuong, ngayDangIndex } from "../lib/hoang-lich";

test("đường dẫn ngày/tháng: hợp lệ, sai dạng, cửa sổ index", () => {
  expect(docDuong("2026-10-13")).toEqual({ loai: "ngay", iso: "2026-10-13" });
  expect(docDuong("thang-10-2026")).toEqual({ loai: "thang", nam: 2026, thang: 10 });
  for (const x of ["2026-02-30", "2026-13-01", "thang-13-2026", "thang-010-2026", "1800-01-01", "abc"]) expect(docDuong(x)).toBeNull();
  expect(ngayDangIndex("2026-10-20", "2026-10-13")).toBe(true);
  expect(ngayDangIndex("2026-10-01", "2026-10-13")).toBe(false);
  expect(ngayDangIndex("2028-12-01", "2026-10-13")).toBe(false);
});

test("trang một ngày: HTML máy chủ có H1 + Kim Quỹ, trực Khai, giờ hoàng đạo (13/10/2026 như ảnh aov.cc)", async ({ page, request }) => {
  const html = await (await request.get("/xem-ngay-tot/2026-10-13")).text();
  expect(html).toMatch(/<h1[^>]*>Ngày 13\/10\/2026 tốt hay xấu\?<\/h1>/);
  expect(html).toContain("Kim Quỹ");
  await page.goto("/xem-ngay-tot/2026-10-13");
  await expect(page.getByTestId("nhan-hoang-dao")).toHaveText("Ngày Hoàng đạo · Kim Quỹ");
  await expect(page.getByTestId("truc")).toContainText("Khai");
  await expect(page.getByTestId("gio-hoang-dao").locator("li")).toHaveCount(6);
  await expect(page.getByTestId("vong-gio").first()).toHaveAttribute("aria-label", /Tý, Sửu, Thìn, Tỵ, Mùi, Tuất/);
  await expect(page.getByTestId("nghi")).toContainText("Cưới hỏi");
  await expect(page.getByTestId("ky")).toContainText("An táng");
  await expect(page.getByTestId("the-ngay").getByText("Tuổi Giáp Dần")).toBeVisible();
  await expect(page.getByTestId("hop-nhat")).toContainText("cưới hỏi");
  await page.getByTestId("giai-nghia-nghi-ky").locator("summary").click();
  await expect(page.getByTestId("giai-nghia-nghi-ky")).toContainText("Cưới hỏi:");
  // Trang con: breadcrumb đúng đường dẫn hiển thị, không lặp FAQ của trang chính
  expect(html).toContain('"name":"Tháng 10/2026"');
  expect(html).not.toContain('"@type":"FAQPage"');
  // LA-UI: lịch năm âm mới (thay lưới tháng cũ) mở sẵn đúng ngày đang xem, ô ngày là link, thẻ ngày báo "đang xem"
  const lich = page.getByTestId("lich-am-nam");
  await expect(page.getByTestId("lich-thang")).toHaveCount(0);
  await expect(lich.locator('a[data-chon="1"]')).toHaveAttribute("data-ngay", "2026-10-13");
  await expect(lich.getByTestId("lich-am-dang-xem")).toBeVisible();
  // bấm ô khác: chọn tại chỗ (không rời trang), thẻ đổi sang link mở ngày đó
  await lich.locator('a[data-ngay="2026-10-20"]').click();
  await expect(page).toHaveURL(/\/xem-ngay-tot\/2026-10-13$/);
  await expect(lich.getByTestId("lich-am-mo-ngay")).toHaveAttribute("href", "/xem-ngay-tot/2026-10-20");
  await page.getByTestId("ngay-mai").click();
  await expect(page).toHaveURL(/\/xem-ngay-tot\/2026-10-14$/);
  await expect(page.getByTestId("ky-dan-gian")).toContainText("Nguyệt Kỵ");
});

test("có hồ sơ: hiện quan hệ tuổi; tìm ngày cưới hỏi bỏ ngày xung tuổi", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/xem-ngay-tot/2026-10-13");
  await expect(page.getByTestId("tuoi-ban")).toContainText("Canh Ngọ");
  const khoi = page.getByTestId("chon-ngay");
  await khoi.getByRole("button", { name: "Cưới hỏi" }).click();
  await khoi.getByRole("button", { name: "Tìm ngày" }).click();
  const kq = page.getByTestId("ket-qua-chon-ngay");
  await expect(kq).toContainText("không xung tuổi bạn");
  await expect(kq.locator("li").first()).toBeVisible();
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: { su_kien: string; viec?: string }[] }).__hbt_su_kien ?? []);
  expect(sk.some((e) => e.su_kien === "good_day_searched" && e.viec === "cuoi_hoi")).toBe(true);
});

test("trang tháng + trang hôm nay + noindex ngoài cửa sổ + 404 sai dạng", async ({ page, request }) => {
  await page.goto("/xem-ngay-tot/thang-11-2026");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lịch ngày tốt tháng 11/2026");
  // LA-UI: lịch năm âm mới thay lưới tháng cũ; ô ngày là link tới trang ngày (giữ liên kết nội bộ tháng → ngày).
  const lich = page.getByTestId("lich-am-nam");
  await expect(lich).toBeVisible();
  await expect(page.getByTestId("lich-thang")).toHaveCount(0);
  expect(await lich.getByTestId("lich-am-luoi").locator("a[href^='/xem-ngay-tot/2026-']").count()).toBeGreaterThanOrEqual(29);
  // mở sẵn trong tháng 11/2026 (hôm nay nếu đang ở tháng này, không thì ngày 15)
  await expect(lich.getByTestId("lich-am-the-ngay")).toContainText(/\/11\/2026/);
  await expect(page.getByTestId("thang-ke").getByRole("link", { name: "Tháng sau" })).toHaveAttribute("href", "/xem-ngay-tot/thang-12-2026");
  await expect(page.getByTestId("ngay-dep-thang").locator("li").first()).toBeVisible();
  const html = await (await request.get("/xem-ngay-tot")).text();
  expect(html).toMatch(/<h1[^>]*>Xem ngày tốt hôm nay<\/h1>/);
  const xa = await (await request.get("/xem-ngay-tot/thang-1-1990")).text();
  expect(xa).toMatch(/<meta name="robots" content="noindex/);
  expect(xa).toMatch(/rel="nofollow"[^>]*aria-label="Tháng sau"|aria-label="Tháng sau"[^>]*rel="nofollow"|href="\/xem-ngay-tot\/thang-2-1990" rel="nofollow"/);
  expect(html).toContain('"@type":"FAQPage"');
  const cu = await (await request.get("/xem-ngay-tot/1990-01-01")).text();
  expect(cu).toMatch(/<meta name="robots" content="noindex/);
  expect((await request.get("/xem-ngay-tot/2026-02-30")).status()).toBe(404);
  expect((await request.post("/api/lich/chon-ngay", { data: { viec: "cuoi_hoi", tu: "2026-01-01", den: "2026-12-31" } })).status()).toBe(422);
});

test("trang chủ: khối hoàng lịch ngay dưới hồ sơ thần số, gợi ý xem tuổi khi chưa có hồ sơ", async ({ page }) => {
  await page.goto("/");
  const khoi = page.getByTestId("ngay-tot-trang-chu");
  await expect(khoi).toBeVisible();
  await expect(khoi.getByTestId("tuoi-goi-y")).toBeVisible();
  // Đứng ngay sau khối hồ sơ (trước banner/“Vì sao xem ở đây”)
  const thuTu = await page.evaluate(() => {
    const k = document.querySelector('[data-testid="ngay-tot-trang-chu"]')!;
    const b = document.getElementById("vi-sao-chon")!;
    return Boolean(k.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(thuTu).toBe(true);
  await khoi.getByRole("link", { name: /Xem đầy đủ/ }).click();
  await expect(page).toHaveURL(/\/xem-ngay-tot$/);
});

test("Hôm nay: có hoàng lịch theo tuổi + quẻ đầu ngày", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  await expect(page.getByTestId("hoang-lich-hom-nay")).toBeVisible();
  await expect(page.getByTestId("hl-tuoi")).toContainText("Canh Ngọ");
  await expect(page.getByTestId("que-ngay")).toContainText("Quẻ đầu ngày");
  await expect(page.getByTestId("nhip-bat-tu")).toContainText("nhật chủ Nhâm");
  // HN-3: nút nhỏ "Giờ hoàng đạo" mở vòng 12 canh giờ tại chỗ; chip quẻ ngày nhảy tới khung quẻ
  const chip = page.getByTestId("chip-hom-nay");
  // HN-GOP: giữa ngày (11:00–17:59 theo đồng hồ máy — trình duyệt test chạy giờ Việt Nam) trang TỰ mở bảng giờ tốt một lần;
  // buổi khác bảng đóng tới khi bấm. Bài test đi theo đúng buổi lúc chạy (CI chạy giờ nào cũng đúng).
  const gioMay = await page.evaluate(() => new Date().getHours());
  if (gioMay >= 11 && gioMay < 18) await expect(chip.getByTestId("chip-gio")).toHaveAttribute("aria-expanded", "true");
  else {
    await expect(page.getByTestId("gio-hoang-dao")).toHaveCount(0);
    await chip.getByTestId("chip-gio").click();   // BT-UI: nút ghi luôn giờ tốt sắp tới ("Giờ tốt sắp tới: Ngọ 11:00–12:59")
  }
  await expect(page.getByTestId("gio-hoang-dao").locator("li")).toHaveCount(6);
  await expect(page.getByTestId("gio-hoang-dao").getByTestId("vong-gio")).toBeVisible();
  // 23:00–23:59 giờ VN đã là giờ Tý của ngày mai → vòng hôm nay cố ý không đánh dấu kim (VongGio.canhGioHienTai)
  const gioVn = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
  await expect(page.getByTestId("kim-gio")).toHaveCount(gioVn === 23 ? 0 : 1);
  await chip.getByRole("link", { name: /Quẻ ngày/ }).click();
  await expect(page).toHaveURL(/#que-ngay$/);
  await expect(page.getByTestId("que-ngay")).toHaveAttribute("open", "");   // BT-UI: bấm chip → mục gập quẻ tự mở
});

test("Kinh Dịch: ?cach=mai_hoa mở sẵn cách khởi Mai Hoa (link từ Hôm nay)", async ({ page }) => {
  await page.goto("/kinh-dich?cach=mai_hoa");
  await expect(page.locator("select:has(option[value=mai_hoa])")).toHaveValue("mai_hoa");
});

test("điện thoại 360px: trang xem ngày và trang chủ không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const duong of ["/xem-ngay-tot/2026-10-13", "/"]) {
    await page.goto(duong);
    const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(tran, duong).toBeLessThanOrEqual(0);
  }
});

test("EN-5.1 chọn ngày cho cả nhà: cưới hỏi 4 người, Kim lâu cô dâu, 12 tháng, không lưu năm sinh", async ({ page }) => {
  await page.goto("/xem-ngay-tot/2026-11-01");
  const khoi = page.getByTestId("chon-ngay-nhieu");
  await expect(khoi.getByRole("heading", { name: "Chọn ngày cho cả nhà" })).toBeVisible();
  await khoi.getByLabel("Năm sinh người thứ 1").fill("2000");
  await khoi.getByLabel("Năm sinh người thứ 2").fill("1997");
  await khoi.getByRole("button", { name: "Thêm người" }).click();
  await expect(khoi.getByLabel("Vai người thứ 3")).toHaveValue("bo_co_dau");
  await khoi.getByLabel("Năm sinh người thứ 3").fill("1970");
  await khoi.getByRole("button", { name: "Tìm ngày" }).click();
  const kq = page.getByTestId("ket-qua-nhieu");
  await expect(kq).toContainText("không xung tuổi ai trong 3 người");
  await expect(kq).toContainText("Năm âm 2027 cô dâu vướng lưu ý");
  // EN-5.1 (2026-11-02): tháng đại lợi / tiểu lợi theo tuổi cô dâu (2000 Canh Thìn) — chỉ thông tin tập quán, có nguồn
  const gt = page.getByTestId("gia-thu-nhieu");
  await gt.getByText(/Tháng đại lợi \/ tiểu lợi/).click();
  await expect(gt).toContainText("tháng đại lợi là tháng 4 (Tỵ), tháng 10 (Hợi)");
  await expect(gt).toContainText("không dùng để xếp hay bỏ ngày nào");
  await expect(gt).toContainText("Hiệp Kỷ Biện Phương Thư");
  await kq.getByText("Theo từng tháng").click();
  // Cửa sổ = 12 × 30 ngày tính từ max(ngày trang, hôm nay): bắt đầu giữa tháng thì chạm 13 ô tháng (12 tháng + một tháng lẻ).
  await expect.poll(async () => page.getByTestId("thang-nhieu").locator("> li").count()).toBeGreaterThanOrEqual(12);
  expect(await page.getByTestId("thang-nhieu").locator("> li").count()).toBeLessThanOrEqual(13);
  await expect(page.getByTestId("thang-nhieu")).toContainText("Kim lâu");
  const luu = await page.evaluate(() => JSON.stringify(window.localStorage));
  expect(luu).not.toContain("1997");
  // trùng vai → báo lỗi tại chỗ, không gọi máy chủ
  await khoi.getByLabel("Vai người thứ 3").selectOption("co_dau");
  await khoi.getByRole("button", { name: "Tìm ngày" }).click();
  await expect(khoi.getByRole("alert")).toContainText("Mỗi vai chỉ một người");
});

test("6b-1: trang ngày và trang 'ngày tốt cưới hỏi tháng' nói cùng một kết luận; trang việc ghi hoàng/hắc đạo", async ({ page }) => {
  await page.goto("/xem-ngay-tot/2027-01-01");
  const vl = page.getByTestId("viec-lon");
  await expect(vl.locator("li")).toHaveCount(6);
  const cuoi = vl.locator("li", { hasText: "Cưới hỏi" });
  await expect(cuoi).toHaveAttribute("data-danh-gia", "tranh");
  await expect(cuoi).toContainText("Dạm ngõ");
  await expect(page.getByLabel("Trả lời nhanh").first()).toContainText("chưa xếp vào ngày tốt cưới hỏi");
  await page.goto("/xem-ngay-tot/cuoi-hoi-thang-1-2027");
  const ds = page.getByTestId("ngay-tot-viec");
  await expect(ds).not.toContainText("01/01/2027");
  await expect(ds.getByTestId("nhan-dao").first()).toBeVisible();
  await expect(ds.getByTestId("nhan-dao").filter({ hasText: "Hắc đạo" }).first()).toBeVisible();
  await expect(page.getByLabel("Trả lời nhanh")).toContainText("Đẹp nhất");
});

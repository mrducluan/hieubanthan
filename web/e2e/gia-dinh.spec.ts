// GD-1 đợt 1 (2026-11-16) — "Nhà mình": thêm người nhà chỉ trên máy (cần tự tích đồng ý), engine ghép năm của cả nhà.
// Kiểm: không tích đồng ý → không lưu; tên gọi không gửi lên máy chủ; bảng năm + cặp nổi bật + việc chung hiện ra; xoá được;
// xoá hồ sơ thì xoá luôn người nhà; noindex; 390px không cuộn ngang.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo, HO_SO_MAU } from "./_hoso";

async function them(page: Page, vai: string, ten: string, nam: string, gt?: string, dongY = true) {
  const f = page.getByTestId("form-nguoi-nha");
  await f.locator("#gd-vai").selectOption(vai);
  await f.locator("#gd-ten").fill(ten);
  await f.locator("#gd-nam").fill(nam);
  if (gt) await f.locator("#gd-gt").selectOption(gt);
  if (dongY) await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu người này" }).click();
}

test("Nhà Tôi: thêm người nhà → bảng năm, cặp nổi bật, việc chung; tên không rời máy", async ({ page, request }) => {
  const html = await (await request.get("/gia-dinh")).text();
  expect(html).toMatch(/<meta name="robots" content="noindex/);
  await napHoSo(page, HO_SO_MAU);                         // 17/05/1990 nam → Canh Ngọ
  const gui: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/gia-dinh")) gui.push(r.postData() ?? ""); });
  await page.goto("/gia-dinh");
  await them(page, "con", "Bé Na", "2018", "nu", false);
  await expect(page.getByTestId("form-nguoi-nha").getByRole("alert")).toContainText("Tích ô đồng ý");
  await page.getByTestId("gd-dong-y").check();
  await page.getByRole("button", { name: "Lưu người này" }).click();
  await them(page, "anh_chi", "Anh Hai", "1984", "nam");
  await expect(page.getByTestId("ds-nguoi-nha").locator("li")).toHaveCount(3);
  const bang = page.getByTestId("bang-nha");
  await expect(bang.getByTestId("the-nguoi-nha").locator("li")).toHaveCount(3, { timeout: 20_000 });
  await expect(bang).toContainText("Bé Na");
  // 1990 Ngọ – 2018 Tuất tam hợp (điểm sáng); 1990 Ngọ – 1984 Tý xung (nên để ý)
  const cap = bang.getByTestId("cap-nha");
  // GD-2: mỗi cặp có nhịp gộp từ nhiều lớp (data-nhip) + các lớp + từng mặt; có sơ đồ nhà, lịch 5 năm, lá số của bạn
  await expect(cap.locator("li[data-nhip]")).toHaveCount(3);
  await expect(cap.locator('li[data-nhip]').first()).toContainText("Nên làm");
  await cap.getByTestId("cap-mo").first().click();
  await expect(cap.locator("details[open]").first()).toContainText("Vì sao nói vậy");
  await expect(bang.getByTestId("so-do-nha").locator("circle")).toHaveCount(3);
  await expect(bang.getByTestId("lich-nha").locator("ol > li")).toHaveCount(5);
  const ls = bang.getByTestId("la-so-cua-ban");
  await expect(ls).toContainText("Theo Tử vi");
  await expect(ls).toContainText("Theo Bát tự");
  await expect(ls).toContainText("Bé Na");
  await expect(bang.getByTestId("viec-chung").locator('a[href="/xem-ngay-tot#chon-ngay-nhieu"]')).toBeVisible();
  expect(gui.length).toBeGreaterThan(0);
  for (const g of gui) { expect(g).not.toContain("Bé Na"); expect(g).not.toContain("Anh Hai"); expect(g).not.toContain(HO_SO_MAU.ho_ten); }
  expect(await bang.innerText()).not.toMatch(/khắc|giải hạn|xui|\bđiểm \d/i);
  // xoá một người
  await page.getByRole("button", { name: "Xoá Anh Hai" }).click();
  await expect(page.getByTestId("ds-nguoi-nha").locator("li")).toHaveCount(2);
  const ev = await page.evaluate(() => JSON.stringify((window as unknown as { __hbt_su_kien?: unknown[] }).__hbt_su_kien ?? []));
  expect(ev).toContain("family_member_added"); expect(ev).toContain("family_viewed");
  expect(ev).not.toContain("Bé Na");
});

test("Nhà Tôi: 390px không cuộn ngang; lưu trên máy; Bản thân có lối vào", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/gia-dinh");
  await them(page, "me", "Mẹ", "1966", "nu");
  await expect(page.getByTestId("bang-nha")).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => localStorage.getItem("hbt.gia_dinh.v1"))).toContain("Mẹ");
  await page.goto("/ban-than");
  await expect(page.getByTestId("loi-gia-dinh")).toHaveAttribute("href", "/gia-dinh");
});

// GD-MENU (2026-11-16): "Nhà Tôi" là menu con của Bản thân; ở /gia-dinh mục cha "Bản thân" sáng; thẻ ở /ban-than hiện số người.
test("Nhà Tôi: có trong menu Bản thân, thẻ Bản thân hiện số người, lối vào ở Tài khoản", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/ban-than");
  await expect(page.getByTestId("loi-gia-dinh")).toContainText("Nhà Tôi");
  await expect(page.getByTestId("loi-gia-dinh-so")).toHaveText("Thêm người nhà");
  await page.goto("/gia-dinh");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nhà Tôi");
  await expect(page.locator('header a[href="/gia-dinh"]').first()).toBeAttached();
  await them(page, "me", "Mẹ", "1966", "nu");
  await expect(page.getByTestId("bang-nha")).toBeVisible({ timeout: 20_000 });
  await page.goto("/ban-than");
  await expect(page.getByTestId("loi-gia-dinh-so")).toHaveText("Đã có 1 người");
  await page.goto("/tai-khoan");
  await expect(page.getByTestId("dl-gia-dinh-mo")).toHaveAttribute("href", "/gia-dinh");
});

// GD-FORM (2026-12-07): một chỗ nhập ngày sinh (Ngày · Tháng · Năm, dương / âm) thay cặp ô "Năm sinh" + ô ngày trình duyệt;
// phần gập giờ + nơi sinh → lá số đầy đủ lưu vào "Lá số người thân" (một nguồn), mở được trên /tu-vi; chặn trùng; sửa tại chỗ.
async function ngaySinh(page: Page, ngay: string, thang: string, nam: string, lich: "duong" | "am" = "duong") {
  const f = page.getByTestId("form-nguoi-nha");
  await f.getByTestId(`gd-lich-${lich}`).click();
  await f.locator("#gd-ngay").fill(ngay);
  await f.locator("#gd-thang").fill(thang);
  await f.locator("#gd-nam").fill(nam);
}

test("Nhà Tôi: một ô ngày sinh — thiếu tháng thì báo, đủ ngày gửi ngày dương, trùng người thì chặn", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  const gui: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/gia-dinh")) gui.push(r.postData() ?? ""); });
  await page.goto("/gia-dinh");
  const f = page.getByTestId("form-nguoi-nha");
  await expect(f.locator('input[type="date"]')).toHaveCount(0);   // không còn ô ngày của trình duyệt (mm/dd)
  await f.locator("#gd-vai").selectOption("me");
  await ngaySinh(page, "12", "", "1966");
  await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(f.getByRole("alert")).toContainText("đủ cả ngày và tháng");
  await f.locator("#gd-thang").fill("3");
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(page.getByTestId("ds-nguoi-nha")).toContainText("12/3/1966");
  await expect(page.getByTestId("bang-nha")).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => gui.some((g) => g.includes('"ngay_sinh":"1966-03-12"'))).toBe(true);
  // cùng ngày sinh + cùng giới tính (ở đây cùng "không chọn") → trùng người, dù vai khác
  await f.locator("#gd-vai").selectOption("ong_ba");
  await ngaySinh(page, "12", "3", "1966");
  await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(f.getByRole("alert")).toContainText("đã có trong danh sách");
  await expect(page.getByTestId("ds-nguoi-nha").locator("li")).toHaveCount(2);
});

test("Nhà Tôi: ngày âm do engine đổi; sửa tại chỗ không thêm dòng mới", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  const gui: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/gia-dinh")) gui.push(r.postData() ?? ""); });
  await page.goto("/gia-dinh");
  const f = page.getByTestId("form-nguoi-nha");
  await f.locator("#gd-vai").selectOption("bo");
  await f.locator("#gd-gt").selectOption("nam");
  await ngaySinh(page, "15", "12", "1960", "am");   // 15/12 Canh Tý âm = 31/01/1961 dương — vẫn tuổi Tý
  await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(page.getByTestId("ds-nguoi-nha")).toContainText("15/12/1960 âm");
  await expect.poll(() => gui.some((g) => g.includes('"ngay_sinh":"1961-01-31"'))).toBe(true);
  const the = page.getByTestId("the-nguoi-nha");
  await expect(the).toContainText("Canh Tý", { timeout: 20_000 });
  // Sửa: nạp lại đúng ngày âm đã gõ, đổi giới tính → vẫn 2 người
  await page.getByRole("button", { name: "Sửa Bố" }).click();
  await expect(f.locator("#gd-ngay")).toHaveValue("15");
  await expect(f.getByTestId("gd-lich-am")).toHaveAttribute("aria-checked", "true");
  await f.locator("#gd-ten").fill("Bố Hùng");
  await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByTestId("ds-nguoi-nha").locator("li")).toHaveCount(2);
  await expect(page.getByTestId("ds-nguoi-nha")).toContainText("Bố Hùng");
});

test("Nhà Tôi: có giờ + nơi sinh → lưu lá số người thân, mở thẳng trên /tu-vi; thiếu nơi sinh thì báo", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/gia-dinh");
  const f = page.getByTestId("form-nguoi-nha");
  await f.locator("#gd-vai").selectOption("con");
  await f.locator("#gd-ten").fill("Đức Anh");
  await f.locator("#gd-gt").selectOption("nam");
  await ngaySinh(page, "5", "9", "2015");
  await f.getByTestId("gd-la-so").locator("summary").click();
  await f.locator("#gd-gio").fill("07:30");
  await f.getByTestId("gd-dong-y").check();
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(f.getByRole("alert")).toContainText("nơi sinh");
  await expect(f.locator("#gd-noi-sinh option").nth(2)).toBeAttached({ timeout: 15_000 });
  await f.locator("#gd-noi-sinh").selectOption({ index: 2 });
  await f.getByRole("button", { name: "Lưu người này" }).click();
  await expect(page.getByTestId("gd-bao")).toContainText("lá số Tử vi");
  const nt = await page.evaluate(() => localStorage.getItem("hbt.nguoi_than.v1"));
  expect(nt).toContain("07:30");
  // giờ / nơi sinh nằm ở lá số người thân, không chép vào kho gia đình
  const gd = await page.evaluate(() => localStorage.getItem("hbt.gia_dinh.v1"));
  expect(gd).not.toContain("07:30");
  const link = page.getByTestId("gd-xem-la-so");
  await expect(link).toHaveAttribute("href", /\/tu-vi\?nguoi=nt_/);
  await link.click();
  await expect(page).toHaveURL(/\/tu-vi\?nguoi=nt_/);
  await expect(page.getByTestId("nguoi-than-dang-xem")).toHaveText("Đức Anh", { timeout: 20_000 });
});

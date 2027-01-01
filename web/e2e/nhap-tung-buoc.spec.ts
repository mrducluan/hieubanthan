// NHAP-BUOC — nhập từng câu trên điện thoại: chạm là qua, vuốt để tìm năm, chỉ gõ mỗi tên. Ép nhóm bằng ?nhap=buoc.
import { expect, test, type Page } from "@playwright/test";
import { napDongY } from "./_hoso";

test.use({ viewport: { width: 360, height: 680 }, hasTouch: true });
const khoi = (p: Page) => p.getByTestId("nhap-tung-buoc");
const cham = (p: Page, ten: string | RegExp) => khoi(p).getByRole("button", { name: ten, exact: typeof ten === "string" }).click();
const hoSo = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1") ?? "null"));
const suKien = (p: Page) => p.evaluate(() => (window as unknown as { __hbt_su_kien: Record<string, unknown>[] }).__hbt_su_kien ?? []);
const go = (p: Page, chu: string) => khoi(p).getByTestId("go-noi-sinh").fill(chu);
const goiY = (p: Page) => khoi(p).getByRole("list", { name: "Gợi ý nơi sinh" }).getByRole("button");
async function chonNgay(p: Page, ngay: number, thang: number, nam: number) {
  await cham(p, `Ngày ${ngay}`);
  await cham(p, `Tháng ${thang}`);
  const dau = nam - (nam % 20);
  if (dau !== 1980) await cham(p, `Năm ${dau} đến ${dau + 19}`);
  await cham(p, `Năm ${nam}`);
}

test("lập lá số: câu đầu ở màn đầu, 7 lần chạm + gõ tên, chưa đồng ý thì không gửi ngày sinh", async ({ page }) => {
  const goi: string[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && /\/api\//.test(r.url())) goi.push(new URL(r.url()).pathname); });
  await page.goto("/tu-vi?nhap=buoc");
  const nu = khoi(page).getByRole("button", { name: "Nữ", exact: true });
  await expect(nu).toBeVisible();
  expect((await nu.boundingBox())!.y + (await nu.boundingBox())!.height, "ô trả lời đầu tiên nằm trong màn đầu").toBeLessThan(620);
  await expect(khoi(page).locator('[aria-pressed="true"]'), "không chọn sẵn câu trả lời nào").toHaveCount(0);
  await nu.click();
  await chonNgay(page, 15, 6, 1998);
  // Khối đứng sát dưới thanh đầu trang, không hở nửa dòng tiêu đề phía trên (kể cả khi thanh mảng tự ẩn).
  await expect.poll(async () => page.evaluate(() => {
    const cao = (q: string) => { const e = document.querySelector<HTMLElement>(q); return e && e.dataset.an !== "1" ? e.getBoundingClientRect().height : 0; };
    return Math.round(document.querySelector('[data-testid="moi-lap-la-so"]')!.getBoundingClientRect().top - cao("[data-thanh-dau]") - cao("[data-thanh-mang]"));
  })).toBeLessThan(8);
  // Máy nhỏ thấy trọn lưới giờ, không bị thanh tab dưới che.
  expect((await khoi(page).getByRole("button", { name: /^23 giờ/ }).boundingBox())!.y).toBeLessThan(560);
  await cham(page, /^11 giờ/);
  await cham(page, "Hà Nội");
  expect(goi.filter((x) => !/dia-ly\/tim|ngoai-le/.test(x)).filter((x) => /lich|tuvi|battu|thanso/.test(x)), "chưa bấm đồng ý").toEqual([]);
  await expect(khoi(page).getByTestId("dong-y-du-lieu")).toBeVisible();
  await khoi(page).getByLabel("Họ và tên").fill("Trần Minh Thảo");
  await cham(page, /Đồng ý và xem/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect(await hoSo(page)).toMatchObject({ ho_ten: "Trần Minh Thảo", ngay: 15, thang: 6, nam: 1998, lich_nhap: "duong", gio: "11:30", do_tin_gio: "approx", gioi_tinh: "nu", noi_sinh: "ha-noi" });
  const sk = await suKien(page);
  expect(sk.filter((x) => x.kind === "nhap_buoc_xong").map((x) => x.muc)).toEqual(["gioi_tinh", "ngay", "gio", "noi", "ten"]);
  expect(sk.some((x) => x.kind === "moi_lap_gui" && x.bien_the === "nhap_buoc_thu")).toBe(true);
  expect(JSON.stringify(sk)).not.toMatch(/1998|Thảo|ha-noi/);
});

test("vuốt ngang đổi trang năm; vuốt phải trên khối quay lại câu trước", async ({ page }) => {
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nam");
  await cham(page, "Ngày 31");
  await expect(khoi(page).getByRole("button", { name: "Tháng 2", exact: true })).toBeDisabled();
  await cham(page, "Tháng 12");
  expect((await khoi(page).boundingBox())!.width, "dải năm không đẩy rộng khối").toBeLessThan(328);
  const day = khoi(page).getByTestId("dai-nam");
  await expect(khoi(page).getByRole("button", { name: "Năm 1980 đến 1999" })).toHaveAttribute("aria-current", "true");
  await day.evaluate((e) => e.scrollBy({ left: -e.clientWidth, behavior: "instant" as ScrollBehavior }));
  await expect(khoi(page).getByRole("button", { name: "Năm 1960 đến 1979" })).toHaveAttribute("aria-current", "true");
  await cham(page, "Năm 1965");
  await expect(khoi(page).getByRole("heading", { name: "Bạn sinh lúc mấy giờ?" })).toBeVisible();
  await khoi(page).evaluate((e) => {
    const t = (x: number) => new Touch({ identifier: 1, target: e, clientX: x, clientY: 300 });
    e.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [t(60)], changedTouches: [t(60)] }));
    e.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [t(260)] }));
  });
  await expect(khoi(page).getByRole("heading", { name: "Bạn sinh ngày nào?" })).toBeVisible();
  await expect(khoi(page).getByRole("button", { name: "Sửa năm: 1965" })).toBeVisible();
});

test("ngày âm rơi vào tháng có nhuận: chỉ lúc đó mới hỏi thường hay nhuận; không biết giờ vẫn lập được", async ({ page }) => {
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nam");
  await cham(page, "Âm lịch");
  await chonNgay(page, 10, 5, 1990);          // Canh Ngọ 1990 có tháng 5 nhuận
  await cham(page, "Không biết giờ");
  await cham(page, /Hồ Chí Minh/);
  await khoi(page).getByLabel("Họ và tên").fill("Lê Văn An");
  await cham(page, /Đồng ý và xem/);
  await cham(page, /Tháng 5 nhuận/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect(await hoSo(page)).toMatchObject({ ngay: 2, thang: 7, nam: 1990, lich_nhap: "am", do_tin_gio: "unknown", am: { ngay: 10, thang: 5, nam: 1990, nhuan: true } });
});

test("Quảng Trị trước 1975 hỏi thêm bờ sông; đã có tên + ngày sinh thì chỉ hỏi phần thiếu", async ({ page }) => {
  await napDongY(page);
  await page.addInitScript(() => { if (!localStorage.getItem("hbt.hoso.v1")) localStorage.setItem("hbt.hoso.v1", JSON.stringify({ v: 1, ho_ten: "Phạm Thu", ngay: 3, thang: 4, nam: 1965, tao_luc: "2026-09-30T00:00:00Z" })); });
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nữ");
  await cham(page, /^7 giờ/);
  await go(page, "quảng trị");
  await goiY(page).filter({ hasText: "Quảng Trị" }).first().click();
  await cham(page, /Bờ Nam/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect(await hoSo(page)).toMatchObject({ ho_ten: "Phạm Thu", ngay: 3, thang: 4, nam: 1965, gio: "07:30", gioi_tinh: "nu", noi_sinh: "quang-tri", vung: "south" });
});

test("chuyển sang form đầy đủ giữ câu đã trả lời; form cũ vẫn là mặc định ngoài nhóm thử", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await chonNgay(page, 15, 6, 1998);
  await cham(page, "Nhập bằng form đầy đủ");
  const f = page.getByTestId("moi-lap-la-so");
  await expect(f.getByLabel("Ngày", { exact: true })).toHaveValue("15");
  await expect(f.getByLabel("Năm", { exact: true })).toHaveValue("1998");
  await expect(f.locator("#gioi-tinh")).toHaveValue("nu");
  await page.goto("/tu-vi?nhap=form");
  await expect(page.locator("#ho-ten")).toBeVisible();
  await expect(khoi(page)).toHaveCount(0);
});

test("nơi sinh: gõ huyện, tên tỉnh cũ, gõ sai hay chưa dấu đều ra gợi ý; chạm là qua, không gửi chữ gõ đi đo lường", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await chonNgay(page, 15, 6, 1998);
  await cham(page, /^11 giờ/);
  await expect(page.locator("[data-thanh-duoi]"), "đang trả lời: cất thanh tab dưới").toBeHidden();
  await khoi(page).getByTestId("go-noi-sinh").tap();
  await go(page, "h");
  await expect(goiY(page).first()).toHaveText("Hà Nội");
  await go(page, "nghệ tĩnh");
  await expect(goiY(page).first()).toHaveText(/Nghệ An\s*trước thuộc Nghệ Tĩnh/);
  await go(page, "ngệ an");
  await expect(khoi(page).getByText("Ý bạn là")).toBeVisible();
  await expect(goiY(page).first()).toHaveText("Nghệ An");
  await go(page, "zzzz");
  await expect(khoi(page).getByText(/Chưa thấy nơi này/)).toBeVisible();
  await go(page, "hai hau");
  await expect(goiY(page).first()).toHaveText(/Hải Hậu\s*Nam Định/);
  // Bàn phím điện thoại che chừng nửa dưới: gợi ý đầu phải nằm trên đó.
  const o = (await goiY(page).first().boundingBox())!;
  expect(o.height).toBeGreaterThanOrEqual(44);
  expect(o.y + o.height).toBeLessThan(340);
  await khoi(page).getByTestId("go-noi-sinh").press("Enter");
  await expect(khoi(page).getByRole("button", { name: "Sửa: Hải Hậu, Nam Định" })).toBeVisible();
  await khoi(page).getByLabel("Họ và tên").fill("Trần Minh Thảo");
  await cham(page, /Đồng ý và xem/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect(await hoSo(page)).toMatchObject({ noi_sinh: "nam-dinh" });
  expect(JSON.stringify(await suKien(page))).not.toMatch(/hai hau|Hải Hậu|nam-dinh/i);
  await expect(page.locator("[data-thanh-duoi]")).toBeVisible();
});

test("sinh ở nước ngoài: gõ tên thành phố là có", async ({ page }) => {
  await napDongY(page);
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nam");
  await chonNgay(page, 15, 6, 1998);
  await cham(page, /^11 giờ/);
  await go(page, "seoul");
  await goiY(page).filter({ hasText: "Seoul" }).first().click();
  await khoi(page).getByLabel("Họ và tên").fill("Lê An");
  await khoi(page).locator("button[type=submit]").click();
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect((await hoSo(page)).noi_sinh).not.toBe("");
});

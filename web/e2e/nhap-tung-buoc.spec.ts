// NHAP-BUOC — nhập từng câu trên điện thoại: chạm là qua, vuốt để tìm năm, chỉ gõ mỗi tên. Ép nhóm bằng ?nhap=buoc.
import { expect, test, type Page } from "@playwright/test";
import { HO_SO_MAU, napDongY, napHoSo } from "./_hoso";

test.use({ viewport: { width: 360, height: 680 }, hasTouch: true });
const khoi = (p: Page) => p.getByTestId("nhap-tung-buoc");
const cham = (p: Page, ten: string | RegExp) => khoi(p).getByRole("button", { name: ten, exact: typeof ten === "string" }).click();
const boQua = (p: Page) => cham(p, "Bỏ qua phần này");
const oGo = (p: Page, ten: "ngày" | "tháng" | "năm") => khoi(p).getByLabel(`Gõ ${ten} sinh`);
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

test("lập lá số: câu đầu ở màn đầu, chạm là qua + gõ tên, chưa đồng ý thì không gửi ngày sinh", async ({ page }) => {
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
  await boQua(page);
  expect(goi.filter((x) => !/dia-ly\/tim|ngoai-le/.test(x)).filter((x) => /lich|tuvi|battu|thanso/.test(x)), "chưa bấm đồng ý").toEqual([]);
  await expect(khoi(page).getByTestId("dong-y-du-lieu")).toBeVisible();
  await khoi(page).getByLabel("Họ và tên").fill("Trần Minh Thảo");
  await cham(page, /Đồng ý và xem/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect(await hoSo(page)).toMatchObject({ ho_ten: "Trần Minh Thảo", ngay: 15, thang: 6, nam: 1998, lich_nhap: "duong", gio: "11:30", do_tin_gio: "approx", gioi_tinh: "nu", noi_sinh: "ha-noi" });
  const sk = await suKien(page);
  expect(sk.filter((x) => x.kind === "nhap_buoc_xong").map((x) => x.muc)).toEqual(["gioi_tinh", "ngay", "gio", "noi", "hoan_canh", "ten"]);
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
  await expect(oGo(page, "năm")).toHaveValue("1965");
});

test("ngày âm rơi vào tháng có nhuận: chỉ lúc đó mới hỏi thường hay nhuận; không biết giờ vẫn lập được", async ({ page }) => {
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nam");
  await khoi(page).getByRole("radio", { name: "Âm lịch" }).click();
  await chonNgay(page, 10, 5, 1990);          // Canh Ngọ 1990 có tháng 5 nhuận
  await cham(page, "Không biết giờ");
  await cham(page, /Hồ Chí Minh/);
  await boQua(page);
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
  await boQua(page);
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
  await expect(f.locator("#gioi-tinh")).toHaveAttribute("data-gia-tri", "nu");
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
  await boQua(page);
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
  await boQua(page);
  await khoi(page).getByLabel("Họ và tên").fill("Lê An");
  await khoi(page).locator("button[type=submit]").click();
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  expect((await hoSo(page)).noi_sinh).not.toBe("");
});

test("gõ thẳng vào ba ô: đủ số tự nhảy ô, gõ xong năm là qua câu; ngày không có thật báo ngay dưới ô; dán cả ngày", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await expect(khoi(page)).not.toContainText("vuốt ngang để đổi");
  await expect(khoi(page).getByRole("radio", { name: "Dương lịch" })).toBeChecked();
  await oGo(page, "ngày").tap();
  await page.keyboard.type("3102");
  await expect(oGo(page, "năm")).toBeFocused();
  await page.keyboard.type("1998");
  const loi = khoi(page).getByRole("alert");
  await expect(loi).toContainText("Không có ngày 31/02/1998");
  expect((await loi.boundingBox())!.y, "lỗi nằm trên bàn phím").toBeLessThan(360);
  await oGo(page, "ngày").fill("15/6/1998");
  await expect(khoi(page).getByRole("heading", { name: "Bạn sinh lúc mấy giờ?" })).toBeVisible();
  await khoi(page).getByRole("button", { name: "Quay lại câu trước" }).click();
  await khoi(page).getByRole("radio", { name: "Âm lịch" }).click();
  await oGo(page, "ngày").fill("31");
  await expect(khoi(page).getByRole("alert")).toContainText("Âm lịch chỉ có tới ngày 30");
});

test("hoàn cảnh: ba lần chạm là xong, chạm lại để bỏ, lưu vào hồ sơ; không gửi giá trị đi đo lường", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await chonNgay(page, 15, 6, 1990);
  await cham(page, /^11 giờ/);
  await cham(page, "Hà Nội");
  await expect(khoi(page).locator('[aria-pressed="true"]'), "không chọn sẵn").toHaveCount(0);
  const nut = (await khoi(page).getByRole("button", { name: "Bỏ qua phần này" }).boundingBox())!;
  expect(nut.y + nut.height, "trọn câu trong một màn máy nhỏ").toBeLessThan(680);
  await cham(page, "Đã kết hôn");
  await expect(khoi(page).getByRole("heading", { name: "Bạn có con chưa?" })).toBeVisible();
  await cham(page, "Có con nhỏ");
  await cham(page, /^Tự kinh doanh/);
  await expect(khoi(page).getByRole("button", { name: "Sửa: Đã kết hôn +2" })).toBeVisible();
  await khoi(page).getByRole("button", { name: "Sửa: Đã kết hôn +2" }).click();
  await cham(page, "✓ Con cái");
  await cham(page, "Có con nhỏ");            // chạm lại = bỏ, đứng yên
  await cham(page, "Tiếp tục");
  await khoi(page).getByLabel("Họ và tên").fill("Trần Minh Thảo");
  await cham(page, /Đồng ý và xem/);
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0, { timeout: 20_000 });
  const h = await hoSo(page);
  expect([h.tinh_trang, h.con_cai, h.cong_viec]).toEqual(["ket_hon", undefined, "kinh_doanh"]);
  expect(JSON.stringify(await suKien(page))).not.toMatch(/ket_hon|con_nho|kinh_doanh/);
});

test("chưa đủ 16 tuổi: không có câu hoàn cảnh", async ({ page }) => {
  await page.goto("/bat-tu?nhap=buoc");
  await cham(page, "Nam");
  await oGo(page, "ngày").fill(`1/1/${new Date().getFullYear() - 10}`);
  await cham(page, /^11 giờ/);
  await cham(page, "Hà Nội");
  await expect(khoi(page).getByRole("heading", { name: "Bạn tên gì?" })).toBeVisible();
  await expect(khoi(page).getByText("Câu 5/5")).toBeVisible();
});

test("mọi mảng cùng một cách nhập; chỉ hỏi đúng thứ mảng đó cần", async ({ page }) => {
  for (const [duong, soCau, dau] of [["/", 2, "Bạn sinh ngày nào?"], ["/than-so", 2, "Bạn sinh ngày nào?"], ["/hom-nay", 2, "Bạn sinh ngày nào?"], ["/hop-doi", 2, "Bạn sinh ngày nào?"],
    ["/chan-dung", 6, "Bạn là nam hay nữ?"], ["/chiem-tinh", 6, "Bạn là nam hay nữ?"], ["/tu-vi", 6, "Bạn là nam hay nữ?"], ["/bat-tu", 6, "Bạn là nam hay nữ?"]] as const) {
    await page.goto(`${duong}?nhap=buoc`);
    await expect(khoi(page).getByText(`Câu 1/${soCau}`), duong).toBeVisible();
    await expect(khoi(page).getByRole("heading", { name: dau }), duong).toBeVisible();
  }
  await page.goto("/phong-thuy?nhap=buoc");
  await page.getByRole("button", { name: "Tạo hồ sơ" }).first().click();
  await expect(khoi(page).getByText("Câu 1/3")).toBeVisible();
});

test("chiêm tinh trên điện thoại: nhập từng câu xong là bản đồ tự lập; hồ sơ đủ rồi thì không hỏi lại", async ({ page }) => {
  await page.goto("/chiem-tinh?nhap=buoc");
  await cham(page, "Nữ");
  await oGo(page, "ngày").fill("15/6/1998");
  await cham(page, /^11 giờ/);
  await cham(page, "Hà Nội");
  await boQua(page);
  await khoi(page).getByLabel("Họ và tên").fill("Trần Minh Thảo");
  await cham(page, /Đồng ý và xem/);
  await expect(page.locator("#ct-ban-do")).toBeVisible({ timeout: 30_000 });
  await expect(khoi(page)).toHaveCount(0);
});

test("Cố vấn: nhập ngày âm được, engine đổi khi bấm nút", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/co-van?nhap=buoc");
  const o = page.getByTestId("co-van-ngay-sinh");
  await expect(o.getByLabel("Năm", { exact: true })).toHaveValue("1990");
  await o.getByRole("radio", { name: "Âm lịch" }).click();
  await o.getByLabel("Ngày", { exact: true }).fill("23/4/1990");
  await page.getByRole("textbox").first().fill("Năm tới tôi có nên nghỉ việc ra làm riêng không?");
  const [doi, hoi] = await Promise.all([
    page.waitForRequest((r) => r.url().includes("/api/lich/doi")),
    page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/api/co-van")),
    page.getByTestId("co-van-nut-gui").click(),
  ]);
  expect(doi.postDataJSON()).toMatchObject({ chieu: "am_sang_duong", ngay: 23, thang: 4, nam: 1990 });
  expect(hoi.postDataJSON().ngay_sinh ?? JSON.stringify(hoi.postDataJSON())).toContain("1990-05-17");
});

// Lỗi thật 2027-01-01 (trang chủ): khung cha là lưới không chặn bề rộng nên dải năm kéo thẻ tới mép 580px trên máy 412px, che mất "Âm lịch", ô Năm
// và hai cột năm. Mọi trang có form đều phải chạm được đủ 20 năm mà không vuốt, kể cả sau khi vuốt qua lại.
for (const rong of [320, 412]) {
  test(`màn ${rong}px: mọi trang có form, khung nằm gọn và chạm được đủ 20 năm đang hiện`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: rong, height: 800 });
    await page.addInitScript(() => localStorage.setItem("hbt.ngon_ngu", "en"));
    for (const duong of ["/", "/than-so", "/hom-nay", "/hop-doi", "/chan-dung", "/chiem-tinh", "/tu-vi", "/bat-tu", "/phong-thuy", "/nam/2027", "/lich-am/2027", "/thoi-gian-toi"]) {
      await page.goto(`${duong}?nhap=buoc`);
      if (duong === "/phong-thuy") await page.getByRole("button", { name: "Tạo hồ sơ" }).first().click();
      await expect(khoi(page).first(), duong).toBeVisible();
      if (duong === "/tu-vi") await expect(page.getByTestId("goi-y-ngon-ngu-nho"), "chưa trả lời: thẻ nổi vẫn hiện").toBeVisible();
      if (await khoi(page).getByRole("button", { name: "Nữ", exact: true }).count()) await cham(page, "Nữ");
      await cham(page, "Ngày 24");
      await cham(page, "Tháng 10");
      const tran = await khoi(page).evaluate((k) => {
        const w = document.documentElement.clientWidth;
        const nut = [...k.querySelectorAll<HTMLElement>('[role=radio],input,[aria-label^="Năm 198"],[aria-label^="Năm 199"]')].filter((e) => !/ đến /.test(e.getAttribute("aria-label") ?? ""));
        return { so: nut.length, lo: nut.filter((e) => e.getBoundingClientRect().right > w - 8 || e.getBoundingClientRect().left < 8).map((e) => e.getAttribute("aria-label") ?? e.textContent), trang: document.documentElement.scrollWidth - w };
      });
      expect(tran, duong).toEqual({ so: 25, lo: [], trang: 0 });
      await expect(page.getByTestId("goi-y-ngon-ngu-nho"), `${duong}: thẻ nổi không đè lên form`).toBeHidden();
    }
  });
}

test("trang chủ: vuốt bằng ngón tay qua lại rồi chọn 1988", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 800 });
  await page.goto("/?nhap=buoc");
  await cham(page, "Ngày 24");
  await cham(page, "Tháng 10");
  const day = khoi(page).getByTestId("dai-nam");
  const o = (await day.boundingBox())!;
  const may = await page.context().newCDPSession(page);
const cham1 = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) => may.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: o.y + 60 }] });
  const vuot = async (dx: number) => {
    const x = o.x + o.width / 2 - dx / 2;
    await cham1("touchStart", x);
    for (let k = 1; k <= 12; k++) { await cham1("touchMove", x + (dx * k) / 12); await page.waitForTimeout(16); }
    await cham1("touchEnd");
  };
  await vuot(-240);
  await expect(khoi(page).getByRole("button", { name: "Năm 2000 đến 2019" })).toHaveAttribute("aria-current", "true");
  await vuot(240);
  await expect(khoi(page).getByRole("button", { name: "Năm 1980 đến 1999" })).toHaveAttribute("aria-current", "true");
  await expect.poll(() => day.evaluate((e) => [...e.children].some((c) => Math.abs(c.getBoundingClientRect().left - e.getBoundingClientRect().left) < 2)), "dừng đúng mép một trang năm").toBe(true);
  await khoi(page).getByRole("button", { name: "Năm 1988", exact: true }).tap();
  await expect(khoi(page).getByRole("button", { name: "Sửa: 24/10/1988" })).toBeVisible();
});

test("tên thường gọi: không hỏi nữa (Chaldea đã bỏ); hồ sơ cũ có sẵn thì vẫn sửa được", async ({ page }) => {
  await page.goto("/?nhap=form");
  await page.getByRole("button", { name: "Thêm giờ, nơi sinh (tuỳ chọn)" }).first().click();
  await expect(page.locator("#gio-sinh")).toBeVisible();
  await expect(page.locator("#ten-khac")).toHaveCount(0);
  await page.goto("/?nhap=buoc");
  await chonNgay(page, 15, 8, 1988);
  await expect(khoi(page).getByLabel("Họ và tên")).toBeVisible();
  await expect(khoi(page).getByText(/thường gọi/)).toHaveCount(0);
});

test("trang trụ: Trả lời nhanh vẫn thấy được trên điện thoại, ngay dưới câu hỏi", async ({ page }) => {
  for (const duong of ["/tu-vi", "/bat-tu", "/than-so"]) {
    await page.goto(`${duong}?nhap=buoc`);
    const nhanh = page.getByTestId("tra-loi-nhanh-dau").locator("visible=true");
    await expect(nhanh, duong).toHaveCount(1);
    expect((await nhanh.boundingBox())!.y, duong).toBeGreaterThan((await khoi(page).boundingBox())!.y);
    await nhanh.locator("summary").click();
    await expect(nhanh.locator("p").first(), duong).toBeVisible();
  }
});

test("xem trước nhịp 9 năm: có ngay sau ngày sinh, không gửi ngày sinh đi; khớp số engine tính sau khi đồng ý", async ({ page }) => {
  const gui: string[] = [];
  page.on("request", (r) => { if (/\/api\//.test(r.url())) gui.push(`${r.url()} ${r.postData() ?? ""}`); });
  await page.goto("/?nhap=buoc");
  await chonNgay(page, 15, 8, 1988);
  const the = khoi(page).getByTestId("xem-truoc-nhip");
  await expect(the).toContainText(/Năm \d{4} của bạn/);
  const nay = the.getByRole("button", { name: /năm nay$/ });
  await expect(nay).toHaveAttribute("aria-pressed", "true");
  const chu = (await nay.getAttribute("aria-label"))!, [, nam, so, chuDe] = /^(\d{4}): năm thứ (\d), (.*), năm nay$/.exec(chu)!;
  const dau = the.getByRole("button").first();
  await dau.tap();
  await expect(the).toContainText("Năm khởi đầu");
  expect(gui.filter((x) => /1988|"ngay"|ngay=/.test(x)), "chưa đồng ý thì ngày sinh không rời máy").toEqual([]);
  const r = await page.request.post("/api/thanso/nhip", { data: { ngay: 15, thang: 8, nam: 1988 } });
  expect((await r.json()).nam_ca_nhan).toMatchObject({ so: Number(so), nam: Number(nam), chu_de: chuDe });
});

test("xem trước: giữa form chỉ một dòng, chạm để mở; dưới 16 tuổi và ngày âm thì không hiện", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await chonNgay(page, 15, 8, 1988);
  const the = khoi(page).getByTestId("xem-truoc-nhip");
  await expect(the).toHaveAttribute("aria-expanded", "false");
  await the.tap();
  await expect(the.getByRole("button")).toHaveCount(9);
  for (const am of [false, true]) {
    await page.goto("/?nhap=buoc");
    if (am) await khoi(page).getByRole("radio", { name: "Âm lịch" }).tap();
    await chonNgay(page, 15, 8, am ? 1988 : 2015);
    await expect(khoi(page).getByLabel("Họ và tên")).toBeVisible();
    await expect(khoi(page).getByTestId("xem-truoc-nhip")).toHaveCount(0);
  }
});

test("bản Anh: tháng trước ngày, giờ am/pm, gõ thành phố; lập được lá số", async ({ page }) => {
  await page.goto("/en/zi-wei-dou-shu?nhap=buoc");
  await cham(page, "Female");
  await cham(page, "February");
  await expect(khoi(page).getByRole("button", { name: "Day 30", exact: true })).toBeDisabled();
  await cham(page, "Day 15");
  await khoi(page).getByRole("button", { name: "Year 1988", exact: true }).tap();
  await cham(page, /^8 am/);
  await khoi(page).getByTestId("go-noi-sinh").fill("chica");
  await khoi(page).getByRole("list", { name: "Suggested places" }).getByRole("button").first().tap();
  for (let k = 0; k < 3 && !(await khoi(page).getByLabel("Full name").isVisible()); k++) { await khoi(page).getByRole("button", { name: /^Skip/ }).tap(); await page.waitForTimeout(250); }
  await expect(khoi(page).getByTestId("xem-truoc-nhip")).toContainText(/Your \d{4}/);
  await expect(khoi(page), "không lọt chữ Việt").not.toContainText(/[ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i);
  await khoi(page).getByLabel("Full name").fill("Jane Smith");
  await cham(page, /^Agree/);
  await expect.poll(() => hoSo(page)).toMatchObject({ ho_ten: "Jane Smith", ngay: 15, thang: 2, nam: 1988, gioi_tinh: "nu", gio: "08:30" });
});

for (const [ten, duong, gt, nam, thang, ngay, gio, noi] of [
  ["Hàn", "/ko/saju", "여자", "1988년", "8월", "15일", /^8시/, "부산"],
  ["Hoa phồn thể", "/zh-hant/ziwei", "女", "1988 年", "8 月", "15 日", /^8 時/, "高雄"],
  ["Hoa giản thể", "/zh-hans/ziwei", "女", "1988 年", "8 月", "15 日", /^8 时/, "新加坡"],
] as const) {
  test(`bản ${ten}: năm – tháng – ngày, không hỏi tên, không lưu; ra lá số`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto(`${duong}?nhap=buoc`);
    await cham(page, gt);
    await khoi(page).getByRole("button", { name: nam, exact: true }).tap();
    for (const x of [thang, ngay, gio]) await cham(page, x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "không tràn").toBeLessThanOrEqual(0);
    await cham(page, noi);
    await expect(khoi(page).getByTestId("xem-truoc-nhip")).toBeVisible();
    await expect(khoi(page)).not.toContainText(/Câu|Năm|year/i);
    await khoi(page).locator("button[type=submit]").tap();
    await expect(page.getByTestId("sinh-da-nhap")).toContainText(noi, { timeout: 30_000 });
    expect(await hoSo(page), "không ghi hồ sơ xuống máy").toBeNull();
  });
}

test("giờ Tý và không biết giờ: câu cuối nhắc điều cần biết", async ({ page }) => {
  await page.goto("/tu-vi?nhap=buoc");
  await cham(page, "Nữ");
  await chonNgay(page, 15, 8, 1988);
  await expect(khoi(page).getByText(/trước nửa đêm chạm 23h/)).toBeVisible();
  await cham(page, /^23 giờ/);
  await cham(page, "Hà Nội");
  await boQua(page);
  await expect(khoi(page).getByTestId("nhac-gio-ty")).toContainText("ngày âm hôm sau");
  await cham(page, "Sửa: khoảng 23 giờ");
  await cham(page, "Không biết giờ");
  await expect(khoi(page).getByTestId("nhac-khong-biet-gio")).toContainText("Định giờ sinh");
  await expect(khoi(page).getByTestId("nhac-gio-ty")).toHaveCount(0);
});

test("chiêm tinh: hỏi cả phút trước; giờ áng chừng thì nói rõ Cung Mọc có thể lệch; xong là thấy bản đồ", async ({ page }) => {
  await page.goto("/chiem-tinh?nhap=buoc");
  const nhanh = page.getByText("Bản đồ sao ở đây đọc những gì?").first();
  await expect(nhanh, "Trả lời nhanh vẫn có trên điện thoại").toBeVisible();
  expect((await nhanh.boundingBox())!.y).toBeGreaterThan((await khoi(page).boundingBox())!.y);
  await cham(page, "Nữ");
  await chonNgay(page, 15, 8, 1988);
  await expect(khoi(page).getByLabel(/Giờ và phút/)).toBeVisible();
  await cham(page, /^8 giờ/);
  await cham(page, "Hà Nội");
  await boQua(page);
  await khoi(page).getByLabel("Họ và tên").fill("Trần Thị B");
  await cham(page, /Đồng ý và xem/);
  await expect(page.getByTestId("ct-gio-ang-chung")).toContainText("08:30", { timeout: 20_000 });
  await expect.poll(async () => Math.round((await page.getByTestId("tab-ct-ban-do").boundingBox())!.y), "bản đồ lên đầu màn").toBeLessThan(220);
});

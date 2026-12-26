// 90N — thẻ "90 ngày tới" đầu /thoi-gian-toi (engine thật): hai hàng lá số + mốc chiêm tinh trên một trục ngày, vi + en.
import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { napHoSo, HO_SO_MAU } from "./_hoso";

const VIET = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const the = (page: Page) => page.getByTestId("chin-muoi-ngay");

for (const [ma, duong, ten] of [["vi", "/thoi-gian-toi", "Nguyễn Đức Luân"], ["en", "/en/year-ahead", "Emma Carter"]] as const) {
  test(`${ma}: thẻ 90 ngày tới — hai hàng, bấm quãng đổi chi tiết, không tràn ở 390px, không gửi tên`, async ({ page }) => {
    await napHoSo(page, { ...HO_SO_MAU, ho_ten: ten });
    await page.setViewportSize({ width: 390, height: 844 });
    const [req] = await Promise.all([page.waitForRequest((r) => r.url().endsWith("/api/thoi-gian-toi/90-ngay")), page.goto(duong)]);
    expect(Object.keys(req.postDataJSON()).sort()).toEqual(["la_so", "ngay_sinh", "ngay_xem"]);
    const k = the(page);
    await expect(k.getByTestId("cmn-tom")).toBeVisible({ timeout: 40_000 });
    await expect(k.getByTestId("cmn-truc").getByRole("group")).toHaveCount(2);
    const doan = k.getByTestId("cmn-doan");
    expect(await doan.count()).toBeGreaterThanOrEqual(5);
    const nhan = (await doan.last().getAttribute("aria-label"))!;
    await doan.last().click();
    await expect(doan.last()).toHaveAttribute("aria-pressed", "true");
    await expect(k.getByTestId("cmn-chi-tiet")).toContainText(nhan.split(", ").slice(1).join(", ").split(":")[0]!);
    await k.getByRole("button", { name: ma === "vi" ? "Quãng trước" : "Previous stretch" }).click();
    await expect(doan.last()).toHaveAttribute("aria-pressed", "false");
    // tệp lịch: tải được, đúng số mục đã chọn, không tên người xem
    const lich = k.getByTestId("cmn-lich");
    if (await lich.getByTestId("cmn-lich-sao").count()) await lich.getByTestId("cmn-lich-sao").check();
    const [tep] = await Promise.all([page.waitForEvent("download"), lich.getByTestId("cmn-lich-nut").click()]);
    expect(tep.suggestedFilename()).toMatch(ma === "vi" ? /^90-ngay-toi-.*\.ics$/ : /^next-90-days-.*\.ics$/);
    const ics = (await readFile(await tep.path(), "utf8")).replace(/\r\n /g, "");
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(Number((await lich.getByTestId("cmn-lich-nut").innerText()).match(/\d+/)![0]));
    expect(ics).not.toContain(ten);
    if (ma === "en") expect(ics).not.toMatch(VIET);
    // mọi quãng bấm được đủ vùng chạm; trang không cuộn ngang
    for (const b of await doan.all()) { const o = (await b.boundingBox())!; expect(Math.min(o.width, o.height)).toBeGreaterThanOrEqual(24); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    if (ma === "en") expect(await k.innerText()).not.toMatch(VIET);
    if (process.env.CHUP) { await k.screenshot({ path: `${process.env.CHUP}/90-${ma}-390.png` }); await page.setViewportSize({ width: 1280, height: 900 }); await k.screenshot({ path: `${process.env.CHUP}/90-${ma}-1280.png` }); }
  });
}

test("không biết giờ sinh → chỉ có ngày chiêm tinh + nói rõ vì sao; không có nơi sinh → không có thẻ", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, gio: "12:00", do_tin_gio: "unknown" });
  await page.goto("/thoi-gian-toi");
  await expect(the(page).getByTestId("cmn-thieu-gio").or(page.getByTestId("luan-giai-toan-bo")).first()).toBeVisible({ timeout: 40_000 });
  await expect(the(page).getByTestId("cmn-doan")).toHaveCount(0);
  await page.evaluate(() => { const h = JSON.parse(localStorage.getItem("hbt.hoso.v1")!); delete h.noi_sinh; delete h.gio; localStorage.setItem("hbt.hoso.v1", JSON.stringify(h)); });
  await page.addInitScript(() => { const h = JSON.parse(localStorage.getItem("hbt.hoso.v1")!); delete h.noi_sinh; delete h.gio; localStorage.setItem("hbt.hoso.v1", JSON.stringify(h)); });
  await page.reload();
  await expect(page.getByTestId("tgt-bo-sung")).toBeVisible();
  await expect(the(page)).toHaveCount(0);
});

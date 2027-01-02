// NHAP-CHUNG cho form chủ cơ sở (Lịch 12 tháng, Mặt bằng, Bản đồ đội ngũ, Góp vốn): cùng ô ngày sinh + giới tính với form lá số,
// KHÔNG điền sẵn người mẫu, có hồ sơ thì một dòng khỏi nhập lại, nhận cả ngày âm lịch, không tràn ở màn 320.
import { expect, test, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

const HS = { v: 1, ho_ten: "Trần Thu Hà", ngay: 24, thang: 10, nam: 1988, gioi_tinh: "nu" as const, tao_luc: "2026-09-30T00:00:00Z" };
const dien = async (page: Page, id: string, d: string, m: string, y: string, gt?: "Nữ" | "Nam") => {
  for (const [o, v] of [["ngay", d], ["thang", m], ["nam", y]]) await page.locator(`#${id}-${o}`).fill(v!);
  if (gt) await page.locator(`#${id}-gt`).getByRole("button", { name: gt, exact: true }).click();
};
const matBang = async (page: Page) => { await page.locator("#mb-do").fill("200"); await page.locator("#mb-nam-xay").fill("2010"); };
const khongTran = async (page: Page, ten: string) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), ten).toBeLessThanOrEqual(0);
const NHOM = [["tab-lich-12-thang", "l12", "nut-xem-lich-12-thang", "/api/doanh-chu/lich-12-thang"], ["tab-mat-bang", "mb", "nut-kiem-tra-mat-bang", "/api/doanh-chu/mat-bang"]] as const;

test("chưa có hồ sơ: Lịch 12 tháng và Mặt bằng để trống, bấm luôn thì nhắc chứ không tính cho người mẫu", async ({ page }) => {
  const goi: string[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/doanh-chu/")) goi.push(r.url()); });
  await page.goto("/quan-ly-nhan-su");
  for (const [tab, id, nut] of NHOM) {
    await page.getByTestId(tab).click();
    for (const o of ["ngay", "thang", "nam"]) await expect(page.locator(`#${id}-${o}`)).toHaveValue("");
    await expect(page.locator(`#${id}-gt`)).toHaveAttribute("data-gia-tri", "");
    if (id === "mb") { await expect(page.locator("#mb-do")).toHaveValue(""); await matBang(page); }
    await page.getByTestId(nut).click();
    await expect(page.getByText(/^Ngày sinh .* chưa đủ hoặc chưa đúng/)).toBeVisible();
    await dien(page, id, "15", "8", "1986");
    await page.getByTestId(nut).click();
    await expect(page.getByText(/^Bạn chọn giới tính .* nhé/)).toBeVisible();
  }
  expect(goi).toEqual([]);
});

test("có hồ sơ: một dòng khỏi nhập lại, gửi đúng người; bấm Đổi thì sửa được và nhận ngày âm lịch", async ({ page }) => {
  await napHoSo(page, HS);
  await page.goto("/quan-ly-nhan-su");
  for (const [tab, id, nut, duong] of NHOM) {
    await page.getByTestId(tab).click();
    const dong = page.getByTestId(`${id}-tu-ho-so`);
    await expect(dong).toContainText("24/10/1988 · Nữ");
    const cho = () => page.waitForRequest((r) => r.url().includes(duong) && r.method() === "POST");
    if (id === "mb") await matBang(page);
    let yc = cho();
    await page.getByTestId(nut).click();
    expect((await yc).postData()).toContain("1988");
    await dong.getByRole("button", { name: "Đổi" }).click();
    await page.getByRole("tabpanel").or(page.locator("main")).first().locator(`#${id}-ngay`).waitFor();
    await dien(page, id, "1", "1", "1990", "Nam");
    await page.locator("fieldset").filter({ has: page.locator(`#${id}-ngay`) }).getByRole("radio", { name: "Âm lịch" }).click();
    yc = cho();
    await page.getByTestId(nut).click();
    const b = (await yc).postDataJSON() as Record<string, unknown>;
    // mùng 1 Tết Canh Ngọ = 27/01/1990
    expect([b.ngay ?? b.ngay_sinh, b.thang ?? b.thang_sinh, b.nam ?? b.nam_sinh, b.gioi_tinh]).toEqual([27, 1, 1990, "nam"]);
  }
});

test("Góp vốn + Bản đồ đội ngũ: giới tính không chọn sẵn, thiếu thì nhắc đúng người", async ({ page }) => {
  await page.goto("/quan-ly-nhan-su");
  await dien(page, "dc-chu", "15", "8", "1986", "Nam");
  await dien(page, "dc-tv-init-1", "3", "3", "1990");
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: /\(1\/8\)/ }).last().click();
  await expect(page.getByText("Bạn chọn giới tính của cộng sự #1 nhé.")).toBeVisible();
  await page.getByTestId("tab-gop-von").click();
  await dien(page, "gv-0", "15", "8", "1986", "Nam");
  await dien(page, "gv-1", "3", "3", "1990");
  for (const o of await page.getByTestId("gop-von-dong-y").all()) await o.check();
  await page.getByTestId("gop-von-cam-ket").check();
  await page.getByTestId("gop-von-xem").click();
  await expect(page.getByTestId("gop-von").getByRole("alert")).toContainText("giới tính của người 2");
  await page.locator("#gv-1-gt").getByRole("button", { name: "Nữ", exact: true }).click();
  const yc = page.waitForRequest((r) => r.url().includes("/api/doanh-chu/gop-von") && r.method() === "POST");
  await page.getByTestId("gop-von-xem").click();
  expect((await yc).postDataJSON()).toMatchObject({ sang_lap: [{ ngay: 15, thang: 8, nam: 1986, gioi_tinh: "nam" }, { ngay: 3, thang: 3, nam: 1990, gioi_tinh: "nu" }] });
  await expect(page.getByTestId("gop-von-ket-qua")).toBeVisible({ timeout: 15_000 });
});

test("màn 320: bốn tab không tràn ngang, ô và nút đủ to để chạm", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/quan-ly-nhan-su");
  for (const [tab, id] of [["tab-ban-do-doi-ngu", "dc-chu"], ["tab-lich-12-thang", "l12"], ["tab-mat-bang", "mb"], ["tab-gop-von", "gv-0"]] as const) {
    await page.getByTestId(tab).click();
    await expect(page.locator(`#${id}-nam`)).toBeVisible();
    await khongTran(page, tab);
    for (const o of [page.locator(`#${id}-ngay`), page.locator(`#${id}-gt`).getByRole("button").first()]) expect((await o.boundingBox())!.height, tab).toBeGreaterThanOrEqual(40);
  }
});

// LICH — nút "Vào lịch" (.ics) ở Kỳ Môn (giờ hợp việc), Tarot (khoảng gợi ý), Chiêm tinh (vòng tuổi mới): tải tệp thật rồi đọc lại.
import { readFile } from "node:fs/promises";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { chonNoi, dienNgaySinh, chonGioi } from "./_hoso";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
async function tai(page: Page, nut: Locator): Promise<string> {
  const [tep] = await Promise.all([page.waitForEvent("download"), nut.click()]);
  expect(tep.suggestedFilename()).toMatch(/^hieuban-[a-z_]+-\d{4}-\d{2}-\d{2}\.ics$/);
  return (await readFile(await tep.path(), "utf8")).replace(/\r\n /g, "");
}

test("Kỳ Môn: giờ hợp việc vào lịch đúng thời điểm theo giờ đang xem; ngày đã qua không có nút", async ({ page }) => {
  const iso = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  let nut: Locator | null = null, ngay = "";
  for (const n of [3, 4, 5, 6]) {                       // có ngày không khung giờ nào hợp việc → thử ngày kế
    ngay = iso(n);
    const xong = page.waitForResponse((r) => r.url().endsWith("/api/ky-mon/ngay") && r.ok());
    await page.goto(`/xem-ngay-tot/${ngay}`);
    await xong;
    const k = page.getByTestId("ky-mon-theo-ngay");
    await expect(k).toHaveAttribute("aria-busy", "false", { timeout: 20_000 });
    if (await k.getByTestId("nut-lich").count()) { nut = k.getByTestId("nut-lich").first(); break; }
  }
  expect(nut).not.toBeNull();
  const khung = (await nut!.getAttribute("aria-label"))!.match(/(\d{2}):00–/)![1]!;
  const ics = await tai(page, nut!);
  const dau = new Date(`${ngay}T${khung}:00:00+07:00`).toISOString().replace(/[-:]/g, "").slice(0, 15);
  expect(ics).toContain(`DTSTART:${dau}Z`);
  expect(ics).toContain("TRIGGER:-PT30M");
  expect(ics).toMatch(/SUMMARY:Gặp gỡ[^\r]* · /);
  const cu = page.waitForResponse((r) => r.url().endsWith("/api/ky-mon/ngay") && r.ok());
  await page.goto(`/xem-ngay-tot/${iso(-3)}`);
  await cu;
  await expect(page.getByTestId("ky-mon-theo-ngay")).toHaveAttribute("aria-busy", "false", { timeout: 20_000 });
  await expect(page.getByTestId("ky-mon-theo-ngay").getByTestId("nut-lich")).toHaveCount(0);
});

test("Tarot bản Anh: khoảng ngày gợi ý chưa tới → vào lịch; không mang câu hỏi đã gõ", async ({ page }) => {
  test.setTimeout(120_000);
  // Lá rút ngẫu nhiên nên khoảng ngày không cố định: đặt khoảng vào chương Thời điểm của phản hồi engine thật.
  await page.route("**/api/tarot/doc-bai", async (r) => {
    const re = await r.fetch(); const bc = await re.json();
    Object.assign(bc.chuong.find((c: { ma: string }) => c.ma === "thoi_diem").hop[0], { ma_mau: "ds.tarot.thoi_diem.thu", loai: "thoi_diem", tu: "2098-02-05", den: "2098-02-14", loai_nhip: "decan", dang_trong: false });
    await r.fulfill({ response: re, json: bc });
  });
  await page.goto("/en/tarot");
  await page.getByTestId("o-cau-hoi").fill("Should I leave my job at Zorblatt?");
  await expect(page.getByTestId("goi-y-cau-hoi")).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("nut-bat-dau").click();
  await page.getByTestId("nut-may-xao").click();
  await page.getByTestId("nut-rut-giup").click({ timeout: 15_000 });
  await page.getByTestId("nut-lat-het").click();
  const chuong = page.getByTestId("lg-chuong-thoi_diem");
  await chuong.getByRole("button", { name: /^7\./ }).click({ timeout: 30_000 });
  const nut = chuong.getByTestId("nut-lich").first();
  await expect(nut).toBeVisible({ timeout: 30_000 });
  const ics = await tai(page, nut);
  expect(ics).toMatch(/DTSTART;VALUE=DATE:20980205\r\nDTEND;VALUE=DATE:20980215/);
  expect(ics).toContain("https://hieuban.com/en/tarot");
  expect(ics).not.toContain("Zorblatt");
  expect(ics).not.toMatch(VIET);
});

test("Chiêm tinh bản Anh: vòng tuổi mới + ngày hành tinh chạm đúng vào lịch, không chữ Việt", async ({ page }) => {
  await page.goto("/en/astrology");
  await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1994-09-10");
  await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
  await page.getByTestId("ct-gio-sinh").fill("09:30");
  await chonNoi(page.getByTestId("ct-chon-noi"), "Hà Nội", "Hanoi");
  await page.getByTestId("ct-nut-lap").click();
  const nut = page.getByTestId("ct-vong-sap-toi").getByTestId("nut-lich");
  await expect(nut).toBeVisible({ timeout: 30_000 });
  const ics = await tai(page, nut);
  expect(ics).toMatch(/SUMMARY:New solar year: /);
  expect(ics).toMatch(/DTSTART;VALUE=DATE:20\d\d09(09|10|11)/);
  expect(ics).not.toMatch(VIET);
  const td = page.getByTestId("ct-thoi-diem").filter({ has: page.getByTestId("nut-lich") });
  if (await td.count()) {
    await td.first().locator("summary").click();
    const sao = await tai(page, td.first().getByTestId("nut-lich"));
    expect(sao).not.toMatch(VIET);
    const nay = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    for (const d of sao.matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)) expect(Number(d[1])).toBeGreaterThanOrEqual(Number(nay) - 1);
  }
});

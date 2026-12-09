// KM-EN — /en/qi-men (rewrite của /ky-mon): 0 chữ Việt trong <main> và thuộc tính (aria-label, title…) ở mọi trạng thái người
// dùng hay chạm (bàn 9 cung, la bàn 8 hướng, hiện sao · thần, chọn việc, chọn khung giờ, chi tiết hướng); hreflang hai chiều;
// bản Việt /ky-mon giữ chữ cũ. Khối Kỳ Môn dùng lại trên /en/today và /en/feng-shui cũng tiếng Anh.
import { expect, test, type Page } from "@playwright/test";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

async function chuVietTrongMain(page: Page): Promise<string[]> {
  const chu = (await page.locator("main").innerText())
    .split("\n")
    .filter((l) => VIET.test(l.replace(/Tiếng Việt/g, "")));
  const thuocTinh = await page.$$eval(
    "main [aria-label], main [title], main [placeholder], main [alt]",
    (els) => els.flatMap((e) => ["aria-label", "title", "placeholder", "alt"].map((a) => e.getAttribute(a) ?? "")),
  );
  return [...chu, ...thuocTinh.filter((a) => VIET.test(a)).map((a) => `@${a}`)];
}

test.describe("KM-EN — Qi Men Dun Jia bản Anh", () => {
  test("/en/qi-men: không chữ Việt ở mọi trạng thái, hreflang hai chiều", async ({ page, request }) => {
    test.setTimeout(120_000);
    const html = await (await request.get("/en/qi-men")).text();
    expect(html).toContain('<html lang="en"');
    expect(html).toMatch(/hrefLang="vi" href="[^"]*\/ky-mon"/i);
    const htmlVi = await (await request.get("/ky-mon")).text();
    expect(htmlVi).toMatch(/hrefLang="en" href="[^"]*\/en\/qi-men"/i);
    expect(htmlVi).toContain("Kỳ Môn Độn Giáp: giờ này nên đi hướng nào?");

    await page.goto("/en/qi-men");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Qi Men Dun Jia");
    await expect(page.getByTestId("km-bang-huong")).toContainText("Gate");
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Hiện sao · thần, đổi sang la bàn 8 hướng
    await page.getByTestId("km-che-do-hinh").getByRole("button").nth(1).click();
    await page.getByLabel(/Show stars/).check();
    await expect(page.getByTestId("la-ban-ky-mon-svg")).toBeVisible();
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Chọn một việc → lời việc + giờ hợp trong ngày; mở "Why we say this" của hướng đang xem
    await page.getByTestId("km-chon-viec").getByRole("button", { name: "Meetings" }).click();
    await expect(page.getByTestId("km-viec")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("km-chi-tiet").locator("details").last().evaluate((d) => { (d as HTMLDetailsElement).open = true; });
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Chọn một khung giờ khác trong 13 khung → bàn của giờ ấy, vẫn tiếng Anh
    await page.getByTestId("km-13-gio").getByRole("button").nth(6).click();
    await expect(page.getByTestId("ban-ky-mon")).toHaveAttribute("aria-busy", "false", { timeout: 15_000 });
    await page.getByTestId("km-cach-tinh").evaluate((d) => { (d as HTMLDetailsElement).open = true; });
    await expect(page.getByTestId("km-cach-tinh")).toContainText("Dun");
    expect(await chuVietTrongMain(page)).toEqual([]);
  });

  test("engine trả tên theo ngôn ngữ: bản Anh có ten_hien, bản Việt giữ mã", async ({ request }) => {
    const en = await (await request.post("/api/ky-mon/ban", { data: { thoi_diem: "2026-06-10T13:00", viec: "gap_go" }, headers: { "x-ngon-ngu": "en" } })).json();
    expect(en.ten_hien?.chi?.["Mùi"]).toBe("Wei");
    expect(en.doc.tom_tat).not.toMatch(VIET);
    expect(en.doc.viec.loi).not.toMatch(VIET);
    const vi = await (await request.post("/api/ky-mon/ban", { data: { thoi_diem: "2026-06-10T13:00", viec: "gap_go" } })).json();
    expect(vi.ten_hien).toBeUndefined();
    expect(vi.doc.tom_tat).toMatch(/^Giờ /);
  });
});

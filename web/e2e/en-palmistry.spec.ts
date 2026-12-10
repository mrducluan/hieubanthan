// CT-EN — /en/palmistry (rewrite của /chi-tay): 0 chữ Việt trong <main> và thuộc tính (aria-label, title, alt…) ở các trạng thái
// người dùng hay chạm (đồ hình tám cung, chọn vân + đọc sách, phái phương Tây + đọc); hreflang hai chiều; bản Việt giữ chữ cũ.
// Trang Xem tướng mặt bản Anh có lối vào chỉ tay.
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

test.describe("CT-EN — chỉ tay bản Anh", () => {
  test("/en/palmistry: không chữ Việt ở mọi trạng thái, hreflang hai chiều", async ({ page, request }) => {
    test.setTimeout(120_000);
    const html = await (await request.get("/en/palmistry")).text();
    expect(html).toContain('<html lang="en"');
    expect(html).toMatch(/hrefLang="vi" href="[^"]*\/chi-tay"/i);
    const htmlVi = await (await request.get("/chi-tay")).text();
    expect(htmlVi).toMatch(/hrefLang="en" href="[^"]*\/en\/palmistry"/i);
    expect(htmlVi).toContain("Câu hỏi thường gặp khi xem chỉ tay");

    await page.goto("/en/palmistry");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Palm reading");
    await expect(page.getByTestId("thu-vien-van").first()).toBeVisible();
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Đồ hình tám cung: chạm một điểm → thẻ giải nghĩa tiếng Anh
    await page.locator("[data-testid=do-hinh-diem][data-id=ly]").focus();
    await expect(page.getByTestId("do-hinh-the")).toContainText("離");
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Chọn hai vân → đọc sách
    await page.locator("[data-testid=nut-van][data-ma=bai-tuong]").click();
    await page.locator("[data-testid=nut-van][data-ma=sac-duc]").click();
    await page.getByTestId("doc-van-tay").click();
    await expect(page.getByTestId("ket-qua-van-tay")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("ket-qua-van-tay")).toContainText("What the old book says");
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Phái phương Tây: chọn một dáng tay → đọc sách
    await page.locator("[data-testid=ct-phai-nut][data-ma=tay]").click();
    await page.getByTestId("ct-tay-dang").first().click();
    await page.getByTestId("chon-chi-tay-tay").getByRole("button", { name: "See what the books say" }).click();
    await expect(page.getByTestId("chon-chi-tay-tay")).toContainText("What Western palmistry books say", { timeout: 15_000 });
    expect(await chuVietTrongMain(page)).toEqual([]);
  });

  test("/en/face-reading có lối vào /en/palmistry", async ({ page }) => {
    await page.goto("/en/face-reading");
    await expect(page.getByTestId("nt-loi-vao").getByRole("link", { name: /Palm reading/ })).toHaveAttribute("href", "/en/palmistry");
    await expect(page.getByTestId("nt-den-chi-tay").getByRole("link")).toHaveAttribute("href", "/en/palmistry");
  });
});

// Khung trang (thanh đầu trang, chân trang…) nằm trong Suspense nên hydrate sau thân trang. Bấm link trong bài ngay lúc đó thì
// đường dẫn đã đổi mà HTML của khung vẫn là của trang cũ — trước đây nút EN (href + chấm "có bản Anh") lệch → "Hydration failed".
// components/khung/DuongKhung.tsx giữ lượt vẽ đầu đúng đường dẫn máy chủ đã vẽ.
import { test, expect, type Page } from "@playwright/test";

/** Lỗi hydrate: bản dev ghi nguyên văn ra console, bản build ném lỗi rút gọn React #418 / #423 / #425. */
function ngheLoiHydrate(page: Page): string[] {
  const loi: string[] = [];
  const xem = (t: string) => { if (/hydrat|Minified React error #(418|423|425)/i.test(t)) loi.push(t.slice(0, 1500)); };
  page.on("pageerror", (e) => xem(e.message));
  page.on("console", (m) => { if (m.type() === "error") xem(m.text()); });
  return loi;
}

const nutAnh = (page: Page, khung: string) => page.locator(`${khung} [data-testid=doi-tieng-anh]`);

for (const [ten, tu, link] of [
  ["danh sách blog → chuyên đề", "/blog", 'main a[href^="/blog/mang/"]'],
  ["danh sách blog → bài", "/blog", 'main [data-testid="bai-noi-bat"] a, main a[data-testid="bai-noi-bat"]'],
] as const) {
  test(`bấm link ngay khi trang vừa hiện không gây lỗi hydrate: ${ten}`, async ({ page }) => {
    const loi = ngheLoiHydrate(page);
    await page.goto(tu, { waitUntil: "commit" });
    await page.locator(link).first().click();
    await expect(page).not.toHaveURL(/\/blog$/);
    await expect(page.locator("[data-thanh-dau]")).toHaveCount(1);
    // Đã sang trang con chưa có bản Anh: cả hai nút cập nhật theo trang mới.
    for (const khung of ["[data-thanh-dau]", "[data-testid=chan-trang]"]) {
      await expect(nutAnh(page, khung)).toHaveAttribute("href", "/en");
      await expect(page.locator(`${khung} [data-testid=co-ban-anh]`)).toHaveCount(0);
    }
    expect(loi).toEqual([]);
  });
}

test("/blog để yên: nút EN trỏ /en/blog có chấm ở thanh đầu và chân trang, không lỗi hydrate", async ({ page }) => {
  const loi = ngheLoiHydrate(page);
  await page.goto("/blog");
  await expect(page.locator("[data-thanh-dau]")).toHaveCount(1);
  for (const khung of ["[data-thanh-dau]", "[data-testid=chan-trang]"]) {
    await expect(nutAnh(page, khung)).toHaveAttribute("href", "/en/blog");
    await expect(page.locator(`${khung} [data-testid=co-ban-anh]`)).toHaveCount(1);
  }
  expect(loi).toEqual([]);
});

// Bấm sớm thì thẻ hreflang của trang cũ còn sót trong <head>: nút EN phải theo trang ĐANG mở, không lấy thẻ sót.
for (const [ten, tu, link, dich, en] of [
  ["trang có bản Anh", "/tarot", '[data-testid=chan-trang] a[href="/tu-vi"]', "/tu-vi", "/en/zi-wei-dou-shu"],
  ["trang có slug Anh riêng", "/tarot/la-bai", 'main a[href="/tarot/la-bai/chang-kho"]', "/tarot/la-bai/chang-kho", "/en/tarot/cards/the-fool"],
  ["trang không khai hreflang", "/tarot", '[data-testid=chan-trang] a[href="/goi-xem"]', "/goi-xem", "/en"],
] as const) {
  for (const som of [true, false]) {
    test(`nút EN theo trang đang mở khi bấm ${som ? "ngay" : "sau khi trang tải xong"}: ${ten}`, async ({ page }) => {
      // Chặn bên thứ ba: tải trang nhanh, lúc bấm luôn rơi vào trước khi khung hydrate.
      await page.route((u) => u.hostname !== "localhost", (r) => r.abort());
      await page.goto(tu, { waitUntil: som ? "commit" : "networkidle" });
      await page.locator(link).first().click();
      await page.waitForURL(`**${dich}`);
      await expect(page.locator("[data-thanh-dau]")).toHaveCount(1);
      for (const khung of ["[data-thanh-dau]", "[data-testid=chan-trang]"]) await expect(nutAnh(page, khung)).toHaveAttribute("href", en);
    });
  }
}

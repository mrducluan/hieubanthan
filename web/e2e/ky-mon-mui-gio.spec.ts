// KM-TZ — người xem ở múi giờ khác Việt Nam (ảnh chủ dự án gửi: GMT+5): HTML máy chủ vẫn theo giờ Việt Nam (Google đọc),
// trình duyệt tự nhận múi giờ → la bàn, "Trả lời nhanh" và bảng tám hướng cùng theo giờ nơi người xem; có nút đổi về giờ VN.
import { expect, test } from "@playwright/test";

/** Giờ "HH:MM" hiện tại ở một múi giờ IANA (Playwright chạy trên máy UTC nên tự tính bằng Intl). */
const gioTai = (tz: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());

test.describe("Kỳ Môn theo múi giờ máy người xem", () => {
  test.use({ timezoneId: "Asia/Karachi" });

  test("GMT+5: trả lời nhanh + bảng ghi giờ nơi bạn ở, đổi về giờ Việt Nam được", async ({ page }) => {
    await page.goto("/ky-mon");
    const thanh = page.getByTestId("km-mui-gio");
    await expect(thanh).toContainText("UTC+5 · Karachi");
    const tl = page.getByTestId("tra-loi-nhanh");
    await expect(tl).toContainText("giờ nơi bạn ở, UTC+5 · Karachi");
    await expect(tl).not.toContainText("giờ Việt Nam");
    // giờ trong câu là giờ Karachi (lệch ≤ 2 phút do thời gian chạy)
    const luc = (await tl.textContent())?.match(/Lúc (\d{2}):(\d{2})/);
    expect(luc).not.toBeNull();
    const [h, m] = gioTai("Asia/Karachi").split(":").map(Number);
    const lech = Math.abs((Number(luc![1]) * 60 + Number(luc![2])) - (h! * 60 + m!));
    expect(Math.min(lech, 1440 - lech)).toBeLessThanOrEqual(2);
    await expect(page.getByTestId("km-bang-ghi")).toContainText("UTC+5");

    await page.getByTestId("km-doi-mui-gio").click();
    await expect(tl).toContainText("giờ Việt Nam");
    await expect(thanh).toContainText("giờ Việt Nam (UTC+7)");
    expect(await page.evaluate(() => localStorage.getItem("hbt.km.gio"))).toBe("vn");
    await page.reload();
    await expect(page.getByTestId("km-mui-gio")).toContainText("giờ Việt Nam (UTC+7)");
    await expect(page.getByTestId("tra-loi-nhanh")).toContainText("giờ Việt Nam");
  });

  test("bản Anh /en/qi-men: \"your local time\" thay \"Vietnam time\"", async ({ page }) => {
    await page.goto("/en/qi-men");
    await expect(page.getByTestId("tra-loi-nhanh")).toContainText("your local time, UTC+5 · Karachi");
    await expect(page.getByTestId("km-mui-gio")).toContainText("Use Vietnam time");
  });

  test("HTML máy chủ vẫn theo giờ Việt Nam (bot, cache CDN)", async ({ request }) => {
    const html = await (await request.get("/ky-mon")).text();
    expect(html).toContain("(giờ Việt Nam)");
  });
});

test.describe("Kỳ Môn ở Việt Nam", () => {
  test.use({ timezoneId: "Asia/Ho_Chi_Minh" });
  test("máy ở Việt Nam: không hiện thanh múi giờ, câu giữ giờ Việt Nam", async ({ page }) => {
    await page.goto("/ky-mon");
    await expect(page.getByTestId("ban-ky-mon").locator("[data-cung]")).toHaveCount(8);
    await expect(page.getByTestId("tra-loi-nhanh")).toContainText("giờ Việt Nam");
    await expect(page.getByTestId("km-mui-gio")).toHaveCount(0);
  });
});

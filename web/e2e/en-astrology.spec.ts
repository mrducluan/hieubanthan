// Chặng 5 — Kiểm thử E2E /en/astrology (0% chữ Việt, Bi-Wheel Transit, Ma trận 13×13, Phẩm giá Ptolemy, Chu kỳ Đời, Composite),
// Sơ đồ Tam Tài (/co-van) và La bàn 8 hướng Kỳ Môn (/ky-mon).
import { expect, test, type Page } from "@playwright/test";
import { chonNoi, dienNgaySinh, chonGioi } from "./_hoso";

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

test.describe("Chặng 5 — /en/astrology & Hệ Biểu đồ Tương tác (Bi-Wheel, Góc chiếu, Ptolemy, Composite, Tam Tài, Kỳ Môn)", () => {
  test("/en/astrology: không lộ tiếng Việt, lập Bi-Wheel Transit, Ma trận Góc chiếu, Phẩm giá Ptolemy & Bản đồ Composite", async ({ page, request }) => {
    const html = await (await request.get("/en/astrology")).text();
    expect(html).toContain('<html lang="en"');
    expect(html).toMatch(/hrefLang="vi" href="[^"]*\/chiem-tinh"/i);

    await page.goto("/en/astrology");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Western birth chart");
    expect(await chuVietTrongMain(page)).toEqual([]);

    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1994-09-10");

    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("09:30");
    await chonNoi(page.getByTestId("ct-chon-noi"), "Hanoi");
    await page.getByTestId("ct-nut-lap").click();

    await expect(page.getByTestId("ban-do-sao-svg")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("ban-do-nguyen-to-pham-gia")).toBeVisible();
    await expect(page.getByTestId("ma-tran-goc-chieu")).toBeVisible();
    await expect(page.getByTestId("chu-ky-doi-timeline")).toBeVisible();

    // Chuyển sang Vòng đôi Vận hạn (Bi-Wheel Natal × Live Transits)
    await page.getByTestId("nut-vong-biwheel").click();
    await expect(page.getByTestId("ct-ngay-xem")).toBeVisible();
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Kiểm tra tab Cầu nối Đông – Tây không lộ chữ Việt
    await page.getByTestId("tab-ct-cau-noi").click();
    await expect(page.getByTestId("ct-cau-noi-dong-tay")).toContainText("BaZi");
    expect(await chuVietTrongMain(page)).toEqual([]);

    // Kiểm tra Synastry Bi-Wheel & Composite Midpoint Wheel
    await page.getByTestId("tab-ct-hop-doi").click();
    await dienNgaySinh(page.getByTestId("syn-ngay-sinh-b"), "1992-03-28");
    await chonNoi(page.getByTestId("syn-b-chon-noi"), "Ho Chi Minh City");
    await page.getByTestId("syn-dong-y").check();
    await page.getByTestId("syn-nut-soi").click();

    await expect(page.getByTestId("syn-ket-qua")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("nut-hop-doi-composite").click();
    await expect(page.getByTestId("khung-ban-do-composite")).toBeVisible();
    expect(await chuVietTrongMain(page)).toEqual([]);
  });

  test("/en/astrology có trong sitemap-en.xml (hreflang 2 chiều), 0 cuộn ngang ở 390px & chùm sao không chồng lấp", async ({ page, request }) => {
    const sm = await (await request.get("/sitemap-en.xml")).text();
    expect(sm).toMatch(/<loc>[^<]*\/en\/astrology<\/loc>/);
    expect(sm).toMatch(/hreflang="vi" href="[^"]*\/chiem-tinh"/i);

    const htmlVi = await (await request.get("/chiem-tinh")).text();
    expect(htmlVi).toMatch(/hrefLang="en" href="[^"]*\/en\/astrology"/i);

    // Kiểm tra proxy /api/chiem-tinh/hop-doi chuyển tiếp lỗi 422 hoàn toàn bằng tiếng Anh khi năm xem vượt 2049
    const r422 = await request.post("/api/chiem-tinh/hop-doi", {
      headers: { "x-ngon-ngu": "en" },
      data: {
        nguoi_a: { ngay_sinh: "1992-03-18", noi_sinh: "ha-noi" },
        nguoi_b: { ngay_sinh: "1994-09-25", noi_sinh: "tp-ho-chi-minh" },
        dong_y_tu_nguyen: true,
        ngay_xem: "2055-01-01",
      },
    });
    expect(r422.status()).toBe(422);
    const body422 = await r422.json();
    expect(String(body422.error)).toContain("1926");
    expect(VIET.test(String(body422.error))).toBe(false);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en/astrology");
    // Chùm sao lớn Ma Kết / Bảo Bình (1990-01-15: 6 thiên thể tụ sát nhau) — kiểm chống chồng lấp + 0 cuộn ngang
    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1990-01-15");
    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("12:00");
    await chonNoi(page.getByTestId("ct-chon-noi"), "Hanoi");
    await page.getByTestId("ct-nut-lap").click();

    await expect(page.getByTestId("ban-do-sao-svg")).toBeVisible({ timeout: 15_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);

    // Kiểm tra các vòng tròn hành tinh không đè tâm lên nhau (khoảng cách ≥ 18px) & có role="button" + tabIndex=0
    const khoangCachMin = await page.evaluate(() => {
      const circles = Array.from(document.querySelectorAll('[data-testid^="svg-ht-"]')).filter(
        (el) => !el.getAttribute("data-testid")?.startsWith("svg-ht-ngoai-"),
      );
      const pts = circles.map((c) => ({ x: Number(c.getAttribute("cx")), y: Number(c.getAttribute("cy")) }));
      let min = Infinity;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y);
          if (d < min) min = d;
        }
      }
      return { count: pts.length, min };
    });
    expect(khoangCachMin.count).toBeGreaterThanOrEqual(10);
    expect(khoangCachMin.min).toBeGreaterThanOrEqual(18);
  });

  test("/co-van hiển thị Sơ đồ Tam Tài trực giao & /ky-mon chuyển đổi La bàn 8 hướng mượt mà", async ({ page }) => {
    await page.goto("/co-van");
    await page.getByTestId("co-van-o-cau-hoi").fill("Tôi dự định đổi việc sang vai trò quản lý dự án vào quý tới");
    await dienNgaySinh(page.getByTestId("co-van-ngay-sinh"), "1993-06-15");
    await chonGioi(page.getByTestId("co-van-gioi-tinh"), "nam");
    await page.getByTestId("co-van-nut-gui").click();

    await expect(page.getByTestId("so-do-tam-tai-svg")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("tam-tai-dinh-nhan").click();

    await page.goto("/ky-mon");
    await expect(page.getByTestId("km-che-do-hinh")).toBeVisible();
    await page.getByTestId("km-che-do-hinh").getByRole("button", { name: /La bàn/i }).click();
    await expect(page.getByTestId("la-ban-ky-mon-svg")).toBeVisible();
  });
});

// QC sau review PR #383 (CHANG-5b)
async function suKienAstro(page: Page): Promise<Record<string, unknown>[]> {
  return page.evaluate(() => (window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? []);
}

test.describe("CHANG-5b — sửa sau review", () => {
  test("cụm 12 cung hoàng đạo CHƯA mở tiếng Anh: thanh mảng /en/astrology không link sang, URL Anh 404", async ({ page }) => {
    await page.goto("/en/astrology");
    expect(await page.locator('a[href*="/en/astrology/cung-hoang-dao"], a[href*="/en/astrology/zodiac-signs"]').count()).toBe(0);
    const r = await page.goto("/en/astrology/zodiac-signs");
    expect(r!.status()).toBe(404);
    const html = await (await page.request.get("/en/astrology")).text();
    expect(html).not.toMatch(/JPL|DE441|Horizons|Exclusive/);
  });

  test("ô ngày vận hạn: năm ngoài 1926–2049 báo ngay cạnh ô, không gọi engine; đổi ngày chỉ gọi một lượt; đo không mang ngày sinh", async ({ page }) => {
    await page.goto("/chiem-tinh");
    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1994-09-10");
    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("09:30");
    await chonNoi(page.getByTestId("ct-chon-noi"), "Hà Nội");
    await page.getByTestId("ct-nut-lap").click();
    await expect(page.getByTestId("ban-do-sao-svg")).toBeVisible({ timeout: 15_000 });
    // Cột mốc đời hiện khoảng tháng/năm (engine mới), không phải một năm đoán
    await expect(page.getByTestId("chu-ky-doi-timeline")).toContainText(/\d{2}\/20\d{2}/);

    await page.getByTestId("nut-vong-biwheel").click();
    let goi = 0;
    page.on("request", (rq) => { if (rq.url().includes("/api/chiem-tinh/ban-do")) goi++; });
    await page.getByTestId("ct-ngay-xem").fill("2055-01-01");
    await expect(page.locator("#ct-loi-transit")).toContainText("1926–2049");
    await page.waitForTimeout(700);
    expect(goi).toBe(0);
    await page.getByTestId("ct-ngay-xem").fill("2027-03-01");
    await expect.poll(() => goi, { timeout: 10_000 }).toBe(1);

    const sk = (await suKienAstro(page)).filter((e) => e.mo_dun === "chiem_tinh");
    expect(sk.map((e) => e.kind)).toEqual(expect.arrayContaining(["lap_ban_do", "doi_vong", "doi_ngay_van_han"]));
    expect(JSON.stringify(sk)).not.toMatch(/1994|09:30|ha-noi|2027-03-01/);
  });
});

// UI-V2 (Phương án 2 — Lăng Kính Sơn Thủy): kiểm toàn diện hai chế độ Sáng (macOS Liquid Glass) & Tối (NovaLive Carbon Slate)
// ở Desktop 1440×900 và Mobile 390×844: mặc định theo OS, chuyển 1 chạm + giữ sau reload, thanh bên trái thu gọn + Ví Sao,
// nền sao chỉ ở Hero tối, 0 tràn ngang / 0 pageerror / 0 vi phạm CSP trên 12 trang chính, và dữ liệu engine sống.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

const CAC_TRANG_CHINH = [
  "/",
  "/huyen-hoc",
  "/tu-vi",
  "/bat-tu",
  "/than-so",
  "/hom-nay",
  "/phong-thuy",
  "/ky-mon",
  "/chiem-tinh",
  "/tarot",
  "/co-van",
  "/en",
] as const;

function theoDoiLoi(page: Page) {
  const pageErrors: string[] = [];
  const cspViolations: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    const txt = msg.text();
    if (/Content Security Policy|Content-Security-Policy/i.test(txt)) cspViolations.push(txt);
  });
  return { pageErrors, cspViolations };
}

async function moTrangOnDinh(page: Page, duong: string) {
  await page.goto(duong, { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
}

test.describe("UI-V2 Chủ đề Sáng / Tối & mặc định theo hệ thống", () => {
  test("mặc định system: OS Light → data-theme=light, OS Dark → data-theme=dark", async ({ browser }) => {
    const ctxLight = await browser.newContext({ colorScheme: "light", viewport: { width: 1440, height: 900 } });
    const pageLight = await ctxLight.newPage();
    await moTrangOnDinh(pageLight, "/");
    await expect(pageLight.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(pageLight.locator("html")).toHaveAttribute("data-theme-mode", "system");
    expect(await pageLight.evaluate(() => localStorage.getItem("hbt.theme"))).toBeNull();
    const bgLight = await pageLight.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgLight).not.toBe("rgb(9, 11, 15)");
    await ctxLight.close();

    const ctxDark = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 900 } });
    const pageDark = await ctxDark.newPage();
    await moTrangOnDinh(pageDark, "/");
    await expect(pageDark.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(pageDark.locator("html")).toHaveAttribute("data-theme-mode", "system");
    expect(await pageDark.evaluate(() => localStorage.getItem("hbt.theme"))).toBeNull();
    await ctxDark.close();
  });

  test("nút đổi chủ đề 1 chạm đảo light ↔ dark và giữ nguyên sau reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await moTrangOnDinh(page, "/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    const nut = page.getByTestId("nut-doi-chu-de").first();
    await expect(nut).toBeVisible();

    await nut.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => localStorage.getItem("hbt.theme"))).toBe("dark");

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByTestId("nut-doi-chu-de").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => localStorage.getItem("hbt.theme"))).toBe("light");

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});

test.describe("UI-V2 Thanh bên trái Desktop & Thanh đáy Mobile", () => {
  test("Desktop 1440×900: hiện thanh bên trái (menu chung), thu gọn / mở rộng và giữ sau reload", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await moTrangOnDinh(page, "/");

    const sidebar = page.locator("[data-thanh-ben]");
    await expect(sidebar).toBeVisible();
    // Soát #469: khách không có thẻ Ví Sao (chỉ người đã đăng nhập); thanh bên là menu đầu trang (một nguồn).
    await expect(sidebar.getByTestId("tb-vi")).toHaveCount(0);
    await expect(sidebar.getByTestId("tb-menu")).toBeVisible();

    const boxMo = await sidebar.boundingBox();
    expect(boxMo?.width ?? 0).toBeGreaterThan(200);

    // Thu gọn thanh bên
    await sidebar.getByRole("button", { name: "Thu gọn thanh bên" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-sb", "gon");
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 999).toBeLessThan(100);
    expect(await page.evaluate(() => localStorage.getItem("hbt.sidebar.collapsed"))).toBe("1");

    // Giữ trạng thái thu gọn sau reload
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-sb", "gon");
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 999).toBeLessThan(100);

    // Mở rộng trở lại
    await sidebar.getByRole("button", { name: "Mở rộng thanh bên" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-sb", "mo");
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBeGreaterThan(200);
    expect(await page.evaluate(() => localStorage.getItem("hbt.sidebar.collapsed"))).toBe("0");

    // Thanh đáy di động ẩn trên Desktop
    await expect(page.locator("[data-thanh-duoi]")).toBeHidden();
  });

  test("Mobile 390×844: ẩn thanh bên trái, hiện thanh đáy [data-thanh-duoi]", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await moTrangOnDinh(page, "/");

    await expect(page.locator("[data-thanh-ben]")).toBeHidden();
    await expect(page.locator("[data-thanh-duoi]")).toBeVisible();
  });
});

test.describe("UI-V2 Nền sao chỉ có ở Hero chế độ Tối", () => {
  test(".star-field-hero opacity > 0 ở / Dark, opacity == 0 ở / Light, và vắng mặt ở /tu-vi & /blog", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // / ở chế độ Tối
    await page.emulateMedia({ colorScheme: "dark" });
    await moTrangOnDinh(page, "/");
    const sao = page.locator(".star-field-hero");
    await expect(sao).toHaveCount(1);
    const opDark = await sao.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    expect(opDark).toBeGreaterThan(0);

    // Chuyển sang chế độ Sáng
    await page.getByTestId("nut-doi-chu-de").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const opLight = await sao.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    expect(opLight).toBe(0);

    // Vắng mặt trên /tu-vi và /blog (kể cả ở chế độ Tối)
    await page.getByTestId("nut-doi-chu-de").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const duong of ["/tu-vi", "/blog"]) {
      await moTrangOnDinh(page, duong);
      await expect(page.locator(".star-field-hero"), duong).toHaveCount(0);
    }
  });
});

test.describe("UI-V2 Dữ liệu Engine sống trên các bộ môn chính", () => {
  test("/tu-vi, /bat-tu, /than-so, /hom-nay, /phong-thuy, /co-van, /en hiển thị kết quả thật từ engine (không 500)", async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await napHoSo(page);
    const api5xx: string[] = [];
    page.on("response", (res) => {
      if (res.url().includes("/api/") && res.status() >= 500) api5xx.push(`${res.status()} ${res.url()}`);
    });

    // Tử Vi sống (iztro + Gương soi + Radar 6 mảng + Dải 12 tháng)
    await moTrangOnDinh(page, "/tu-vi");
    const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
    await expect(laSo).toBeVisible({ timeout: 30_000 });
    await expect(laSo).toContainText("Thổ Ngũ Cục");
    await expect(page.getByTestId("bieu-do-radar-6-mang")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("bieu-do-nhip-12-thang")).toBeVisible({ timeout: 20_000 });

    // Thần số + Biểu đồ ngày sinh SVG (3×3 mũi tên)
    await page.addInitScript(() => localStorage.setItem("hbt.thanso_phai", "pitago"));
    await moTrangOnDinh(page, "/than-so");
    await expect(page.getByTestId("ten-chinh")).toContainText("Nguyễn Đức Luân");
    await page.getByRole("tab", { name: "Biểu đồ ngày sinh" }).click();
    await expect(page.getByTestId("bieu-do")).toBeVisible();
    await expect(page.getByTestId("bieu-do").locator("svg").first()).toBeVisible();

    // Bát tự, Hôm nay, Phong thuỷ, Cố vấn, English
    await moTrangOnDinh(page, "/bat-tu");
    await expect(page.locator("main")).toContainText(/Canh Ngọ|Tân Tỵ|Nhật chủ/i, { timeout: 20_000 });
    for (const duong of ["/hom-nay", "/phong-thuy", "/co-van", "/en"]) {
      await moTrangOnDinh(page, duong);
      await expect(page.getByRole("heading", { level: 1 }).first(), duong).toBeVisible();
    }

    expect(api5xx, `Lỗi API 5xx:\n${api5xx.join("\n")}`).toEqual([]);
  });
});

test.describe("UI-V2 12 tuyến chính: 0 tràn ngang, 0 pageerror, 0 CSP ở cả Sáng & Tối, Desktop & Mobile", () => {
  const cauHinh = [
    { ten: "Desktop 1440×900 · Light", width: 1440, height: 900, scheme: "light" as const },
    { ten: "Desktop 1440×900 · Dark", width: 1440, height: 900, scheme: "dark" as const },
    { ten: "Mobile 390×844 · Light", width: 390, height: 844, scheme: "light" as const },
    { ten: "Mobile 390×844 · Dark", width: 390, height: 844, scheme: "dark" as const },
  ];

  for (const ch of cauHinh) {
    test(`${ch.ten}: 12 trang không tràn ngang, không lỗi JS / CSP`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width: ch.width, height: ch.height });
      await page.emulateMedia({ colorScheme: ch.scheme });
      const { pageErrors, cspViolations } = theoDoiLoi(page);

      const tranNgang: string[] = [];
      for (const duong of CAC_TRANG_CHINH) {
        await moTrangOnDinh(page, duong);
        await expect(page.locator("html"), duong).toHaveAttribute("data-theme", ch.scheme);
        const doRong = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (doRong.scrollWidth > doRong.innerWidth) {
          tranNgang.push(`${duong}: scrollWidth=${doRong.scrollWidth} > innerWidth=${doRong.innerWidth}`);
        }
      }

      expect(tranNgang, `Tràn ngang ở ${ch.ten}:\n${tranNgang.join("\n")}`).toEqual([]);
      expect(pageErrors, `Page errors ở ${ch.ten}:\n${pageErrors.join("\n")}`).toEqual([]);
      expect(cspViolations, `CSP violations ở ${ch.ten}:\n${cspViolations.join("\n")}`).toEqual([]);
    });
  }
});

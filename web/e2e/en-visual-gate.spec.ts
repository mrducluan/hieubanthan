// EN-ALL CI Visual DOM & Flag Switcher Gate — kiểm các bất biến giao diện EN/VI sau mỗi lần build:
// 1. Không tràn ngang (scrollWidth <= innerWidth) trên cả Desktop 1280px và Mobile 390px.
// 2. Không lọt chữ/thuộc tính có dấu tiếng Việt trên các trang EN trụ cột.
// 3. Nút đổi ngôn ngữ luôn dùng icon SVG lá cờ (visibleText === ""), không hiện chữ "Tiếng Việt" / "EN".
// 4. Thanh tab đáy màn hình 390px hiển thị trọn vẹn từng nhãn EN (không bị cắt "...").
// 5. Khối SoSanhChatbot hiển thị đủ 8 hàng so sánh sau khi cuộn vào khung nhìn.
import { test, expect, type Page } from "@playwright/test";

const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

const EN_CORE_ROUTES = [
  "/en",
  "/en/bazi",
  "/en/compatibility",
  "/en/advisor",
  "/en/lunar-calendar",
  "/en/i-ching/hexagrams",
  "/en/glossary",
];

async function kiemBatBien(page: Page, { kiemViet = true } = {}) {
  return page.evaluate(({ viPat, checkVi }) => {
    const re = new RegExp(viPat, "i");
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    const textLeaks = checkVi
      ? (document.body.innerText || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
          .filter((s) => re.test(s))
      : [];
    const attrLeaks: string[] = [];
    if (checkVi) {
      for (const el of document.querySelectorAll("[aria-label],[title],[placeholder],[alt]")) {
        for (const a of ["aria-label", "title", "placeholder", "alt"]) {
          const v = el.getAttribute(a) || "";
          if (v && re.test(v) && !v.includes("Tiếng Việt") && !v.includes("Chuyển sang tiếng Anh")) {
            attrLeaks.push(`${a}=${v.slice(0, 60)}`);
          }
        }
      }
    }
    const switchers = Array.from(
      document.querySelectorAll('[data-testid="doi-tieng-viet"],[data-testid="doi-tieng-anh"]'),
    ).map((el) => {
      const visibleText = Array.from(el.querySelectorAll("*"))
        .filter((n) => !n.closest(".sr-only") && n.tagName !== "svg" && !n.closest("svg"))
        .map((n) => (n.textContent || "").trim())
        .filter(Boolean)
        .join(" ");
      return {
        id: el.getAttribute("data-testid"),
        hasSvg: Boolean(el.querySelector("svg")),
        visibleText,
      };
    });
    return { overflow, textLeaks: textLeaks.slice(0, 8), attrLeaks: attrLeaks.slice(0, 8), switchers };
  }, { viPat: VIET.source, checkVi: kiemViet });
}

test.describe("EN/VI visual DOM & flag switcher gate", () => {
  test("Desktop 1280px: nút cờ VI↔EN không lộ chữ, không tràn ngang, 0 dấu Việt, SoSanhChatbot đủ 8 hàng", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 800 });

    // Site VI phải có cờ Mỹ (SVG, không chữ "EN")
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const vi = await kiemBatBien(page, { kiemViet: false });
    expect(vi.overflow, "/ overflow").toBeLessThanOrEqual(0);
    expect(vi.switchers.length, "/ switchers").toBeGreaterThanOrEqual(2);
    for (const sw of vi.switchers) {
      expect(sw.id).toBe("doi-tieng-anh");
      expect(sw.hasSvg).toBe(true);
      expect(sw.visibleText).toBe("");
    }

    // Các trang trụ cột EN
    for (const duong of EN_CORE_ROUTES) {
      const r = await page.goto(duong, { waitUntil: "domcontentloaded" });
      expect(r?.status(), duong).toBe(200);
      if (duong === "/en") {
        const cmp = page.getByTestId("so-sanh-chatbot");
        await cmp.scrollIntoViewIfNeeded();
        await expect(cmp.locator("tbody tr")).toHaveCount(8);
      }
      const res = await kiemBatBien(page, { kiemViet: true });
      expect(res.overflow, `${duong} overflow`).toBeLessThanOrEqual(0);
      expect(res.textLeaks, `${duong} VI text`).toEqual([]);
      expect(res.attrLeaks, `${duong} VI attrs`).toEqual([]);
      expect(res.switchers.length, `${duong} switchers`).toBeGreaterThanOrEqual(2);
      for (const sw of res.switchers) {
        expect(sw.id, duong).toBe("doi-tieng-viet");
        expect(sw.hasSvg, duong).toBe(true);
        expect(sw.visibleText, duong).toBe("");
      }
    }
  });

  test("Mobile 390px: 5 tab đáy màn hình EN hiển thị trọn chữ (Match/Systems), không cắt '...' và không tràn ngang", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const res = await kiemBatBien(page, { kiemViet: true });
    expect(res.overflow).toBeLessThanOrEqual(0);
    expect(res.textLeaks).toEqual([]);
    const tabs = await page.locator("[data-thanh-duoi] li span").evaluateAll((els) =>
      els.map((el) => ({
        text: (el.textContent || "").trim(),
        truncated: el.scrollWidth > el.clientWidth + 1,
      })),
    );
    expect(tabs.length).toBeGreaterThanOrEqual(4);
    expect(tabs.map((t) => t.text)).toContain("Match");
    expect(tabs.map((t) => t.text)).toContain("Metaphysics");
    for (const t of tabs) {
      expect(t.truncated, `Tab "${t.text}" truncated at 390px`).toBe(false);
    }
  });

  test("Giao diện 3 chế độ Tối / Sáng (Warm Parchment) / Theo máy đồng bộ VI ↔ EN và lưu qua tải lại", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    // Mặc định = dark
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "dark");

    // Bấm nút đầu trang → light (Warm Parchment #f9f5ec)
    await page.getByTestId("doi-giao-dien").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "light");
    const bgLight = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgLight).toBe("rgb(249, 245, 236)");

    // Đổi sang site VI giữ nguyên Light Mode (không mất chế độ đã chọn)
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "light");

    // Bấm nút đầu trang lần nữa → system (theo màu hệ điều hành)
    await page.getByTestId("doi-giao-dien").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "system");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // Chọn thẳng Dark từ thanh 3 nấc chân trang
    await page.getByTestId("chon-giao-dien-dark").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme-mode", "dark");
  });
});

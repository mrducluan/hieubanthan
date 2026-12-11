// EN-ALL — bất biến giao diện của các trang /en trụ cột sau mỗi lần build:
// 1. Không tràn ngang (scrollWidth <= innerWidth) ở 1280px và 390px.
// 2. Không lọt chữ / thuộc tính có dấu tiếng Việt (trừ nút đổi ngôn ngữ, cố ý ghi "Tiếng Việt").
// 3. Thanh tab đáy 390px hiện trọn từng nhãn tiếng Anh (không bị cắt "…").
// Giao diện Sáng / Tối là của UI-V2 (ChuDe.tsx) — kiểm ở e2e/ui-v2-cua.spec.ts, không kiểm lại ở đây.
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
  "/en/blog",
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
          .filter((s) => re.test(s) && s !== "Tiếng Việt")   // nút đổi ngôn ngữ cố ý ghi tên tiếng Việt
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
    return { overflow, textLeaks: textLeaks.slice(0, 8), attrLeaks: attrLeaks.slice(0, 8) };
  }, { viPat: VIET.source, checkVi: kiemViet });
}

test.describe("bất biến giao diện các trang /en trụ cột", () => {
  test("Máy tính 1280px: 200, không tràn ngang, không chữ Việt", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const duong of EN_CORE_ROUTES) {
      const r = await page.goto(duong, { waitUntil: "domcontentloaded" });
      expect(r?.status(), duong).toBe(200);
      const res = await kiemBatBien(page, { kiemViet: true });
      expect(res.overflow, `${duong} overflow`).toBeLessThanOrEqual(0);
      expect(res.textLeaks, `${duong} VI text`).toEqual([]);
      expect(res.attrLeaks, `${duong} VI attrs`).toEqual([]);
    }
  });

  test("Điện thoại 390px: tab đáy tiếng Anh hiện trọn chữ, không tràn ngang", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const res = await kiemBatBien(page, { kiemViet: true });
    expect(res.overflow).toBeLessThanOrEqual(0);
    expect(res.textLeaks).toEqual([]);
    const tabs = await page.locator("[data-thanh-duoi] li a").evaluateAll((els) =>
      els.map((el) => ({
        text: (el.textContent || "").trim(),
        truncated: el.scrollWidth > el.clientWidth + 1,
      })),
    );
    expect(tabs.length).toBeGreaterThanOrEqual(4);
    for (const t of tabs) {
      expect(t.truncated, `Tab "${t.text}" truncated at 390px`).toBe(false);
    }
  });
});

// Hàm dùng chung cho test của ba bản 繁體 · 简体 · 한국어 (ban-khung, chia-se-ban).
import type { Page } from "@playwright/test";

/** Chữ Latin được phép: tên site, tên ngôn ngữ, tên công cụ đo lường, pháp nhân, email. */
export const CHO_PHEP = /All rights reserved|Hieuban|hieuban\.com|Hieu Ban Co Ltd|contact@\S+|Tiếng Việt|English|Google Analytics|PostHog|Cookie|LinkedIn|\bAI\b|\bVI\b|\bEN\b|Facebook|YouTube|TikTok|Zalo|Instagram|Threads|WhatsApp|\bLINE\b|\bQR\b|\bPDF\b|\bUTC\b|Befrienders|SOS|findahelpline\.com|\dcm|\bGPS\b|Google Maps|Chrome|Safari|\bTab\b|\bShift\b|\bDelete\b|GeoNames|CC BY 4\.0/g;
export async function chuLa(page: Page): Promise<string[]> {
  const s = await page.evaluate(() => {
    const ds: string[] = [document.title];
    for (const e of document.querySelectorAll("body *")) {
      if (e.closest("script,style,noscript,[lang=en],[lang=vi],optgroup,[data-nextjs-toast]")) continue;
      for (const a of ["aria-label", "title", "alt", "placeholder"]) {
        // Tên quốc tế của lá bài trong ngoặc ở alt ảnh ("權杖七 (Seven of Wands)") là chủ ý, như bản Việt — chỉ bỏ đúng phần ngoặc ấy.
        const v = a === "alt" && e.closest("[data-mat-truoc]") ? e.getAttribute(a)?.replace(/ \([A-Z][A-Za-z ]+\)/, "") : e.getAttribute(a);
        if (v) ds.push(v);
      }
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent?.trim()) ds.push(n.textContent.trim());
    }
    return ds;
  });
  return [...new Set(s.map((x) => x.replace(CHO_PHEP, "").replace(/\/[a-z\/-]+/g, "")).filter((x) => /[A-Za-zÀ-ỹĐđ]{2,}|\{[a-z_]+\}/.test(x)))];
}
export const tran = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
export async function gui(page: Page, nu: string) {
  const f = page.getByTestId("form-ban"), s = f.locator("select");
  await f.locator("input[inputmode=numeric]").fill("1992");
  await s.nth(0).selectOption("9"); await s.nth(1).selectOption("14"); await s.nth(2).selectOption("8"); await s.nth(3).selectOption("20");
  await f.locator("label").filter({ hasText: nu }).click();
  await f.locator("button[type=submit]").click();
}

// DOI — "Lá nào làm đổi câu trả lời?": khối nằm sau chương Câu trả lời; bấm "ngoài đời đã khác" → kết luận đổi đúng như câu đã nói; vi + en.
import { test, expect, type Page } from "@playwright/test";

const l = (...m: string[]) => m.map((x) => ({ id: x.replace(/-$/, ""), nguoc: x.endsWith("-") }));
const luu = (cau: string) => [{ id: "a1", luc: "2026-12-20T09:00:00Z", trai_bai: "ba_la_loi_khuyen", la: l("dai_16-", "kiem_2", "coc_5-"), cau, chu_de: "cong_viec", tom_tat: "x" }];
const mo = async (page: Page, duong: string, cau: string) => {
  await page.addInitScript((d) => localStorage.setItem("hbt.tarot.v1", JSON.stringify(d)), luu(cau));
  await page.goto(duong);
  await page.getByTestId("nut-xem-lai").first().click();
  return page.getByTestId("la-lam-doi");
};

test("bấm lá làm đổi → kết luận đổi; bấm lại → về như cũ; không gọi mạng thêm; 390px không tràn", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const k = await mo(page, "/tarot", "Tôi có nên đổi việc không?");
  await expect(k).toBeVisible({ timeout: 20_000 });
  const goi: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/tarot/")) goi.push(r.url()); });
  const la = k.locator('[data-testid="doi-la"][data-doi="1"]').first();
  const dich = (await la.innerText()).match(/thành “(.+?)”/)![1]!;
  await expect(k.getByTestId("doi-ket-qua")).toHaveCount(0);
  await la.getByTestId("doi-nut").click();
  await expect(la.getByTestId("doi-ket-qua")).toContainText(`như “${dich}”`);
  await expect(la.getByTestId("doi-ket-qua")).toBeInViewport();
  await la.getByTestId("doi-nut").click();
  await expect(k.getByTestId("doi-ket-qua")).toHaveCount(0);
  expect(goi).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("câu không có kết luận có / không thì không có khối", async ({ page }) => {
  const k = await mo(page, "/tarot", "Người ấy có đang giấu tôi điều gì không?");
  await expect(page.getByTestId("bao-cao-tarot")).toBeVisible({ timeout: 20_000 });
  await expect(k).toHaveCount(0);
});

test("bản Anh không lẫn chữ Việt", async ({ page }) => {
  const k = await mo(page, "/en/tarot", "Should I change jobs?");
  await expect(k).toContainText("Which card could change the answer?", { timeout: 20_000 });
  await k.getByTestId("doi-nut").first().click();
  expect(await k.innerText()).not.toMatch(/[ăâđêôơưạảấầậắằặẹẻếềệịọỏốồộớờợụủứừựỳỵ]/i);
});

// KM-KV — Kỳ Môn: hướng trống (Không Vong) của giờ + giờ «Bàn đứng yên» sách ghi hợp việc Thu hồi.
// Web chỉ vẽ trường engine trả (`khong_vong`, `gio.hop_sach`, `viec.gio_sach`).
import { expect, test } from "@playwright/test";

test("KM-KV: mỗi giờ có 1–2 hướng trống — khối giải thích, nhãn ở chi tiết hướng, dấu ◌ trên bảng hướng × giờ", async ({ page }) => {
  await page.goto("/ky-mon");
  const kv = page.getByTestId("km-khong-vong");
  await expect(kv).toContainText("đang «trống»", { timeout: 20_000 });
  await kv.locator("summary").click();
  await expect(kv).toContainText("空亡為孤對衝為虛");
  const luoi = page.getByTestId("km-luoi");
  const rows = luoi.locator("tbody tr");
  for (let i = 0; i < 13; i++) {
    const n = await rows.nth(i).locator('button[data-trong="1"]').count();
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(2);
  }
  // Bấm một ô trống → chi tiết hướng ấy có nhãn "Hướng trống của giờ này"; mức của ô không bị đổi vì trống.
  const o = rows.nth(4).locator('button[data-trong="1"]').first();
  const muc = await o.getAttribute("data-muc");
  await o.click();
  await expect(page.getByTestId("km-huong-trong")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("km-chi-tiet")).toContainText({ thuan: "Thuận", binh: "Bình thường", cham: "Nên chậm" }[muc!]!.slice(0, 4));
});

test("KM-KV: API — việc Thu hồi có danh sách giờ đứng yên riêng, không trộn vào giờ thuận", async ({ request }) => {
  let co = 0;
  for (let i = 1; i <= 10; i++) {
    const r = await request.post("/api/ky-mon/ngay", { data: { ngay: `2027-01-${String(i).padStart(2, "0")}`, viec: "thu_no" } });
    expect(r.ok()).toBeTruthy();
    const v = (await r.json()).viec;
    const tot = new Set(v.gio_tot.map((g: { luc: string }) => g.luc));
    for (const g of v.gio_sach) { expect(tot.has(g.luc)).toBeFalsy(); expect(g.loi).toContain("Bàn đứng yên"); }
    co += v.gio_sach.length;
  }
  expect(co).toBeGreaterThan(0);
});

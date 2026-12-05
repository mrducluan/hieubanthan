// HARNESS đợt 2 — ẢNH CHỤP các trang chính làm artifact CI (docs/harness/HARNESS.md). Không so ảnh (ảnh lệch được giữa
// máy, phông, giờ): mục đích là để NGƯỜI SOÁT (skill soat-pr, chủ dự án) nhìn thật mỗi PR thay vì tin chữ "đã sửa giao diện".
// Mỗi trang trong e2e/trang-chinh.ts chụp từ đầu trang (tới ~6 màn hình) ở 390px (điện thoại) và 1280px (máy tính), JPEG nhẹ, kèm index.html
// xếp hai cột để mở một lần xem hết. Thư mục ra: web/anh-chup/ (CI tải lên artifact "anh-chup-trang", không vào git).
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { TRANG } from "./trang-chinh";

const RA = path.join(__dirname, "..", "anh-chup");
const RONG = [390, 1280] as const;
// Trang thư viện dài tới 30.000px (/chi-tay ở 390px): chụp tới ~6 màn hình đầu — đủ cho phần người soát cần nhìn, ảnh nhẹ.
const CAO_TOI_DA = { 390: 5_000, 1280: 5_400 } as const;
const DA_CHAY = new Set<number>();
const ten = (duong: string) => (duong === "/" ? "trang-chu" : duong.slice(1).replace(/\//g, "__"));

test.beforeAll(() => {
  fs.rmSync(RA, { recursive: true, force: true });
  for (const r of RONG) fs.mkdirSync(path.join(RA, String(r)), { recursive: true });
});

for (const rong of RONG) {
  test(`ảnh chụp các trang chính ${rong}px`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.setViewportSize({ width: rong, height: rong < 600 ? 844 : 900 });
    for (const duong of TRANG) {
      await page.goto(duong, { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
      const tep = path.join(RA, String(rong), `${ten(duong)}.jpg`);
      const cao = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.screenshot({
        path: tep, fullPage: true, type: "jpeg", quality: 60, animations: "disabled",
        // Ảnh dài vẽ thanh tab dưới (cố định đáy màn hình) đè vào giữa trang → người soát tưởng chồng chéo. Ẩn đi;
        // thanh ấy vẫn được cửa bố cục / vùng chạm kiểm ở màn hình thật.
        style: "[data-thanh-duoi]{display:none!important}",
        clip: { x: 0, y: 0, width: rong, height: Math.min(cao, CAO_TOI_DA[rong]) },
      });
      expect(fs.statSync(tep).size, `ảnh ${duong} ${rong}px rỗng`).toBeGreaterThan(5_000);
    }
    DA_CHAY.add(rong);
  });
}

test.afterAll(() => {
  const dong = TRANG.map((d) => `<tr><th>${d}</th>${RONG.map((r) =>
    `<td><a href="${r}/${ten(d)}.jpg"><img loading="lazy" src="${r}/${ten(d)}.jpg" alt="${d} ${r}px"></a></td>`).join("")}</tr>`).join("\n");
  fs.writeFileSync(path.join(RA, "index.html"), `<!doctype html><meta charset="utf-8"><title>Ảnh chụp trang</title>
<style>body{font:14px system-ui;margin:16px}th{text-align:left;vertical-align:top;padding:8px}td{vertical-align:top;padding:8px}
td:first-of-type img{width:260px}td:last-of-type img{width:520px}img{border:1px solid #ccc}</style>
<p>Ảnh chụp từ đầu trang (tối đa ~6 màn hình), trạng thái ban đầu (không hồ sơ), ẩn thanh tab dưới của điện thoại (thanh cố định đáy màn hình sẽ bị vẽ đè giữa ảnh dài). Cột 1: 390px, cột 2: 1280px. Bấm ảnh để xem cỡ thật.</p>
<table><tr><th>Trang</th><th>390px</th><th>1280px</th></tr>
${dong}
</table>`);
  // Người soát dựa vào bộ ảnh đủ: thiếu tấm nào là lỗi của cửa, không phải chuyện nhỏ.
  for (const r of DA_CHAY) {
    const so = fs.readdirSync(path.join(RA, String(r))).filter((f) => f.endsWith(".jpg")).length;
    if (so !== TRANG.length) throw new Error(`ảnh chụp ${r}px thiếu: ${so}/${TRANG.length}`);
  }
});

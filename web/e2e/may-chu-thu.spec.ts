// Cửa harness (2026-12-09): máy chủ web của e2e phải giữ kết nối rảnh lâu hơn cả lượt chạy.
// Playwright dùng MỘT http.Agent keep-alive cho mọi page.request; `next start` mặc định đóng kết nối rảnh sau 5 giây —
// máy chủ bận đúng lúc qua mốc đó thì yêu cầu kế tiếp gửi lên socket sắp đóng → "read ECONNRESET" (docs/harness/LOI-LOT.md).
// Chỉ bản build (CI) chỉnh được thời hạn (`next start --keepAliveTimeout`); `next dev` không có cờ này.
import { expect, test } from "@playwright/test";

const BAN_BUILD = Boolean(process.env.CI) || process.env.E2E_PROD === "1";

test("máy chủ e2e giữ kết nối rảnh ≥ 1 giờ (chống ECONNRESET của page.request)", async ({ page }) => {
  const r = await page.request.get("/robots.txt");
  expect(r.status()).toBe(200);
  const giay = Number(/timeout=(\d+)/.exec(r.headers()["keep-alive"] ?? "")?.[1] ?? 0);
  if (!BAN_BUILD) {
    test.info().annotations.push({ type: "bo-qua", description: "next dev không chỉnh được thời hạn keep-alive" });
    return;
  }
  expect(giay, "thêm GIU_KET_NOI vào lệnh `next start` của cấu hình Playwright").toBeGreaterThanOrEqual(3600);
});

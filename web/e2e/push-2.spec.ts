// PUSH-2 — thông báo "giàu" + app tự cập nhật. Chạy public/sw.js THẬT: gói máy chủ có ảnh → showNotification nhận đủ ảnh
// banner (chỉ /og/thong-bao), badge, rung, tiếng mặc định; trang đang mở hiện thẻ trong app. Route ảnh, phiên bản, gửi thử.
import { test, expect } from "@playwright/test";

test("ảnh banner thông báo: PNG 1024×512 cho mọi loại; tham số lạ không làm hỏng ảnh", async ({ request }) => {
  for (const q of ["loai=ngay&so=7&d=2026-12-03", "loai=tuan&d=2026-12-07", "loai=thu", "loai=<x>&so=999&d=abc"]) {
    const r = await request.get(`/og/thong-bao?${q}`);
    expect(r.status(), q).toBe(200);
    expect(r.headers()["content-type"]).toContain("image/png");
    const b = await r.body();
    expect(b.readUInt32BE(16)).toBe(1024);   // chiều rộng trong khối IHDR
    expect(b.readUInt32BE(20)).toBe(512);
  }
  const badge = await request.get("/bieu-tuong/badge");
  expect(badge.status()).toBe(200);
  expect((await badge.body()).readUInt32BE(16)).toBe(96);
});

test("/api/phien-ban: mã bản build, không cache; /sw.js không cache; gửi thử cần đăng nhập", async ({ request }) => {
  const r = await request.get("/api/phien-ban");
  expect(r.status()).toBe(200);
  expect(r.headers()["cache-control"]).toContain("no-store");
  expect(typeof (await r.json()).ban).toBe("string");
  const sw = await request.get("/sw.js");
  expect(sw.headers()["cache-control"]).toContain("no-cache");
  const t = await sw.text();
  expect(t).toContain("PHIEN_BAN_SW");
  expect(t).toContain('badge: "/bieu-tuong/badge"');
  const thu = await request.post("/api/push/thu");
  expect([401, 503]).toContain(thu.status());   // chưa đăng nhập (hoặc máy chủ chưa đặt khoá VAPID)
});

test("sw.js thật: gói có ảnh → thông báo đủ ảnh banner + badge + rung + tiếng; ảnh ngoài site bị bỏ; trang mở hiện thẻ trong app", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["notifications"], { origin: baseURL });
  await page.goto("/hom-nay");
  await page.evaluate(async () => { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; });
  const sw = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
  await sw.evaluate(() => {
    const g = self as unknown as { __tb: unknown[]; registration: { showNotification: (t: string, o: unknown) => Promise<void> } };
    g.__tb = [];
    g.registration.showNotification = async (title, o) => { g.__tb.push({ title, ...(o as object) }); };
  });
  const day = (goi: unknown) => sw.evaluate((chu) => {
    const SuKien = (self as unknown as { PushEvent: new (l: string, i: { data: string }) => Event }).PushEvent;
    self.dispatchEvent(new SuKien("push", { data: chu }));
  }, JSON.stringify(goi));
  const ds = () => sw.evaluate(() => (self as unknown as { __tb: Record<string, unknown>[] }).__tb);
  await page.reload();   // trang được sw điều khiển → nhận postMessage
  const the = page.getByTestId("thong-bao-trong-app");
  // Đẩy lại tới khi trang đã gắn bộ nghe (hydrate xong) — cùng tag nên trên máy thật vẫn chỉ một thông báo.
  await expect(async () => {
    await day({ title: "Sáng nay của bạn · Ngày cá nhân 7", body: "Câu tự soi", url: "/hom-nay#the-hom-nay", tag: "nhac-x",
      loai: "ngay", image: "/og/thong-bao?loai=ngay&d=2026-12-03&so=7" });
    await expect(the).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  const n = (await ds())[0]!;
  expect(n).toMatchObject({ title: "Sáng nay của bạn · Ngày cá nhân 7", image: "/og/thong-bao?loai=ngay&d=2026-12-03&so=7",
    badge: "/bieu-tuong/badge", icon: "/bieu-tuong/192", silent: false, renotify: true, vibrate: [90, 50, 90] });
  // Thẻ trong trang (trang đang mở nhận push_toi)
  await expect(the).toContainText("Ngày cá nhân 7");
  await expect(the.locator("img")).toHaveAttribute("src", "/og/thong-bao?loai=ngay&d=2026-12-03&so=7");
  // Ảnh ngoài site → bị bỏ, thông báo vẫn hiện
  const truoc = (await ds()).length;
  await day({ title: "X", body: "y", url: "/", tag: "nhac-y", image: "https://evil.example/a.png" });
  await expect.poll(async () => (await ds()).length).toBe(truoc + 1);
  expect((await ds())[truoc]!.image).toBeUndefined();
  await expect(the).toContainText("X");
  await expect(the.locator("img")).toHaveCount(0);
});

test("app tự cập nhật: máy chủ có bản mới → dải 'Đã có bản mới' khi trang hiện lại; bấm Cập nhật thì tải lại", async ({ page }) => {
  await page.route("**/api/phien-ban", (r) => r.fulfill({ json: { ban: "ban-moi-hon" } }));
  await page.goto("/");
  const dai = page.getByTestId("co-ban-moi");
  // máy dev (NEXT_PUBLIC_BAN_BUILD bắt đầu bằng "may-") vẫn so được với bản giả. Phát lại tới khi khối đã gắn (hydrate xong).
  await expect(async () => {
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(dai).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  await Promise.all([page.waitForEvent("load"), dai.getByRole("button", { name: "Cập nhật" }).click()]);
});

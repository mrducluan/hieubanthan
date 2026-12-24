// NHIP-1 — thẻ "Chào lại" có con số hôm nay + chia sẻ thẻ ngày có ảnh + "Xem hợp với ai" (→ /hop-doi); /ban-than có "Nhịp của bạn".
import { test, expect } from "@playwright/test";
import { napHoSo } from "./_hoso";

const SINH = { ngay: 17, thang: 5, nam: 1990 };

test("trang chủ (đã có hồ sơ): con số hôm nay khớp engine, câu tự soi, \"Xem hợp với ai\" mở form hợp đôi", async ({ page, request }) => {
  await napHoSo(page);
  await page.goto("/");
  const api = await (await request.post("/api/thanso/nhip", { data: SINH })).json();
  const nhip = page.getByTestId("nhip-hom-nay");
  await expect(nhip).toContainText(`Ngày cá nhân ${api.ngay_ca_nhan.so}`);
  await expect(nhip).toContainText(api.ngay_ca_nhan.tu_soi);
  await page.getByTestId("xem-hop-voi-ai").click();
  await expect(page).toHaveURL(/\/hop-doi$/);
  await expect(page.getByLabel("Ngày sinh người ấy", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạo link mời", exact: true })).toBeVisible(); // không biết ngày sinh → vẫn gửi lời mời được
});

test("chia sẻ thẻ ngày: link /hom-nay mang tu + the, ảnh tải được, người mở link thấy lời mời + ảnh xem trước", async ({ page, request, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await napHoSo(page);
  await page.addInitScript(() => { (navigator as unknown as { share?: unknown }).share = undefined; });
  await page.goto("/");
  await page.getByTestId("chia-se-the-ngay").click();
  // HCS-1: hộp chia sẻ chung — chép lời nhắn + link.
  await page.getByTestId("hop-chia-se").getByTestId("kenh-chep").click();
  await expect(page.getByTestId("bao-chia-se")).toBeVisible();
  const chep = await page.evaluate(() => navigator.clipboard.readText());
  const url = new URL(chep.slice(chep.indexOf("http")));
  expect(url.pathname).toBe("/hom-nay");
  expect(url.searchParams.get("tu")).toMatch(/^hn\.[0-9a-f]{10}$/);
  const ma = url.searchParams.get("the")!;
  expect(ma).toBeTruthy();

  const anh = await request.get(`/og/ngay?ma=${encodeURIComponent(ma)}`);
  expect(anh.status()).toBe(200);
  expect(anh.headers()["content-type"]).toContain("image/png");
  await expect(page.getByTestId("tai-anh-the-ngay")).toBeVisible();

  const html = await (await request.get(`/hom-nay?the=${encodeURIComponent(ma)}`)).text();
  expect(html).toContain("/og/ngay?ma=");
  expect(html).toMatch(/Ngày cá nhân \d — còn bạn\?/);
  const khach = await context.browser()!.newPage();
  await khach.goto(`/hom-nay?the=${encodeURIComponent(ma)}`);
  await expect(khach.getByTestId("loi-moi-ngay")).toContainText("Ngày cá nhân");
  await khach.close();
});

test("mã thẻ ngày giả: không lời mời, ảnh mặc định, không lộ tên", async ({ request }) => {
  const gia = Buffer.from(JSON.stringify({ v: 1, t: "Kẻ giả", n: 9, d: "2026-10-14" })).toString("base64url") + ".abc";
  const html = await (await request.get(`/hom-nay?the=${gia}`)).text();
  expect(html).not.toContain("Kẻ giả");
  expect(html).not.toContain('data-testid="loi-moi-ngay"');
  expect((await request.get(`/og/ngay?ma=${gia}`)).status()).toBe(200);
});

test("Hôm nay, nhịp Tuần & tháng: Nhịp của bạn — tháng tới, năm còn N ngày, năm tới khớp engine", async ({ page, request }) => {
  await napHoSo(page);
  await page.goto("/hom-nay#tuan-thang");   // HN-GOP: nhịp tháng / năm dời từ /ban-than sang nhịp này
  const api = await (await request.post("/api/thanso/nhip", { data: SINH })).json();
  const k = page.getByTestId("nhip-ca-nhan");
  await expect(k).toBeVisible();
  await expect(k.getByTestId("con-ngay")).toHaveText(`còn ${api.nam_ca_nhan.con_ngay} ngày`);
  await expect(k).toContainText(`tháng ${api.thang_toi.thang}/${api.thang_toi.nam}`);
  await expect(k).toContainText(`năm ${api.nam_toi.nam}`);
});

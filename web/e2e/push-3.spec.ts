// PUSH-3 Ý2 — hỏi lại sau 30 ngày qua thông báo: trang chép hàng chờ (localStorage) sang IndexedDB, sw.js THẬT nối câu hỏi
// vào thông báo trỏ Hôm nay, mở thẳng khối hỏi lại (`?kc=<mã>#hoi-sau-30`), mỗi hộp chỉ nhắc qua thông báo một lần.
import { expect, test } from "@playwright/test";
import { napHoSo } from "./_hoso";

const ngayTruoc = (n: number) => new Date(Date.now() + 7 * 3600_000 - n * 86_400_000).toISOString().slice(0, 10);

test("sw.js thật: hộp bấm 'Đúng' 40 ngày trước → thông báo sáng nối câu hỏi lại + mở đúng khối; không nhắc lần hai", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["notifications"], { origin: baseURL });
  await napHoSo(page);
  const ghi = [
    { loai: "doi_song", mau: "ds.tien_bac.luu_y.can_chu_dong", phai: "nam_phai_viet", nhan: "Giữ tiền lúc vận chậm", mo_dun: "tuvi", ngay: ngayTruoc(40), da_hoi: false },
    { loai: "doi_song", mau: "ds.kinhdich.tra_loi.thuan", phai: "tang_san", nhan: "Quẻ Thái — Vợ chồng lục đục", mo_dun: "kinhdich", ngay: ngayTruoc(5), da_hoi: false, loai_hoi: "que" },
  ];
  await page.addInitScript((v) => localStorage.setItem("hbt.kc_sau.v1", v), JSON.stringify(ghi));
  await page.goto("/hom-nay");
  await expect(page.getByTestId("hoi-sau-30")).toBeVisible();
  // Trang đã chép hàng chờ sang IndexedDB (sw đọc được).
  await expect.poll(() => page.evaluate(() => new Promise<number>((ok) => {
    const r = indexedDB.open("hbt", 1);
    r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("kc_sau"); q.onsuccess = () => ok(q.result?.ds?.length ?? 0); q.onerror = () => ok(0); };
    r.onerror = () => ok(0);
  }))).toBe(2);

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
  const sang = { title: "Sáng nay của bạn", body: "Câu tự soi", url: "/hom-nay#the-hom-nay", tag: "nhac-x", loai: "ngay" };

  await day(sang);
  await expect.poll(async () => (await ds()).length).toBe(1);
  const n = (await ds())[0] as { body: string; data: { url: string } };
  expect(n.body).toContain("Câu tự soi\n40 ngày trước bạn thấy đúng: “Giữ tiền lúc vận chậm”");
  expect(n.data.url).toBe("/hom-nay?kc=ds.tien_bac.luu_y.can_chu_dong#hoi-sau-30");
  expect(n.body).not.toContain("Vợ chồng");   // quẻ mới 5 ngày: chưa tới hạn; chủ đề quẻ không bao giờ lên màn hình khoá

  // Lần thứ hai: hộp đã nhắc → không nối nữa; thông báo trỏ trang khác cũng không nối.
  await day({ ...sang, tag: "nhac-y" });
  await day({ ...sang, tag: "nhac-z", url: "/phong-thuy" });
  await expect.poll(async () => (await ds()).length).toBe(3);
  for (const x of (await ds()).slice(1) as { body: string }[]) expect(x.body).not.toContain("ngày trước");

  // Mở từ thông báo → khối hỏi lại hiện đúng hộp.
  await page.goto("/hom-nay?kc=ds.tien_bac.luu_y.can_chu_dong&tu=push#hoi-sau-30");
  await expect(page.getByTestId("hoi-sau-30")).toContainText("Giữ tiền lúc vận chậm");
});

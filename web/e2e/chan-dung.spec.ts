// CD-3 — "Chân dung tổng hợp": bạn là người thế nào, qua năm cách xem. Engine thật (e2e khởi động
// FastAPI); hồ sơ + câu trả lời khảo sát chỉ ở localStorage.
import { test, expect } from "@playwright/test";
import { napHoSo, HO_SO_MAU } from "./_hoso";

const TL = { khuon_mat: "vuong", tam_dinh: "can_doi", sac_tong: "sang_nhuan", cot_nhuc: "san_chac", tran: "cao_rong_day", long_may: "thanh_dai",
  an_duong: "rong_sang", mat_than: "dinh_sang", le_duong: "tham_quang", son_can: "nep_ngang", chuan_dau: "tron_day", canh_mui: "day_kin" };

test("chưa có giờ sinh → mời lập lá số; đủ hồ sơ → câu chân dung + bản đồ nét + bài đọc; mảng đời gập sẵn", async ({ page, request }) => {
  const html = await (await request.get("/chan-dung")).text();
  expect(html).toMatch(/<h1[^>]*>[^<]*Chân dung tổng hợp/);
  expect(html).toContain('"@type":"FAQPage"');
  await napHoSo(page, { ...HO_SO_MAU, gio: undefined, noi_sinh: undefined });
  await page.goto("/chan-dung");
  await expect(page.getByTestId("moi-lap-la-so")).toBeVisible();
  await expect(page.getByTestId("moi-lap-la-so")).toContainText("giờ sinh");

  // đủ hồ sơ, chưa khảo sát gương mặt → bốn cách xem
  await napHoSo(page);
  const [req] = await Promise.all([page.waitForRequest((r) => r.url().endsWith("/api/chan-dung") && r.method() === "POST"), page.goto("/chan-dung")]);
  expect(Object.keys(req.postDataJSON())).toEqual(expect.arrayContaining(["la_so", "ho_ten", "quy_uoc_duong_doi"]));
  const cd = page.getByTestId("chan-dung-net");
  await expect(cd).toBeVisible({ timeout: 30_000 });
  await expect(cd.getByTestId("cdn-cau")).toHaveText(/^Bạn là người .+\.$/);
  await expect(cd.getByTestId("cdn-chu-thich").locator("span")).toHaveCount(4);
  const truc = cd.locator("li[data-truc]");
  expect(await truc.count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator("#lg-tong_quan")).toContainText("Bạn là người thế nào");
  await expect(page.getByTestId("ma-tran-ba-cach")).toBeHidden();           // phần phụ: gập sẵn
  // chương chỉ có lời mời không còn chiếm chỗ
  await expect(page.locator("main")).not.toContainText("Điều bạn đã xác nhận");

  // có khảo sát trên máy → cách xem thứ năm, cột Nhân tướng có mức
  await page.evaluate((tl) => localStorage.setItem("hbt.nhan_tuong.v1", JSON.stringify({ v: 1, tra_loi: tl, luc: new Date().toISOString() })), TL);
  await page.goto("/chan-dung");
  await expect(cd).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("cd-trang-thai")).toContainText("12 nét");
  await page.getByTestId("cd-mang-doi").locator("summary").click();
  const mt = page.getByTestId("ma-tran-ba-cach");
  await expect(mt.locator("tbody tr")).toHaveCount(6);
  await expect(mt.getByTestId("mt-thieu-nhan-tuong")).toHaveCount(0);
  await expect(page.getByTestId("mt-cong_viec").getByTestId("chip-muc")).toHaveCount(3);
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/\d+\s*\/\s*100|điểm số/);
});

test("ba lớp: lời của từng cách xem hiện sẵn, không phải bấm; điện thoại không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await napHoSo(page);
  await page.goto("/chan-dung");
  await expect(page.getByTestId("chan-dung-net")).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "chan_dung", ma: "con_nguoi" } })));
  const ch = page.locator("#lg-con_nguoi");
  await expect(ch).toHaveAttribute("data-mo", "1", { timeout: 10_000 });
  await expect(ch.getByTestId("hop-lop")).toHaveCount(3);
  await expect(ch.getByTestId("hop-lop").first()).toBeVisible();
  const rong = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(rong[0]).toBeLessThanOrEqual(rong[1]!);
});

test("hub + sổ trang + sitemap + llms có /chan-dung", async ({ request }) => {
  const hub = await (await request.get("/huyen-hoc")).text();
  expect(hub).toContain('data-testid="khoi-chan-dung"');
  expect(hub).toContain('href="/chan-dung"');
  const sm = await (await request.get("/sitemap.xml")).text();
  expect(sm).toContain("/chan-dung</loc>");
  expect(await (await request.get("/llms.txt")).text()).toContain("/chan-dung");
});

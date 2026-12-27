// NLTV — "Nhìn lại những năm đã qua" ở Tử vi: hỏi trước, lá số nói sau; tổng kết theo luật; nhớ theo người; vi + en cùng khối.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo } from "./_hoso";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
test.beforeEach(async ({ page }) => {
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: false, gia: 10 } }));
  await page.route("**/api/kiem-chung/ty-le**", (r) => r.fulfill({ json: {} }));
  await napHoSo(page);
});
async function mo(page: Page, duong: string) {
  const cho = page.waitForResponse((r) => r.url().includes("/api/tuvi/nhin-lai"), { timeout: 45_000 });
  await page.goto(duong);
  const k = page.getByTestId("nhin-lai");
  await k.scrollIntoViewIfNeeded({ timeout: 45_000 });
  const d = (await (await cho).json()) as { cau: { nam: number; muc: string }[] };
  await expect(k.getByTestId("nl-cau")).toBeVisible();
  return { k, d };
}
const NGUOC: Record<string, string> = { thuan: "can_chu_dong", can_chu_dong: "thuan", can_bang: "thuan" };
const keHet = async (k: ReturnType<Page["getByTestId"]>, muc: string[]) => { for (const m of muc) await k.getByTestId(`nl-tra-${m}`).click(); };

test("kể xong mới lộ lá số, câu trả lời khoá; tải lại vẫn nhớ; kể ngược → gợi xem lại giờ sinh; 390px không tràn", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { k, d } = await mo(page, "/tu-vi");
  await expect(k.getByTestId("nl-mo")).toHaveCount(0);
  const goi: string[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/tuvi/")) goi.push(r.url()); });
  await keHet(k, d.cau.map((c) => c.muc));                          // bấm trả lời là tự sang năm kế
  await expect(k.getByTestId("nl-dong")).toHaveCount(0);
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "khop");
  await expect(k.getByTestId("nl-diem")).toContainText(`Khớp ${d.cau.length} trên ${d.cau.length}`);
  await expect(k.getByTestId("nl-ke")).toHaveCount(0);
  expect(goi).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const cho = page.waitForResponse((r) => r.url().includes("/api/tuvi/nhin-lai"), { timeout: 45_000 });
  await page.reload();
  await k.scrollIntoViewIfNeeded({ timeout: 45_000 });
  await cho;
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "khop");
  await k.getByTestId("nl-lam-lai").click();
  await keHet(k, d.cau.map((c) => NGUOC[c.muc]!));
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toHaveAttribute("data-ma", "lech");
  await k.getByTestId("nl-dinh-gio").click();
  await expect(page.locator("#noi-dung-dinh-gio")).toBeVisible();
});

test("bản Anh: cùng năm, cùng mức với bản Việt, không lẫn chữ Việt ở cả hai chặng", async ({ page }) => {
  const { d: vi } = await mo(page, "/tu-vi");
  const { k, d: en } = await mo(page, "/en/zi-wei-dou-shu");
  expect(en.cau.map((c) => [c.nam, c.muc])).toEqual(vi.cau.map((c) => [c.nam, c.muc]));
  expect(await k.innerText()).not.toMatch(VIET);
  await keHet(k, en.cau.map((c) => c.muc));
  await k.getByTestId("nl-mo").click();
  await expect(k.getByTestId("nl-tong")).toContainText("Chart:");
  expect(await k.innerText()).not.toMatch(VIET);
});

/** Giả đang thu Sao + có ưu đãi: báo cáo THẬT của engine cắt như máy chủ (ba chương đầu mở). `hong`: đang giả lỗi tải. */
async function khoaSao(page: Page, hong: () => boolean = () => false) {
  const ud = { ten: "Ưu đãi nạp", ma: "mb2611", gia: 69, gia_goc: 99, giam_pt: 30, tiet_kiem: 30, het_luc: new Date(Date.now() + 3 * 86400_000).toISOString(), con_suat: 27, tong_suat: 39 };
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: true, gia: 69, uu_dai: ud } }));
  await page.route("**/api/tuvi/luan-giai", async (r) => {
    if (hong()) return r.fulfill({ status: 503, json: { error: "Máy tính đang bận." } });
    const j = await (await r.fetch()).json();
    const chuong = j.chuong.map((c: Record<string, unknown>, i: number) => i < 3 ? c : { ma: c.ma, tieu_de: c.tieu_de, khoa: true, moi_xem: c.moi_xem });
    await r.fulfill({ json: { ...j, chuong, cot_loi: [], thoi_gian_bieu: undefined, nam_cua_ban: undefined, so_khoa: chuong.length - 3,
      luu_y_mang: [], phi: { sao: 69, ly_do: "xem_truoc", khoa: true, dang_nhap: false, so_du: null, thuong_chao_mung: 10, uu_dai: ud } } });
  });
}
/** Mép trên của thẻ khoá "Mười năm tới" nằm trong nửa trên màn hình và không chui dưới thanh dính. */
async function dungOTheMuoiNam(page: Page) {
  const the = page.locator("li#lg-van_han");
  await expect.poll(async () => {
    const a = await the.evaluate((e) => {
      const r = e.getBoundingClientRect(), tren = document.elementFromPoint(r.left + r.width / 2, r.top + 30);
      // NEO-2: cả mép trên của thẻ phải ló ra dưới thanh thấp nhất đang dính (trước: thanh môn hiện lại giữa lúc cuộn thì che mất)
      const day = Math.max(...[...document.querySelectorAll<HTMLElement>("[data-thanh-dau], [data-thanh-mang][data-an='0'], [data-muc-luc-dinh='1']")]
        .filter((x) => getComputedStyle(x).visibility !== "hidden").map((x) => x.getBoundingClientRect().bottom));
      return { top: r.top, day, thay: Boolean(tren && e.contains(tren)), h: innerHeight };
    });
    return a.top >= a.day && a.top < a.h / 2 && a.thay;
  }, { timeout: 15_000 }).toBe(true);
}

for (const rong of [390, 1280]) test(`đang khoá Sao, ${rong}px: thẻ ưu đãi không đè lên khối; "Đọc mười năm tới" dừng đúng thẻ chương ấy`, async ({ page }) => {
  await page.setViewportSize({ width: rong, height: 844 });
  await khoaSao(page);
  const { k, d } = await mo(page, "/tu-vi");
  await expect(page.getByTestId("lg-phan-khoa")).toBeAttached({ timeout: 60_000 });
  // còn ở phần bài luận / bản đồ thì thẻ ưu đãi hiện; tới khối này thì lùi đi
  const troi = page.getByTestId("ud-troi"), banDo = page.locator("#ban-do-12-cung");
  // cuộn lại mỗi lượt: khối phía trên còn tải thì đẩy trang đi sau lần cuộn đầu
  const hienOBanDo = () => expect(async () => {
    await banDo.evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect(troi).toHaveAttribute("data-hien", "1", { timeout: 1_500 });
  }).toPass({ timeout: 20_000 });
  await hienOBanDo();
  await keHet(k, d.cau.map((c) => c.muc));
  await k.getByTestId("nl-mo").click();
  await k.getByTestId("nl-diem").evaluate((e) => e.scrollIntoView({ block: "center" }));
  await expect(troi).toHaveAttribute("data-hien", "0");
  await k.getByTestId("nl-muoi-nam").click();
  await dungOTheMuoiNam(page);
  await hienOBanDo();   // chỉ lùi, không mất
});

for (const [duong, ma] of [["/bat-tu", "van_han"], ["/en/bazi", "van_han"]] as const) for (const rong of [390, 1280])
  test(`NEO-2 ${duong} ${rong}px: mở chương từ đầu trang và từ dưới lên đều không bị thanh dính che`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 844 });
    await page.goto(duong);
    const chuong = page.locator(`#lg-${ma}`);
    await expect(chuong).toBeAttached({ timeout: 60_000 });
    for (const tu of [0, 1e6]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), tu);
      await page.waitForTimeout(300);
      await page.evaluate((m) => window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "battu", ma: m } })), ma);
      await expect.poll(() => chuong.evaluate((e) => {
        const day = Math.max(...[...document.querySelectorAll<HTMLElement>("[data-thanh-dau], [data-thanh-mang][data-an='0'], [data-muc-luc-dinh='1'], [data-testid='lg-thanh-chuong'][data-hien='1'] > button")]
          .filter((x) => getComputedStyle(x).visibility !== "hidden").map((x) => x.getBoundingClientRect().bottom));
        const t = e.getBoundingClientRect().top;
        return t >= day && t < innerHeight / 2;
      }), { timeout: 15_000 }).toBe(true);
    }
  });

test("bấm \"Đọc mười năm tới\" khi bài luận tải lỗi: bài tải lại rồi tự tới đúng thẻ chương", async ({ page }) => {
  let hong = true;
  await khoaSao(page, () => hong);
  const { k, d } = await mo(page, "/tu-vi");
  await keHet(k, d.cau.map((c) => c.muc));
  await k.getByTestId("nl-mo").click();
  await expect(page.getByTestId("lg-phan-khoa")).toHaveCount(0);
  hong = false;
  await k.getByTestId("nl-muoi-nam").click();
  await expect(page.getByTestId("lg-phan-khoa")).toBeAttached({ timeout: 60_000 });
  await dungOTheMuoiNam(page);
});

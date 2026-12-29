// CS-BAN — nút chia sẻ của ba bản 한국어 · 繁體 · 简体: thẻ VẼ TẠI MÁY (không gọi máy chủ), kênh theo thị trường, lời nhắn của bản,
// link trỏ về chính trang công cụ kèm ?tu=tm.<mã>. Ảnh thẻ không mang ngày sinh (thẻ chỉ nhận dữ kiện trang đã hiện).
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import { chuLa, gui, tran } from "./_ban";
import { ngatDong } from "../lib/the-may";
import { thuTuKenh, urlLine, urlWhatsApp, urlX } from "../lib/kenh-chia-se";

const BAN = [
  { goc: "/ko", nu: "여자", dau: "kenh-kakao", bt: "/saju", tv: "/jamidusu", ts: "/subihak", kd: "/juyeok", ct: "/jeomseongsul", ten: "김민지", latinh: "KIM MINJI", noi: "서울", cau: "올해 안에 회사를 옮겨도 괜찮을까요?" },
  { goc: "/zh-hant", nu: "女", dau: "kenh-line", bt: "/bazi", tv: "/ziwei", ts: "/numerology", kd: "/i-ching", ct: "/astrology", ten: "陳雅婷", latinh: "CHEN YATING", noi: "臺北", cau: "我該不該換工作？" },
  { goc: "/zh-hans", nu: "女", dau: "kenh-whatsapp", bt: "/bazi", tv: "/ziwei", ts: "/numerology", kd: "/i-ching", ct: "/astrology", ten: "陈美玲", latinh: "TAN MEI LING", noi: "吉隆坡", cau: "我该不该换工作？" },
] as const;
/** Thư mục lưu ảnh thẻ để soát bằng mắt (chỉ khi đặt env — CI không ghi). */
const LUU = process.env.E2E_LUU_THE;

async function moThe(page: Page, mon: string, ten: string) {
  const nut = page.getByTestId(`mo-the-may-${mon}`);
  await nut.scrollIntoViewIfNeeded();
  await nut.click();
  const khung = page.getByTestId(`the-may-${mon}`), anh = khung.getByTestId("xem-truoc-chia-se");
  await expect(anh).toBeVisible({ timeout: 20_000 });
  expect(await anh.getAttribute("src")).toMatch(/^blob:/);
  // ảnh đúng khổ dọc 1080 × 1350 và có nội dung (không phải ô trống một màu)
  const kq = await anh.evaluate(async (i: HTMLImageElement) => {
    await i.decode();
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const x = c.getContext("2d")!; x.drawImage(i, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, mau = new Set<number>();
    for (let k = 0; k < d.length; k += 4 * 977) mau.add((d[k]! << 16) | (d[k + 1]! << 8) | d[k + 2]!);
    return { w: i.naturalWidth, h: i.naturalHeight, mau: mau.size, png: c.toDataURL("image/png") };
  });
  expect([kq.w, kq.h]).toEqual([1080, 1350]);
  expect(kq.mau).toBeGreaterThan(40);
  if (LUU) { fs.mkdirSync(LUU, { recursive: true }); fs.writeFileSync(`${LUU}/${ten}.png`, Buffer.from(kq.png.split(",")[1]!, "base64")); }
  return khung;
}

for (const b of BAN) {
  test(`${b.goc}: Bát tự → thẻ vẽ tại máy, kênh đầu đúng thị trường, link về trang công cụ, không gọi máy chủ`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(b.goc + b.bt);
    await gui(page, b.nu);
    await expect(page.getByTestId("mo-the-may-bat_tu")).toBeVisible({ timeout: 30_000 });
    const goi: string[] = [];
    page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/og")) goi.push(u.pathname); });
    const khung = await moThe(page, "bat_tu", `${b.goc.slice(1)}-bat-tu`);
    expect(goi.filter((x) => /chia-se|\/og/.test(x)), "thẻ vẽ tại máy không gọi máy chủ").toEqual([]);
    const kenh = await khung.getByTestId("kenh-gui").locator("[data-testid]").evaluateAll((ds) => ds.map((d) => (d as HTMLElement).dataset.testid));
    expect(kenh[0]).toBe(b.dau);
    expect(kenh).not.toContain("kenh-zalo");
    const link = await khung.getByTestId("link-the-may-bat_tu").inputValue();
    expect(new URL(link).pathname).toBe(b.goc + b.bt);
    expect(link).toMatch(/\?tu=tm\.[a-z0-9]{10}$/);
    expect(link).not.toMatch(/1992/);
    // tải ảnh về: tệp PNG, tên cố định (không mang tên người / ngày sinh)
    await expect(khung.getByTestId("tai-the-may-bat_tu")).toHaveAttribute("download", "four-pillars.png");
    // đổi tên trên thẻ → vẽ lại, vẫn ra ảnh
    await khung.locator("input").first().fill(b.goc === "/ko" ? "민지" : "小美");
    const truoc = await khung.getByTestId("xem-truoc-chia-se").getAttribute("src");
    await khung.getByTestId("ve-lai-the-may-bat_tu").click();
    await expect.poll(async () => khung.getByTestId("xem-truoc-chia-se").getAttribute("src")).not.toBe(truoc);
    expect(await chuLa(page), b.goc).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
  });

  test(`${b.goc}: Tarot → thẻ có các lá đã rút; chép lời nhắn + link`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${b.goc}/tarot`);
    await page.getByTestId("o-cau-hoi").fill(b.cau);
    for (const n of ["nut-bat-dau", "nut-may-xao", "nut-rut-giup", "nut-lat-het"]) await page.getByTestId(n).first().click();
    await expect(page.getByTestId("bao-cao-tarot")).toBeVisible({ timeout: 30_000 });
    const khung = await moThe(page, "tarot", `${b.goc.slice(1)}-tarot`);
    await khung.getByTestId("kenh-chep").click();
    await expect(khung.getByTestId("bao-chia-se")).toBeVisible();
    const chep = await page.evaluate(() => navigator.clipboard.readText());
    expect(chep).toMatch(/\/tarot\?tu=tm\./);
    expect(chep, "lời nhắn không mang câu người dùng hỏi").not.toContain(b.cau);
    expect(chep.split(" http")[0]!.length).toBeGreaterThan(12);
    expect(await chuLa(page), b.goc).toEqual([]);
  });

  test(`${b.goc}: Tử vi có thẻ chính tinh cung Mệnh`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(b.goc + b.tv);
    await gui(page, b.nu);
    await expect(page.getByTestId("mo-the-may-tu_vi")).toBeVisible({ timeout: 30_000 });
    await moThe(page, "tu_vi", `${b.goc.slice(1)}-tu-vi`);
    expect(await chuLa(page), `${b.goc} tử vi`).toEqual([]);

  });

  test(`${b.goc}: Thần số (con số) · Kinh Dịch (sáu hào) · Chiêm tinh (ba cung) đều có thẻ`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((h) => { if (!localStorage.getItem("hbt.hoso.v1")) localStorage.setItem("hbt.hoso.v1", JSON.stringify(h)); },
      { v: 1, ho_ten: b.ten, ten_latinh: b.latinh, ngay: 15, thang: 5, nam: 1992, tao_luc: "2026-12-01T00:00:00Z" });
    await page.goto(b.goc + b.ts);
    const o = page.locator("#ten-latinh");
    if (await o.isVisible({ timeout: 8_000 }).catch(() => false)) { await o.fill(b.latinh); await page.getByTestId("ten-latinh").getByRole("button").click(); }
    await expect(page.getByTestId("mo-the-may-than_so")).toBeVisible({ timeout: 30_000 });
    const ts = await moThe(page, "than_so", `${b.goc.slice(1)}-than-so`);
    expect(await ts.getByTestId("link-the-may-than_so").inputValue(), "link không mang tên / ngày sinh").not.toMatch(/1992|MINJI|YATING|MEI/i);

    await page.goto(b.goc + b.kd);
    const hoi = page.locator("main form").locator("textarea, input[type=text], input:not([type])").first();
    await hoi.fill(b.cau);
    await hoi.press("Enter");
    await page.getByTestId("bo-qua-gieo").click();
    await expect(page.getByTestId("doc-que")).toBeVisible({ timeout: 30_000 });
    await moThe(page, "kinh_dich", `${b.goc.slice(1)}-kinh-dich`);

    await page.goto(b.goc + b.ct);
    const form = page.getByTestId("ct-form");
    await expect(form).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("ct-ngay-sinh").fill("1992-09-14");
    await page.getByTestId("ct-gio-sinh").fill("08:00");
    await form.locator("input[role=combobox]").fill(b.noi);
    await page.locator("[role=listbox] [role=option]").first().click();
    await page.getByTestId("ct-nut-lap").click();
    await expect(page.getByTestId("ct-ket-qua-ban-do")).toBeVisible({ timeout: 30_000 });
    await moThe(page, "chiem_tinh", `${b.goc.slice(1)}-chiem-tinh`);
  });
}

test("kênh theo thị trường + link chia sẻ công khai (hàm thuần)", () => {
  const d = { dienThoai: true, app: null, coGuiTep: true, coAnh: true } as const;
  expect(thuTuKenh({ ...d, thiTruong: "ko" }).slice(0, 3)).toEqual(["kakao", "anh", "x"]);
  expect(thuTuKenh({ ...d, thiTruong: "zh" }).slice(0, 3)).toEqual(["line", "anh", "threads"]);
  expect(thuTuKenh({ ...d, thiTruong: "hans" }).slice(0, 3)).toEqual(["whatsapp", "anh", "wechat"]);
  expect(thuTuKenh({ ...d, thiTruong: "en" })).not.toContain("zalo");
  for (const tt of ["ko", "zh", "hans", "en"] as const) expect(thuTuKenh({ ...d, thiTruong: tt })).toEqual(expect.arrayContaining(["chep", "luu_anh", "khac", "facebook"]));
  // bản Việt không đổi
  expect(thuTuKenh({ dienThoai: false, app: null, coGuiTep: false, coAnh: true })).toEqual(["zalo", "facebook", "chep", "luu_anh"]);
  expect(decodeURIComponent(urlLine("你好：", "https://hieuban.com/zh-hant/tarot?tu=tm.a"))).toContain("你好： https://hieuban.com/zh-hant/tarot?tu=tm.a");
  expect(urlWhatsApp("a b", "https://x.y/?q=1&r=2")).toBe("https://wa.me/?text=a%20b%20https%3A%2F%2Fx.y%2F%3Fq%3D1%26r%3D2");
  expect(urlX("안녕", "https://hieuban.com/ko")).toContain("url=https%3A%2F%2Fhieuban.com%2Fko");
});

test("ngắt dòng trên thẻ: theo từ khi có dấu cách, theo chữ khi không; quá số dòng thì thêm …", () => {
  const do_ = (s: string) => [...s].length * 10;
  expect(ngatDong(do_, "스캔하고 직접 카드 뽑기", 80, 3)).toEqual(["스캔하고 직접", "카드 뽑기"]);
  expect(ngatDong(do_, "掃碼自己抽牌免費", 40, 3)).toEqual(["掃碼自己", "抽牌免費"]);
  const cat = ngatDong(do_, "一二三四五六七八九十", 40, 2);
  expect(cat).toHaveLength(2);
  expect(cat[1]).toMatch(/…$/);
  expect(ngatDong(do_, "   ", 40, 2)).toEqual([]);
});

test("ảnh xem trước link (og:image) của trang ba bản: có trong sổ, tệp tải được, trang khai đúng ảnh khổ lớn", async ({ page, request }) => {
  const so = JSON.parse(fs.readFileSync("lib/ban/og.json", "utf8")) as Record<string, string>;
  for (const goc of ["/ko", "/zh-hant", "/zh-hans"]) expect(Object.keys(so).filter((d) => d === goc || d.startsWith(`${goc}/`)).length, goc).toBeGreaterThanOrEqual(12);
  for (const [duong, anh] of Object.entries(so)) expect(fs.existsSync(`public${anh}`), `${duong} → ${anh}`).toBe(true);
  for (const duong of ["/ko/tarot", "/zh-hant/bazi", "/zh-hans"]) {
    await page.goto(duong);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(new URL(og!).pathname, duong).toBe(so[duong]);
    expect(await page.locator('meta[name="twitter:card"]').getAttribute("content")).toBe("summary_large_image");
    const r = await request.get(so[duong]!);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("image/jpeg");
  }
});

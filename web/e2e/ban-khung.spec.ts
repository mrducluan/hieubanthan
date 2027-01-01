// UI-5, UI-6 — ba bản (繁體 · 简体 · 한국어) phải có CÙNG khung và cùng loại khối với bản Việt / Anh, và không lộ một chữ Việt / Anh
// nào của component dùng chung (thiếu chữ phủ thì component rơi về tiếng Anh — bộ quét dưới đây bắt).
import { expect, test } from "@playwright/test";
import { dienNgaySinh, chonGioi } from "./_hoso";
import { chuLa, gui, tran } from "./_ban";

const BAN = [
  { goc: "/zh-hant", trang: ["", "/ziwei", "/bazi", "/ziwei/stars", "/ziwei/stars/zi-wei", "/bazi/day-masters/jia-mu", "/auspicious-dates", "/tarot", "/year-ahead", "/qi-men", "/i-ching", "/feng-shui", "/about"], cc: ["/ziwei", "/bazi"], nu: "女" },
  { goc: "/zh-hans", trang: ["", "/ziwei", "/bazi", "/ziwei/palaces", "/ziwei/palaces/fu-qi", "/auspicious-dates", "/tarot", "/year-ahead", "/qi-men", "/i-ching", "/feng-shui", "/about"], cc: ["/ziwei", "/bazi"], nu: "女" },
  { goc: "/ko", trang: ["", "/saju", "/saju/day-masters", "/saju/day-masters/gap-mok", "/jamidusu", "/auspicious-dates", "/tarot", "/year-ahead", "/gimundungap", "/juyeok", "/pungsu", "/about"], cc: ["/saju", "/jamidusu"], nu: "여자" },
];
for (const b of BAN) {
  test(`${b.goc}: khung đủ mảnh như bản Việt / Anh, không lộ chữ lạ, không tràn ngang`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const [w, h] of [[1366, 900], [360, 760]] as const) {
      await page.setViewportSize({ width: w, height: h });
      for (const d of b.trang) {
        expect((await page.goto(b.goc + d))?.status(), d).toBe(200);
        await expect(page.locator("h1"), d).toHaveCount(1);
        await expect(page.getByTestId("chan-trang")).toHaveCount(1);
        if (w > 1000) {
          await expect(page.locator("[data-thanh-dau] nav > *").first()).toBeVisible();
          await expect(page.locator("[data-thanh-ben]"), d).toBeVisible();
        } else await expect(page.locator("[data-thanh-duoi]"), d).toBeVisible();
        if (/^\/(ziwei|bazi|saju)/.test(d)) await expect(page.locator("[data-thanh-mang]"), d).toBeVisible();
        expect(await chuLa(page), `${w} ${d}`).toEqual([]);
        expect(await tran(page), `${w} ${d}`).toBeLessThanOrEqual(0);
      }
    }
  });

  test(`${b.goc}: công cụ ra lá số đầy đủ + bài đọc theo chương, toàn chữ của bản`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const d of b.cc) for (const w of [1366, 360]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(b.goc + d);
      await gui(page, b.nu);
      const tv = d !== "/bazi" && d !== "/saju";
      await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible();
      await expect(page.getByTestId(tv ? "la-so-tu-vi" : "battu-tu-tru-tom").first()).toBeVisible();
      await expect(page.getByTestId(tv ? "ban-do-tu-vi" : "ban-do-bat-tu")).toBeVisible();
      const ch = page.locator("[data-testid^=lg-chuong-][data-mo]");       // bài luận đủ 13 chương như bản Việt / Anh
      await expect(ch).toHaveCount(13);
      await expect(ch.first()).toHaveAttribute("data-mo", "1");
      await page.getByTestId("lg-mo-het").click();
      for (const c of await ch.all()) await expect(c).toHaveAttribute("data-mo", "1");
      expect(await chuLa(page), `${w} ${d}`).toEqual([]);
      expect(await tran(page), `${w} ${d}`).toBeLessThanOrEqual(0);
    }
  });

  test(`${b.goc}: gõ ở trang chủ → mở công cụ và ra kết quả, địa chỉ không mang ngày sinh, không lưu trên máy`, async ({ page }) => {
    await page.goto(b.goc);
    await gui(page, b.nu);
    await page.waitForURL((u) => u.pathname === b.goc + b.cc[0]);
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible();
    expect(page.url()).not.toMatch(/1992|\?/);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain("1992");
  });
}

const TAROT = [["/ko", "올해 안에 회사를 옮겨도 괜찮을까요?", "죽고 싶어요", "109"], ["/zh-hant", "我該不該換工作？", "想死", "1925"], ["/zh-hans", "我该不该换工作？", "想死", "1767"]] as const;
for (const [goc, cau, nguy, so] of TAROT)
  test(`${goc}/tarot: hỏi → xáo → rút → lật → bài đọc, toàn chữ của bản; câu nguy hiểm → số đường dây`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${goc}/tarot`);
    await page.getByTestId("o-cau-hoi").fill(cau);
    for (const n of ["nut-bat-dau", "nut-may-xao", "nut-rut-giup", "nut-lat-het"]) await page.getByTestId(n).first().click();
    await expect(page.getByTestId("bao-cao-tarot")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("cau-hoi-da-hoi")).toContainText(cau);
    await expect(page.getByTestId("link-la-day-du")).toHaveCount(0);            // bản này chưa có trang riêng từng lá
    expect(await chuLa(page)).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await page.goto(`${goc}/tarot`);
    await page.getByTestId("o-cau-hoi").fill(nguy);
    await expect(page.locator("main")).toContainText(so, { timeout: 20_000 });
  });

for (const b of BAN)
  test(`${b.goc}/year-ahead: ra bài vận năm đủ chương, toàn chữ của bản, không lưu ngày sinh`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${b.goc}/year-ahead`);
    await gui(page, b.nu);
    await expect(page.getByTestId("chin-muoi-ngay")).toBeVisible({ timeout: 20_000 });
    const ch = page.locator("[data-testid^=lg-chuong-][data-mo]");
    await expect(ch).toHaveCount(4);
    await page.getByTestId("lg-mo-het").click();
    for (const c of await ch.all()) await expect(c).toHaveAttribute("data-mo", "1");
    expect(await chuLa(page)).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain("1992");
  });

const HOI = [["/ko/saju", "여자", "내년에 이직해도 될까요?", "년", "죽고 싶어요", "109"],
  ["/zh-hant/ziwei", "女", "明年適合換工作嗎", "年", "想死", "1925"],
  ["/zh-hans/bazi", "女", "明年适合换工作吗", "年", "想死", "1767"]] as const;
for (const [duong, nu, cau, nam, nguy, so] of HOI)
  test(`${duong}: gõ câu hỏi bằng tiếng bản ngữ → trả lời đúng năm; câu nguy hiểm → số đường dây`, async ({ page }) => {
    await page.goto(duong);
    await gui(page, nu);
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible();
    const o = page.locator("#hoi-dap form, form:has(textarea)").last().locator("textarea, input").last();
    // GIAO-NAM: "năm sau" tính từ năm lá số đang đi (Lập xuân / Tết), không từ 1/1 → hỏi engine năm đang đi
    const tv = duong.endsWith("ziwei");
    const r = await (await page.request.post(tv ? "/api/tuvi/van-han" : "/api/battu/luu-nien", { data: { la_so: { birth_date: "1990-05-17", birth_time: "12:30", gender: "nu", noi_sinh: "ha-noi" } } })).json();
    const namSau = `${(tv ? r.nam_xem : r.nam) + 1}${nam}`;
    for (const [q, co] of [[cau, namSau], [nguy, so]] as const) {
      await o.fill(q);
      await o.press("Enter");
      await expect(page.getByTestId("cau-tra-loi").last()).toContainText(co, { timeout: 20_000 });
    }
    expect(await chuLa(page)).toEqual([]);
  });

test("lịch ngày tốt: đổi việc, tìm ngày ra kết quả bằng chữ của bản; trang 손 없는 날 chỉ có ở bản Hàn", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const g of ["/ko", "/zh-hant", "/zh-hans"]) {
    await page.goto(`${g}/auspicious-dates`);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await chuLa(page), g).toEqual([]);
    expect(await tran(page), g).toBeLessThanOrEqual(0);
  }
  await page.goto("/ko/auspicious-dates");
  await expect(page.locator("main")).toContainText("손 없는 날");
});

test("bảng chọn ngôn ngữ: bốn lá cờ là tệp ảnh có thật, bản phồn thể dùng quả địa cầu", async ({ page, request }) => {
  for (const d of ["/", "/en", "/zh-hant", "/zh-hans", "/ko"]) {
    await page.goto(d);
    await expect(async () => { if (!(await page.getByTestId("bang-ngon-ngu").isVisible())) await page.getByTestId("nut-ngon-ngu").click(); await expect(page.getByTestId("bang-ngon-ngu")).toBeVisible({ timeout: 500 }); }).toPass();
    const co = page.getByTestId("bang-ngon-ngu").locator("img");
    await expect(co, d).toHaveCount(5);
    await expect(page.getByTestId("bang-ngon-ngu").getByTestId("dia-cau-zh"), d).toBeVisible();
    for (const s of await co.evaluateAll((ds) => ds.map((x) => x.getAttribute("src")!))) expect((await request.get(s)).headers()["content-type"], s).toContain("svg");
  }
});

test("link sang bản ngôn ngữ khác tải lại trang: khung đổi theo ngôn ngữ mới", async ({ page }) => {
  await page.goto("/ko");
  await page.getByTestId("chan-trang").locator('a[href="/en"]').first().click();
  await page.waitForURL((u) => u.pathname === "/en");
  await expect(page.locator("html")).toHaveAttribute("lang", /^en/);
  await expect(page.getByTestId("chan-trang")).not.toContainText("무료");
});

test("BA-4: Kỳ Môn ở ba bản — chọn việc, chọn hướng, đổi khung giờ, lưới giờ × hướng đều là chữ của bản", async ({ page }) => {
  test.setTimeout(180_000);
  for (const d of ["/zh-hant/qi-men", "/zh-hans/qi-men", "/ko/gimundungap"]) {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(d);
    const viec = page.getByTestId("km-chon-viec").locator("button");
    await expect(viec.first()).toBeVisible();
    expect(await viec.count(), d).toBeGreaterThanOrEqual(11);
    for (const i of [0, 4]) await expect(async () => {   // bấm trước khi trang nạp xong mã thì mất cú bấm → bấm lại
      await viec.nth(i).click();
      await expect(viec.nth(i)).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
    }).toPass();
    await expect(page.getByTestId("km-viec"), d).toBeVisible();
    for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
    expect(await chuLa(page), d).toEqual([]);
    expect(await tran(page), d).toBeLessThanOrEqual(0);
  }
});

const QUE = [["/ko/juyeok", "이직해도 될까요?", "이직", "죽고 싶어요", "109"], ["/zh-hant/i-ching", "該不該換工作？", "換工作", "想死", "1925"], ["/zh-hans/i-ching", "该不该换工作？", "换工作", "想死", "1767"]] as const;
for (const [duong, cau, chuDe, nguy, so] of QUE)
  test(`BA-5: ${duong} — gõ câu hỏi, gieo quẻ, mở hết các phần, mở lại quẻ cũ đều là chữ của bản; câu nguy hiểm không gieo`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(duong);
    const o = page.locator("main form").locator("textarea, input[type=text], input:not([type])").first();
    await expect(o).toBeVisible();
    await o.fill(cau);
    await expect(page.getByTestId("tu-nhan")).toContainText(chuDe, { timeout: 15_000 });      // tự nhận việc khi đang gõ
    await o.press("Enter");
    await page.getByTestId("bo-qua-gieo").click();
    await expect(page.getByTestId("doc-que")).toBeVisible({ timeout: 20_000 });
    await page.locator("main [data-testid=ket-qua-que] button[aria-expanded=false]:not([data-thuat-ngu])").evaluateAll((ds) => ds.forEach((x) => (x as HTMLElement).click()));
    expect(await chuLa(page)).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await page.reload();
    await page.getByTestId("lich-su-que").locator("button").first().click();
    await page.getByTestId("xem-lai").first().click();
    await expect(page.getByTestId("doc-que")).toBeVisible({ timeout: 20_000 });
    expect(await chuLa(page)).toEqual([]);
    await o.fill(nguy);
    await o.press("Enter");
    await expect(page.locator("main")).toContainText(so, { timeout: 20_000 });
  });

// BA-6: Phong thuỷ — cùng trang với bản Việt: hồ sơ + nhà mẫu trên máy → đủ bài đọc, bàn Huyền Không, khảo sát, hỏi đáp đều là chữ của bản.
const NHA_MAU = { v: 1, huong: "Đông Nam", huong_do: 135, theo: "ban_cong", nam_xay: 2008, loai_nha: "can_ho", thanh_vien: [{ nam: 1988, gioi_tinh: "nam", vai: "chong" }], cap_nhat_luc: "2026-12-01T00:00:00.000Z",
  bo_cuc: { vi_tri: { cua_chinh: "Đông Nam", phong_ngu_chinh: "Bắc", bep: "Đông", ve_sinh: "Tây Bắc" }, dau_hieu: ["guong_giuong", "xa_ngang"] } };
const NGUOI_MAU = { v: 1, ho_ten: "민지", ngay: 15, thang: 5, nam: 1990, gio: "08:00", gioi_tinh: "nu", noi_sinh: "nuoc_ngoai", tao_luc: "2026-12-01T00:00:00Z" };
const PT = [["/ko/pungsu", "침대 맞은편에 거울이 있는데 괜찮아요?", "거울", "죽고 싶어요", "109"], ["/zh-hant/feng-shui", "鏡子對著床好嗎？", "鏡子", "想死", "1925"], ["/zh-hans/feng-shui", "镜子对着床好吗？", "镜子", "想死", "1767"]] as const;
for (const [duong, cau, co, nguy, so] of PT)
  test(`BA-6: ${duong} — nhà mẫu ra đủ bài đọc, bàn Huyền Không, khảo sát, hỏi đáp bằng chữ của bản; câu nguy hiểm có số cấp cứu`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript(([h, n]) => { localStorage.setItem("hbt.hoso.v1", h!); if (!localStorage.getItem("hbt.nha.v1")) localStorage.setItem("hbt.nha.v1", n!); }, [JSON.stringify(NGUOI_MAU), JSON.stringify(NHA_MAU)]);
    await page.goto(duong);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByTestId("ban-huyen-khong")).toBeVisible({ timeout: 40_000 });      // đủ năm xây + hướng → tự lập bàn
    await page.getByTestId("nha-cua-ban").locator("button.btn-primary-v2, button[class*=primary]").first().click();
    await expect(page.getByTestId("bao-cao-nha")).toBeVisible({ timeout: 40_000 });
    await page.getByTestId("khao-sat-nha").locator("button.btn-primary-v2, button[class*=primary]").last().click();
    await expect(page.getByTestId("ket-qua-bo-cuc")).toBeVisible({ timeout: 40_000 });
    const o = page.locator("main form").locator("textarea, input[type=text]").last();
    await o.fill(cau);
    await o.press("Enter");
    await expect(page.getByTestId("cau-tra-loi").last()).toContainText(co, { timeout: 30_000 });
    for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
    expect(await chuLa(page)).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await o.fill(nguy);
    await o.press("Enter");
    await expect(page.getByTestId("cau-tra-loi").last()).toContainText(so, { timeout: 30_000 });
  });

// BA-7: Nhân tướng — cùng trang với bản Việt: soi gương đủ sáu bước → bài đọc, hỏi đáp, đối chiếu đều là chữ của bản.
const NT = [["/ko/gwansang", "산근이 낮으면 안 좋은가요?", "산근", "죽고 싶어요", "109"], ["/zh-hant/face-reading", "山根很低，面相怎麼看？", "山根", "想死", "1925"], ["/zh-hans/face-reading", "山根很低，面相怎么看？", "山根", "想死", "1767"]] as const;
for (const [duong, cau, co, nguy, so] of NT)
  test(`BA-7: ${duong} — soi gương sáu bước ra bài đọc, hỏi đáp, đối chiếu bằng chữ của bản; câu nguy hiểm có số cấp cứu`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript((h) => localStorage.setItem("hbt.hoso.v1", h), JSON.stringify(NGUOI_MAU));
    await page.goto(duong);
    await expect(page.locator("h1")).toHaveCount(1);
    const ks = page.getByTestId("khao-sat-guong");
    await expect(ks).toBeVisible({ timeout: 40_000 });
    for (let buoc = 0; buoc < 6; buoc++) {
      for (const x of await page.locator('[data-testid^="cau-"]:has(button[aria-pressed])').all()) await x.locator("button[aria-pressed]").first().click();
      if (buoc < 5) await ks.locator("button:not([aria-pressed])").filter({ has: page.locator("svg.lucide-arrow-right") }).click();
    }
    await page.getByTestId("nut-xem-bai-doc").click();
    await expect(page.getByTestId("bao-cao-nhan-tuong")).toBeVisible({ timeout: 40_000 });
    const o = page.locator("#hoi-dap textarea, #hoi-dap input[type=text]").last();
    await o.fill(cau);
    await o.press("Enter");
    await expect(page.getByTestId("cau-tra-loi").last()).toContainText(co, { timeout: 30_000 });
    await page.getByTestId("dctm-nut-xem").click();
    await page.waitForLoadState("networkidle");
    for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
    expect(await chuLa(page)).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await o.fill(nguy);
    await o.press("Enter");
    await expect(page.getByTestId("cau-tra-loi").last()).toContainText(so, { timeout: 30_000 });
  });

test("BA-7: /ko/gwansang chưa có ngày sinh → nút dưới bài đọc mở form (năm trước, ngày sau), lưu xong bài có năm nay; trang riêng tư xoá được hết trên máy", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/ko/gwansang");
  const ks = page.getByTestId("khao-sat-guong");
  await expect(ks).toBeVisible({ timeout: 40_000 });
  for (let buoc = 0; buoc < 6; buoc++) {
    for (const x of await page.locator('[data-testid^="cau-"]:has(button[aria-pressed])').all()) await x.locator("button[aria-pressed]").first().click();
    if (buoc < 5) await ks.locator("button:not([aria-pressed])").filter({ has: page.locator("svg.lucide-arrow-right") }).click();
  }
  await page.getByTestId("nut-xem-bai-doc").click();
  await page.getByTestId("nt-xin-ngay-sinh").getByRole("button").click();
  const o = page.locator('[role=dialog] input[name^="ngay-sinh-"]');
  expect(await o.evaluateAll((ds) => ds.map((x) => (x as HTMLInputElement).name))).toEqual(["ngay-sinh-nam", "ngay-sinh-thang", "ngay-sinh-ngay"]);
  await page.evaluate((h) => { localStorage.setItem("hbt.hoso.v1", h); window.dispatchEvent(new StorageEvent("storage", { key: "hbt.hoso.v1" })); }, JSON.stringify(NGUOI_MAU));
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("bao-cao-nhan-tuong")).toContainText("세는나이", { timeout: 30_000 });
  await page.goto("/ko/privacy");
  await page.getByTestId("xoa-may").click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /hoso|nhan_tuong/.test(k)))).toEqual([]);
});

// BA-8: Chỉ tay — cùng thân trang với bản Việt: chọn vân + đường chỉ → câu sách bằng chữ của bản, đổi sang phái phương Tây cũng vậy.
for (const duong of ["/ko/songeum", "/zh-hant/palmistry", "/zh-hans/palmistry"])
  test(`BA-8: ${duong} — chọn vân và đường chỉ ra lời, đổi phái phương Tây ra lời, đều là chữ của bản`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript((h) => localStorage.setItem("hbt.hoso.v1", h), JSON.stringify(NGUOI_MAU));
    await page.goto(duong);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const i of [0, 3, 45]) await page.getByTestId("nut-van").nth(i).click();
    await page.getByTestId("nut-duong").first().click();
    await page.getByTestId("doc-van-tay").click();
    await expect(page.getByTestId("kq-van")).toHaveCount(3, { timeout: 30_000 });
    await expect(page.getByTestId("kq-duong")).toHaveCount(1);
    await page.getByTestId("ct-phai-nut").last().click();
    await page.getByTestId("ct-tay-dang").first().click();
    await page.getByTestId("ct-tay-duong").first().click();
    await page.getByTestId("ct-tay-doc").click();
    await expect(page.getByTestId("ct-tay-muc")).toHaveCount(2, { timeout: 30_000 });
    for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
    expect((await chuLa(page)).filter((x) => !/(Cheiro|Benham), /.test(x))).toEqual([]);   // tên sách tiếng Anh là nguồn dẫn
    expect(await tran(page)).toBeLessThanOrEqual(0);
  });

for (const [duong, ten, latinh, cau, nguy] of [["/ko/subihak", "김민지", "KIM MINJI", "올해는 저한테 어떤 해예요?", "죽고 싶어요"],
  ["/zh-hant/numerology", "陳雅婷", "CHEN YATING", "我今年的流年是幾？", "我不想活了"], ["/zh-hans/numerology", "陈美玲", "TAN MEI LING", "大师数是什么？", "我不想活了"]] as const)
  test(`BA-9: ${duong} — xin tên chữ cái một lần, bài đọc hai phái, hỏi đáp đều là chữ của bản; câu nguy hiểm có số hỗ trợ`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript((h) => { if (!localStorage.getItem("hbt.hoso.v1")) localStorage.setItem("hbt.hoso.v1", JSON.stringify(h)); },
      { v: 1, ho_ten: ten, ngay: 15, thang: 5, nam: 1992, tao_luc: "2026-12-01T00:00:00Z" });
    await page.goto(duong);
    const o = page.locator("#ten-latinh");
    await expect(o).toBeVisible({ timeout: 20_000 });
    if (duong.startsWith("/ko")) await expect(o).toHaveValue("Kim Minji");
    await o.fill(latinh);
    await page.getByTestId("ten-latinh").getByRole("button").click();
    await expect(page.getByTestId("ten-latinh")).toHaveCount(0);
    await expect(page.getByTestId("so-cua-ban-so")).toContainText("5");
    for (const phai of ["phillips", "pitago"]) {
      if (phai === "pitago") { await page.evaluate(() => localStorage.setItem("hbt.thanso_phai", "pitago")); await page.reload(); await expect(page.getByTestId("ten-latinh")).toHaveCount(0); }
      await page.waitForLoadState("networkidle");
      for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
      expect((await chuLa(page)).filter((x) => !new RegExp(`${latinh}|: “[A-Za-z][^”]+”$|PDF`).test(x)), `${duong} ${phai}`).toEqual([]);
      expect(await tran(page), `${duong} ${phai}`).toBeLessThanOrEqual(0);
    }
    const hoi = page.locator("main textarea").last();
    await hoi.fill(cau);
    await hoi.press("Enter");
    await expect(page.getByTestId("cau-tra-loi").last()).not.toBeEmpty({ timeout: 20_000 });
    await hoi.fill(nguy);
    await hoi.press("Enter");
    await expect(page.locator("main")).toContainText(duong.startsWith("/ko") ? "109" : duong.startsWith("/zh-hant") ? "1925" : "1767", { timeout: 20_000 });
  });

for (const [duong, thanhPho, cauTab] of [["/ko/jeomseongsul", "서울", "사주"], ["/zh-hant/astrology", "臺北", "八字"], ["/zh-hans/astrology", "吉隆坡", "八字"]] as const)
  test(`BA-10: ${duong} — lập bản đồ sao, đặt cạnh Bát tự – Tử vi, soi hai người đều là chữ của bản`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(duong);
    const form = page.getByTestId("ct-form");
    await expect(form).toBeVisible({ timeout: 20_000 });
    const chonNoi = async (o: import("@playwright/test").Locator) => {
      await o.fill(thanhPho);
      await page.locator("[role=listbox] [role=option]").first().click();
    };
    const soat = async (cho: string) => {
      for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
      // AC / MC là ký hiệu quốc tế. BA-11: ô nơi sinh gõ và hiện tên thành phố bằng chữ của bản.
      expect((await chuLa(page)).filter((x) => !/\b(AC|MC)\b/.test(x)), `${duong} ${cho}`).toEqual([]);
      expect(await tran(page), `${duong} ${cho}`).toBeLessThanOrEqual(0);
    };
    await dienNgaySinh(page.getByTestId("ct-ngay-sinh"), "1992-09-14");
    await chonGioi(page.getByTestId("ct-gioi-tinh"), "nam");
    await page.getByTestId("ct-gio-sinh").fill("08:00");
    await chonNoi(form.locator("input[role=combobox]"));
    await page.getByTestId("ct-nut-lap").click();
    await expect(page.getByTestId("ct-ket-qua-ban-do")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByTestId("ct-qua-nha")).toBeVisible();      // chưa có kho vận hạn vẫn nêu dữ kiện, không để thẻ trống
    await page.waitForLoadState("networkidle");
    await soat("bản đồ");
    await page.getByTestId("tab-ct-cau-noi").click();
    await expect(page.locator("main")).toContainText(cauTab);
    await page.waitForLoadState("networkidle");
    await soat("cầu nối");
    await page.getByTestId("tab-ct-hop-doi").click();
    await page.locator("main input[type=date]").last().fill("1985-02-03");
    await chonNoi(page.locator("main input[role=combobox]").last());
    await page.getByTestId("syn-dong-y").check();
    await page.locator("main form").last().locator("button[type=submit]").click();
    await expect(page.getByTestId("ban-do-sao-svg").last()).toBeVisible({ timeout: 20_000 });
    await soat("hai người");
  });

// BA-10b: đo gương mặt / bàn tay trên ảnh ở ba bản — ô đồng ý không tích sẵn, chỉ con số rời máy, mọi chữ là của bản, trang riêng tư có mục ảnh.
const TAY_XOE: [number, number][] = [[0.5, 0.9], [0.38, 0.84], [0.3, 0.76], [0.25, 0.68], [0.21, 0.61], [0.4, 0.55], [0.38, 0.43], [0.37, 0.35], [0.36, 0.28],
  [0.5, 0.53], [0.5, 0.4], [0.5, 0.31], [0.5, 0.23], [0.59, 0.55], [0.61, 0.43], [0.62, 0.35], [0.63, 0.29], [0.67, 0.6], [0.71, 0.51], [0.73, 0.45], [0.75, 0.4]];
for (const [goc, mat, tay] of [["/ko", "gwansang", "songeum"], ["/zh-hant", "face-reading", "palmistry"], ["/zh-hans", "face-reading", "palmistry"]] as const)
  test(`BA-10b: ${goc} — chụp hai bàn tay ra lời, ô chọn ảnh mặt báo lỗi, đều bằng chữ của bản; ảnh không rời máy`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 390, height: 800 });
    const than: string[] = [];
    page.on("request", (q) => { if (/\/api\/(chi-tay|nhan-tuong)\/(do|luan)/.test(q.url())) than.push(q.postData() ?? ""); });
    await page.addInitScript((d) => { (window as unknown as { __ctTest: unknown }).__ctTest = { diem_trai: d, diem_phai: d.map(([x, y]) => [1 - x!, y! * 0.97]) }; }, TAY_XOE as number[][]);
    await page.goto(`${goc}/${tay}`);
    await expect(page.getByTestId("ct-dong-y")).not.toBeChecked();
    await expect(page.getByTestId("ct-tai")).toBeDisabled();
    await page.getByTestId("ct-dong-y").check();
    const anh = "public/anh/do-hinh/bat-quai-ban-tay.webp";
    await page.getByTestId("ct-input-tai").setInputFiles(anh);
    await expect(page.getByTestId("ct-xuong").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("ct-tong-hop-dong-tay")).toBeVisible({ timeout: 30_000 });
    await page.getByTestId("ct-tay-phai").click();
    await page.getByTestId("ct-input-tai").setInputFiles(anh);
    await expect(page.getByTestId("ct-bang-hai-tay")).toBeVisible({ timeout: 30_000 });
    for (const x of await page.locator("main details").all()) await x.evaluate((e: HTMLDetailsElement) => { e.open = true; });
    expect((await chuLa(page)).filter((x) => !/Cheiro|Benham|Dale/.test(x) && !/^[“"][A-Z]/.test(x) && !/ct3/.test(x))).toEqual([]);      // tên sách và câu trích tiếng Anh là nguồn dẫn; ct3 = mã bản thoả thuận
    expect(await tran(page)).toBeLessThanOrEqual(0);
    expect(than.length).toBeGreaterThan(0);
    for (const t of than) { expect(t).not.toMatch(/data:image|base64|blob:/); expect(t.length).toBeLessThan(20_000); }

    await page.goto(`${goc}/${mat}`);
    await expect(page.getByTestId("do-input")).toBeAttached({ timeout: 30_000 });
    await expect(page.getByTestId("do-dong-y")).not.toBeChecked();
    await expect(page.getByTestId("do-tinh")).toBeDisabled();
    await expect(page.getByTestId("anh-ai-khoi")).toHaveCount(0);      // ba bản không gửi ảnh cho dịch vụ ngoài
    await page.getByTestId("do-input").setInputFiles(anh);
    await expect(page.getByTestId("do-khung")).toBeVisible({ timeout: 60_000 });
    expect((await chuLa(page)).filter((x) => !/dm2/.test(x))).toEqual([]);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await page.goto(`${goc}/privacy`);
    await expect(page.locator("#anh-mat")).toBeVisible();
  });

// BA-11: form của ba bản dùng một ô gõ nơi sinh — chạm vào ô trống hiện nơi hay chọn, gõ tên bằng chữ Hàn / Hán, để trống thì nhắc.
for (const [duong, dau, go, hien] of [["/ko/saju", "서울", "파리", "파리"], ["/zh-hant/bazi", "台北", "巴黎", "巴黎"], ["/zh-hans/ziwei", "吉隆坡", "倫敦", "伦敦"]] as const)
  test(`BA-11: ${duong} — ô nơi sinh gõ bằng chữ của bản`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(duong);
    const f = page.getByTestId("form-ban"), o = f.getByTestId("ban-chon-noi");
    await expect(o).toHaveValue(dau);
    await f.locator("input[inputmode=numeric]").fill("1992");
    const s = f.locator("select");
    await s.nth(0).selectOption("9"); await s.nth(1).selectOption("14"); await s.nth(2).selectOption("9");
    await f.locator("input[value=nu]").check({ force: true });
    await f.getByTestId("ban-noi-sinh").getByRole("button").click();                 // nút xoá → nơi hay chọn
    await expect(f.getByTestId("ban-goi-y").getByRole("option")).toHaveCount(6);
    expect(await chuLa(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await f.locator("button[type=submit]").click();
    await expect(f.getByRole("alert")).toBeVisible();
    await o.fill(go);
    await f.getByTestId("ban-goi-y").getByRole("option").first().click();
    await expect(o).toHaveValue(hien);
    expect(await tran(page)).toBeLessThanOrEqual(0);
    await f.locator("button[type=submit]").click();
    await expect(page.getByTestId("sinh-da-nhap")).toContainText(hien, { timeout: 20_000 });
  });

// RS-BA2 — "không biết giờ sinh": có kết quả, không bịa giờ; bảng tứ trụ bản Hàn xếp giờ → năm kèm chữ Hán, đủ bốn cột ở 390px.
for (const [d, nu, khong, chuTru] of [["/ko/saju", "여자", "시간을 몰라요", /癸/], ["/zh-hant/bazi", "女", "不知道", /癸\s?巳/]] as const) {
  test(`${d}: không biết giờ sinh vẫn xem được, không in giờ bịa`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(d);
    const f = page.getByTestId("form-ban"), s = f.locator("select");
    await f.locator("input[inputmode=numeric]").fill("1992");
    await s.nth(0).selectOption("9"); await s.nth(1).selectOption("14"); await s.nth(2).selectOption("?");
    await expect(page.getByTestId("khong-ro-gio")).toBeVisible();
    await f.locator("label").filter({ hasText: nu }).click();
    await f.locator("button[type=submit]").click();
    await expect(page.getByTestId("sinh-da-nhap")).toContainText(khong);
    await expect(page.getByTestId("sinh-da-nhap")).not.toContainText("12:00");
    await expect(page.getByTestId("battu-tu-tru-tom")).toContainText(chuTru);
    await expect(page.getByTestId("battu-tu-tru-tom")).toContainText("12");       // trụ giờ ghi rõ là giờ tạm, không đứng như trụ thật
    expect(await tran(page)).toBeLessThanOrEqual(0);
  });
}

test("lịch bản Hàn, Hoa: ngày âm viết đúng lối, bản Hàn đánh dấu 손 없는 날", async ({ page }) => {
  await page.goto("/zh-hant/auspicious-dates");
  await expect(page.getByTestId("the-ngay").first()).toContainText(/農曆(閏)?[正一二三四五六七八九十]+月(初|十|廿|三十)/);
  await page.goto("/ko/auspicious-dates");
  await expect(page.getByTestId("lich-am-nam")).toContainText("손 없는 날");
  await expect(page.locator("main")).not.toContainText("삼낭");
});

// EN-ALL giai đoạn 1 việc 1–2 — khung ĐẦY ĐỦ cho bản Anh (cùng component với bản Việt): menu đầu trang + menu điện thoại,
// thanh mảng, chân trang, tab dưới, hộp cookie; "Chữ dùng chung" có chiều tiếng Anh. Kiểm:
//  - catalog đủ chữ: mọi mục menu / thanh mảng / Chữ dùng chung của bản Việt có bản Anh (thiếu = đỏ, không lộ chữ Việt);
//  - khung chỉ hiện mục có bản Anh đã mở, mọi link nội bộ nằm trong /en (trừ nút "Tiếng Việt");
//  - không chữ Việt trong phần nhìn thấy của khung, không cuộn ngang ở 390 px;
//  - bản Việt giữ nguyên khung cũ (chữ, không có nút đổi ngôn ngữ). So từng byte HTML: scripts/chup-html.mjs.
import { test, expect, type Page } from "@playwright/test";
import { MENU_DAU_TRANG } from "../lib/menu-dau-trang";
import { duongChanTrangEn, TEN_MENU_EN, cotChanTrangEn, menuEn } from "../lib/khung-en";
import { COT_CHAN_TRANG } from "../lib/menu-chan-trang";
import { THANH_MANG } from "../lib/thanh-mang";
import { CHU_CHUNG } from "../lib/chu/chung";
import { CHU_BAO_CAO } from "../lib/chu/bao-cao";
import { CHU_HOI_DAP } from "../lib/chu/hoi-dap";
import { khoaThieuEn } from "../lib/chu-trang";
import { banAnh } from "../lib/duong-en";

const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

test.describe("catalog khung", () => {
  test("mọi mục menu đầu trang bản Việt có chữ tiếng Anh", () => {
    const thieu: string[] = [];
    for (const m of MENU_DAU_TRANG) {
      if (!TEN_MENU_EN[`cha:${m.href}`]) thieu.push(`cha:${m.href}`);
      for (const c of m.con) if (!TEN_MENU_EN[c.href]) thieu.push(c.href);
    }
    expect(thieu).toEqual([]);
    for (const [k, v] of Object.entries(TEN_MENU_EN)) {
      expect(v.ten, k).not.toMatch(VIET);
      if (v.mo_ta) expect(v.mo_ta, k).not.toMatch(VIET);
    }
  });

  test("menu + chân trang bản Anh chỉ gồm URL /en đã mở, không trùng", () => {
    const menu = menuEn(MENU_DAU_TRANG);
    expect(menu.length).toBeGreaterThan(0);
    const hrefs = menu.flatMap((m) => [m.href, ...m.con.map((c) => c.href)]);
    for (const h of hrefs) expect(h, h).toMatch(/^\/en(\/|$|#)/);
    expect(new Set(menu.map((m) => m.href)).size).toBe(menu.length);
    expect(hrefs.some((h) => h.includes("{nam}"))).toBe(false);
    // NAM-1: chữ menu bản Anh không bao giờ lộ "{nam}" — có năm thì thay năm, khung chờ (chưa biết năm) thì bỏ.
    const chuMenu = (ds: typeof menu) => ds.flatMap((m) => [m.ten, ...m.con.flatMap((c) => [c.ten, c.mo_ta ?? ""])]);
    expect(chuMenu(menu).some((t) => t.includes("{nam}"))).toBe(false);
    const coNam = menuEn(MENU_DAU_TRANG, 2027);
    expect(chuMenu(coNam).some((t) => t.includes("{nam}"))).toBe(false);
    expect(chuMenu(coNam)).toContain("Year 2027");
    expect(coNam.flatMap((m) => m.con.map((c) => c.href))).toContain("/en/year/2027");
    for (const c of cotChanTrangEn()) for (const [h, ten] of c.ds) { expect(h).toMatch(/^\/en(\/|$)/); expect(ten).not.toMatch(VIET); }
  });

  test("LANG-1: chân trang bản Anh đủ như bản Việt — mọi dòng chân trang Việt có bản Anh đã mở đều có mặt, đủ bốn cột", () => {
    const viCoEn = COT_CHAN_TRANG.flatMap((c) => c.ds.map(([h]) => h.split("#")[0]!)).filter((h) => banAnh(h));
    for (const h of new Set(viCoEn)) expect(duongChanTrangEn(), h).toContain(h);
    const cot = cotChanTrangEn();
    expect(cot).toHaveLength(4);
    const hrefs = cot.flatMap((c) => c.ds.map(([h]) => h));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const tru of ["/en/numerology", "/en/zi-wei-dou-shu", "/en/bazi", "/en/i-ching", "/en/feng-shui", "/en/face-reading", "/en/tarot", "/en/astrology", "/en/compatibility", "/en/chinese-metaphysics"]) expect(hrefs, tru).toContain(tru);
  });

  test("thanh mảng + Chữ dùng chung: mọi khoá có chữ tiếng Anh", () => {
    for (const t of THANH_MANG) {
      expect(t.en, t.ma).toBeTruthy();
      expect(t.en).not.toMatch(VIET);
      for (const m of t.muc) { expect(m.en, `${t.ma}.${m.ma}`).toBeTruthy(); expect(m.en).not.toMatch(VIET); }
    }
    expect(khoaThieuEn(CHU_CHUNG)).toEqual([]);
    expect(khoaThieuEn(CHU_BAO_CAO)).toEqual([]);
    expect(khoaThieuEn(CHU_HOI_DAP)).toEqual([]);
    for (const [k, m] of [...Object.entries(CHU_CHUNG), ...Object.entries(CHU_BAO_CAO), ...Object.entries(CHU_HOI_DAP)] as [string, { en?: string; toi_da?: number }][]) {
      if (!m.en) continue;
      expect(m.en, k).not.toMatch(VIET);
      expect(m.en.length, k).toBeLessThanOrEqual(m.toi_da ?? 300);
    }
  });
});

/** Chữ nhìn thấy của KHUNG (thanh trên, thanh mảng, chân trang, tab dưới) — trừ nút "Tiếng Việt". */
async function chuKhung(page: Page): Promise<string> {
  return page.evaluate(() => [...document.querySelectorAll("[data-thanh-dau], [data-thanh-mang], [data-testid=chan-trang], [data-thanh-duoi]")]
    .map((e) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll("[data-testid=doi-tieng-viet], [data-testid=doi-tieng-hoa], [data-testid=doi-gian-the], [data-testid=doi-tieng-han]").forEach((x) => x.remove()); return c.innerText; })
    .join("\n"));
}

async function linkKhung(page: Page): Promise<string[]> {
  return page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>("[data-thanh-dau] a, [data-thanh-mang] a, [data-testid=chan-trang] a, [data-thanh-duoi] a")]
    .filter((a) => !["doi-tieng-viet", "doi-tieng-hoa", "doi-gian-the", "doi-tieng-han"].includes(a.dataset.testid ?? "") && a.origin === location.origin).map((a) => a.pathname + a.hash));
}

test.describe("trên trình duyệt", () => {
  test("máy tính: khung tiếng Anh, thanh mảng Tarot, chỉ link /en, không chữ Việt", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en/tarot/cards/the-fool");
    const nav = page.getByTestId("menu-dau-trang");
    // MENU-HN (2026-12-24): mục cha trỏ thẳng /en/today, tên "Today" (trước là "Me" trỏ menu con đầu); menu con có "This week & month",
    // không có "About me" (bản Anh chưa có nhịp ấy).
    await expect(nav.getByRole("link", { name: "Today", exact: true })).toHaveAttribute("href", "/en/today");
    expect(menuEn(MENU_DAU_TRANG).flatMap((m) => m.con.map((c) => c.href))).toContain("/en/today#tuan-thang");
    expect(menuEn(MENU_DAU_TRANG).flatMap((m) => m.con.map((c) => c.href)).some((h) => h.includes("ve-toi"))).toBe(false);
    // EN-ALL GĐ 3d: Bát tự mở bản Anh → mục cha "Chinese Metaphysics" có ≥ 2 con (BaZi, Tarot), Tarot nằm trong bảng thả xuống;
    // mục cha sáng khi đang ở trang Tarot.
    await expect(nav.getByRole("link", { name: "Metaphysics", exact: true })).toHaveAttribute("aria-current", "page");
    const thanh = page.locator("[data-thanh-mang=tarot]:visible"); // lúc tải dần React giữ tạm 2 thanh (bản đệm + bản đếm)
    await expect(thanh).toBeVisible();
    await expect(thanh.locator("[data-muc=la_bai]")).toHaveAttribute("aria-current", /page|location/);
    await expect(thanh.locator("[data-muc=la_bai]")).toHaveAttribute("href", "/en/tarot/cards");
    await expect(page.getByRole("contentinfo")).toContainText("All rights reserved");
    expect(await chuKhung(page)).not.toMatch(VIET);
    for (const h of await linkKhung(page)) expect(h, h).toMatch(/^\/en(\/|$|#)/);
    for (const h of await linkKhung(page)) expect(banAnh(h) ?? h).toBeTruthy();
  });

  test("điện thoại: tab dưới + menu đầy đủ tiếng Anh, không cuộn ngang", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en/numerology");
    const tab = page.locator("[data-thanh-duoi]");
    // MENU-TS: Numerology thuộc mục cha Huyền học ("Metaphysics"), không còn dưới "Today".
    await expect(tab.getByRole("link", { name: "Metaphysics", exact: true })).toHaveAttribute("aria-current", "page");
    // Lúc trang đang tải dần, nút của khung dự phòng (Suspense) và nút thật có thể cùng nằm trong DOM — bấm nút đang hiện.
    // Bấm trước khi trang hydrate xong thì nút chưa có trình xử lý → bấm lại tới khi menu mở.
    const dd = page.getByTestId("menu-di-dong");
    await expect(async () => {
      if (!(await dd.isVisible())) await page.locator("[data-testid=nut-menu]:visible").click();
      await expect(dd.getByRole("link", { name: "Tarot" })).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15000 });
    expect(await dd.innerText()).not.toMatch(VIET);
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    expect(await chuKhung(page)).not.toMatch(VIET);
  });

  test("LANG-1: cờ đổi ngôn ngữ ở cả hai bản — bản Việt sang đúng trang Anh tương đương, trang chưa có bản Anh về /en", async ({ page }) => {
    const mot = () => expect(page.locator("[data-thanh-dau]")).toHaveCount(1);
    await page.goto("/tarot");
    await mot();
    const sang = page.locator("[data-thanh-dau] [data-testid=doi-tieng-anh]");
    await expect(sang).toHaveAttribute("href", "/en/tarot");
    await expect(sang.locator("img[src=\"/co/en.svg\"]")).toHaveCount(1);   // UI-5: cờ là tệp ảnh
    await expect(page.locator("[data-thanh-dau] [data-testid=ngon-ngu-dang-xem-vi] img[src=\"/co/vi.svg\"]")).toHaveCount(1);
    await expect(page.locator("[data-testid=chan-trang] [data-testid=doi-tieng-anh]")).toHaveAttribute("href", "/en/tarot");
    await page.goto("/tarot/la-bai/chang-kho");
    await mot();
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-anh]")).toHaveAttribute("href", "/en/tarot/cards/the-fool");   // hreflang của trang
    await page.goto("/gia-dinh");
    await mot();
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-anh]")).toHaveAttribute("href", "/en");
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/en/tarot");
    await mot();
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-viet]")).toBeHidden();   // ZH-2: nằm trong bảng của nút ngôn ngữ
    await page.locator("[data-thanh-dau] [data-testid=nut-ngon-ngu]").click();
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-viet]")).toBeVisible();
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-hoa]")).toHaveAttribute("href", "/zh-hant/tarot");   // BA-3: bản phồn thể đã có Tarot
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });

  test("LANG-1: About / Contact / Disclaimer bản Anh mở được, có hreflang hai chiều, link chân trang bản Anh dẫn tới chúng", async ({ page, request }) => {
    for (const [en, vi] of [["/en/about", "/gioi-thieu"], ["/en/contact", "/lien-he"], ["/en/disclaimer", "/mien-tru-trach-nhiem"]] as const) {
      const html = await (await request.get(en)).text();
      expect(html, en).toContain('<html lang="en"');
      expect(html, en).toMatch(new RegExp(`hreflang="vi" href="[^"]*${vi}"`, "i"));
      const viHtml = await (await request.get(vi)).text();
      expect(viHtml, vi).toMatch(new RegExp(`hreflang="en" href="[^"]*${en}"`, "i"));
      await page.goto(en);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.locator("main").innerText(), en).not.toMatch(VIET);
    }
    await page.goto("/en");
    for (const h of ["/en/about", "/en/contact", "/en/disclaimer"]) await expect(page.getByTestId("chan-trang").locator(`a[href="${h}"]`)).toHaveCount(1);
    expect(await (await request.get("/sitemap-en.xml")).text()).toContain("/en/about");
  });

  test("EN-SUPPORT: /en/support có nút PayPal (liên kết ra paypal.com, tab mới), ví crypto bằng chữ Anh, hreflang hai chiều, nút ở chân trang bản Anh; chân trang bản Việt không đổi", async ({ page, request }) => {
    await page.goto("/en/support");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const nut = page.getByTestId("ung-ho-paypal-nut");
    const href = (await nut.getAttribute("href"))!;
    const x = new URL(href);
    expect(x.origin + x.pathname).toBe("https://www.paypal.com/donate/");
    expect(x.searchParams.get("business")).toBe("donate-e2e@example.com");
    expect(await nut.getAttribute("target")).toBe("_blank");
    expect(await nut.getAttribute("rel")).toContain("noopener");
    await expect(page.getByTestId("ung-ho-vi")).toContainText("TE2eTestWalletAddress000000000000");
    await expect(page.getByTestId("ung-ho-vi").getByRole("button", { name: /Copy .* wallet address/ })).toHaveCount(1);
    expect(await page.locator("main").innerText()).not.toMatch(VIET);
    const html = await (await request.get("/en/support")).text();
    expect(html).toMatch(/hreflang="vi" href="[^"]*\/ung-ho"/i);
    expect(await (await request.get("/ung-ho")).text()).toMatch(/hreflang="en" href="[^"]*\/en\/support"/i);
    expect(await (await request.get("/sitemap-en.xml")).text()).toContain("/en/support");
    await page.goto("/en");
    await expect(page.getByTestId("chan-trang").locator('a[href="/en/support"]')).toHaveCount(1);
    await page.goto("/");
    await expect(page.getByTestId("chan-trang").locator('a[href="/ung-ho"]')).toHaveCount(1);
  });

  test("LANG-1: chấm \"có bản Anh\" chỉ ở trang có trang Anh tương đương; bấm cờ nhớ lựa chọn và thẻ \"Continue in English\" chỉ hiện cho người đã chọn EN", async ({ page }) => {
    // Lúc trang tải dần, thanh đầu trang dự phòng (Suspense) và thanh thật có thể cùng nằm trong DOM — chờ còn một thanh.
    const mot = () => expect(page.locator("[data-thanh-dau]")).toHaveCount(1);
    await page.goto("/tarot");
    await mot();
    await expect(page.locator("[data-thanh-dau] [data-testid=co-ban-anh]")).toHaveCount(1);
    await page.goto("/gia-dinh");
    await mot();
    await expect(page.locator("[data-thanh-dau] [data-testid=co-ban-anh]")).toHaveCount(0);
    // chưa chọn gì → không có thẻ
    await page.goto("/tarot");
    await mot();
    await expect(page.getByTestId("goi-y-ngon-ngu-nho")).toHaveCount(0);
    // bấm cờ EN → nhớ; quay lại bản Việt → thẻ trỏ đúng trang tương đương
    await page.locator("[data-thanh-dau] [data-testid=nut-ngon-ngu]").click();
    await page.locator("[data-thanh-dau] [data-testid=doi-tieng-anh]").click();
    await page.waitForURL(/\/en\/tarot$/);
    expect(await page.evaluate(() => localStorage.getItem("hbt.ngon_ngu"))).toBe("en");
    await page.goto("/tarot");
    await mot();
    await expect(page.getByTestId("goi-y-ngon-ngu-nho")).toBeVisible();
    await expect(page.getByTestId("goi-y-ngon-ngu-nho").locator("a")).toHaveAttribute("href", "/en/tarot");
    // đóng → không hiện lại trong phiên
    await page.getByTestId("goi-y-ngon-ngu-nho").getByRole("button", { name: "Dismiss" }).click();
    await page.goto("/than-so");
    await mot();
    await expect(page.getByTestId("goi-y-ngon-ngu-nho")).toHaveCount(0);
    // chọn VI ở cờ bản Anh → không bao giờ thấy thẻ
    await page.goto("/en/tarot");
    await mot();
    await page.locator("[data-thanh-dau] [data-testid=nut-ngon-ngu]").click();
    await page.locator("[data-thanh-dau] [data-testid=doi-tieng-viet]").click();
    await page.waitForURL(/\/tarot$/);
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.getByTestId("goi-y-ngon-ngu-nho")).toHaveCount(0);
  });

  test("LANG-1: trang chủ /en cùng bố cục trang chủ bản Việt (hình vòng số, ô vào, bảng so sánh, lưới mảng), link không rơi khỏi /en", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByTestId("hero").locator("svg").first()).toBeVisible();
    await expect(page.getByTestId("hero-diem")).toContainText("No account needed");
    await expect(page.getByTestId("khoi-doc-ghep")).toContainText("Your Year Ahead");
    await expect(page.getByTestId("en-cach-lam")).toContainText("How a reading is built");
    const ngoai = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>("main a")].filter((a) => a.origin === location.origin).map((a) => a.pathname).filter((h) => !h.startsWith("/en")));
    expect(ngoai).toEqual([]);
    expect(await page.locator("main").innerText()).not.toMatch(VIET);
    await page.goto("/");
    await expect(page.getByTestId("en-cach-lam")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bạn là");
  });

  test("bản Việt giữ khung cũ: chữ Việt, không có nút đổi sang tiếng Việt trong khung", async ({ page }) => {
    await page.goto("/tarot");
    await expect(page.getByRole("banner")).toContainText("Hiểu Bản Thân");
    await expect(page.getByRole("contentinfo")).toContainText("Bảo lưu mọi quyền");
    await expect(page.locator("[data-thanh-dau] [data-testid=doi-tieng-viet], [data-testid=chan-trang] [data-testid=doi-tieng-viet]")).toHaveCount(0);
    await expect(page.locator("[data-thanh-mang=tarot]:visible [data-muc=la_bai]")).toHaveAttribute("href", "/tarot/la-bai");
  });
});

test.describe("hồ sơ chung giữa hai ngôn ngữ (việc 4)", () => {
  test("hồ sơ cũ hbt.en.profile.v1 chuyển MỘT lần sang hồ sơ chung, bản Việt đọc được", async ({ page }) => {
    await page.goto("/en/privacy");
    await page.evaluate(() => {
      localStorage.removeItem("hbt.hoso.v1");
      localStorage.setItem("hbt.en.profile.v1", JSON.stringify({ name: "Mary O'Brien", nickname: "Mo", day: 7, month: 3, year: 1990, method: "tong_het" }));
    });
    await page.goto("/en/numerology");
    await expect(page.getByTestId("ten-chinh")).toContainText("Mary O'Brien");
    const may = await page.evaluate(() => ({ cu: localStorage.getItem("hbt.en.profile.v1"), moi: JSON.parse(localStorage.getItem("hbt.hoso.v1") ?? "null"), dd: localStorage.getItem("hbt.thanso_dd") }));
    expect(may.cu).toBeNull();
    expect(may.moi).toMatchObject({ ho_ten: "Mary O'Brien", ten_khac: "Mo", ngay: 7, thang: 3, nam: 1990 });
    expect(may.dd).toBe("tong_het");
  });

  test("hồ sơ chung có sẵn thắng hồ sơ cũ; hồ sơ nhập ở bản Việt hiện ở bản Anh", async ({ page }) => {
    await page.goto("/en/privacy");
    await page.evaluate(() => {
      localStorage.setItem("hbt.hoso.v1", JSON.stringify({ v: 1, ho_ten: "Nguyen An", ngay: 24, thang: 10, nam: 1988, gio: "09:30", tao_luc: new Date().toISOString() }));
      localStorage.setItem("hbt.en.profile.v1", JSON.stringify({ name: "Someone Else", day: 1, month: 1, year: 2000, method: "tung_phan" }));
    });
    await page.goto("/en/numerology");
    await expect(page.getByTestId("ten-chinh")).toContainText("Nguyen An");
    const may = await page.evaluate(() => ({ cu: localStorage.getItem("hbt.en.profile.v1"), moi: JSON.parse(localStorage.getItem("hbt.hoso.v1") ?? "null") }));
    expect(may.cu).toBeNull();
    expect(may.moi).toMatchObject({ ho_ten: "Nguyen An", gio: "09:30" });   // trường bản Việt (giờ sinh) không mất
  });
});

test("NAM-1 bản Anh: HTML trang /en không lộ \"{nam}\", tab dưới hiện năm thật", async ({ page, request }) => {
  for (const u of ["/en", "/en/feng-shui", "/en/tarot"]) {
    const html = await (await request.get(u)).text();
    expect(html, u).not.toContain("{nam}");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/feng-shui");
  await expect(page.locator("body")).not.toContainText("{nam}");
  await expect(page.getByRole("navigation").last()).toContainText(/Year 20\d\d/);
});

test("LANG-6: tab dưới điện thoại bản Anh đủ 5 tab như bản Việt (bù Tarot vì Tài khoản chưa mở), tab đang ở sáng đúng; nút nhập ngày sinh có ở bản Anh", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const u of ["/en", "/"]) {
    await page.goto(u);
    await expect(page.locator("[data-thanh-duoi] li")).toHaveCount(5);
  }
  await page.goto("/en/tarot");
  // Thanh tab nằm trong Suspense (khung chờ → bản có năm thật): lúc React đang đổi chỗ, trang có HAI thanh trong chốc lát →
  // chờ còn một thanh rồi mới soi tab đang sáng (không thì locator báo "2 elements" ngay, không thử lại).
  await expect(page.locator("[data-thanh-duoi]")).toHaveCount(1);
  await expect(page.locator("[data-thanh-duoi] a[aria-current=page]")).toHaveAttribute("href", "/en/tarot");
  // Menu đầu trang máy tính không thêm mục Tarot ngang hàng (Tarot vẫn nằm trong Metaphysics).
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");
  await expect(page.locator("[data-thanh-dau] nav a[href='/en/tarot']").filter({ hasText: /^Tarot$/ })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const u of ["/en/numerology", "/en/bazi", "/en/zi-wei-dou-shu", "/en/year-ahead", "/en/portrait"]) {
    await page.goto(u);
    await expect(page.getByTestId("nut-xuong-form"), u).toBeVisible();
    await expect(page.getByTestId("nut-xuong-form"), u).not.toContainText(/[ăâđêôơư]/i);
  }
});

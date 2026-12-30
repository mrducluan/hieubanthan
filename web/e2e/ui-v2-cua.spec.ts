// Soát PR #469 (UI-V2, 2026-12-08) — ba cửa kiểm cho lỗi đã lọt qua CI xanh (docs/harness/LOI-LOT.md):
// 1. MÀU MỨC "cần lưu ý" phải là HỔ PHÁCH ở cả nền Sáng và Tối (VH-1, LG-ĐS, KM-2… — "không đỏ"). Đo màu TÍNH ĐƯỢC của
//    token và của phần tử thật trên trang, không so một mã màu cố định (đổi sắc độ vẫn được, đổi sang đỏ thì đỏ test).
// 2. TƯƠNG PHẢN chữ / nền tính được ≥ 4,5:1 (chữ thường) cho các chỗ hay sai: mục menu đang chọn, nút chính, nhãn Sao,
//    chữ ngọc / vàng / hổ phách — ở CẢ HAI chế độ (test cũ chỉ đo vùng Giấy cổ của lá số).
// 3. KHÁCH không nạp supabase-js và không có thẻ Ví Sao (PERF-2, UX-NM). Lưu ý: e2e tắt Supabase nên cửa này chỉ bắt được
//    lỗi ngoài công tắc `coTaiKhoan()`; nhánh "đã bật Supabase" được đo bằng tay khi soát (mô tả PR ghi số đo).
import { expect, test, type Page } from "@playwright/test";

type CheDo = "light" | "dark";

async function mo(page: Page, duong: string, cheDo: CheDo) {
  await page.addInitScript((m) => { try { localStorage.setItem("hbt.theme", m); } catch { /* bỏ qua */ } }, cheDo);
  await page.goto(duong, { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", cheDo);
}

/** Sắc độ (0–360) của "r g b" hoặc "rgb(r, g, b)". */
const SAC = `(c) => {
  const m = String(c).match(/(\\d+(?:\\.\\d+)?)[ ,]+(\\d+(?:\\.\\d+)?)[ ,]+(\\d+(?:\\.\\d+)?)/);
  if (!m) return null;
  let [r, g, b] = [m[1], m[2], m[3]].map((x) => Number(x) / 255);
  const M = Math.max(r, g, b), n = Math.min(r, g, b), d = M - n;
  if (d < 0.08) return null;   // gần xám: không có sắc
  let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}`;

// Hổ phách = cam vàng. Đỏ son / san hô (#DC2642, #FB7185…) có sắc < 12° hoặc > 330°.
const HO_PHACH: [number, number] = [15, 50];

for (const cheDo of ["light", "dark"] as const) {
  test(`màu "cần lưu ý" là hổ phách, không đỏ — ${cheDo}`, async ({ page }) => {
    await mo(page, "/ky-mon", cheDo);
    const token = await page.evaluate((sac) => {
      const f = new Function(`return ${sac}`)() as (c: string) => number | null;
      const cs = getComputedStyle(document.documentElement);
      return Object.fromEntries(["--chuy", "--chuy-chu", "--vh-can"].map((k) => [k, f(cs.getPropertyValue(k))]));
    }, SAC);
    for (const [k, h] of Object.entries(token)) {
      expect(h, `${k} phải có sắc`).not.toBeNull();
      expect(h!, `${k} = ${h}° nằm ngoài dải hổ phách`).toBeGreaterThanOrEqual(HO_PHACH[0]);
      expect(h!, `${k} = ${h}° nằm ngoài dải hổ phách`).toBeLessThanOrEqual(HO_PHACH[1]);
    }
    // Phần tử thật: ô "Nên chậm" của bàn Kỳ Môn (the-chuy) — đợi bàn tải.
    const o = page.locator(".the-chuy").first();
    await expect(o).toBeVisible({ timeout: 30_000 });
    const sacO = await page.evaluate((sac) => {
      const f = new Function(`return ${sac}`)() as (c: string) => number | null;
      return [...document.querySelectorAll(".the-chuy, [data-muc='can_chu_dong'], .hop-nb[data-loai='luu_y']")]
        .map((e) => f(getComputedStyle(e).borderTopColor)).filter((h) => h !== null);
    }, SAC);
    expect(sacO.length).toBeGreaterThan(0);
    for (const h of sacO) {
      expect(h!).toBeGreaterThanOrEqual(HO_PHACH[0]);
      expect(h!).toBeLessThanOrEqual(HO_PHACH[1]);
    }
  });
}

/** Tương phản chữ / nền tính được: nền = chồng mọi lớp nền (kể cả alpha) từ phần tử lên tới gốc; nền gradient → lấy
 *  điểm màu KÉM nhất trong các điểm dừng. Trả danh sách chỗ dưới ngưỡng. */
const DO_TUONG_PHAN = `(chon) => {
  const so = (s) => (String(s).match(/[\\d.]+/g) || []).map(Number);
  const rgba = (s) => { const v = so(s); return v.length >= 3 ? [v[0], v[1], v[2], v.length >= 4 ? v[3] : 1] : null; };
  const L = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const tron = (tren, duoi) => tren.slice(0, 3).map((v, i) => v * tren[3] + duoi[i] * (1 - tren[3]));
  const nen = (el) => {
    const lop = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const stops = (cs.backgroundImage.match(/rgba?\\([^)]*\\)/g) || []).map(rgba).filter(Boolean);
      if (stops.length) { lop.push({ stops }); if (stops.every((s) => s[3] >= 0.99)) break; }
      const c = rgba(cs.backgroundColor);
      if (c && c[3] > 0) { lop.push({ stops: [c] }); if (c[3] >= 0.99) break; }
    }
    // chồng từ dưới lên; mỗi lớp gradient thử mọi điểm dừng → nhiều nền khả dĩ
    let ung = [getComputedStyle(document.body).backgroundColor].map(rgba).map((c) => c.slice(0, 3));
    for (const l of lop.reverse()) ung = ung.flatMap((d) => l.stops.map((s) => tron(s, d)));
    return ung;
  };
  const loi = [];
  for (const sel of chon) for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || !(el.textContent || "").trim()) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || Number(cs.opacity) < 0.5) continue;
    const chu = rgba(cs.color); if (!chu || chu[3] < 0.5) continue;
    const co = parseFloat(cs.fontSize), dam = Number(cs.fontWeight) >= 700;
    const nguong = co >= 24 || (co >= 18.66 && dam) ? 3 : 4.5;
    const kem = Math.min(...nen(el).map((n) => cr(tron(chu, n), n)));
    if (kem < nguong) loi.push(sel + " «" + el.textContent.trim().slice(0, 24) + "» " + kem.toFixed(2) + ":1");
  }
  return loi;
}`;

const CHON = [
  "[data-thanh-dau] [aria-current='page']", ".btn-primary-v2", ".nhan-sao", ".text-jade", ".text-gold",
  ".text-\\[rgb\\(var\\(--chuy-chu\\)\\)\\]", ".text-\\[rgb\\(var\\(--tot-chu\\)\\)\\]", ".chip-muc",
];

for (const cheDo of ["light", "dark"] as const) {
  for (const duong of ["/", "/ky-mon", "/than-so", "/goi-xem", "/xem-ngay-tot"]) {
    test(`tương phản chữ ≥ AA — ${duong} · ${cheDo}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await mo(page, duong, cheDo);
      await page.waitForLoadState("networkidle").catch(() => undefined);
      const loi = await page.evaluate((arg) => (new Function(`return ${arg.f}`)() as (c: string[]) => string[])(arg.chon), { f: DO_TUONG_PHAN, chon: CHON });
      expect(loi, loi.join("\n")).toEqual([]);
    });
  }
}

test("khách: không tải supabase-js, không gọi Supabase, không có thẻ Ví Sao", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const goi: string[] = [];
  page.on("request", (r) => { const u = r.url(); if (/supabase/i.test(u)) goi.push(u); });
  await page.goto("/goi-xem", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("tb-menu")).toBeVisible();
  await page.mouse.wheel(0, 600);              // tương tác đầu tiên mở choRanh()
  await page.waitForTimeout(1_500);
  expect(goi).toEqual([]);
  await expect(page.getByTestId("tb-vi")).toHaveCount(0);
  // Thanh trên không còn nút "Ví Sao" mời nạp hiện sẵn (mục "Nạp Sao" trong menu Tài khoản vẫn còn, ẩn tới khi mở menu).
  await expect(page.locator("[data-thanh-dau] a[href='/nap-sao']:visible")).toHaveCount(0);
});

test("thanh bên theo nhóm việc: KHÔNG thêm link vào HTML máy chủ, số bộ môn tự đếm, Vừa xem, thu gọn đúng ngay lượt vẽ đầu", async ({ page, request }) => {
  const html = await (await request.get("/than-so")).text();
  const aside = html.match(/<aside[^>]*data-thanh-ben[\s\S]*?<\/aside>/)?.[0] ?? "";
  expect(aside, "khung thanh bên phải có trong HTML máy chủ").not.toBe("");
  expect((aside.match(/<a /g) ?? []).length, "thanh bên không được thêm link vào HTML máy chủ").toBe(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tu-vi", { waitUntil: "domcontentloaded" });
  const ben = page.getByTestId("tb-menu");
  await expect(ben.locator("a[aria-current='page']")).toHaveAttribute("href", "/tu-vi");
  // Ba nhóm việc; tên nhóm bộ môn mang đúng số mục đang hiện (không ghi cứng).
  await expect(ben.locator("[data-nhom]")).toHaveCount(3);
  const soMuc = await ben.locator("[data-nhom='bo_mon'] a").count();
  await expect(ben.locator("[data-nhom='bo_mon'] button").first()).toContainText(`${soMuc} bộ môn`);
  // Đi sang trang khác → "Vừa xem" có Tử vi (chỉ lưu trên máy).
  await ben.locator("a[data-ma='bat_tu']").click();
  await expect(page).toHaveURL(/\/bat-tu$/);
  await expect(page.getByTestId("tb-vua-xem").locator("a[data-ma='tu_vi']")).toBeVisible();
  // Gập một nhóm khác nhóm đang mở → nhớ sau tải lại.
  await ben.locator("[data-nhom='quyet_dinh'] button").first().click();
  await expect(ben.locator("[data-nhom='quyet_dinh'] a")).toHaveCount(0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("tb-menu").locator("[data-nhom='quyet_dinh'] a")).toHaveCount(0);

  // Đã thu gọn → tải lại: bề rộng hẹp NGAY khi DOM có (script khởi động), không chờ React.
  await page.evaluate(() => localStorage.setItem("hbt.sidebar.collapsed", "1"));
  await page.reload({ waitUntil: "commit" });
  await page.waitForSelector("[data-thanh-ben]", { state: "attached" });
  const w = await page.evaluate(() => (document.querySelector("[data-thanh-ben]") as HTMLElement).getBoundingClientRect().width);
  expect(w).toBeLessThan(100);
});

test("đổi chủ đề: thẻ theme-color theo chủ đề đang hiện, nhãn nút không nhắc tên hệ điều hành", async ({ page }) => {
  await mo(page, "/", "dark");
  const nut = page.locator("[data-thanh-dau]").getByTestId("nut-doi-chu-de").first();
  await expect(nut).toHaveAttribute("aria-label", "Chuyển sang nền sáng");
  // Máy CI chậm: nút hiện từ HTML máy chủ trước khi React gắn sự kiện, cú bấm đầu có thể rơi vào khoảng ấy → còn tối thì bấm lại.
  await expect(async () => {
    if (await page.locator("html").getAttribute("data-theme") !== "light") await nut.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light", { timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  const mau = await page.locator('meta[name="theme-color"]').evaluateAll((ms) => ms.map((m) => (m as HTMLMetaElement).content));
  expect(new Set(mau)).toEqual(new Set(["#ebf0f7"]));
});

// Lỗi tìm ra khi chụp ảnh soát #469: bản build gộp `backdrop-filter` + `-webkit-backdrop-filter` thành một dòng -webkit-,
// Chrome không đọc → thanh dính trong suốt 12 %, chữ phía dưới lộ qua. Cửa: mọi thanh dính phải có mờ kính thật.
test("thanh dính có mờ kính thật trên Chromium (backdrop-filter không bị bộ nén CSS làm mất)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mo(page, "/bat-tu", "light");
  const loc = await page.evaluate(() => [...document.querySelectorAll("[data-thanh-dau], [data-thanh-ben]")]
    .map((e) => getComputedStyle(e).backdropFilter));
  expect(loc.length).toBeGreaterThanOrEqual(2);
  for (const f of loc) expect(f).toContain("blur");
});

test("chân trang: kênh mạng xã hội là logo thương hiệu, không chữ; tên kênh vẫn có cho trình đọc màn hình", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const mxh = page.getByTestId("chan-trang-mxh");
  const nut = mxh.locator("a");
  await expect(nut.first()).toBeVisible();
  const n = await nut.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const a = nut.nth(i);
    await expect(a.locator("svg path")).toHaveCount(1);
    expect((await a.innerText()).trim()).toBe("");
    await expect(a).toHaveAttribute("aria-label", /Hiểu Bản Thân trên /);
    await expect(a).toHaveAttribute("href", /^https:\/\//);
    const b = await a.boundingBox();
    expect(b!.width).toBeGreaterThanOrEqual(40);
  }
});

// HARNESS đợt 1 — cửa bố cục + vùng chạm (docs/harness/HARNESS.md). Kiểm TÍNH CHẤT trên nhiều trang thay vì từng ca:
//   1. ra_ngoai   — ở 360 / 390 / 1280px không cuộn ngang, không phần tử nào nằm ngoài màn hình mà không bị khung cắt.
//   2. vung_cham  — ở 390px mọi nút / tab có vùng bấm ≥ 24×24px (WCAG 2.2 mức AA; lớp `vung-cham` được tính).
//   3. tooltip    — bấm từng thuật ngữ trên lá số mẫu ở 360 / 390px: hộp giải nghĩa phải nằm trọn trong màn hình và
//                   không bị khung cha cắt / nội dung khác che
//                   (lỗi PR #449: lật trái/phải theo nửa màn hình vẫn tràn).
//   4. thanh_dau  — 360 → 1280px, cả bản Việt và bản Anh: logo, từng mục menu, cụm nút bên phải không đè nhau, nhãn một dòng;
//                   đủ menu máy tính HOẶC nút Menu + tab dưới (lỗi 25/12/2026: menu máy tính hiện từ 768px đè lên tên site).
//   5. hinh_dau   — 1024–1440px, thanh bên trái mở và thu gọn, bản Việt và /en: hình cột phải của đầu trang công cụ
//                   (DauMang) không đè lên dòng chữ nào (lỗi 25/12/2026: thanh bên lấy ~244px, hình tràn sang cột chữ).
// Nợ cũ ghi theo trang trong e2e/no-bo-cuc.json, luật "bánh cóc": vượt sổ → đỏ; ít hơn sổ → cũng đỏ, đòi hạ sổ (sổ không
// bao giờ rộng hơn thực tế). Nợ nào sửa ở PR nào thì ghi trong `_ghi_chu`.
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { TRANG } from "./trang-chinh";

const NO = JSON.parse(fs.readFileSync(path.join(__dirname, "no-bo-cuc.json"), "utf8")) as {
  ra_ngoai: Record<string, number>; vung_cham: Record<string, number>; tooltip: Record<string, string>;
};

const RONG = [360, 390, 1280];
const LA_SO_MAU = "/tu-vi/la-so-mau/menh-vo-chinh-dieu";

async function moTrang(page: Page, duong: string) {
  await page.goto(duong, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
}

/** Phần tử nằm ngoài màn hình mà không có khung nào cắt nó (con của SVG xét theo chính thẻ SVG). */
const raNgoai = (page: Page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const ds: string[] = [];
  if (document.documentElement.scrollWidth > vw) ds.push(`trang cuộn ngang ${document.documentElement.scrollWidth - vw}px`);
  for (const el of Array.from(document.querySelectorAll("body *"))) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    if (el.closest("[aria-hidden=true],.sr-only")) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || (r.right <= vw + 1 && r.left >= -1)) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    let a = el.parentElement, bi_cat = false;
    while (a && a !== document.body) {
      const o = getComputedStyle(a);
      if (/(hidden|auto|scroll|clip)/.test(o.overflowX)) {
        const ar = a.getBoundingClientRect();
        if (ar.right <= vw + 1 && ar.left >= -1) { bi_cat = true; break; }
      }
      a = a.parentElement;
    }
    if (!bi_cat) ds.push(`${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").slice(0, 40)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
  }
  return ds;
});

/** Nút / tab nhìn thấy có vùng bấm < 24×24px (giả ::after của `vung-cham` được tính; chữ nằm trong dòng văn được miễn). */
const nutNho = (page: Page) => page.evaluate(() => {
  const ds: string[] = [];
  for (const el of Array.from(document.querySelectorAll<HTMLElement>("button, [role=button], [role=tab], [role=switch]"))) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || (el as HTMLButtonElement).disabled || el.closest("[aria-hidden=true]")) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "inline") continue;
    let h = r.height, w = r.width;
    const af = getComputedStyle(el, "::after");
    if (af.content !== "none" && af.position === "absolute") { h = Math.max(h, parseFloat(af.height) || 0); w = Math.max(w, parseFloat(af.width) || 0); }
    if (h < 24 || w < 24) ds.push(`"${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}" ${Math.round(w)}×${Math.round(h)}`);
  }
  return ds;
});

/** So với sổ nợ — trả lời nhắn lỗi (rỗng = khớp). Gom cả trang rồi mới báo để một lần chạy thấy hết. */
function soNo(loai: string, khoa: string, thay: string[], cho: number): string[] {
  const tin = `${loai} "${khoa}": ${thay.length} chỗ, sổ nợ e2e/no-bo-cuc.json cho ${cho}\n    ${thay.slice(0, 12).join("\n    ")}`;
  if (thay.length > cho) return [`VƯỢT SỔ NỢ — ${tin}`];
  if (thay.length < cho) return [`Nợ đã giảm — hạ sổ nợ "${khoa}" xuống ${thay.length} (sổ không được rộng hơn thực tế)`];
  return [];
}
const bao = (loi: string[]) => expect(loi, loi.join("\n")).toEqual([]);

for (const rong of RONG) {
  test(`cửa bố cục ${rong}px: không phần tử nào ra ngoài màn hình`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: rong, height: 800 });
    const loi: string[] = [];
    for (const duong of TRANG) {
      await moTrang(page, duong);
      loi.push(...soNo("ra_ngoai", `${rong} ${duong}`, await raNgoai(page), NO.ra_ngoai[`${rong} ${duong}`] ?? 0));
    }
    bao(loi);
  });
}

const RONG_THANH_DAU = [360, 390, 768, 800, 900, 1000, 1009, 1023, 1024, 1100, 1279, 1280];

/** Lỗi của thanh đầu trang: hai phần đè nhau, chữ tràn khỏi ô của nó, nhãn gãy dòng, trang cuộn ngang. */
const loiThanhDau = (page: Page) => page.evaluate(() => {
  const ds: string[] = [];
  const dau = document.querySelector<HTMLElement>("[data-thanh-dau]");
  if (!dau) return ["không thấy thanh đầu trang"];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw) ds.push(`trang cuộn ngang ${document.documentElement.scrollWidth - vw}px`);
  const hien = (el: Element) => el.getClientRects().length > 0;
  const menu = dau.querySelector("[data-testid=menu-dau-trang]")!;
  const nutMenu = dau.querySelector("[data-testid=nut-menu]")!;
  const tab = document.querySelector("[data-thanh-duoi]")!;
  const muc = Array.from(menu.children).filter(hien);
  if (hien(menu) === hien(nutMenu) || hien(nutMenu) !== hien(tab)) ds.push("phải có đúng một trong hai: menu máy tính, hoặc nút Menu + tab dưới");
  // Mép thật của CHỮ (không phải của ô): ô co lại thì chữ tràn ra ngoài mà khung ô vẫn không đè ai. Bỏ bảng menu con đang đóng.
  const mep = (el: Element) => {
    const o = el.getBoundingClientRect();
    let trai = o.left, phai = o.right;
    for (const c of Array.from(el.querySelectorAll("*"))) {
      if (!hien(c) || c.closest("svg") !== null && c.tagName.toLowerCase() !== "svg") continue;
      const r = c.getBoundingClientRect();
      if (r.width < 2) continue;
      trai = Math.min(trai, r.left); phai = Math.max(phai, r.right);
    }
    return { trai, phai, ten: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 20) };
  };
  const hang = dau.firstElementChild!;
  const phan = [hang.firstElementChild!, ...muc, hang.lastElementChild!].map(mep);
  phan.forEach((p, i) => {
    const truoc = phan[i - 1];
    if (p.trai < 0 || p.phai > vw) ds.push(`"${p.ten}" ra ngoài màn hình [${Math.round(p.trai)}..${Math.round(p.phai)}]`);
    if (truoc && p.trai < truoc.phai) ds.push(`"${truoc.ten}" đè "${p.ten}" ${Math.round(truoc.phai - p.trai)}px`);
  });
  for (const el of [hang.firstElementChild!.querySelector("span")!, ...muc.map((m) => (m.matches("a") ? m : m.querySelector("a")!))]) {
    const chu = document.createRange();
    chu.selectNodeContents(el);
    if (new Set(Array.from(chu.getClientRects()).map((r) => Math.round(r.top))).size > 1) ds.push(`nhãn "${el.textContent}" gãy dòng`);
  }
  return ds;
});

for (const duong of ["/tu-vi", "/en/zi-wei-dou-shu"]) {
  test(`cửa thanh đầu trang ${duong}: không đè nhau, nhãn một dòng ở mọi bề rộng`, async ({ page }) => {
    await moTrang(page, duong);
    await page.evaluate(() => document.fonts.ready);
    const loi: string[] = [];
    for (const rong of RONG_THANH_DAU) {
      await page.setViewportSize({ width: rong, height: 800 });
      loi.push(...(await loiThanhDau(page)).map((l) => `${rong}px: ${l}`));
    }
    bao(loi);
  });
}

test("cửa vùng chạm 390px: nút và tab có vùng bấm ≥ 24×24px", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 800 });
  const loi: string[] = [];
  for (const duong of TRANG) {
    await moTrang(page, duong);
    loi.push(...soNo("vung_cham", duong, await nutNho(page), NO.vung_cham[duong] ?? 0));
  }
  bao(loi);
});

for (const rong of [360, 390]) {
  test(`cửa tooltip thuật ngữ ${rong}px: hộp giải nghĩa nằm trọn trong màn hình`, async ({ page }) => {
    test.setTimeout(180_000);
    // Số chỗ tràn phụ thuộc chỗ xuống dòng của chữ (lệch được giữa các máy) → nợ ghi dạng có / không thay vì đếm:
    // đang nợ thì test được KỲ VỌNG hỏng; sửa xong mà chưa xoá nợ → Playwright báo "đạt ngoài dự kiến" (đỏ).
    const no = NO.tooltip[String(rong)];
    test.fail(Boolean(no), no);
    await page.setViewportSize({ width: rong, height: 800 });
    await moTrang(page, LA_SO_MAU);
    const nut = page.locator("button[data-thuat-ngu]:visible");
    const n = await nut.count();
    expect(n, "lá số mẫu phải có thuật ngữ để thử").toBeGreaterThan(10);
    const tran: string[] = [];
    for (let i = 0; i < n; i++) {
      const el = nut.nth(i);
      await el.scrollIntoViewIfNeeded();
      await el.click();
      const r = await page.getByRole("tooltip").first().boundingBox();
      expect(r, `thuật ngữ thứ ${i + 1} không mở hộp giải nghĩa`).not.toBeNull();
      if (r && (r.x < 0 || r.x + r.width > rong)) tran.push(`"${(await el.textContent())?.trim()}" [${Math.round(r.x)}..${Math.round(r.x + r.width)}]`);
      // Nằm trong màn hình chưa đủ: khung cha có overflow hidden (vd .glass) hay nội dung xếp lớp trên có thể CẮT / CHE hộp.
      // Bốn điểm trong của hộp phải thuộc chính hộp khi hỏi trình duyệt "điểm này là phần tử nào". Lùi 14px vào trong:
      // góc hộp bo tròn 12px, điểm sát góc nằm ngoài phần bo nên trình duyệt trả phần tử phía sau (báo nhầm).
      else if (await page.getByRole("tooltip").first().evaluate((t) => {
        const r = t.getBoundingClientRect();
        const L = 14;
        const goc: [number, number][] = [[r.left + L, r.top + L], [r.right - L, r.top + L], [r.left + L, r.bottom - L], [r.right - L, r.bottom - L]];
        return goc.some(([x, y]) => y < innerHeight && !t.contains(document.elementFromPoint(x, y)));
      })) tran.push(`"${(await el.textContent())?.trim()}" bị khung cha cắt / che`);
      await page.keyboard.press("Escape");
    }
    expect(tran, `Hộp giải nghĩa tràn màn hình ${rong}px ở ${tran.length} thuật ngữ:\n  ${tran.slice(0, 12).join("\n  ")}`).toEqual([]);
  });
}

// Mọi trang dùng DauMang có hình; thêm công cụ mới có hình = thêm vào đây (cả hai ngôn ngữ).
const DAU_MANG: Record<string, string[]> = {
  "bản Việt": ["/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/than-so"],
  "/en": ["/en/zi-wei-dou-shu", "/en/bazi", "/en/i-ching", "/en/feng-shui", "/en/face-reading", "/en/tarot", "/en/numerology"],
};
const RONG_DAU = [1024, 1060, 1100, 1140, 1180, 1220, 1279, 1280, 1330, 1440];

/** Khung chữ (từng dòng) và khung hộp ở cột chữ của đầu trang so với khung hình; `hien` = hình đang hiện. */
const doHinhDau = (page: Page) => page.evaluate(() => {
  const hinh = document.querySelector<SVGElement>("[data-testid=hinh-dau-mang]");
  const dau = hinh?.closest("header");
  if (!hinh || !dau) return null;
  const h = hinh.getBoundingClientRect();
  if (!h.width) return { hien: false, de: [] as string[] };
  const LE = 16; // hình phải cách chữ ít nhất 16px, không chỉ "vừa chạm"
  const cham = (r: DOMRect) => r.width > 0 && r.height > 0 && r.left < h.right && r.right + LE > h.left && r.top < h.bottom && r.bottom > h.top;
  const de: string[] = [];
  const di = document.createTreeWalker(dau, NodeFilter.SHOW_TEXT);
  for (let n = di.nextNode(); n; n = di.nextNode()) {
    if (!n.textContent?.trim() || hinh.contains(n)) continue;
    const v = document.createRange();
    v.selectNodeContents(n);
    if (Array.from(v.getClientRects()).some(cham)) de.push(`hình đè chữ "${n.textContent.trim().slice(0, 40)}"`);
  }
  const tl = dau.querySelector("[data-testid=tra-loi-nhanh-dau]");
  // Chừa chỗ cho hình không được bóp cột chữ quá hẹp (H1 cỡ 48px cần ≥ 34rem).
  const cot = dau.firstElementChild!.getBoundingClientRect().width;
  if (cot < 543) de.push(`cột chữ chỉ còn ${Math.round(cot)}px`);
  if (tl && cham(tl.getBoundingClientRect())) de.push("hình đè khung Trả lời nhanh");
  return { hien: true, de };
});

for (const [ten, ds] of Object.entries(DAU_MANG)) {
  test(`cửa hình đầu trang ${ten}: hình không đè chữ ở 1024–1440px, thanh bên mở và thu gọn`, async ({ page }) => {
    test.setTimeout(180_000);
    const loi: string[] = [];
    for (const duong of ds) {
      await page.setViewportSize({ width: 1440, height: 800 });
      await page.goto(duong, { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-thanh-ben]"), `${duong}: thanh bên trái phải hiện để đo đúng cột nội dung`).toBeVisible();
      await expect(page.getByTestId("hinh-dau-mang"), `${duong}: 1440px đủ chỗ thì hình phải hiện`).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      for (const sb of ["mo", "gon"]) {
        await page.evaluate((v) => { document.documentElement.dataset.sb = v; }, sb);
        for (const rong of RONG_DAU) {
          await page.setViewportSize({ width: rong, height: 800 });
          const d = await doHinhDau(page);
          if (!d) loi.push(`${duong} ${rong}px: không thấy hình trong đầu trang`);
          else if (d.de.length) loi.push(`${duong} ${rong}px, thanh bên ${sb}: ${d.de.join(", ")}`);
        }
      }
    }
    bao(loi);
  });
}

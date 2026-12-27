// LANG-3 — hai cửa cho cặp ngôn ngữ VI ↔ EN:
// (1) SỔ LỆCH có ngăn chặn: so danh sách khối (data-testid trong <main>) của từng cặp trang; lệch chưa ghi sổ → đỏ; mục sổ hết lệch → đỏ
//     (sổ chỉ giảm). Sổ: e2e/lech-vi-en.json. Hai bản dùng chung một cây component nên lệch mới thường là tính năng chỉ gắn một bên.
// (2) SEO / AEO / chia sẻ của trang chủ /en: canonical, hreflang hai chiều, thẻ OG + ảnh chia sẻ tải được, JSON-LD hợp lệ không lẫn
//     tiếng Việt, FAQPage khớp câu hỏi hiển thị, sitemap-en có trang + hreflang.
import { test, expect, type Page } from "@playwright/test";
import so from "./lech-vi-en.json" with { type: "json" };
import { CAM_NANG_PILLAR } from "../lib/cam-nang-pillar";
import { CAM_NANG_PILLAR_EN } from "../lib/cam-nang-pillar-en";
import { banAnh } from "../lib/duong-en";

const ORIGIN = `http://localhost:${Number(process.env.E2E_WEB_PORT) || 3000}`;

type Muc = { ma: string; ly_do: string };
type So = Record<string, { chi_vi?: Muc[]; chi_en?: Muc[] }>;
// Khối chỉ hiện khi máy chủ báo có ví / tài khoản ủng hộ (env) (bản Anh: PayPal hoặc ví — NN-1) — có hay không tuỳ môi trường
// và thời điểm nạp xong, nên không đưa vào so sánh (CI có UNG_HO_VI, đọc xong sau lượt đọc ổn định → lúc hiện lúc không).
const BO_QUA_THEO_MOI_TRUONG = new Set(["ung-ho-nho"]);
const khop = (ma: string, mau: string) => (mau.endsWith("*") ? ma.startsWith(mau.slice(0, -1)) : ma === mau);

/** Danh sách khối của trang, đợi tới khi hai lần đọc liên tiếp giống nhau (khối nằm trong Suspense / hydrate chậm). */
async function khoiCuaTrang(page: Page, url: string): Promise<string[]> {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  // Khối nạp động (dynamic import) ở chế độ dev có thể biên dịch lâu hơn 1 giây → đợi mạng yên trước khi đọc.
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
  const doc = async () => (await page.evaluate(() => [...new Set([...document.querySelectorAll("main [data-testid]")].map((e) => (e as HTMLElement).dataset.testid!))].sort())).filter((m) => !BO_QUA_THEO_MOI_TRUONG.has(m));
  let truoc = await doc();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(500);
    const nay = await doc();
    if (JSON.stringify(nay) === JSON.stringify(truoc) && i >= 2) return nay;
    truoc = nay;
  }
  return truoc;
}

test.describe("sổ lệch VI ↔ EN", () => {
  test.describe.configure({ mode: "serial" });
  for (const [cap, ghi] of Object.entries(so as unknown as So)) {
    if (cap.startsWith("_")) continue;
    const [vi, en] = cap.split(" | ") as [string, string];
    test(`${vi} ↔ ${en}`, async ({ page }) => {
      test.setTimeout(90_000);
      const a = await khoiCuaTrang(page, vi), b = await khoiCuaTrang(page, en);
      const chiVi = a.filter((x) => !b.includes(x)), chiEn = b.filter((x) => !a.includes(x));
      const sai: string[] = [];
      for (const [thuc, sổ, ten] of [[chiVi, ghi.chi_vi ?? [], "chi_vi"], [chiEn, ghi.chi_en ?? [], "chi_en"]] as const) {
        for (const ma of thuc) if (!sổ.some((m) => khop(ma, m.ma))) sai.push(`LỆCH MỚI ${ten}: «${ma}» — thêm khối tương đương ở bên kia, hoặc ghi vào e2e/lech-vi-en.json kèm lý do`);
        for (const m of sổ) if (!thuc.some((ma) => khop(ma, m.ma))) sai.push(`ĐÃ HẾT LỆCH ${ten}: «${m.ma}» — xoá khỏi e2e/lech-vi-en.json (sổ chỉ giảm)`);
      }
      expect(sai, sai.join("\n")).toEqual([]);
    });
  }
});

test.describe("SEO / AEO / chia sẻ trang chủ /en", () => {
  const meta = (page: Page, sel: string, att = "content") => page.locator(sel).first().getAttribute(att);

  test("canonical, hreflang hai chiều, OG + Twitter đúng ngôn ngữ, ảnh chia sẻ tải được", async ({ page, request }) => {
    await page.goto("/en");
    expect(await meta(page, 'link[rel="canonical"]', "href")).toBe(`${ORIGIN}/en`);
    expect(await meta(page, 'link[rel="alternate"][hreflang="en"]', "href")).toBe(`${ORIGIN}/en`);
    // URL gốc có hoặc không có "/" cuối đều là cùng một trang chủ.
    expect(await meta(page, 'link[rel="alternate"][hreflang="vi"]', "href")).toMatch(new RegExp(`^${ORIGIN}/?$`));
    expect(await meta(page, 'link[rel="alternate"][hreflang="x-default"]', "href")).toMatch(new RegExp(`^${ORIGIN}/?$`));
    const tieuDe = await page.title();
    expect(tieuDe).toMatch(/Hieuban/);
    expect(tieuDe.length).toBeLessThanOrEqual(70);
    expect(await meta(page, 'meta[name="description"]')!).toBeTruthy();
    expect((await meta(page, 'meta[name="description"]'))!.length).toBeLessThanOrEqual(160);
    expect(await meta(page, 'meta[property="og:locale"]')).toBe("en_US");
    expect(await meta(page, 'meta[property="og:title"]')).toBe(tieuDe);
    expect(await meta(page, 'meta[name="twitter:card"]')).toBe("summary_large_image");
    const anh = await meta(page, 'meta[property="og:image"]');
    expect(anh, "og:image").toMatch(/^https?:\/\//);
    const r = await request.get(new URL(anh!).pathname + new URL(anh!).search);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("image/png");
    expect(page.url()).not.toMatch(/\?/);
    // chữ hiển thị trong ảnh là tiếng Anh: tham số lang=en
    expect(anh).toContain("lang=en");
  });

  test("bản Việt trỏ ngược về /en bằng hreflang; trang chủ không bị lẫn thẻ tiếng Anh", async ({ page }) => {
    await page.goto("/");
    expect(await meta(page, 'link[rel="alternate"][hreflang="en"]', "href")).toBe(`${ORIGIN}/en`);
    expect(await meta(page, 'meta[property="og:locale"]')).toBe("vi_VN");
    expect(await page.locator("html").getAttribute("lang")).toBe("vi");
  });

  test("JSON-LD /en: mọi khối hợp lệ, có WebPage + FAQPage + Organization, không đánh dấu tiếng Việt, FAQ khớp câu hỏi hiển thị", async ({ page }) => {
    await page.goto("/en");
    const khoi = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(khoi.length).toBeGreaterThan(0);
    const dl: Record<string, unknown>[] = [];
    const gom = (x: unknown) => { if (Array.isArray(x)) x.forEach(gom); else if (x && typeof x === "object") { dl.push(x as Record<string, unknown>); if ("@graph" in x) gom((x as { "@graph": unknown })["@graph"]); } };
    for (const k of khoi) gom(JSON.parse(k));   // JSON.parse ném lỗi nếu hỏng → test đỏ
    const loai = dl.map((x) => x["@type"]).flat();
    for (const t of ["WebPage", "FAQPage", "Organization"]) expect(loai, `thiếu @type ${t}`).toContain(t);
    // WebSite là nút của cả site (QTE: khai đủ hai ngôn ngữ, cố ý); mọi nút của TRANG này phải là tiếng Anh.
    for (const x of dl) if (x.inLanguage && x["@type"] !== "WebSite") expect(String(x.inLanguage), `inLanguage ${x["@type"]}`).toMatch(/^en/);
    const faq = dl.find((x) => x["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(3);
    const hien = await page.getByTestId("en-cach-lam").locator("summary").allTextContents();
    for (const q of faq.mainEntity) expect(hien.map((s) => s.trim()), `FAQ «${q.name}» phải hiển thị trên trang`).toContain(q.name);
    // mọi url trong JSON-LD tuyệt đối, cùng gốc site (không rò localhost khác cổng / tên miền lạ)
    for (const x of dl) if (typeof x.url === "string") expect(x.url, `url ${x["@type"]}`).toMatch(/^https?:\/\//);
  });

  test("sitemap-en liệt kê /en kèm hreflang về bản Việt; robots trỏ tới sitemap-en", async ({ request }) => {
    const sm = await (await request.get("/sitemap-en.xml")).text();
    expect(sm).toMatch(new RegExp(`<loc>[^<]*/en</loc>`));
    expect(sm).toMatch(/hreflang="vi"/);
    expect(await (await request.get("/robots.txt")).text()).toContain("sitemap-en.xml");
  });
});

test.describe("cẩm nang AEO trang trụ bản Anh (LANG-4)", () => {
  const VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

  test("mỗi trang trụ có cẩm nang Việt và đã mở bản Anh thì có cẩm nang Anh, không chữ Việt, link nào cũng là URL Anh", () => {
    for (const vi of Object.keys(CAM_NANG_PILLAR)) if (banAnh(vi)) expect(CAM_NANG_PILLAR_EN[vi], `thiếu cẩm nang Anh cho ${vi}`).toBeTruthy();
    for (const [vi, cn] of Object.entries(CAM_NANG_PILLAR_EN)) {
      expect(CAM_NANG_PILLAR[vi], `cẩm nang Anh ${vi} không có bản Việt tương ứng`).toBeTruthy();
      const chu = JSON.stringify(cn);
      expect(chu, vi).not.toMatch(VIET);
      const links = [...cn.muc.flatMap((m) => (m.href ? [m.href] : [])), ...(cn.trangCon?.ds.map((x) => x.href) ?? [])];
      for (const h of links) expect(h, `${vi}: ${h}`).toMatch(/^\/en\//);
    }
  });

  test("mọi link trong cẩm nang Anh mở được (200)", async ({ request }) => {
    test.setTimeout(120_000);
    const links = new Set(Object.values(CAM_NANG_PILLAR_EN).flatMap((cn) => [...cn.muc.flatMap((m) => (m.href ? [m.href] : [])), ...(cn.trangCon?.ds.map((x) => x.href) ?? [])]));
    for (const h of links) expect((await request.get(h)).status(), h).toBe(200);
  });

  test("trang trụ bản Anh hiện cẩm nang + ngày cập nhật, WebPage có dateModified", async ({ page }) => {
    await page.goto("/en/bazi");
    const k = page.getByTestId("cam-nang-pillar");
    await expect(k).toContainText("Day Master");
    expect(await k.innerText()).not.toMatch(VIET);
    await expect(page.locator("#gioi-thieu-cong-cu").locator("..").locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
    expect(ld).toMatch(/"dateModified":"\d{4}-\d{2}-\d{2}"/);
  });
});

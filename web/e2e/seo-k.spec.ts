// SEO-K (chủ dự án duyệt 2026-10-21) — quyết định từ audit AIO/SEO: nội dung lập trình có phần riêng, link NotFair
// sponsored, tiêu đề có từ khoá, phân trang blog, sitemap trang ngày, ảnh đại diện theo mảng, schema E-E-A-T.
import { test, expect } from "@playwright/test";
import { laLinkNoiBo, sanitizeNotFairArticleHtml } from "../lib/notfair-article";
import { catTrang, docSoTrang, duongTrangSo, soTrang } from "../lib/phan-trang";
import { vanHanh } from "../lib/van-hanh";

test("NotFair: link ra ngoài gắn sponsored nofollow, link về hieuban.com giữ follow", () => {
  expect(laLinkNoiBo("/than-so")).toBe(true);
  expect(laLinkNoiBo("https://www.hieuban.com/blog")).toBe(true);
  expect(laLinkNoiBo("//evil.example/x")).toBe(false);
  const html = sanitizeNotFairArticleHtml('<p><a href="https://notfair.co/x">a</a> <a href="/tu-vi">b</a> <a href="https://hieuban.com/x">c</a></p>');
  expect(html).toContain('<a href="https://notfair.co/x" rel="sponsored nofollow noopener noreferrer">');
  expect(html).toContain('<a href="/tu-vi" rel="noopener noreferrer">');
  expect(html).toContain('<a href="https://hieuban.com/x" rel="noopener noreferrer">');
});

test("phân trang: 24 bài/trang, trang 1 không có /trang/1", () => {
  expect(soTrang(0)).toBe(1);
  expect(soTrang(49)).toBe(3);
  expect(catTrang(Array.from({ length: 30 }, (_, i) => i), 2)).toEqual([24, 25, 26, 27, 28, 29]);
  expect(duongTrangSo("/blog", 1)).toBe("/blog");
  expect(duongTrangSo("/blog", 3)).toBe("/blog/trang/3");
  expect(docSoTrang("01")).toBeNull();
  expect(docSoTrang("2")).toBe(2);
});

test("robots khai 2 sitemap; sitemap ngày đúng cửa sổ; /blog/trang/1 → 308, trang quá số → 404", async ({ request }) => {
  const rb = await (await request.get("/robots.txt")).text();
  expect(rb).toMatch(/Sitemap: .*\/sitemap\.xml/);
  expect(rb).toMatch(/Sitemap: .*\/sitemap-ngay\.xml/);
  const sn = await request.get("/sitemap-ngay.xml");
  expect(sn.status()).toBe(200);
  const locs = [...(await sn.text()).matchAll(/<loc>[^<]*\/xem-ngay-tot\/(\d{4}-\d{2}-\d{2})<\/loc>/g)];
  // Q-I1 (2026-11-05): cửa sổ −7…+90 (chừa 1 ngày hai đầu) → 96 URL, trước là −7…+400.
  expect(locs.length).toBe(96);
  const r1 = await request.get("/blog/trang/1", { maxRedirects: 0 });
  expect(r1.status()).toBe(308);
  expect((await request.get("/blog/trang/999")).status()).toBe(404);
});

test("trang chủ + blog có tiêu đề chứa từ khoá; WebSite có keywords", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("<title>Hiểu Bản Thân (Hieuban): xem huyền học online miễn phí</title>");
  expect(html).toContain('"alternateName":["hieuban.com","Hieuban","Hieu Ban Than","Hiểu Bản"]');
  const blog = await (await request.get("/blog")).text();
  expect(blog).toMatch(/<title>Blog thần số học, Tử vi, phong thuỷ, Kinh Dịch/);
});

// SEO-N (2026-11-10) & SEO-GEO (2026-11-24): trang dịch vụ tự đứng tên từ khoá + thương hiệu,
// trang chủ không tranh từ "Tử vi", "Bát tự", "Thần số học"; Service của site chỉ ở trang chủ (SEO-SR: thay WebApplication).
test("SEO-N: trang dịch vụ có từ khoá + thương hiệu trong tiêu đề; trang chủ không tranh từ khoá", async ({ request }) => {
  const chu = await (await request.get("/")).text();
  const tieuDeChu = /<title>([^<]*)<\/title>/.exec(chu)?.[1] ?? "";
  expect(tieuDeChu).toContain("Hiểu Bản Thân");
  expect(tieuDeChu).not.toMatch(/Tử vi|Bát tự|Thần số học/i);
  expect(chu).toMatch(/"@type":"Service","@id":"[^"]*\/#ung-dung"/);
  for (const [duong, tu] of [["/tu-vi", "Lập lá số Tử vi, xem Tử vi"], ["/bat-tu", "Xem Bát tự"], ["/kinh-dich", "Gieo quẻ Kinh Dịch"], ["/phong-thuy", "Xem hướng nhà hợp tuổi"], ["/than-so", "Xem thần số học"]] as const) {
    const html = await (await request.get(duong)).text();
    const t = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
    expect(t.startsWith(tu), `${duong}: ${t}`).toBe(true);
    expect(t.endsWith("· Hieuban"), `${duong}: ${t}`).toBe(true);   // SEO-TP: hậu tố ngắn
    expect(t.length, t).toBeLessThanOrEqual(60);
    expect(html).not.toMatch(/"@type":"Service","@id":"[^"]*\/#ung-dung"/);
    expect(html).toMatch(new RegExp(`"@type":"Service","@id":"[^"]*${duong}#ung-dung"`));
  }
});

test("SEO-N: mọi trang dịch vụ / trang trụ mang thương hiệu trong tiêu đề (≤ 61 ký tự) và có đúng một H1 dài hơn một từ khoá trần", async ({ request }) => {
  const TRANG = ["/chi-tay", "/chiem-tinh", "/ky-mon", "/than-so/nam-ca-nhan", "/nhan-tuong/bo-vi", "/tu-vi", "/bat-tu", "/than-so", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/hop-doi", "/huyen-hoc", "/kien-thuc", "/blog",
    "/nam", "/nam/2027", "/xem-ngay-tot", "/xem-tuoi-lam-nha", "/tuoi-xong-dat", "/xem-sao-han", "/chan-dung", "/thoi-gian-toi", "/tu-dien",
    "/doi-lich-am-duong", "/lich-am", "/sinh-o-nuoc-ngoai", "/xem-tuoi-lam-nha/2027", "/tuoi-xong-dat/2027", "/xem-sao-han/2027"];
  for (const duong of TRANG) {
    const html = await (await request.get(duong)).text();
    const t = (/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "").replace(/&amp;/g, "&");
    expect(t, duong).toContain("· Hieuban");
    expect(t, duong).not.toMatch(/\{nam\}|Hiểu Bản Thân/);
    expect(t.length, `${duong}: ${t}`).toBeLessThanOrEqual(61);
    expect(html.match(/<h1[\s>]/g)?.length, duong).toBe(1);
  }
  for (const [duong, tu] of [["/kinh-dich", "Gieo quẻ Kinh Dịch"], ["/phong-thuy", "Xem phong thuỷ"], ["/nhan-tuong", "Xem tướng mặt"], ["/tarot", "Xem Tarot"]] as const) {
    const html = await (await request.get(duong)).text();
    expect(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "", duong).toContain(tu);
  }
});

test("SEO-N: trang dịch vụ có 'Trả lời nhanh' dưới H1 (HTML máy chủ); /tu-vi có ảnh lá số mẫu + link Tử vi năm theo tuổi", async ({ request }) => {
  for (const duong of ["/tu-vi", "/bat-tu", "/than-so", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/hop-doi"]) {
    const html = await (await request.get(duong)).text();
    const h1 = html.indexOf("<h1"), tl = html.indexOf('data-testid="tra-loi-nhanh-dau"');
    expect(tl, duong).toBeGreaterThan(h1);
    expect(h1, duong).toBeGreaterThan(0);
  }
  const tv = await (await request.get("/tu-vi")).text();
  expect(tv).toMatch(/<img[^>]+src="\/anh\/la-so-tu-vi-mau\.webp"[^>]+alt="Lá số Tử vi mẫu/);
  expect(tv).toMatch(/href="\/nam\/20\d\d#theo-tuoi"/);
  expect(tv).not.toMatch(/href="[^"]*\{nam\}/);
  expect((await request.get("/anh/la-so-tu-vi-mau.webp")).status()).toBe(200);
  // Search Console "Image metadata": ảnh có đủ trường bản quyền.
  for (const k of ['"license":', '"acquireLicensePage":', '"creator":', '"creditText":', '"copyrightNotice":']) expect(tv).toContain(k);
});

test("trang kiến thức: ảnh đại diện theo mảng, about có sameAs Wikipedia, Article đủ E-E-A-T", async ({ request }) => {
  const html = await (await request.get("/tu-vi/sao-o-cung/tu-vi-cung-menh")).text();
  expect(html).toMatch(/og:image" content="[^"]*mang=tu-vi/);
  expect(html).toContain('"sameAs":["https://en.wikipedia.org/wiki/Ziwei_doushu","https://www.wikidata.org/wiki/Q1056680"]');
  expect(html).toContain('"@type":"ImageObject"');
  expect(html).not.toContain('"creativeWorkStatus":"Draft"');
  const anh = await request.get("/og?tieu_de=Th%E1%BB%AD&mang=phong-thuy&tot=B%E1%BA%AFc,Nam");
  expect(anh.status()).toBe(200);
  expect(anh.headers()["content-type"]).toContain("image/png");
});

test("công cụ có Service riêng (SEO-SR); từ điển có @id từng thuật ngữ; làm nhà có WebPage + link cùng tuổi", async ({ request }) => {
  const tv = await (await request.get("/tu-vi")).text();
  expect(tv).toMatch(/"@type":"Service","@id":"[^"]*\/tu-vi#ung-dung"/);
  const td = await (await request.get("/tu-dien")).text();
  expect(td).toMatch(/"@type":"DefinedTerm","@id":"[^"]*\/tu-dien#[a-z_0-9-]+"/);
  const ln = await (await request.get("/xem-tuoi-lam-nha/2027/tuoi-1990")).text();
  expect(ln).toContain('"@type":"WebPage"');
  expect(ln).toContain('href="/phong-thuy/huong-hop-tuoi#tuoi-1990"');   // AUD-Q2: dòng năm trên mục lục
  expect(ln).toContain("Cùng tuổi Canh Ngọ 1990");
});

test("chân trang + schema: kênh X (Twitter) hiện khi đặt env MXH_X (chỉ link https)", () => {
  const cu = process.env.MXH_X;
  process.env.MXH_X = "https://x.com/vi-du";
  expect(vanHanh().mangXaHoi).toContainEqual({ ten: "X (Twitter)", url: "https://x.com/vi-du" });
  process.env.MXH_X = "http://x.com/khong-https";
  expect(vanHanh().mangXaHoi.some((m) => m.ten.startsWith("X"))).toBe(false);
  if (cu === undefined) delete process.env.MXH_X; else process.env.MXH_X = cu;
});

test("robots: chặn GoogleOther, Googlebot vẫn được vào", async ({ request }) => {
  const rb = await (await request.get("/robots.txt")).text();
  const nhom = rb.split(/\n\s*\n/).find((n) => /User-Agent: GoogleOther\b/i.test(n)) ?? "";
  expect(nhom).toMatch(/Disallow: \/\s*$/m);
  expect(rb).not.toMatch(/User-Agent: Googlebot/i);       // Googlebot theo nhóm "*" (mở)
});

// SEO-O — trang năm / lịch & tuổi có ảnh tóm tắt thật (<img> + alt khớp chữ trong ảnh), lịch âm có bảng lễ + bảng Tết.
test("SEO-O: ảnh tóm tắt có alt, route ảnh trả PNG, lịch âm có bảng lễ và bảng Tết", async ({ page, request }) => {
  for (const u of ["/nam/2027", "/xem-tuoi-lam-nha/2027", "/tuoi-xong-dat", "/xem-sao-han", "/lich-am/2027"]) {
    await page.goto(u);
    const img = page.getByTestId("anh-tom-tat").locator("img");
    await expect(img).toHaveCount(1);
    const alt = (await img.getAttribute("alt")) ?? "";
    expect(alt.length).toBeGreaterThan(60);
    expect(alt).not.toMatch(/[?!]\./);
    const src = (await img.getAttribute("src")) ?? "";
    expect(src).toMatch(/^\/og\/tom-tat\?kieu=/);
    const r = await request.get(src);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("image/png");
  }
  const lich = await (await request.get("/lich-am/2027")).text();
  expect(lich).toContain('data-testid="bang-le"');
  expect(lich).toContain("Trung thu");
  const muc = await (await request.get("/lich-am")).text();
  expect(muc).toContain('data-testid="bang-tet"');
});

// SEO-P — trả lời đúng câu người ta tìm (Search Console 11/2026) + liên kết nội bộ trong cụm.
test("SEO-P: tiêu đề trả lời câu hỏi, 12 con giáp ngày, năm nhuận các năm gần, cùng cụm kiến thức", async ({ request }) => {
  const lich = await (await request.get("/lich-am/2027")).text();
  expect(lich).toContain("<title>Năm 2027 có nhuận không? Lịch âm 2027, Tết ngày nào");
  expect(lich).toContain('data-testid="nam-gan"');
  expect(lich).toMatch(/href="\/lich-am\/2028"[\s\S]{0,400}Nhuận tháng 5/);
  const tuoi = await (await request.get("/nam/2026/tuoi-1998")).text();
  expect(tuoi).toContain("<title>1998 năm 2026 bao nhiêu tuổi?");
  expect(tuoi).toContain("bước sang 28 tuổi, tuổi mụ 29");
  const ngay = await (await request.get("/xem-ngay-tot/2026-11-20")).text();
  expect(ngay).toContain('data-testid="con-giap"');
  expect(ngay).toMatch(/Giờ hoàng đạo ngày (<!-- -->)?20\/11\/2026/);
  const menh = await (await request.get("/bat-tu/menh-theo-nam/sinh-nam-2019-menh-gi")).text();
  expect(menh).toContain('data-testid="cung-cum"');
  expect(menh).toContain('href="/bat-tu/menh-theo-nam/sinh-nam-2018-menh-gi"');
  expect(menh).toContain("Câu hỏi tự soi cho người sinh năm 2019");
  const tt = await (await request.get("/bat-tu/thap-than")).text();
  expect(tt).toContain("<title>Thập thần trong Bát tự là gì?");
});

// SEO-GEO (2026-11-24): Cẩm nang GEO mở trên trang trụ, bảng so sánh, link trực tiếp trang con, <time>,
// schema đầy đủ trên /quan-ly-nhan-su + /chi-tay, /pricing.md động và anchor ngược chuẩn từ khoá.
test("SEO-GEO: cẩm nang pillar mở, /quan-ly-nhan-su & /chi-tay đủ schema, /pricing.md hoạt động, anchor ngược chuẩn", async ({ request }) => {
  for (const [duong, con] of [
    ["/than-so", "/than-so/y-nghia-so/so-7"],
    ["/tu-vi", "/tu-vi/chinh-tinh/sao-tu-vi"],
    ["/bat-tu", "/bat-tu/nhat-chu/nhat-chu-giap"],
    ["/phong-thuy", "/phong-thuy/huong-hop-tuoi/cung-kham-bac"],
  ] as const) {
    const html = await (await request.get(duong)).text();
    expect(html, duong).toContain('data-testid="cam-nang-pillar"');
    expect(html, duong).toContain("<time dateTime=");
    expect(html, duong).toContain("<table");
    expect(html, duong).toContain(`href="${con}"`);
  }
  for (const duong of ["/quan-ly-nhan-su", "/chi-tay"] as const) {
    const html = await (await request.get(duong)).text();
    const t = (/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "").replace(/&amp;/g, "&");
    expect(t, duong).toContain("· Hieuban");   // SEO-TP
    expect(t.length, `${duong}: ${t}`).toBeLessThanOrEqual(70);
    expect(html, duong).toContain('"@type":"Service"');
    expect(html, duong).toContain('"@type":"FAQPage"');
    expect(html, duong).toContain('"@type":"BreadcrumbList"');
  }
  const md = await request.get("/pricing.md");
  expect(md.status()).toBe(200);
  expect(md.headers()["content-type"]).toContain("text/markdown");
  expect(await md.text()).toContain("/goi-xem");
  const so7 = await (await request.get("/than-so/y-nghia-so/so-7")).text();
  expect(so7).toContain("Xem thần số học online miễn phí");
});

test("SEO-P0/P1: mọi trang trụ & money page có <title> + canonical ngay trong <head> (cả Chrome lẫn Googlebot), / có hreflang + link /chi-tay, sitemap có /quan-ly-nhan-su, không lastmod giả, H1 không lấn từ khoá", async ({ request }) => {
  const uas = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  ];
  for (const duong of ["/", "/tu-vi", "/than-so", "/bat-tu", "/phong-thuy", "/kinh-dich", "/nhan-tuong", "/tarot", "/hop-doi", "/chi-tay", "/quan-ly-nhan-su", "/goi-xem"] as const) {
    for (const ua of uas) {
      const html = await (await request.get(duong, { headers: { "user-agent": ua } })).text();
      const head = html.slice(0, html.indexOf("</head>"));
      expect(head, `${duong} (${ua.slice(0, 20)})`).toMatch(/<title>[^<]+<\/title>/);
      expect(head, `${duong} (${ua.slice(0, 20)})`).toMatch(/rel="canonical"/);
      expect(head, `${duong} (${ua.slice(0, 20)})`).toMatch(/name="description"/);
    }
  }
  const home = await (await request.get("/")).text();
  const homeHead = home.slice(0, home.indexOf("</head>"));
  expect(homeHead).toMatch(/hrefLang="en"[^>]*href="[^"]*\/en"/i);
  expect(homeHead).toMatch(/hrefLang="vi"[^>]*href="[^"]+"/i);
  expect(homeHead).toMatch(/hrefLang="x-default"[^>]*href="[^"]+"/i);
  expect(home).toContain('href="/chi-tay"');
  expect(home).toContain('href="/quan-ly-nhan-su"');
  const sm = await (await request.get("/sitemap.xml")).text();
  expect(sm).toContain("/quan-ly-nhan-su</loc>");
  // Không gắn một ngày chung cho mọi trang tĩnh: lastmod sai làm Google bỏ qua lastmod của CẢ sitemap (kể cả ngày thật của
  // trang kiến thức — sổ ngay_cap_nhat, SEO-L4).
  expect(sm).not.toMatch(/\/tu-vi<\/loc>\s*<lastmod>/);
  // SEO-1: H1 trang trụ mở bằng từ khoá của CHÍNH trang, giữ câu hỏi nỗi đau (CTA-LS); không mượn từ khoá trang con
  // (64 quẻ → /kinh-dich/que, hướng nhà hợp tuổi → /phong-thuy/huong-hop-tuoi).
  for (const [duong, h1] of [["/tu-vi", "Xem Tử vi online: năm nay bạn nên chú ý gì?"], ["/kinh-dich", "Gieo quẻ Kinh Dịch online: việc này nên hay chưa?"],
    ["/phong-thuy", "Xem phong thuỷ nhà ở: nhà này có hợp bạn không?"]] as const) {
    const html = await (await request.get(duong)).text();
    expect(html, duong).toContain(h1);
  }
});

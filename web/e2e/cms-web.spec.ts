// CMS → web: bộ lọc HTML (chống XSS kể cả khi tài khoản CMS bị lộ), mục lục, gộp nguồn blog, ký link xem trước,
// và các route nhận tín hiệu từ CMS từ chối khi sai bí mật. Không cần CMS chạy (luồng đầy đủ: cms/e2e).
import { test, expect } from "@playwright/test";
import { duongBlog, gopBaiBlog, slugChuan, slugTuUrl, type BaiBlog } from "../lib/blog-gop";
import { chuoiTruyVan, docPhamVi, maXemTruoc, soKhop, taoPhamVi, themPhamVi } from "../lib/cms";
import { htmlSangMd, locHtmlCms } from "../lib/cms-html";

test.beforeAll(() => {
  process.env.CMS_URL = "https://cms.hieuban.com";
  process.env.CMS_ANH_URL = "https://abc.supabase.co/storage/v1/object/public/cms-media";
});

test("lọc HTML: bỏ script, style, sự kiện, javascript:, iframe, form", () => {
  const ban = `<p onclick="x()" style="color:red">Chào<script>alert(1)</script></p>
    <a href="javascript:alert(1)">x</a><iframe src="https://evil.example"></iframe><form action="/x"><input></form>
    <img src="x" onerror="alert(1)"><svg onload="alert(1)"></svg><p class="lop-la">y</p>`;
  const { html } = locHtmlCms(ban);
  expect(html).not.toMatch(/script|onclick|onerror|onload|style=|javascript:|iframe|<form|<input|<svg|lop-la/i);
  expect(html).toContain("Chào");
});

test("lọc HTML: video chỉ youtube-nocookie + mã hợp lệ; bản Markdown ra link video", () => {
  const { html } = locHtmlCms(`<figure class="hbt-video"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=30" title="Cách tính số chủ đạo" loading="lazy" allowfullscreen onload="x()"></iframe><figcaption>Hướng dẫn</figcaption></figure>
    <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="a"></iframe><iframe src="https://evil.example/embed/dQw4w9WgXcQ" title="b"></iframe>
    <iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&amp;x=javascript:1" title="c"></iframe>`);
  expect(html.match(/<iframe/g)?.length).toBe(1);
  expect(html).toContain('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=30"');
  expect(html).toContain('class="hbt-video"');
  expect(html).toContain('referrerpolicy="strict-origin-when-cross-origin"');
  expect(html).not.toMatch(/onload|evil|youtube\.com\/embed|autoplay/);
  expect(htmlSangMd(html)).toContain("[Video: Cách tính số chủ đạo](https://www.youtube.com/watch?v=dQw4w9WgXcQ)");
});

test("lọc HTML: ảnh chỉ từ CMS / kho ảnh CMS, srcset lọc từng mục, ảnh lazy", () => {
  const { html } = locHtmlCms(`<figure><img src="https://cms.hieuban.com/api/media/file/a.webp" srcset="https://cms.hieuban.com/a-480.webp 480w, https://evil.example/b.webp 960w" alt="a"></figure>
    <img src="https://abc.supabase.co/storage/v1/object/public/cms-media/cms/b.webp" alt="b">
    <img src="https://evil.example/c.webp" alt="c"><img src="https://cms.hieuban.com.evil.example/d.webp" alt="d">`);
  expect(html).toContain('alt="a"');
  expect(html).toContain('alt="b"');
  expect(html).not.toContain('alt="c"');
  expect(html).not.toContain('alt="d"');
  expect(html).not.toContain("evil.example");
  expect(html).toContain('loading="lazy"');
});

test("lọc HTML: link ngoài có rel=noopener + target, link nội bộ giữ nguyên; giữ khối hbt-*", () => {
  const { html } = locHtmlCms(`<p><a href="https://example.com">ngoài</a> <a href="/than-so">trong</a> <a href="https://hieuban.com/tu-vi">site</a></p>
    <aside class="hbt-ghi-chu hbt-ghi-chu-tu_soi"><p class="hbt-ghi-chu-tieu-de">Tự soi</p></aside><table><tr><td>1</td></tr></table>`);
  expect(html).toMatch(/<a href="https:\/\/example.com" rel="noopener noreferrer" target="_blank">/);
  expect(html).toMatch(/<a href="\/than-so">trong<\/a>/);
  expect(html).toMatch(/<a href="https:\/\/hieuban.com\/tu-vi">site<\/a>/);
  expect(html).toContain('class="hbt-ghi-chu hbt-ghi-chu-tu_soi"');
  expect(html).toContain('class="hbt-bang"');
});

test("CMS-13: khối số liệu giữ cột vẽ theo lớp có sẵn, lớp lạ bị bỏ; bản Markdown tách ô bảng", () => {
  const { html } = locHtmlCms(`<figure class="hbt-so-lieu la"><p class="hbt-so-lon"><strong>16,4%</strong> lá số</p><table><tr><td>Một<span class="hbt-cot hbt-w-65 hbt-w-7 fixed" style="width:9999px"></span></td><td>50,4%</td></tr></table></figure>`);
  expect(html).toContain('<figure class="hbt-so-lieu">');
  expect(html).toContain('<span class="hbt-cot hbt-w-65"></span>');
  expect(html).not.toContain("style=");
  expect(htmlSangMd(html)).toContain("Một | 50,4%");
});

test("mục lục: id không dấu, không trùng, H2/H3", () => {
  const { html, mucLuc } = locHtmlCms("<h2>Số chủ đạo là gì?</h2><h3>Đường đời</h3><h2>Số chủ đạo là gì?</h2><h4>bỏ</h4>");
  expect(mucLuc).toEqual([
    { id: "so-chu-dao-la-gi", text: "Số chủ đạo là gì?", cap: 2 },
    { id: "duong-doi", text: "Đường đời", cap: 3 },
    { id: "so-chu-dao-la-gi-2", text: "Số chủ đạo là gì?", cap: 2 },
  ]);
  expect(html).toContain('<h2 id="so-chu-dao-la-gi-2">');
});

test("bản Markdown giữ tiêu đề, danh sách, link", () => {
  const md = htmlSangMd('<h2 id="a">Ý chính</h2><ul><li>Một</li></ul><p>Đọc <a href="/than-so">công cụ</a> &amp; <strong>đậm</strong></p>');
  expect(md).toContain("## Ý chính");
  expect(md).toContain("- Một");
  expect(md).toContain("[công cụ](/than-so)");
  expect(md).toContain("& **đậm**");
});

test("gộp blog: bài CMS thắng khi trùng slug, sắp mới nhất trước", () => {
  const cms: BaiBlog[] = [{ slug: "trung", tieuDe: "CMS", moTa: null, ngay: "2026-10-01", capNhat: null, anh: null, phut: null, nguon: "cms" }];
  const nf = [
    { slug: "trung", title: "NotFair", published_at: "2026-10-05" },
    { slug: "rieng", title: "Khác", published_at: "2026-10-09" },
  ] as never;
  const ds = gopBaiBlog(cms, nf);
  expect(ds.map((b) => `${b.slug}:${b.nguon}`)).toEqual(["rieng:notfair", "trung:cms"]);
});

test("BLOG-7: bài NotFair hiện ở đường dẫn không dấu; bài CMS đã đổi slug (slug_cu) không hiện trùng", () => {
  expect(slugChuan("xem-than-so-hoc-numerology-cach-tinh-va-đoc-ho-so-tinh-tao")).toBe("xem-than-so-hoc-numerology-cach-tinh-va-doc-ho-so-tinh-tao");
  expect(slugChuan("Số-7-Là-Gì")).toBe("so-7-la-gi");
  const dai = slugChuan(`${"a".repeat(40)}-${"b".repeat(40)}`);
  expect(dai).toBe("a".repeat(40));
  const cms: BaiBlog[] = [{ slug: "da-doi", slugCu: ["da-đoi"], tieuDe: "CMS", moTa: null, ngay: "2026-10-01", capNhat: null, anh: null, phut: null, nguon: "cms" }];
  const nf = [
    { slug: "da-đoi", title: "Bản NotFair cũ", published_at: "2026-10-05" },
    { slug: "chua-đoi", title: "Chưa nhập", published_at: "2026-10-09" },
  ] as never;
  expect(gopBaiBlog(cms, nf).map((b) => `${b.slug}:${b.nguon}`)).toEqual(["chua-doi:notfair", "da-doi:cms"]);
  // BLOG-9d: CMS có bài → bài NotFair chưa nhập / chưa duyệt không lên danh sách.
  expect(gopBaiBlog(cms, nf, { chiBanCms: true }).map((b) => `${b.slug}:${b.nguon}`)).toEqual(["da-doi:cms"]);
});

test("slug có dấu (bài NotFair): giải mã params một lần, link mã hoá phần trăm", () => {
  const goc = "xem-than-so-hoc-numerology-cach-tinh-va-đoc-ho-so-tinh-tao";
  expect(duongBlog(goc)).toBe("/blog/xem-than-so-hoc-numerology-cach-tinh-va-%C4%91oc-ho-so-tinh-tao");
  expect(slugTuUrl("xem-than-so-hoc-numerology-cach-tinh-va-%C4%91oc-ho-so-tinh-tao")).toBe(goc);
  expect(slugTuUrl(goc)).toBe(goc);
  expect(slugTuUrl("so-7")).toBe("so-7");
  expect(slugTuUrl("%E0%A4%A")).toBe("%E0%A4%A");
  expect(slugTuUrl("d\u0111o\u0301c".normalize("NFD"))).toBe("d\u0111\u00f3c");
});

test("truy vấn REST kiểu Payload + mã xem trước so thời gian hằng", () => {
  expect(chuoiTruyVan({ where: { slug: { equals: "a b" } }, limit: 1 }).join("&"))
    .toBe("where%5Bslug%5D%5Bequals%5D=a%20b&limit=1");
  const ma = maXemTruoc("so-7", 2_000_000_000, "bi-mat")!;
  expect(ma).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(soKhop(ma, maXemTruoc("so-7", 2_000_000_000, "bi-mat"))).toBe(true);
  expect(soKhop(ma, maXemTruoc("so-8", 2_000_000_000, "bi-mat"))).toBe(false);
  expect(soKhop(ma, maXemTruoc("so-7", 2_000_000_001, "bi-mat"))).toBe(false);   // SEC-2: đổi hạn = sai chữ ký
  expect(soKhop(ma, null)).toBe(false);
  expect(maXemTruoc("so-7", 2_000_000_000, "")).toBeNull();
  // SEC-2: cookie phạm vi — đúng mục, sai chữ ký / hết hạn → null
  const v = taoPhamVi("bai:so-7", 2_000_000_000, "bi-mat")!;
  expect(docPhamVi(v, "bi-mat", 1_900_000_000_000)).toEqual(["bai:so-7"]);
  expect(docPhamVi(v, "bi-mat", 2_000_000_001_000)).toEqual([]);
  const gia = v.split(".").slice(0, 2).join(".") + "." + Buffer.from("bai:so-8").toString("base64url");
  expect(docPhamVi(gia, "bi-mat", 1_900_000_000_000)).toEqual([]);
  expect(docPhamVi(v, "khoa-khac", 1_900_000_000_000)).toEqual([]);
  // Hai tab: mở trang thứ hai không làm mất trang thứ nhất; phần giả mạo ghép vào thì chỉ phần đó bị bỏ; giữ tối đa 6 trang.
  const luc = 1_900_000_000_000, het = 1_900_003_600, hai = themPhamVi(v, "trang:/tu-vi", het, "bi-mat", luc)!;
  expect(docPhamVi(hai.v, "bi-mat", luc)).toEqual(["bai:so-7", "trang:/tu-vi"]);
  expect(docPhamVi(`${gia}~${hai.v}`, "bi-mat", luc)).toEqual(["bai:so-7", "trang:/tu-vi"]);
  expect(docPhamVi(hai.v, "bi-mat", 1_900_003_601_000)).toEqual(["bai:so-7"]);   // mỗi phần hết hạn riêng
  expect(docPhamVi(themPhamVi(hai.v, "bai:so-7", het, "bi-mat", luc)!.v, "bi-mat", luc)).toEqual(["trang:/tu-vi", "bai:so-7"]);
  let c: string | null = null;
  for (let i = 0; i < 9; i++) c = themPhamVi(c, `trang:/t${i}`, het, "bi-mat", luc)!.v;
  expect(docPhamVi(c, "bi-mat", luc)).toEqual([3, 4, 5, 6, 7, 8].map((i) => `trang:/t${i}`));
});

test("route từ CMS: sai bí mật bị từ chối; /blog vẫn chạy khi chưa có CMS", async ({ request, page }) => {
  expect((await request.post("/api/cms/lam-moi", { data: {} })).status()).toBe(401);
  expect((await request.post("/api/cms/lam-moi", { headers: { "x-cms-bi-mat": "sai" }, data: {} })).status()).toBe(401);
  expect((await request.get("/api/cms/xem-truoc?slug=abc&ma=sai", { maxRedirects: 0 })).status()).toBe(401);
  expect((await request.get("/api/cms/xem-truoc?slug=../../x&ma=sai", { maxRedirects: 0 })).status()).toBe(401);
  await page.goto("/blog");
  await expect(page.locator("h1")).toHaveText("Blog hiểu bản thân: thần số học, Tử vi, phong thuỷ, Kinh Dịch");
  expect((await request.get("/blog/khong-co-bai-nay")).status()).toBe(404);
});

test("BLOG-7: bài NotFair slug có dấu → link /blog không dấu, đường dẫn cũ 308 về bản không dấu, canonical không dấu", async ({ page, request }) => {
  await page.goto("/blog");
  await expect(page.locator('a[href="/blog/xem-than-so-hoc-numerology-cach-tinh-va-doc-ho-so-tinh-tao"]')).toHaveCount(1);
  await expect(page.locator('a[href*="%C4%91oc"]')).toHaveCount(0);
  const cu = await request.get("/blog/xem-than-so-hoc-numerology-cach-tinh-va-%C4%91oc-ho-so-tinh-tao", { maxRedirects: 0 });
  expect(cu.status()).toBe(308);
  expect(cu.headers().location).toMatch(/\/blog\/xem-than-so-hoc-numerology-cach-tinh-va-doc-ho-so-tinh-tao$/);
  const res = await page.goto("/blog/xem-than-so-hoc-numerology-cach-tinh-va-doc-ho-so-tinh-tao");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Thần số học");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/blog\/xem-than-so-hoc-numerology-cach-tinh-va-doc-ho-so-tinh-tao$/);
});

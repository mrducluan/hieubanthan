// Luồng thật của phòng biên tập, từ CMS tới hieuban.com:
// tài khoản đầu tiên (khoá theo email) → viết bài trong trình soạn Lexical, khung Kiểm định chấm khi gõ → lỗi chặn không
// cho xuất bản → xuất bản → web hiện bài (H1, Trả lời nhanh, mục lục, FAQ, JSON-LD, sitemap, llms.txt, .md) → sửa nháp
// + xem trước có ký → đổi slug giữ link cũ (308) → biên tập viên không có nút Xuất bản → tắt "blog" ở Tính năng.
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import sharp from "sharp";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import pg from "pg";
import { BI_MAT, CONG_GOOGLE, DB_E2E } from "../playwright.config";
import { buocHienTai, maTotp, tuBase32 } from "../src/lib/totp";

/** Ngày hiệu lực mặc định của trang pháp lý trong code web — đọc từ nguồn (đổi ngày ở web không làm vỡ test). */
const NGAY_HIEU_LUC = /export const NGAY_HIEU_LUC = "([^"]+)"/.exec(
  readFileSync(new URL("../../web/lib/van-hanh.ts", import.meta.url), "utf8"))?.[1] ?? "";

const CMS = "http://localhost:3001";
const WEB = "http://localhost:3000";
const QT = { email: "quan-tri@vidu.vn", mk: "mat-khau-quan-tri-123" };
const BT = { email: "bien-tap@vidu.vn", mk: "mat-khau-bien-tap-123" };
const TIEU_DE = "Số chủ đạo 7 là gì? Tính cách, công việc và tình yêu";
const SLUG = "so-chu-dao-7-la-gi-tinh-cach-cong-viec-va-tinh-yeu";

test.describe.configure({ mode: "serial" });

/** Điền form Payload an toàn trên máy chậm: chờ form khởi tạo xong (ô hết disabled, mạng yên) rồi điền và KIỂM giá trị —
 *  Payload dựng lại trạng thái form sau khi hydrate, chữ điền quá sớm có thể bị xoá trước khi bấm gửi. */
async function dien(page: Page, o: Record<string, string>) {
  await page.waitForLoadState("networkidle");
  for (const [id, v] of Object.entries(o)) {
    const f = page.locator(`#${id}`);
    await expect(f).toBeEditable();
    await f.fill(v);
  }
  for (const [id, v] of Object.entries(o)) await expect(page.locator(`#${id}`)).toHaveValue(v);
}

async function dangNhap(page: Page, ai = QT) {
  await page.goto(`${CMS}/admin/login`);
  await dien(page, { "field-email": ai.email, "field-password": ai.mk });
  await page.click("button[type=submit]");
  await page.waitForURL(`${CMS}/admin`);
}

async function tokenQt(request: APIRequestContext): Promise<string> {
  const r = await request.post(`${CMS}/api/bien-tap-vien/login`, { data: { email: QT.email, password: QT.mk } });
  expect(r.ok()).toBeTruthy();
  return (await r.json()).token as string;
}

/** Thanh trên nằm trong <Suspense fallback={menu mặc định}>: lúc trang đang tải dần, bản mặc định và bản CMS (đặt trong
 *  <div hidden id="S:…"> chờ React hoán đổi — React 19 gom lần lộ theo nhịp, có thể sau sự kiện load) cùng có trong DOM.
 *  Đợi lộ hết rồi mới đọc / bấm menu. */
async function daLoHet(p: Page) {
  await p.waitForFunction(() => !document.querySelector('div[hidden][id^="S:"]'));
}

/** Chờ web thấy thay đổi (CMS gọi webhook → web xoá cache; dev server có thể biên dịch chậm lần đầu). */
async function choWeb(request: APIRequestContext, duong: string, kiem: (s: number, body: string) => boolean) {
  await expect.poll(async () => {
    const r = await request.get(`${WEB}${duong}`, { maxRedirects: 0 });
    return kiem(r.status(), await r.text());
  }, { timeout: 60_000, intervals: [1_000, 2_000, 3_000] }).toBe(true);
}

test("tài khoản đầu tiên: chỉ email quản trị đã khai báo", async ({ page }) => {
  await page.goto(`${CMS}/admin`);
  await page.waitForURL(/create-first-user/);
  await dien(page, { "field-email": "nguoi-la@vidu.vn", "field-password": QT.mk, "field-confirm-password": QT.mk,
    "field-ten_hien_thi": "Người lạ" });
  await page.click("button[type=submit]");
  await expect(page.getByText("Email này không phải email quản trị đã khai báo.")).toBeVisible();

  await dien(page, { "field-email": QT.email, "field-ten_hien_thi": "Quản trị thử" });
  await page.click("button[type=submit]");
  await page.waitForURL(`${CMS}/admin`);
  await expect(page.getByRole("heading", { name: "Phòng biên tập" })).toBeVisible();
  await expect(page.getByTestId("tq-viet-moi")).toBeVisible();
});

test("chuẩn bị: tài khoản Máy đọc (khoá API cho web) + biên tập viên", async ({ request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const md = await request.post(`${CMS}/api/bien-tap-vien`, { headers: h, data: {
    email: "may-doc@vidu.vn", password: "khong-dung-mat-khau-nay-1", ten_hien_thi: "Web hieuban.com", vai_tro: "may_doc",
    enableAPIKey: true, apiKey: BI_MAT.apiKey } });
  expect(md.ok(), await md.text()).toBeTruthy();
  const bt = await request.post(`${CMS}/api/bien-tap-vien`, { headers: h, data: {
    email: BT.email, password: BT.mk, ten_hien_thi: "Biên tập viên", vai_tro: "bien_tap" } });
  expect(bt.ok(), await bt.text()).toBeTruthy();
  // Khách không tạo được tài khoản
  expect((await request.post(`${CMS}/api/bien-tap-vien`, { data: { email: "x@vidu.vn", password: "mat-khau-du-dai-1", ten_hien_thi: "x" } })).status()).toBe(403);
});

test("Thư viện ảnh: tải ảnh bằng giao diện quản trị (ô chọn tệp → alt → Lưu) thành công, có cỡ WebP; Kiểm tra kho ảnh ✓", async ({ page, request }) => {
  // Sự cố 2026-10-24: tải ảnh báo "There was a problem while uploading the file." — đường đi đúng của Chủ biên, không qua REST.
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/media/create`);
  await page.waitForLoadState("networkidle");
  const png = await sharp({ create: { width: 1400, height: 900, channels: 3, background: "#4a3a7a" } }).png().toBuffer();
  await page.locator('input[type="file"]').setInputFiles({ name: "anh-bang-chu-so.png", mimeType: "image/png", buffer: png });
  // Payload hiện tên tệp trong ô sửa tên (giá trị React, không phải thuộc tính value trong HTML).
  await expect.poll(() => page.locator("input").evaluateAll((ds) => ds.some((e) => (e as HTMLInputElement).value.startsWith("anh-bang-chu-so")))).toBe(true);
  await dien(page, { "field-alt": "Bảng chữ số Pythagoras minh hoạ" });
  await page.getByRole("button", { name: /^(Save|Lưu)$/ }).click();
  await expect(page.getByText(/successfully|thành công/i)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/problem while uploading|An unknown error/i)).toHaveCount(0);
  await expect(page).toHaveURL(/\/admin\/collections\/media\/\d+/);
  const id = Number(/media\/(\d+)/.exec(page.url())?.[1]);
  const h = { Authorization: `JWT ${await tokenQt(request)}` };
  const d = await (await request.get(`${CMS}/api/media/${id}`, { headers: h })).json() as { filename: string; mimeType: string; url: string; sizes: Record<string, { url?: string }> };
  expect(d.mimeType).toBe("image/webp");
  expect(d.filename).toMatch(/^anh-bang-chu-so.*\.webp$/);
  for (const k of ["nho", "vua", "og"]) expect(d.sizes[k]?.url, k).toBeTruthy();
  expect((await request.get(d.url.startsWith("http") ? d.url : `${CMS}${d.url}`)).status()).toBe(200);
  // Nút "Kiểm tra kho ảnh" đầu danh sách: tải thử rồi xoá → mọi bước ✓ (chạy máy: ổ đĩa).
  await page.goto(`${CMS}/admin/collections/media`);
  const kho = page.getByTestId("kiem-kho-anh");
  await expect(kho).toContainText("Kho ảnh:");
  await kho.getByTestId("nut-kiem-kho").click();
  await expect(page.getByTestId("kq-kiem-kho")).toHaveAttribute("data-ok", "1", { timeout: 30_000 });
  await expect(page.getByTestId("kq-kiem-kho")).toContainText("Kho ảnh hoạt động bình thường");
  // Dọn
  expect((await request.delete(`${CMS}/api/media/${id}`, { headers: h })).ok()).toBeTruthy();
});

test("viết bài: Kiểm định chấm khi gõ, lỗi chặn không cho xuất bản, sửa xong thì xuất bản", async ({ page }) => {
  await dangNhap(page);
  await page.getByTestId("tq-viet-moi").click();
  await expect(page.getByTestId("kiem-dinh")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#field-tieu_de")).toBeEditable();
  const diemDau = Number(await page.getByTestId("kiem-dinh-diem").textContent());

  await page.fill("#field-tieu_de", TIEU_DE);
  await page.fill("#field-mo_ta_ngan", "Số 7 trong thần số học: người thích tìm hiểu, sống nội tâm. Mặt sáng, mặt tối và câu hỏi tự soi.");
  await page.fill("#field-tra_loi_nhanh", "Số chủ đạo 7 là con số của người thích tìm hiểu, phân tích và chiêm nghiệm. Người số 7 thường cần thời gian riêng để nghĩ, tin vào điều tự mình kiểm chứng, giỏi đào sâu một vấn đề. Mặt cần để ý là dễ khép mình, hoài nghi và ngại chia sẻ cảm xúc với người thân.");

  const ed = page.locator('[data-lexical-editor="true"]').first();
  await ed.click();
  await page.keyboard.type("Số chủ đạo 7 là con số của người thích tìm hiểu và sống nội tâm.");
  await page.keyboard.press("Enter");
  await page.keyboard.type("## Số chủ đạo 7 là gì?");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Người số chủ đạo 7 trong thần số học hợp nghề nghiên cứu, thích tìm hiểu bản chất sự việc. ".repeat(40));
  await page.keyboard.press("Enter");
  await page.keyboard.type("## Số 7 trong công việc");
  await page.keyboard.press("Enter");
  await page.keyboard.type("- Nghiên cứu");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Phân tích dữ liệu");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("## Số 7 trong tình yêu");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Cần người tôn trọng khoảng lặng. Muốn thử số của mình? Mua vé xổ số ngày số 7.");

  // Kiểm định chạy ngay trên form: điểm tăng, lỗi chặn hiện.
  await expect.poll(async () => Number(await page.getByTestId("kiem-dinh-diem").textContent())).toBeGreaterThan(diemDau);
  await expect(page.getByTestId("kiem-dinh-chan")).toBeVisible();
  await expect(page.locator('[data-ma="vung_cam"][data-muc-do="loi"]')).toBeVisible();

  // CG-6: nút Kiểm trùng gọi máy chủ, so với bài khác + kho tri thức.
  await page.getByTestId("kiem-trung").getByRole("button", { name: /Kiểm trùng nội dung/ }).click();
  await expect(page.locator('[data-testid="kiem-trung"] li[data-ma="trung_bai"][data-muc-do="dat"]')).toBeVisible();
  await expect(page.locator('[data-testid="kiem-trung"] li[data-ma="trung_kho_tri_thuc"]')).toBeVisible();

  // Tab SEO · GEO: từ khoá chính
  await page.locator(".tabs-field__tab-button", { hasText: "SEO · GEO" }).click();
  await page.fill("#field-tu_khoa_chinh", "số chủ đạo 7");
  await page.locator(".tabs-field__tab-button", { hasText: "Nội dung" }).click();

  // Hỏi đáp: 3 câu
  for (const [i, [hoi, dap]] of ([["Số 7 hợp nghề gì?", "Nghiên cứu, phân tích, viết."], ["Số 7 có khó gần không?", "Thường cần thời gian để mở lòng."], ["Cách tính số chủ đạo?", "Cộng các chữ số của ngày sinh."]] as const).entries()) {
    await page.getByRole("button", { name: "Thêm: Câu hỏi" }).click();
    await expect(page.getByRole("textbox", { name: "Câu hỏi *" })).toHaveCount(i + 1);
    await page.getByRole("textbox", { name: "Câu hỏi *" }).nth(i).fill(hoi);
    await page.getByRole("textbox", { name: "Trả lời *" }).nth(i).fill(dap);
  }

  // Xuất bản khi còn lỗi chặn → máy chủ từ chối, bài không lên.
  await page.locator("#action-save").click();
  await expect(page.getByText(/Chưa xuất bản được/).first()).toBeVisible();

  // Sửa câu cuối: bỏ cụm vùng cấm
  await ed.locator("p", { hasText: "xổ số" }).click({ clickCount: 3 });
  await page.keyboard.type("Cần người tôn trọng khoảng lặng. Hãy tự tính ở công cụ thần số.");
  await expect(page.getByTestId("kiem-dinh-chan")).toHaveCount(0);

  await page.locator("#action-save").click();
  await expect(page.getByText(/Đã xuất bản|thành công|Updated successfully|Published successfully/i).first()).toBeVisible();
  await expect(page.locator("#field-slug")).toHaveValue(SLUG);
});

test("web hiện bài: H1, Trả lời nhanh, mục lục, FAQ, JSON-LD, chữ ký Ban biên tập", async ({ page, request }) => {
  await choWeb(request, `/blog/${SLUG}`, (s, b) => s === 200 && b.includes(TIEU_DE));
  await page.goto(`${WEB}/blog/${SLUG}`);
  await expect(page.locator("h1")).toHaveText(TIEU_DE);
  await expect(page.getByTestId("tra-loi-nhanh")).toContainText("Số chủ đạo 7 là con số");
  await expect(page.getByTestId("muc-luc")).toContainText("Số 7 trong công việc");
  await expect(page.locator("h2#so-7-trong-cong-viec")).toBeVisible();
  await expect(page.locator("[data-dong-tac-gia]")).toContainText("Ban biên tập Hiểu Bản Thân biên soạn");
  await expect(page.getByRole("heading", { name: "Câu hỏi thường gặp" })).toBeVisible();
  await expect(page.getByTestId("cta-blog")).toBeVisible();   // BLOG-4: CTA chân bài theo mảng thay khối kêu gọi cũ
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const tat = ld.join("\n");
  expect(tat).toContain('"@type":"BlogPosting"');
  expect(tat).toContain('"@type":"FAQPage"');
  expect(tat).not.toContain("reviewedBy");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${WEB}/blog/${SLUG}`);
  expect(await page.locator("h1").count()).toBe(1);

  await page.goto(`${WEB}/blog`);
  await expect(page.getByRole("heading", { level: 2, name: TIEU_DE })).toBeVisible();
  expect(await (await request.get(`${WEB}/sitemap.xml`)).text()).toContain(`/blog/${SLUG}`);
  expect(await (await request.get(`${WEB}/llms.txt`)).text()).toContain(`/blog/${SLUG}`);
  const md = await request.get(`${WEB}/blog/${SLUG}.md`);
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain("## Số 7 trong công việc");
});

test("Thẻ + Từ khoá phụ: thêm bằng Enter, dấu phẩy, bấm ra ngoài, dán nhiều từ, bộ gõ tiếng Việt → lưu → web ghi keywords", async ({ page, request }) => {
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet`);
  await page.getByRole("link", { name: TIEU_DE }).first().click();
  await page.waitForLoadState("networkidle");
  const the = page.getByTestId("nhap-the-the");
  const o = the.locator("input");
  const muc = the.getByTestId("the-muc");
  await expect(o).toBeEditable();
  await expect(o).toHaveAttribute("placeholder", "Gõ rồi bấm Enter hoặc dấu phẩy");

  await o.click();
  await page.keyboard.type("thần số học");
  await page.keyboard.press("Enter");
  await page.keyboard.type("số 7,");
  await page.keyboard.type("nội tâm");
  await page.locator("#field-tieu_de").click();      // bấm ra ngoài: chữ đang gõ không mất
  await expect(muc).toHaveText(["thần số học×", "số 7×", "nội tâm×"]);

  // Bộ gõ có gạch chân (Telex Windows/macOS) trên Chrome: Enter khi đang gõ dấu → chốt chữ → thêm luôn, không cần Enter lần hai.
  await o.click();
  await o.evaluate((el: HTMLInputElement) => {
    const dat = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    dat.call(el, "chiêm nghiệm");
    el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", keyCode: 229, isComposing: true, bubbles: true, cancelable: true }));
    el.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "chiêm nghiệm" }));
  });
  await expect(muc).toHaveCount(4);
  await expect(muc.last()).toHaveText("chiêm nghiệm×");

  // Trùng (khác hoa thường) không thêm, có báo; Backspace ở ô trống xoá thẻ cuối; nút × xoá đúng thẻ.
  await page.keyboard.type("THẦN SỐ HỌC");
  await page.keyboard.press("Enter");
  await expect(the.getByRole("status")).toContainText("Đã có: THẦN SỐ HỌC");
  await page.keyboard.press("Backspace");
  await expect(muc).toHaveCount(3);
  await the.getByRole("button", { name: 'Xoá "số 7"' }).click();
  await expect(muc).toHaveText(["thần số học×", "nội tâm×"]);

  // Từ khoá phụ: dán cả dãy cách nhau bằng dấu phẩy, dừng ở 10 mục.
  await page.locator(".tabs-field__tab-button", { hasText: "SEO · GEO" }).click();
  const tk = page.getByTestId("nhap-the-tu_khoa_phu");
  await tk.locator("input").fill("số chủ đạo 7 là gì, đường đời số 7, " + Array.from({ length: 10 }, (_, i) => `biến thể ${i + 1}`).join(", ") + ",");
  await expect(tk.getByTestId("the-muc")).toHaveCount(10);
  await expect(tk.getByText("10/10")).toBeVisible();
  await expect(tk.getByRole("status")).toContainText("Tối đa 10 mục");
  // Payload nhớ tab đang mở theo tài khoản → trả về tab "Nội dung" (các test sau điền ô ở tab này).
  await page.locator(".tabs-field__tab-button", { hasText: "Nội dung" }).click();

  // Bài bật tự lưu nháp 2 giây: chờ lượt tự lưu đang chạy xong rồi mới xuất bản (không chồng hai lượt ghi).
  await page.waitForLoadState("networkidle");
  await page.locator("#action-save").click();
  await expect(page.getByText(/Đã xuất bản|thành công|Updated successfully|Published successfully/i).first()).toBeVisible();

  // Lưu thật: API (bản đã xuất bản + bản nháp mới nhất) trả mảng chuỗi như cũ — chờ máy chủ ghi xong rồi mới tải lại.
  const docBai = async (nhap: boolean) => (await (await request.get(`${CMS}/api/bai-viet?where[slug][equals]=${SLUG}&depth=0${nhap ? "&draft=true" : ""}`,
    { headers: { Authorization: `bien-tap-vien API-Key ${BI_MAT.apiKey}` } })).json()).docs[0] as { the?: string[]; tu_khoa_phu?: string[] };
  for (const nhap of [false, true]) {
    await expect.poll(async () => (await docBai(nhap)).the, { timeout: 20_000 }).toEqual(["thần số học", "nội tâm"]);
    expect((await docBai(nhap)).tu_khoa_phu?.slice(0, 2)).toEqual(["số chủ đạo 7 là gì", "đường đời số 7"]);
  }
  await page.waitForLoadState("networkidle");
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("nhap-the-the").getByTestId("the-muc")).toHaveText(["thần số học×", "nội tâm×"]);

  // Web: thẻ vào keywords (JSON-LD) + article:tag.
  await choWeb(request, `/blog/${SLUG}`, (s, b) => s === 200 && b.includes("đường đời số 7"));
  await page.goto(`${WEB}/blog/${SLUG}`);
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ld).toMatch(/"keywords":"[^"]*số chủ đạo 7 là gì[^"]*nội tâm/);
  await expect(page.locator('meta[property="article:tag"][content="chiêm nghiệm"]')).toHaveCount(0);
  await expect(page.locator('meta[property="article:tag"][content="nội tâm"]')).toHaveCount(1);
});

test("chuyên mục + loại Tin tức: chip ở /blog, trang chuyên mục có ItemList, bài ghi NewsArticle + giờ đăng", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const cm = await request.post(`${CMS}/api/chuyen-muc`, { headers: h, data: { ten: "Thần số ứng dụng", mo_ta: "Áp dụng thần số học vào đời sống." } });
  expect(cm.ok(), await cm.text()).toBeTruthy();
  const cmDoc = (await cm.json()).doc as { id: number; slug: string };
  expect(cmDoc.slug).toBe("than-so-ung-dung");
  const r = await request.get(`${CMS}/api/bai-viet?where[slug][equals]=${SLUG}`, { headers: h });
  const id = (await r.json()).docs[0].id;
  const u = await request.patch(`${CMS}/api/bai-viet/${id}`, { headers: h, data: { chuyen_muc: [cmDoc.id], loai_bai: "tin_tuc", _status: "published" } });
  expect(u.ok(), await u.text()).toBeTruthy();

  await choWeb(request, "/blog/chuyen-muc/than-so-ung-dung", (s, b) => s === 200 && b.includes(TIEU_DE));
  await page.goto(`${WEB}/blog`);
  await expect(page.getByTestId("chip-chuyen-muc").getByRole("link", { name: /Thần số ứng dụng/ })).toBeVisible();
  await expect(page.getByTestId("bai-noi-bat")).toContainText("Tin tức");
  await page.getByTestId("chip-chuyen-muc").getByRole("link", { name: /Thần số ứng dụng/ }).click();
  await expect(page).toHaveURL(/\/blog\/chuyen-muc\/than-so-ung-dung$/);
  await expect(page.locator("h1")).toHaveText("Thần số ứng dụng");
  const ldCm = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ldCm).toContain('"@type":"CollectionPage"');
  expect(ldCm).toContain(`/blog/${SLUG}`);
  expect(await (await request.get(`${WEB}/sitemap.xml`)).text()).toContain("/blog/chuyen-muc/than-so-ung-dung");
  const rss = await request.get(`${WEB}/blog/rss.xml`);
  expect(rss.headers()["content-type"]).toContain("application/rss+xml");
  const rssText = await rss.text();
  expect(rssText).toContain(`/blog/${SLUG}</link>`);
  expect(rssText).toContain("<category>Thần số ứng dụng</category>");

  await page.goto(`${WEB}/blog/${SLUG}`);
  await expect(page.locator('nav[aria-label="Đường dẫn"]').getByRole("link", { name: "Thần số ứng dụng" })).toBeVisible();
  await expect(page.locator('[data-loai-bai="tin_tuc"]')).toBeVisible();
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ld).toContain('"@type":"NewsArticle"');
  // Chuyên mục không tồn tại → 404.
  expect((await request.get(`${WEB}/blog/chuyen-muc/khong-co-that`)).status()).toBe(404);
});

test("nháp tạo mới chưa gõ tiêu đề → danh sách hiện '(Chưa đặt tiêu đề)', không '<No …>'", async ({ page }) => {
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet/create`);
  await expect(page.getByTestId("kiem-dinh")).toBeVisible();
  // Tự lưu nháp tạo bản ghi → chờ URL có id.
  await expect(page).toHaveURL(/\/bai-viet\/\d+/, { timeout: 20_000 });
  await page.goto(`${CMS}/admin/collections/bai-viet`);
  await expect(page.getByText("(Chưa đặt tiêu đề)").first()).toBeVisible();
  await expect(page.getByText(/<No /)).toHaveCount(0);
});

test("sửa nháp: người đọc vẫn thấy bản cũ; link xem trước có ký thấy bản nháp", async ({ page, request, browser }) => {
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet`);
  await page.getByRole("link", { name: TIEU_DE }).first().click();
  await page.fill("#field-mo_ta_ngan", "Bản nháp mới: sapo đang sửa, chưa xuất bản.");
  // Bài bật tự lưu nháp (2 giây) → không có nút "Lưu nháp"; chờ bản nháp xuất hiện qua API (khoá Máy đọc).
  await expect.poll(async () => {
    const r = await request.get(`${CMS}/api/bai-viet?where[slug][equals]=${SLUG}&draft=true`, { headers: { Authorization: `bien-tap-vien API-Key ${BI_MAT.apiKey}` } });
    return JSON.stringify(await r.json()).includes("Bản nháp mới");
  }, { timeout: 20_000 }).toBe(true);

  expect(await (await request.get(`${WEB}/blog/${SLUG}`)).text()).not.toContain("Bản nháp mới");
  const het = Math.floor(Date.now() / 1000) + 3600;
  const ky = (s: string, h: number) => createHmac("sha256", BI_MAT.preview).update(`xem-truoc:${s}:${h}`).digest("base64url");
  // SEC-2: link hết hạn / không mang hạn → 401
  const cu = Math.floor(Date.now() / 1000) - 10;
  expect((await request.get(`${WEB}/api/cms/xem-truoc?slug=${SLUG}&het=${cu}&ma=${ky(SLUG, cu)}`, { maxRedirects: 0 })).status()).toBe(401);
  expect((await request.get(`${WEB}/api/cms/xem-truoc?slug=${SLUG}&ma=${ky(SLUG, het)}`, { maxRedirects: 0 })).status()).toBe(401);
  const ctx = await browser.newContext();
  const xem = await ctx.newPage();
  await xem.goto(`${WEB}/api/cms/xem-truoc?slug=${SLUG}&het=${het}&ma=${ky(SLUG, het)}`);
  await expect(xem.getByTestId("dang-xem-nhap")).toBeVisible();
  await expect(xem.getByText("Bản nháp mới: sapo đang sửa")).toBeVisible();
  await expect(xem.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  // SEC-2: link xem trước bài A không mở được nháp bài B (chế độ nháp của Next là cookie chung cả site)
  const KHAC = "sec2-nhap-bai-khac";
  const token = await tokenQt(request);
  expect((await request.post(`${CMS}/api/bai-viet?draft=true`, { headers: { Authorization: `JWT ${token}` },
    data: { tieu_de: "Bài nháp khác SEC-2", slug: KHAC, mo_ta_ngan: "Nháp bí mật chưa xuất bản SEC-2", _status: "draft" } })).ok()).toBeTruthy();
  await xem.goto(`${WEB}/blog/${KHAC}`);
  await expect(xem.getByText("Nháp bí mật chưa xuất bản SEC-2")).toHaveCount(0);
  await ctx.close();
});

test("đổi slug bài đã xuất bản → link cũ chuyển hướng 308 sang link mới", async ({ request }) => {
  const token = await tokenQt(request);
  const r = await request.get(`${CMS}/api/bai-viet?where[slug][equals]=${SLUG}`, { headers: { Authorization: `JWT ${token}` } });
  const id = (await r.json()).docs[0].id;
  const u = await request.patch(`${CMS}/api/bai-viet/${id}`, { headers: { Authorization: `JWT ${token}` },
    data: { slug: "so-chu-dao-7", _status: "published", mo_ta_ngan: "Số 7 trong thần số học: người thích tìm hiểu, sống nội tâm." } });
  expect(u.ok(), await u.text()).toBeTruthy();
  await choWeb(request, `/blog/${SLUG}`, (s) => s === 308);
  const cu = await request.get(`${WEB}/blog/${SLUG}`, { maxRedirects: 0 });
  expect(cu.headers()["location"]).toMatch(/\/blog\/so-chu-dao-7$/);
  expect((await request.get(`${WEB}/blog/so-chu-dao-7`)).status()).toBe(200);
});

test("BLOG-7: khung Chuẩn hoá SEO bài NotFair luôn hiện (không cần khoá NotFair) — Audit chưa sửa gì; Chuẩn hoá → nháp không dấu, ảnh sáng; xuất bản → web 308 từ đường dẫn có dấu", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const SLUG_DAU = "e2e-notfair-cach-tinh-va-đoc-ho-so-than-so-hoc";
  const SLUG_MOI = "e2e-notfair-cach-tinh-va-doc-ho-so-than-so-hoc";
  const doan = (t: string) => ({ type: "paragraph", direction: "ltr", format: "", indent: 0, version: 1, textFormat: 0,
    children: [{ type: "text", text: t, format: 0, detail: 0, mode: "normal", style: "", version: 1 }] });
  const muc = (t: string) => ({ type: "heading", tag: "h2", direction: "ltr", format: "", indent: 0, version: 1,
    children: [{ type: "text", text: t, format: 0, detail: 0, mode: "normal", style: "", version: 1 }] });
  const tao = await request.post(`${CMS}/api/bai-viet`, { headers: h, data: {
    _status: "published", tieu_de: "Xem thần số học (Numerology): cách tính và đọc hồ sơ cho người mới bắt đầu",
    slug: SLUG_DAU, generateSlug: false, nguon_goc: "notfair", the: ["thần số học", "numerology"],
    publishedAt: "2026-09-01T00:00:00.000Z",
    noi_dung: { root: { type: "root", direction: "ltr", format: "", indent: 0, version: 1, children: [
      doan("Thần số học là cách đọc tính cách qua con số rút từ ngày sinh và họ tên. Bài này hướng dẫn cách tính từng bước, có ví dụ để bạn tự kiểm lại kết quả."),
      muc("Thần số học là gì?"), doan("Thần số học là hệ thống gán ý nghĩa cho các con số từ 1 đến 9 và các số bậc thầy, giúp mỗi người tự soi bản thân."),
      muc("Cách tính số Đường đời ra sao?"), doan("Cộng mọi chữ số của ngày, tháng, năm sinh rồi rút gọn về một chữ số, giữ lại 11, 22, 33 nếu gặp."),
      muc("Số bậc thầy có gì khác?"), doan("Số bậc thầy thường được mô tả là mang hai mặt: tiềm năng lớn đi kèm áp lực lớn, nên cần nhịp sống cân bằng."),
      doan(Array.from({ length: 470 }, (_, i) => `vidu${i}`).join(" ")),   // BLOG-12: bài phải ≥ 450 chữ mới xuất bản được
    ] } },
  } });
  expect(tao.ok(), await tao.text()).toBeTruthy();
  const id = (await tao.json()).doc.id;
  // Bài nhập từ NotFair trước BLOG-7 giữ NGUYÊN slug gốc có dấu (REST tự bỏ dấu) → đặt lại thẳng trong DB như dữ liệu thật.
  const db = new pg.Client({ connectionString: DB_E2E });
  await db.connect();
  await db.query("update cms.bai_viet set slug = $1 where id = $2", [SLUG_DAU, id]);
  await db.query("update cms._bai_viet_v set version_slug = $1 where parent_id = $2", [SLUG_DAU, id]);
  await db.end();
  expect((await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0`, { headers: h })).json()).slug).toBe(SLUG_DAU);

  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet`);
  const khung = page.getByTestId("chuan-hoa-notfair-khung");
  await expect(khung).toBeVisible();
  await expect(khung.getByText("Chuẩn hoá SEO / GEO bài NotFair")).toBeVisible();
  await expect(khung.getByTestId("chuan-hoa-dong").first()).toBeHidden();   // CMS-16: gập sẵn, không đẩy danh sách bài xuống
  await khung.locator("summary").first().click();
  const dong = khung.getByTestId("chuan-hoa-dong").filter({ hasText: "Xem thần số học (Numerology)" });
  await expect(dong).toHaveCount(1);

  // Audit: liệt kê sẽ sửa gì, điểm dự kiến — bài KHÔNG đổi.
  await dong.getByRole("button", { name: "Audit", exact: true }).click();
  await expect(dong.getByTestId("chuan-hoa-ket-qua")).toContainText("Sẽ sửa:", { timeout: 60_000 });
  await expect(dong.getByTestId("chuan-hoa-ket-qua")).toContainText(`/blog/${SLUG_MOI}`);
  await expect(dong.getByTestId("chuan-hoa-ket-qua")).toContainText("Sẽ vẽ ảnh bìa nền sáng");
  await expect(dong.getByTestId("chuan-hoa-diem")).toContainText("(dự kiến)");
  expect((await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0&draft=true`, { headers: h })).json()).slug).toBe(SLUG_DAU);

  // Chuẩn hoá: bản nháp mới, slug không dấu + slug cũ, ảnh bìa nền sáng (vẽ thật bằng next/og), Gửi duyệt.
  await dong.getByRole("button", { name: "Chuẩn hoá", exact: true }).click();
  await expect(dong.getByTestId("chuan-hoa-ket-qua")).toContainText("Đã sửa thành bản nháp:", { timeout: 90_000 });
  const nhap = await (await request.get(`${CMS}/api/bai-viet/${id}?depth=1&draft=true`, { headers: h })).json();
  expect(nhap.slug).toBe(SLUG_MOI);
  expect(nhap.slug_cu).toContain(SLUG_DAU);
  expect(nhap.trang_thai_duyet).toBe("cho_duyet");
  expect(nhap.anh_bia?.nguon_anh).toMatch(/BLOG-7/);
  expect(nhap.anh_bia?.width).toBe(1600);
  expect(nhap.hoi_dap.length).toBeGreaterThanOrEqual(3);
  expect(nhap.ghi_chu_duyet).toMatch(/BLOG-7 chuẩn hoá SEO/);
  // Bản đang xuất bản chưa đổi.
  expect((await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0`)).json()).slug).toBe(SLUG_DAU);

  // Xuất bản → web: đường dẫn có dấu 308 về đường dẫn không dấu, trang mới có H1.
  const xb = await request.patch(`${CMS}/api/bai-viet/${id}`, { headers: h, data: { _status: "published" } });
  expect(xb.ok(), await xb.text()).toBeTruthy();
  await choWeb(request, `/blog/${encodeURIComponent(SLUG_DAU)}`, (st) => st === 308);
  const cu = await request.get(`${WEB}/blog/${encodeURIComponent(SLUG_DAU)}`, { maxRedirects: 0 });
  expect(cu.headers()["location"]).toMatch(new RegExp(`/blog/${SLUG_MOI}$`));
  const moi = await request.get(`${WEB}/blog/${SLUG_MOI}`);
  expect(moi.status()).toBe(200);
  expect(await moi.text()).toContain("Xem thần số học (Numerology)");
});

test("biên tập viên: lưu nháp được, không có nút Xuất bản; API xuất bản bị chặn", async ({ page, request }) => {
  await dangNhap(page, BT);
  await page.goto(`${CMS}/admin/collections/bai-viet/create`);
  await expect(page.getByTestId("kiem-dinh")).toBeVisible();
  await expect(page.locator("#action-save")).toHaveCount(0);
  const login = await request.post(`${CMS}/api/bien-tap-vien/login`, { data: { email: BT.email, password: BT.mk } });
  const token = (await login.json()).token;
  const r = await request.post(`${CMS}/api/bai-viet`, { headers: { Authorization: `JWT ${token}` }, data: {
    tieu_de: "Bài tự xuất bản", _status: "published", mang: "chung",
    noi_dung: { root: { type: "root", children: [{ type: "paragraph", children: [{ type: "text", text: "x", version: 1 }], version: 1 }], direction: null, format: "", indent: 0, version: 1 } } } });
  expect(r.status()).toBe(403);
});

test("Tính năng: tắt blog → bài CMS ẩn khỏi web; bật lại → hiện", async ({ request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  expect((await request.post(`${CMS}/api/globals/tinh-nang`, { headers: h, data: { blog_bat: false } })).ok()).toBeTruthy();
  await choWeb(request, "/blog/so-chu-dao-7", (s) => s === 404);
  expect((await request.post(`${CMS}/api/globals/tinh-nang`, { headers: h, data: { blog_bat: true } })).ok()).toBeTruthy();
  await choWeb(request, "/blog/so-chu-dao-7", (s) => s === 200);
});

test("Giao diện website: menu chân trang, dải thông báo, banner, bài mới trang chủ, bài liên quan ở Huyền học — sửa ở CMS, web đổi theo", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const bai = (await (await request.get(`${CMS}/api/bai-viet?where[slug][equals]=so-chu-dao-7&depth=0`, { headers: h })).json()).docs[0];
  expect(bai?.id).toBeTruthy();
  // link ngoài bị CMS từ chối
  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h,
    data: { cot: [{ ten: "Xấu", lien_ket: [{ nhan: "x", loai: "duong_dan", duong_dan: "//evil.vn" }] }] } })).status()).toBe(400);
  // FOOTER-2: thiếu trang trụ của các môn huyền học → CMS không cho lưu
  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h, data: { cot: [
    { ten: "Thiếu trụ", lien_ket: [{ nhan: "Tử vi", loai: "duong_dan", duong_dan: "/tu-vi" }] },
  ] } })).status()).toBe(400);
  const tru = ["/than-so", "/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/ky-mon", "/chiem-tinh", "/hop-doi", "/huyen-hoc"]
    .map((d) => ({ nhan: `Trụ ${d}`, loai: "duong_dan", duong_dan: d }));
  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h, data: { cot: [
    { ten: "Đọc gì hôm nay", lien_ket: [{ nhan: "Bài số 7 nổi bật", loai: "bai", bai: bai.id }, ...tru] },
    { ten: "Pháp lý", lien_ket: [{ nhan: "Điều khoản", loai: "duong_dan", duong_dan: "/dieu-khoan" }] },
  ] } })).ok()).toBeTruthy();
  expect((await request.post(`${CMS}/api/globals/trang-chu`, { headers: h, data: {
    thong_bao: { bat: true, chu: "Tuần lễ ra mắt: mời bạn được thêm Sao", link: "/tai-khoan" },
    banner: { bat: true, nhan: "Mới", tieu_de: "Mùa thu tự soi cùng con số", mo_ta: "Chuỗi bài mới mỗi tuần.", nut_chu: "Đọc ngay", nut_link: "/blog" },
    bai_viet: { bat: true, tieu_de: "Đọc gì hôm nay", so_bai: 3, ghim: [bai.id] },
  } })).ok()).toBeTruthy();
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Mùa thu tự soi cùng con số") && b.includes("Bài số 7 nổi bật"));

  await page.goto(`${WEB}/`);
  await expect(page.getByTestId("thong-bao-site")).toContainText("Tuần lễ ra mắt");
  await expect(page.getByTestId("thong-bao-site").getByRole("link")).toHaveAttribute("href", "/tai-khoan");
  await expect(page.getByTestId("banner-trang-chu").getByRole("link", { name: /Đọc ngay/ })).toHaveAttribute("href", "/blog");
  await expect(page.getByTestId("bai-moi-trang-chu")).toContainText("Đọc gì hôm nay");
  await expect(page.getByTestId("bai-moi-trang-chu").locator('a[href="/blog/so-chu-dao-7"]')).toBeVisible();
  const chan = page.getByTestId("chan-trang");
  await expect(chan.getByText("Đọc gì hôm nay", { exact: true })).toBeVisible();
  await expect(chan.getByRole("link", { name: "Bài số 7 nổi bật" })).toHaveAttribute("href", "/blog/so-chu-dao-7");
  await expect(chan.getByText("Về chúng tôi", { exact: true })).toHaveCount(0);   // menu theo CMS, không trộn mặc định

  await page.goto(`${WEB}/huyen-hoc`);
  await expect(page.getByTestId("bai-lien-quan-mang").locator('a[href="/blog/so-chu-dao-7"]')).toBeVisible();

  // tắt hết → web quay về mặc định trong code, không còn dải/banner
  expect((await request.post(`${CMS}/api/globals/trang-chu`, { headers: h, data: {
    thong_bao: { bat: false }, banner: { bat: false }, bai_viet: { bat: false }, bai_theo_mang: { bat: false } } })).ok()).toBeTruthy();
  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h, data: { cot: [] } })).ok()).toBeTruthy();
  await choWeb(request, "/", (s, b) => s === 200 && !b.includes("Mùa thu tự soi") && b.includes("Về chúng tôi"));
  await page.goto(`${WEB}/huyen-hoc`);
  await expect(page.getByTestId("bai-lien-quan-mang")).toHaveCount(0);
  await expect(page.getByTestId("thong-bao-site")).toHaveCount(0);
});

test("ND-0/ND-1: Đồng bộ ngay tạo Trang website + Mẫu cụm từ sổ trang của web; chữ chân trang sửa ở CMS, trống → chữ code", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const r = await request.post(`${CMS}/api/noi-dung-trang/dong-bo`, { headers: h });
  expect(r.status(), await r.text()).toBe(200);
  const dem = async (c: string) => (await (await request.get(`${CMS}/api/${c}?limit=1&depth=0`, { headers: h })).json()).totalDocs as number;
  expect(await dem("noi-dung-trang")).toBeGreaterThanOrEqual(35);
  expect(await dem("mau-cum")).toBeGreaterThanOrEqual(16);
  // khách (web) chưa thấy gì: tài liệu đồng bộ là nháp trống
  expect((await (await request.get(`${CMS}/api/noi-dung-trang?limit=1`)).json()).totalDocs).toBe(0);
  // nút trên danh sách
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/noi-dung-trang`);
  await page.getByTestId("dong-bo-so-trang").getByRole("button", { name: "Đồng bộ ngay" }).click();
  await expect(page.getByTestId("dong-bo-so-trang")).toContainText("Xong: 0 trang mới");

  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h, data: {
    thuong_hieu: { gioi_thieu: "Lời giới thiệu sửa từ CMS", cam_ket: [{ chu: "Cam kết sửa từ CMS", bieu_tuong: "khoa" }] },
  } })).ok()).toBeTruthy();
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Lời giới thiệu sửa từ CMS"));
  await page.goto(`${WEB}/`);
  // Chân trang nằm trong Suspense: lúc trình duyệt đang thay khung mặc định bằng bản CMS, cả hai cùng có trong DOM
  // (bản mới ẩn) → chỉ đọc bản đang hiện.
  const hien = (id: string) => page.getByTestId(id).filter({ visible: true });
  await expect(hien("chan-trang-gioi-thieu")).toHaveText("Lời giới thiệu sửa từ CMS");
  await expect(hien("chan-trang-cam-ket").locator("li")).toHaveText(["Cam kết sửa từ CMS"]);
  await expect(hien("chan-trang-mien-tru")).toContainText("chủ biên Đức Luân chịu trách nhiệm");
  // để trống → web về chữ trong code
  expect((await request.post(`${CMS}/api/globals/dieu-huong`, { headers: h, data: { thuong_hieu: { gioi_thieu: "", cam_ket: [] } } })).ok()).toBeTruthy();
  await choWeb(request, "/", (s, b) => s === 200 && !b.includes("Lời giới thiệu sửa từ CMS") && b.includes("Cách tính minh bạch, nguồn rõ ràng"));
  await page.goto(`${WEB}/`);
  await expect(hien("chan-trang-cam-ket").locator("li")).toHaveCount(3);
});

test("ND-2/ND-3: trang công cụ + trang tĩnh đọc 'Trang website' — SEO, H1, lời dẫn, giới thiệu + FAQ, khối, mục theo neo; gỡ xuất bản → chữ code", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const tim = async (duong: string) => (await (await request.get(
    `${CMS}/api/noi-dung-trang?where[duong][equals]=${encodeURIComponent(duong)}&depth=0&draft=true`, { headers: h })).json()).docs[0] as { id: number };
  const tuVi = await tim("/tu-vi"), gioiThieu = await tim("/gioi-thieu");
  expect(tuVi?.id && gioiThieu?.id).toBeTruthy();

  const r = await request.patch(`${CMS}/api/noi-dung-trang/${tuVi.id}`, { headers: h, data: {
    _status: "published", tieu_de_seo: "Lá số Tử vi sửa từ CMS", h1: "Lá số Tử vi từ CMS", loi_dan: "Lời dẫn đầu trang từ CMS.",
    kieu_chu: { co: "lon", can: "trai", nen: "khong" },
    doan: [{ chu: "Đoạn giới thiệu công cụ từ CMS." }],
    hoi_dap: [{ cau_hoi: "Câu hỏi từ CMS?", tra_loi: "Trả lời từ CMS." }],
    khoi_tren: [{ blockType: "banner", tieu_de: "Banner phía trên từ CMS", nut_chu: "Xem thần số", nut_link: "/than-so" }],
    khoi_duoi: [{ blockType: "video", url: "https://youtu.be/dQw4w9WgXcQ", tieu_de: "Video hướng dẫn từ CMS" }],
    khoi_cuoi: [{ blockType: "nut_moi", chu: "Mời bạn xem hợp đôi", link: "/hop-doi", ma_do: "thu_nd2" },
      { blockType: "ghi_chu", kieu: "tu_soi", noi_dung: "Câu tự soi từ CMS." }],
  } });
  expect(r.status(), await r.text()).toBe(200);
  await choWeb(request, "/tu-vi", (s, b) => s === 200 && b.includes("Lá số Tử vi từ CMS") && b.includes("Câu tự soi từ CMS."));
  await page.goto(`${WEB}/tu-vi`);
  await expect(page).toHaveTitle(/Lá số Tử vi sửa từ CMS/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Lá số Tử vi từ CMS");
  await expect(page.getByText("Lời dẫn đầu trang từ CMS.")).toBeVisible();
  await expect(page.getByTestId("khoi-cms-tren")).toContainText("Banner phía trên từ CMS");
  await expect(page.getByTestId("khoi-cms-tren").getByRole("link", { name: /Xem thần số/ })).toHaveAttribute("href", "/than-so");
  // video: chưa bấm thì chưa có iframe; bấm mới nhúng youtube-nocookie
  await expect(page.getByTestId("khoi-cms-duoi").locator("iframe")).toHaveCount(0);
  await page.getByTestId("video-cms-phat").click();
  await expect(page.getByTestId("khoi-cms-duoi").locator("iframe")).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
  await expect(page.getByTestId("khoi-cms-cuoi")).toContainText("Câu tự soi từ CMS.");
  await expect(page.getByText("Đoạn giới thiệu công cụ từ CMS.")).toBeVisible();
  // đúng một FAQPage, chứa câu hỏi CMS
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ld.match(/"FAQPage"/g)?.length).toBe(1);
  expect(ld).toContain("Câu hỏi từ CMS?");

  // ND-3: /gioi-thieu — sửa thân mục "su-menh" theo neo, neo giữ nguyên; HTML lạ bị lọc
  const lex = (chu: string) => ({ root: { type: "root", version: 1, direction: "ltr", format: "", indent: 0, children: [
    { type: "paragraph", version: 1, direction: "ltr", format: "", indent: 0, textFormat: 0, children: [
      { type: "text", version: 1, text: chu, format: 0, detail: 0, mode: "normal", style: "" }] }] } });
  const g = await request.patch(`${CMS}/api/noi-dung-trang/${gioiThieu.id}`, { headers: h, data: {
    _status: "published", h1: "Về Hiểu Bản Thân (CMS)",
    muc: [{ neo: "su-menh", tieu_de: "Chúng tôi làm gì (sửa từ CMS)", noi_dung: lex("Thân mục sứ mệnh từ CMS.") }],
    khoi_cuoi: [{ blockType: "van_ban", noi_dung: "Đoạn cuối trang giới thiệu từ CMS." }],
  } });
  expect(g.status(), await g.text()).toBe(200);
  await choWeb(request, "/gioi-thieu", (s, b) => s === 200 && b.includes("Thân mục sứ mệnh từ CMS."));
  await page.goto(`${WEB}/gioi-thieu`);
  await expect(page.locator("h1")).toHaveText("Về Hiểu Bản Thân (CMS)");
  await expect(page.locator("#su-menh h2")).toContainText("Chúng tôi làm gì (sửa từ CMS)");
  await expect(page.locator("#su-menh")).toContainText("Thân mục sứ mệnh từ CMS.");
  await expect(page.locator("#quy-trinh")).toContainText("Đức Luân");     // mục CMS không sửa giữ chữ code
  await expect(page.getByTestId("khoi-cms-cuoi")).toContainText("Đoạn cuối trang giới thiệu từ CMS.");

  // gỡ xuất bản → web về chữ trong code
  for (const id of [tuVi.id, gioiThieu.id]) {
    expect((await request.patch(`${CMS}/api/noi-dung-trang/${id}`, { headers: h, data: { _status: "draft" } })).ok()).toBeTruthy();
  }
  await choWeb(request, "/tu-vi", (s, b) => s === 200 && !b.includes("Lá số Tử vi từ CMS") && b.includes("Về công cụ Tử vi"));
  await choWeb(request, "/gioi-thieu", (s, b) => s === 200 && !b.includes("Thân mục sứ mệnh từ CMS.") && b.includes("Giới thiệu &amp; phương pháp"));
});

test("ND-7: chữ trên trang — tab trong CMS, sửa chip + hàng bảng trang chủ, mẫu cụm trang ngày đặt khối + đổi tiêu đề; gỡ xuất bản → chữ code", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const tim = async (c: string, k: string, v: string) => (await (await request.get(
    `${CMS}/api/${c}?where[${k}][equals]=${encodeURIComponent(v)}&depth=0&draft=true`, { headers: h })).json()).docs[0] as { id: number; mac_dinh?: { chu?: Record<string, unknown> } };
  const chu = await tim("noi-dung-trang", "duong", "/");
  expect(Object.keys(chu.mac_dinh?.chu ?? {}).length).toBeGreaterThan(30);   // đồng bộ đã mang bảng chữ trang chủ sang CMS

  // giao diện: tab "Chữ trên trang" liệt kê chữ gốc + ô gõ
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/noi-dung-trang/${chu.id}`);
  // Payload tải tab đã nhớ sau khi trang hiện → cú bấm sớm có thể bị đè, bấm lại tới khi tab đứng yên.
  await expect(async () => {
    await page.locator(".tabs-field__tab-button", { hasText: "Chữ trên trang" }).click();
    await expect(page.getByTestId("chu-tren-trang")).toContainText("Gốc: Không cần tài khoản", { timeout: 3_000 });
  }).toPass();

  const r = await request.patch(`${CMS}/api/noi-dung-trang/${chu.id}`, { headers: h, data: {
    _status: "published", chu: { "dau.chip_1": "Một phút là xong", "so_sanh.hang_1_ai": "Hàng chatbot sửa từ CMS", "khoa.la": "bỏ" } } });
  expect(r.status(), await r.text()).toBe(200);
  expect((await r.json()).doc.chu).toEqual({ "dau.chip_1": "Một phút là xong", "so_sanh.hang_1_ai": "Hàng chatbot sửa từ CMS" });
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Một phút là xong") && b.includes("Hàng chatbot sửa từ CMS"));

  // mẫu cụm trang ngày: đổi tiêu đề cho cả cụm (biến {ngay}) + khối phía trên
  // ngày hôm nay (giờ VN) — trang người dùng thật hay mở, luôn trong cửa sổ index
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const dmy = iso.split("-").reverse().join("/");
  const mau = await tim("mau-cum", "mau_duong", "/xem-ngay-tot/{ngay}");
  const m = await request.patch(`${CMS}/api/mau-cum/${mau.id}`, { headers: h, data: {
    _status: "published", chu: { "dau.tieu_de": "Ngày {ngay} có hợp việc lớn không?" },
    khoi_tren: [{ blockType: "van_ban", noi_dung: "Khối cụm ngày từ CMS ({ngay})." }] } });
  expect(m.status(), await m.text()).toBe(200);
  await choWeb(request, `/xem-ngay-tot/${iso}`, (s, b) => s === 200 && b.includes(`Ngày ${dmy} có hợp việc lớn không?`));
  await page.goto(`${WEB}/xem-ngay-tot/${iso}`);
  await expect(page.locator("h1")).toHaveText(`Ngày ${dmy} có hợp việc lớn không?`);
  await expect(page.getByTestId("khoi-cms-tren")).toContainText(`Khối cụm ngày từ CMS (${dmy}).`);

  for (const [c, id] of [["noi-dung-trang", chu.id], ["mau-cum", mau.id]] as const) {
    expect((await request.patch(`${CMS}/api/${c}/${id}`, { headers: h, data: { _status: "draft" } })).ok()).toBeTruthy();
  }
  await choWeb(request, "/", (s, b) => s === 200 && !b.includes("Một phút là xong") && b.includes("Không cần tài khoản"));
  await choWeb(request, `/xem-ngay-tot/${iso}`, (s, b) => s === 200 && b.includes(`Ngày ${dmy} tốt hay xấu?`));
});

test("ND-7 đợt 2: xem trước bản nháp trang chủ (dải báo + thoát), hình lớn trang chủ từ thư viện, chữ dùng chung ở form", async ({ page, request, browser }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const trang = (await (await request.get(`${CMS}/api/noi-dung-trang?where[duong][equals]=%2F&depth=0&draft=true`, { headers: h })).json()).docs[0] as { id: number };

  // 1) nháp chưa xuất bản: người đọc không thấy; mở link xem trước (ký "trang:/") thì thấy + có dải báo; thoát → bản thật
  expect((await request.patch(`${CMS}/api/noi-dung-trang/${trang.id}?draft=true`, { headers: h,
    data: { chu: { "dau.chip_1": "Chip nháp chưa xuất bản" } } })).ok()).toBeTruthy();
  await page.goto(`${WEB}/`);
  await expect(page.getByTestId("hero-diem")).not.toContainText("Chip nháp chưa xuất bản");
  const het = Math.floor(Date.now() / 1000) + 3600;
  const ma = createHmac("sha256", BI_MAT.preview).update(`xem-truoc:trang:/:${het}`).digest("base64url");
  await page.goto(`${WEB}/api/cms/xem-truoc?duong=%2F&het=${het}&ma=${ma}`);
  await expect(page).toHaveURL(`${WEB}/?xem-nhap=1`);   // CMS-10: có query → không bao giờ nhận bản cache công khai ở CDN
  await expect(page.getByTestId("dai-xem-nhap")).toBeVisible();
  await expect(page.getByTestId("hero-diem")).toContainText("Chip nháp chưa xuất bản");
  // CMS-16: mở xem nháp một trang khác ở tab thứ hai không làm tab đầu rơi về bản đã xuất bản.
  const tab2 = await page.context().newPage(), ma2 = createHmac("sha256", BI_MAT.preview).update(`xem-truoc:trang:/bat-tu:${het}`).digest("base64url");
  await tab2.goto(`${WEB}/api/cms/xem-truoc?duong=%2Fbat-tu&het=${het}&ma=${ma2}`);
  await expect(tab2.getByTestId("dai-xem-nhap")).toBeVisible();
  await tab2.goto(`${WEB}/kinh-dich?x=1`); await expect(tab2.getByTestId("dai-xem-nhap")).toHaveCount(0);   // trang ngoài phạm vi: không nói nhầm là bản nháp
  await tab2.close(); await page.reload();
  await expect(page.getByTestId("hero-diem")).toContainText("Chip nháp chưa xuất bản");
  await page.getByTestId("dai-xem-nhap").getByRole("link", { name: "Thoát xem trước" }).click();
  await expect(page.getByTestId("dai-xem-nhap")).toHaveCount(0);
  await expect(page.getByTestId("hero-diem")).not.toContainText("Chip nháp chưa xuất bản");

  // 2) hình lớn trang chủ thay bằng ảnh thư viện (xuất bản) → <img> có alt, hết hình vẽ code ở chỗ đó
  const png = await sharp({ create: { width: 800, height: 800, channels: 3, background: "#2a2450" } }).png().toBuffer();
  const up = await request.post(`${CMS}/api/media`, { headers: h, multipart: {
    file: { name: "hero-nd7.png", mimeType: "image/png", buffer: png }, _payload: JSON.stringify({ alt: "Hình trang chủ ND-7" }) } });
  expect(up.status(), await up.text()).toBe(201);
  const anhId = (await up.json()).doc.id as number;
  const r = await request.patch(`${CMS}/api/noi-dung-trang/${trang.id}`, { headers: h, data: { _status: "published", chu: null, hinh: { "hero.hinh": anhId } } });
  expect(r.status(), await r.text()).toBe(200);
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Hình trang chủ ND-7"));
  await page.goto(`${WEB}/`);
  const img = page.getByTestId("hero").getByTestId("anh-cms");
  await expect(img).toHaveAttribute("alt", "Hình trang chủ ND-7");
  await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  // 3) chữ dùng chung: tiêu đề ô vào trang chủ + nút gửi của form hồ sơ
  expect((await request.post(`${CMS}/api/globals/chu-chung`, { headers: h,
    data: { chu: { "cua_vao.tieu_de": "Nhập 2 thông tin là xong", "ho_so.nut_xem": "Xem ngay số của tôi",
      "ho_so.nut_dong_y": "Đồng ý và xem ngay", "gop_y_bai.co": "Trúng lắm" } } })).ok()).toBeTruthy();
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Nhập 2 thông tin là xong"));
  await page.goto(`${WEB}/`);
  await expect(page.getByText("Nhập 2 thông tin là xong")).toBeVisible();
  // ĐY-1: người mở lần đầu chưa đồng ý xử lý dữ liệu → nút gửi là "ho_so.nut_dong_y" (đồng ý rồi mới là "ho_so.nut_xem")
  await expect(page.getByRole("button", { name: /Đồng ý và xem ngay/ })).toBeVisible();
  // nút góp ý cuối bài (đo Gate 1: mã "co" không đổi, chỉ đổi chữ) — cần hồ sơ trên máy để /than-so có bài đọc
  // (QH-BT: bài đọc + ô góp ý ở /than-so; /ban-than là trang của tôi, không còn ô góp ý)
  // (trình duyệt riêng: hồ sơ nạp sẵn làm trang chủ hiện "Chào lại" — bước dọn bên dưới cần trang chủ chưa có hồ sơ)
  const ctx = await browser.newContext();
  try {
    const bt = await ctx.newPage();
    await bt.addInitScript(() => localStorage.setItem("hbt.hoso.v1", JSON.stringify({ v: 1, ho_ten: "Nguyễn Văn An", ngay: 24, thang: 10,
      nam: 1988, tao_luc: "2026-10-01T00:00:00Z" })));
    // mặc định từ 2026-12-18 (TS-MACDINH) là Phillips; ô góp ý cuối bài nằm ở bài đọc Pitago
    await bt.addInitScript(() => localStorage.setItem("hbt.thanso_phai", "pitago"));
    await bt.goto(`${WEB}/than-so`);
    await expect(bt.getByTestId("gop-y").first().getByRole("button", { name: "Trúng lắm" })).toBeVisible({ timeout: 60_000 });
  } finally { await ctx.close(); }

  // dọn: về chữ + hình gốc
  expect((await request.post(`${CMS}/api/globals/chu-chung`, { headers: h, data: { chu: null } })).ok()).toBeTruthy();
  expect((await request.patch(`${CMS}/api/noi-dung-trang/${trang.id}`, { headers: h, data: { _status: "draft" } })).ok()).toBeTruthy();
  // ô vào trang chủ chỉ dựng ở trình duyệt (sau khi đọc hồ sơ trên máy) → HTML máy chủ chỉ mang chữ thay qua context
  await choWeb(request, "/", (s, b) => s === 200 && !b.includes("Hình trang chủ ND-7") && !b.includes("Nhập 2 thông tin là xong"));
  await page.goto(`${WEB}/`);
  await expect(page.getByText("Chỉ cần tên và ngày sinh")).toBeVisible();
});

test("ND-4/ND-5: mẫu cụm đặt khối + ảnh cho mọi trang kiến thức, ghi đè một URL ẩn khối mẫu; pháp lý sửa mục + ngày hiệu lực, bắt buộc tích đối chiếu", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  // ảnh thử (không gọi ra ngoài): PNG 64×64 dựng tại chỗ
  const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#c8a24a" } }).png().toBuffer();
  const up = await request.post(`${CMS}/api/media`, { headers: h, multipart: {
    file: { name: "nd5.png", mimeType: "image/png", buffer: png }, _payload: JSON.stringify({ alt: "Ảnh minh hoạ ND-5" }) } });
  expect(up.status(), await up.text()).toBe(201);
  const anhId = (await up.json()).doc.id as number;

  // hai trang thật của cụm Kinh Dịch (lấy từ trang chủ đề)
  const ds = [...(await (await request.get(`${WEB}/kinh-dich/que`)).text()).matchAll(/href="(\/kinh-dich\/que\/[a-z0-9-]+)"/g)]
    .map((m) => m[1]!).filter((v, i, a) => a.indexOf(v) === i);
  expect(ds.length).toBeGreaterThanOrEqual(2);
  const [u1, u2] = ds as [string, string];

  const mau = (await (await request.get(`${CMS}/api/mau-cum?where[mau_duong][equals]=${encodeURIComponent("/kinh-dich/que/{slug}")}&depth=0&draft=true`,
    { headers: h })).json()).docs[0] as { id: number };
  const r = await request.patch(`${CMS}/api/mau-cum/${mau.id}`, { headers: h, data: { _status: "published",
    khoi_tren: [{ blockType: "van_ban", noi_dung: "Mẫu cụm: bạn đang đọc {tieu_de} & thêm." }],
    khoi_duoi: [{ blockType: "anh", anh: anhId, chu_thich: "Chú thích ảnh mẫu cụm", co: "vua" }],
    khoi_cuoi: [{ blockType: "keu_goi", cong_cu: "/kinh-dich", loi_moi: "Gieo một quẻ cho việc của bạn", nut: "Gieo quẻ" }],
  } });
  expect(r.status(), await r.text()).toBe(200);
  await choWeb(request, u1, (st, b) => st === 200 && b.includes("Mẫu cụm: bạn đang đọc"));
  for (const u of [u1, u2]) {
    await page.goto(`${WEB}${u}`);
    const td = (await page.locator("h1").textContent())!.trim();
    await expect(page.getByTestId("khoi-cms-tren")).toHaveText(`Mẫu cụm: bạn đang đọc ${td} & thêm.`);   // biến thay đúng, không "&amp;"
    const img = page.getByTestId("khoi-cms-duoi").locator("img");
    await expect(img).toHaveAttribute("alt", "Ảnh minh hoạ ND-5");
    await img.scrollIntoViewIfNeeded();   // ảnh loading="lazy": nằm xa dưới màn hình thì trình duyệt chưa tải
    await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);   // CSP cho tải ảnh CMS
    await expect(page.getByTestId("khoi-cms-cuoi").getByRole("link", { name: /Gieo quẻ/ })).toHaveAttribute("href", "/kinh-dich");
  }
  const md = await (await request.get(`${WEB}${u1}.md`)).text();
  expect(md).toContain("Mẫu cụm: bạn đang đọc");
  expect(md).toContain("Chú thích ảnh mẫu cụm");

  // ghi đè riêng u2: ẩn khối mẫu phía trên, thêm khối cuối sau khối mẫu
  const gd = await request.post(`${CMS}/api/noi-dung-trang`, { headers: h, data: { duong: u2, _status: "published",
    che_do_mau: { tren: "an_mau", duoi: "thay", cuoi: "them_sau" },
    khoi_cuoi: [{ blockType: "ghi_chu", kieu: "tu_soi", noi_dung: "Ghi chú riêng cho một trang." }] } });
  expect(gd.status(), await gd.text()).toBe(201);
  await choWeb(request, u2, (st, b) => st === 200 && b.includes("Ghi chú riêng cho một trang."));
  await page.goto(`${WEB}${u2}`);
  await expect(page.getByTestId("khoi-cms-tren")).toHaveCount(0);
  await expect(page.getByTestId("khoi-cms-duoi").locator("img")).toHaveCount(1);
  await expect(page.getByTestId("khoi-cms-cuoi")).toContainText("Gieo một quẻ");
  await expect(page.getByTestId("khoi-cms-cuoi")).toContainText("Ghi chú riêng cho một trang.");
  await page.goto(`${WEB}${u1}`);
  await expect(page.getByTestId("khoi-cms-tren")).toBeVisible();          // trang khác của cụm không bị ảnh hưởng

  // ND-4: /dieu-khoan — chưa tích đối chiếu → chặn; tích → web đổi H1, mục #sao, ngày hiệu lực
  const dk = (await (await request.get(`${CMS}/api/noi-dung-trang?where[duong][equals]=%2Fdieu-khoan&depth=0&draft=true`, { headers: h })).json()).docs[0] as { id: number };
  const lex = (chu: string) => ({ root: { type: "root", version: 1, direction: "ltr", format: "", indent: 0, children: [
    { type: "paragraph", version: 1, direction: "ltr", format: "", indent: 0, textFormat: 0, children: [
      { type: "text", version: 1, text: chu, format: 0, detail: 0, mode: "normal", style: "" }] }] } });
  const duLieu = { h1: "Điều khoản sử dụng (bản mới)", loai_sua: "thay_doi_noi_dung", ngay_hieu_luc: "2030-01-15T12:00:00.000Z",
    muc: [{ neo: "sao", tieu_de: "Sao — điểm dùng trong ứng dụng", noi_dung: lex("Điều khoản Sao sửa từ CMS.") }], _status: "published" };
  const chan = await request.patch(`${CMS}/api/noi-dung-trang/${dk.id}`, { headers: h, data: duLieu });
  expect(chan.status()).toBe(400);
  expect(await chan.text()).toContain("đối chiếu");
  const ok = await request.patch(`${CMS}/api/noi-dung-trang/${dk.id}`, { headers: h, data: { ...duLieu, da_doi_chieu_phap_ly: true } });
  expect(ok.status(), await ok.text()).toBe(200);
  await choWeb(request, "/dieu-khoan", (st, b) => st === 200 && b.includes("Điều khoản Sao sửa từ CMS."));
  await page.goto(`${WEB}/dieu-khoan`);
  await expect(page.locator("h1")).toHaveText("Điều khoản sử dụng (bản mới)");
  await expect(page.getByText("Hiệu lực từ 15/01/2030")).toBeVisible();
  await expect(page.locator("#sao")).toContainText("Điều khoản Sao sửa từ CMS.");
  await expect(page.locator("#tai-khoan")).toBeVisible();                 // mục không sửa vẫn còn, neo giữ nguyên
  await expect(page.getByTestId("khoi-cms-cuoi")).toHaveCount(0);        // pháp lý không có khối quảng bá

  // dọn: gỡ xuất bản → web về chữ code
  expect((await request.patch(`${CMS}/api/noi-dung-trang/${dk.id}`, { headers: h, data: { _status: "draft" } })).ok()).toBeTruthy();
  expect((await request.patch(`${CMS}/api/mau-cum/${mau.id}`, { headers: h, data: { _status: "draft" } })).ok()).toBeTruthy();
  await choWeb(request, "/dieu-khoan", (st, b) => st === 200 && !b.includes("Điều khoản Sao sửa từ CMS.") && NGAY_HIEU_LUC !== "" && b.replace(/<!-- -->/g, "").includes(`Hiệu lực từ ${NGAY_HIEU_LUC}`));   // React chèn <!-- --> giữa hai đoạn chữ
  await choWeb(request, u1, (st, b) => st === 200 && !b.includes("Mẫu cụm: bạn đang đọc"));
});

test("Menu đầu trang: mục cha + menu con (trang, bài, chuyên mục) sửa ở CMS → thanh trên + bảng thả xuống + menu điện thoại", async ({ page, request, browser }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const bai = (await (await request.get(`${CMS}/api/bai-viet?where[slug][equals]=so-chu-dao-7&depth=0`, { headers: h })).json()).docs[0];
  expect(bai?.id).toBeTruthy();
  // link ngoài bị chặn; quá 5 mục ở tab dưới điện thoại bị chặn
  expect((await request.post(`${CMS}/api/globals/menu-dau-trang`, { headers: h,
    data: { muc: [{ nhan: "x", loai: "duong_dan", duong_dan: "https://evil.vn" }] } })).status()).toBe(400);
  expect((await request.post(`${CMS}/api/globals/menu-dau-trang`, { headers: h, data: {
    muc: Array.from({ length: 6 }, (_, i) => ({ nhan: `M${i}`, loai: "duong_dan", duong_dan: `/m${i}`, di_dong: true })) } })).status()).toBe(400);
  expect((await request.post(`${CMS}/api/globals/menu-dau-trang`, { headers: h, data: { muc: [
    { nhan: "Bản thân", loai: "duong_dan", duong_dan: "/ban-than", bieu_tuong: "lap_lanh", di_dong: true, con: [] },
    { nhan: "Góc đọc", loai: "duong_dan", duong_dan: "/blog", bieu_tuong: "bao", di_dong: true, con: [
      { nhan: "Bài số 7 nổi bật", loai: "bai", bai: bai.id, mo_ta: "Bài chọn của tuần" },
      { nhan: "Tử vi", loai: "duong_dan", duong_dan: "/tu-vi" } ] },
  ] } })).ok()).toBeTruthy();
  try {
  await choWeb(request, "/", (s, b) => s === 200 && b.includes("Góc đọc"));

  await page.goto(`${WEB}/`);
  await daLoHet(page);
  const menu = page.getByTestId("menu-dau-trang");
  await expect(menu.getByRole("link", { name: "Góc đọc" })).toHaveAttribute("href", "/blog");
  await expect(menu.getByText("Huyền học", { exact: true })).toHaveCount(0);   // menu theo CMS, không trộn mặc định
  await page.getByRole("button", { name: "Mở menu Góc đọc" }).click();
  const con = page.locator("[data-testid=menu-con]:visible");
  await expect(con.getByRole("link", { name: /Bài số 7 nổi bật/ })).toHaveAttribute("href", "/blog/so-chu-dao-7");
  await expect(con).toContainText("Bài chọn của tuần");
  await page.goto(`${WEB}/tu-vi`);   // trang là menu con → mục cha sáng
  await daLoHet(page);
  await expect(menu.locator("[aria-current=page]")).toHaveText("Góc đọc");

  const dt = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await dt.goto(`${WEB}/`);
  await daLoHet(dt);
  await dt.getByTestId("nut-menu").click();
  await expect(dt.getByTestId("menu-di-dong").getByRole("link", { name: "Bài số 7 nổi bật" })).toBeVisible();

  } finally {
    // để trống → web quay về menu mặc định trong code (luôn chạy, kể cả khi bước trên hỏng — không làm hỏng test sau)
    expect((await request.post(`${CMS}/api/globals/menu-dau-trang`, { headers: h, data: { muc: [] } })).ok()).toBeTruthy();
  }
  await choWeb(request, "/", (s, b) => s === 200 && !b.includes("Góc đọc") && b.includes("Huyền học"));
});

test("CMS-2 xác thực 2 bước: bật bằng mã → phiên mới thiếu mã bị đưa sang màn 2 bước → nhập mã → vào được", async ({ browser, request }) => {
  const token = await tokenQt(request);
  const TK = { email: "mfa@vidu.vn", mk: "mat-khau-mfa-0123456" };
  const tao = await request.post(`${CMS}/api/bien-tap-vien`, { headers: { Authorization: `JWT ${token}` },
    data: { email: TK.email, password: TK.mk, ten_hien_thi: "Người thử MFA", vai_tro: "bien_tap" } });
  expect(tao.ok()).toBeTruthy();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await dangNhap(page, TK);
  // Payload chỉ nhận cookie đăng nhập khi Origin nằm trong csrf (như trình duyệt gửi từ trang admin)
  const nguon = { headers: { Origin: CMS } };
  const bat = await page.request.post(`${CMS}/api/bien-tap-vien/mfa/bat-dau`, nguon);
  expect(bat.status(), await bat.text()).toBe(200);
  const bi = tuBase32((await bat.json()).bi_mat);
  expect((await page.request.post(`${CMS}/api/bien-tap-vien/mfa/xac-nhan`, { ...nguon, data: { ma: maTotp(bi, buocHienTai()) } })).ok()).toBeTruthy();
  // phiên khác (xoá cookie 2 bước, vẫn còn phiên mật khẩu) → không quyền gì cho tới khi nhập mã
  await ctx.clearCookies({ name: "cms-mfa" });
  const nhap = await page.request.get(`${CMS}/api/bai-viet?limit=1&draft=true&where[_status][equals]=draft`, nguon);
  expect((await nhap.json()).totalDocs).toBe(0);                     // thiếu mã → như khách: không thấy bản nháp
  await page.goto(`${CMS}/admin`);
  await expect(page).toHaveURL(/\/admin\/xac-thuc-2-buoc/);
  await expect(page.getByTestId("xac-thuc-2-buoc")).toBeVisible();
  await page.getByLabel("Mã 6 số").fill(maTotp(bi, buocHienTai() + 1));
  await page.getByRole("button", { name: "Xác nhận" }).click();
  await page.waitForURL(`${CMS}/admin`);
  await expect(page.getByRole("link", { name: /Bài viết/ }).first()).toBeVisible();
  await ctx.close();
});

test("SEC-2 tự bật 2 bước khi CHƯA bắt buộc: bảng điều khiển nhắc → QR + khoá → nhập mã → hết nhắc", async ({ browser, request }) => {
  // Trước SEC-2: màn 2 bước báo "chưa có quyền" khi CMS_BAT_BUOC_MFA chưa bật → Quản trị không tự bật trước được.
  const token = await tokenQt(request);
  const TK = { email: "mfa-tu-bat@vidu.vn", mk: "mat-khau-mfa-tu-bat-0123" };
  const tao = await request.post(`${CMS}/api/bien-tap-vien`, { headers: { Authorization: `JWT ${token}` },
    data: { email: TK.email, password: TK.mk, ten_hien_thi: "Người tự bật MFA", vai_tro: "chu_bien" } });
  expect(tao.ok()).toBeTruthy();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await dangNhap(page, TK);
  await page.goto(`${CMS}/admin`);
  await page.getByTestId("tq-bat-mfa").getByRole("link", { name: /Bật ngay/ }).click();
  await page.getByTestId("mfa-bat-dau").click();
  await expect(page.getByTestId("mfa-qr")).toBeVisible();
  const bi = tuBase32(await page.getByTestId("mfa-bi-mat").innerText());
  await page.getByLabel("Mã 6 số").fill(maTotp(bi, buocHienTai()));
  await page.getByRole("button", { name: "Xác nhận" }).click();
  await page.waitForURL(`${CMS}/admin`);
  await expect(page.getByTestId("tq-bat-mfa")).toHaveCount(0);
  await ctx.close();
});

test("SEC-2 đoán mã 2 bước song song: 12 yêu cầu cùng lúc chỉ được tối đa 5 lượt, sau đó khoá", async ({ browser, request }) => {
  const token = await tokenQt(request);
  const TK = { email: "mfa-doan@vidu.vn", mk: "mat-khau-mfa-doan-0123" };
  expect((await request.post(`${CMS}/api/bien-tap-vien`, { headers: { Authorization: `JWT ${token}` },
    data: { email: TK.email, password: TK.mk, ten_hien_thi: "Người thử đoán mã", vai_tro: "bien_tap" } })).ok()).toBeTruthy();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await dangNhap(page, TK);
  const nguon = { headers: { Origin: CMS } };
  expect((await page.request.post(`${CMS}/api/bien-tap-vien/mfa/bat-dau`, nguon)).status()).toBe(200);
  const kq = await Promise.all(Array.from({ length: 12 }, () =>
    page.request.post(`${CMS}/api/bien-tap-vien/mfa/xac-nhan`, { ...nguon, data: { ma: "000000" } }).then((r) => r.status())));
  expect(kq.filter((x) => x === 400).length).toBeLessThanOrEqual(5);
  expect(kq.filter((x) => x === 429).length).toBeGreaterThanOrEqual(7);
  await ctx.close();
});

test("CMS-3 trang đích: ghép khối trong CMS → /su-kien/{slug} có H1, thẻ công cụ, hỏi đáp (FAQPage), lời mời; hết hạn → noindex", async ({ page, request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const khoi = [
    { blockType: "dau_trang", nhan: "Mùa thi", tieu_de: "Chọn ngành hợp con số của bạn", mo_ta: "Xem số chủ đạo hợp nghề gì.", nut_chu: "Xem số của tôi", nut_link: "/than-so" },
    { blockType: "cong_cu", tieu_de: "Bắt đầu từ đây", ds: ["than_so", "tu_vi"] },
    { blockType: "hoi_dap", tieu_de: "Hỏi nhanh", ds: [{ cau_hoi: "Có mất phí không?", tra_loi: "Các công cụ đều miễn phí." }] },
    { blockType: "loi_moi", tieu_de: "Rủ bạn cùng xem", mo_ta: "Cả hai cùng nhận Sao." },
  ];
  expect((await request.post(`${CMS}/api/trang-dich`, { headers: h, data: { tieu_de: "Link xấu", _status: "published",
    khoi: [{ blockType: "dau_trang", tieu_de: "x", nut_chu: "y", nut_link: "https://evil.vn" }] } })).status()).toBe(400);
  const tao = await request.post(`${CMS}/api/trang-dich`, { headers: h, data: {
    tieu_de: "Mùa thi chọn ngành", mo_ta_seo: "Số chủ đạo hợp nghề gì — công cụ miễn phí cho mùa thi.", _status: "published", khoi } });
  expect(tao.status(), await tao.text()).toBe(201);
  const { doc } = await tao.json() as { doc: { id: number; slug: string } };
  expect(doc.slug).toBe("mua-thi-chon-nganh");
  await choWeb(request, "/su-kien/mua-thi-chon-nganh", (s) => s === 200);
  await page.goto(`${WEB}/su-kien/mua-thi-chon-nganh`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Chọn ngành hợp con số của bạn");
  await expect(page.getByRole("link", { name: /Xem số của tôi/ })).toHaveAttribute("href", "/than-so");
  await expect(page.locator('[data-khoi="cong_cu"] a')).toHaveCount(2);
  await expect(page.locator('[data-khoi="loi_moi"] a')).toHaveAttribute("href", "/tai-khoan#moi");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"FAQPage"');
  expect(await (await request.get(`${WEB}/sitemap.xml`)).text()).toContain("/su-kien/mua-thi-chon-nganh");
  // hết hạn → còn xem được nhưng báo kết thúc + noindex, rời sitemap
  expect((await request.patch(`${CMS}/api/trang-dich/${doc.id}`, { headers: h, data: { het_han: "2020-01-01T00:00:00.000Z", _status: "published" } })).ok()).toBeTruthy();
  await choWeb(request, "/su-kien/mua-thi-chon-nganh", (s, b) => s === 200 && b.includes("đã kết thúc"));
  await page.goto(`${WEB}/su-kien/mua-thi-chon-nganh`);
  await expect(page.getByTestId("da-ket-thuc")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect((await request.get(`${WEB}/su-kien/khong-co-that`)).status()).toBe(404);
});

test("CMS-4 gợi ý liên kết nội bộ: bài viết + trang kiến thức gần nghĩa; bài có vectơ khi lưu", async ({ request }) => {
  const token = await tokenQt(request);
  const h = { Authorization: `JWT ${token}` };
  const bai = (await (await request.get(`${CMS}/api/bai-viet?where[slug][equals]=so-chu-dao-7&depth=0`, { headers: h })).json()).docs[0];
  expect(Object.keys(bai.vecto ?? {}).length).toBeGreaterThan(5);
  const r = await request.post(`${CMS}/api/bai-viet/goi-y-lien-ket`, { headers: h, data: {
    tieu_de: "Số chủ đạo 7 hợp nghề gì", tu_khoa_chinh: "số chủ đạo 7", the: ["thần số học"], tra_loi_nhanh: "Người số chủ đạo 7 hợp nghiên cứu." } });
  expect(r.ok()).toBeTruthy();
  const ds = (await r.json()).ds as { url: string; loai: string }[];
  expect(ds.some((m) => m.url === "/blog/so-chu-dao-7")).toBeTruthy();
  // QH-URL: trang kiến thức nằm trong silo mảng (vd /than-so/nghe-nghiep/…), không còn /kien-thuc/{cụm}
  expect(ds.some((m) => m.loai === "trang" && /^\/(than-so|hop-doi|tu-vi|bat-tu|kinh-dich)\/[a-z-]+\/[a-z0-9-]+$/.test(m.url))).toBeTruthy();
  expect(ds.some((m) => m.url.startsWith("/kien-thuc/"))).toBeFalsy();
  expect((await request.post(`${CMS}/api/bai-viet/goi-y-lien-ket`, { data: {} })).status()).toBe(403);
});

test("CMS-9: lịch xuất bản chọn sẵn Xuất bản cho bài chưa đăng + nói rõ giờ chạy; xoá = Thùng rác; ô chỉ đọc không tải mã ngoài", async ({ page, request }) => {
  const H = { authorization: `JWT ${await tokenQt(request)}` };
  const ngoai: string[] = [];
  page.on("request", (r) => { const h = new URL(r.url()).hostname; if (!["localhost", "127.0.0.1", ""].includes(h)) ngoai.push(h); });
  const d = await (await request.post(`${CMS}/api/bai-viet?draft=true`, { headers: H, data: { tieu_de: "Bài thử thùng rác", mang: "chung", ngon_ngu: "vi", _status: "draft" } })).json();
  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet/${d.doc.id}`);
  await page.waitForLoadState("networkidle");
  await page.locator(".doc-controls .popup-button, .doc-controls [class*=popup] button").first().click();
  await page.getByText("Lịch xuất bản", { exact: true }).click();
  await expect(page.locator(".schedule-publish input[type=radio]").first()).toBeChecked();
  expect(await page.locator(".schedule-publish__scheduler").evaluate((e) => getComputedStyle(e, "::before").content)).toContain("8:00");
  await page.locator(".schedule-publish").getByRole("button").first().click();

  // Xoá từ giao diện (không tích "xoá vĩnh viễn") → vào Thùng rác, còn nguyên trong DB.
  await page.locator(".doc-controls__popup, .doc-controls__dots").first().click();
  await page.locator("#action-delete").click();
  await page.locator("#confirm-action").click();
  await expect.poll(async () => (await (await request.get(`${CMS}/api/bai-viet/${d.doc.id}?trash=true&draft=true&depth=0`, { headers: H })).json()).deletedAt ?? null).not.toBeNull();
  await page.goto(`${CMS}/admin/collections/bai-viet/trash`);
  await expect(page.getByText("Bài thử thùng rác")).toBeVisible();
  expect((await request.delete(`${CMS}/api/bai-viet/${d.doc.id}?trash=true`, { headers: H })).ok()).toBeTruthy();

  // Mẫu cụm: biến hiện dạng chữ, không có nút tạo; Trang website: chữ gốc đọc được, nhãn nút thêm khối không lộ mã ô.
  await page.goto(`${CMS}/admin/collections/mau-cum`);
  await expect(page.locator(".list-header a[href$='/create']")).toHaveCount(0);
  const mau = (await (await request.get(`${CMS}/api/mau-cum?limit=50&depth=0&draft=true`, { headers: H })).json()).docs.find((m: { bien?: string[] }) => m.bien?.length);
  await page.goto(`${CMS}/admin/collections/mau-cum/${mau.id}`);
  await expect(page.getByTestId("doc-chi-bien")).toContainText(`{${mau.bien[0]}}`);
  await expect(page.getByText(/Khoi_tren|Khoi tren/i)).toHaveCount(0);
  const tv = (await (await request.get(`${CMS}/api/noi-dung-trang?limit=1&depth=0&draft=true&where[duong][equals]=/tu-vi`, { headers: H })).json()).docs[0];
  await page.goto(`${CMS}/admin/collections/noi-dung-trang/${tv.id}`);
  await page.getByRole("button", { name: "Mặc định trong code" }).click();
  await expect(page.getByTestId("doc-chi-mac_dinh")).toContainText("Tử vi");
  expect(ngoai, "không gọi máy chủ ngoài").toEqual([]);
});

test("CMS-10: sửa trang cạnh web thật — bấm câu trên web mở đúng ô, gõ là web đổi theo bản nháp, đếm thay đổi, xuất bản; tìm bằng câu / link", async ({ page, request }) => {
  const H = { Authorization: `JWT ${await tokenQt(request)}` };
  const lay = async (d: string) => (await (await request.get(`${CMS}/api/noi-dung-trang?limit=1&depth=0&draft=true&where[duong][equals]=${encodeURIComponent(d)}`, { headers: H })).json()).docs[0];
  const tv = await lay("/bat-tu");
  await page.setViewportSize({ width: 1600, height: 1000 });
  await dangNhap(page);

  // Danh sách: cột tình trạng thật + dán link mở thẳng trang
  await page.goto(`${CMS}/admin/collections/noi-dung-trang`);
  await expect(page.getByTestId("o-tinh-trang").first()).toBeVisible();
  await page.locator("#hbt-tim-site").fill("https://vidu.vn/x");
  await page.getByRole("button", { name: "Tìm chỗ sửa" }).click();
  await expect(page.getByTestId("lk-loi")).toContainText("không thuộc");
  await page.locator("#hbt-tim-site").fill("https://hieuban.com/bat-tu?utm=1");
  await page.getByRole("button", { name: "Tìm chỗ sửa" }).click();
  await page.waitForURL(new RegExp(`/noi-dung-trang/${tv.id}`));

  // Khung là web thật (CMS được nhúng nhờ cookie nháp), thẻ đo lường không nạp
  const khung = page.frameLocator("#live-preview-iframe");
  const h1 = khung.locator("main h1");
  await expect(h1).toBeVisible({ timeout: 60_000 });
  await expect(khung.locator("html")).toHaveAttribute("data-cms-sua", "1");
  await expect(khung.locator("html")).toHaveAttribute("data-xem-nhap", "true");
  await expect(page.getByTestId("st-dem")).toContainText("Đã sửa 0");
  const goc = (await h1.innerText()).trim();

  // Bấm câu trên web → ô H1 mở và có con trỏ; chữ gốc hiện dưới ô
  await h1.click();
  await expect(page.locator("#field-h1")).toBeFocused();
  await expect(page.getByTestId("goc-h1")).toContainText(goc);
  // Gõ → web trong khung đổi theo bản nháp mà không tải lại trang; người đọc chưa thấy
  await page.locator("#field-h1").fill("Tiêu đề Bát tự thử CMS-10");
  await expect(h1).toHaveText("Tiêu đề Bát tự thử CMS-10", { timeout: 30_000 });
  await expect(page.getByTestId("st-thay-doi")).toContainText("1 thay đổi chưa lên web");
  expect(await (await request.get(`${WEB}/bat-tu`)).text()).not.toContain("Tiêu đề Bát tự thử CMS-10");
  await page.getByRole("button", { name: "Xuất bản 1 thay đổi" }).click();
  await expect(page.getByTestId("st-chip")).toContainText("Web đang dùng 1 ô");
  await choWeb(request, "/bat-tu", (s, b) => s === 200 && b.includes("Tiêu đề Bát tự thử CMS-10"));

  // Bấm ở chân trang → chỉ sang Điều hướng chân trang
  await khung.locator("footer a", { hasText: "Gieo quẻ Kinh Dịch" }).first().click();
  await expect(page.getByTestId("tim-xa").locator("a").first()).toContainText("Điều hướng chân trang");
  await expect(khung.locator("html")).toHaveAttribute("data-cms-sua", "1");   // vẫn ở trang cũ, không chuyển đi

  expect((await request.patch(`${CMS}/api/noi-dung-trang/${tv.id}`, { headers: H, data: { h1: null, _status: "draft" } })).ok()).toBeTruthy();
});

test("CMS-11: bàn làm việc nêu việc cần làm; bản đồ từ khoá thấy hai bài tranh nhau, đổi từ khoá tại chỗ", async ({ page, request }) => {
  const H = { Authorization: `JWT ${await tokenQt(request)}` };
  const mau = (await (await request.get(`${CMS}/api/bai-viet?limit=1&depth=0&where[_status][equals]=published&where[ngon_ngu][equals]=vi&where[noindex][not_equals]=true&where[loai_bai][not_equals]=tin_tuc`, { headers: H })).json()).docs[0];
  expect(mau, "có một bài đang chạy").toBeTruthy();
  // Chép bài: bỏ mã của bài lẫn mã từng dòng danh sách (hỏi đáp, nguồn…) — hai bài không dùng chung mã dòng được.
  const boMa = (x: unknown): unknown => (Array.isArray(x) ? x.map(boMa) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k, v]) => !(k === "id" && typeof v === "string")).map(([k, v]) => [k, boMa(v)])) : x);
  const { id: _i, slug: _s, publishedAt: _p, slug_cu: _c, ...chep } = boMa(mau) as Record<string, unknown>;
  const r = await request.post(`${CMS}/api/bai-viet`, { headers: H, data: { ...chep, tieu_de: "Hai bài cùng từ khoá thử: nên tách", slug: "cms-11-trung-tu-khoa", tu_khoa_chinh: mau.tu_khoa_chinh || "từ khoá thử cms 11", _status: "published" } });
  expect(r.ok(), await r.text()).toBeTruthy();
  const id2 = (await r.json()).doc.id;
  // CMS-16: đường đổi từ khoá từ chối từ khoá trang trụ / bài khác đang giữ → dựng cảnh "tranh nhau" bằng sửa bài thẳng.
  const doi = async (tu_khoa: string) => { const x = await request.post(`${CMS}/api/bai-viet/${id2}/tu-khoa`, { headers: H, data: { tu_khoa } }); return [x.status(), (await x.json()).loi ?? ""]; };
  if (!mau.tu_khoa_chinh) expect((await request.patch(`${CMS}/api/bai-viet/${mau.id}`, { headers: H, data: { tu_khoa_chinh: "từ khoá thử cms 11", _status: "published" } })).ok()).toBeTruthy();
  expect(await doi("xem tử vi online miễn phí")).toEqual([409, expect.stringContaining("/tu-vi")]);
  expect(await doi(mau.tu_khoa_chinh || "từ khoá thử cms 11")).toEqual([409, expect.stringContaining("đang là từ khoá của")]);

  await dangNhap(page);
  await expect(page.getByTestId("viec-tranh_tu_khoa")).toBeVisible();
  if (process.env.ANH) { await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`${CMS}/admin/collections/bai-viet`); await page.waitForTimeout(1500); await page.screenshot({ path: `${process.env.ANH}/cms16-dt.png` }); await page.setViewportSize({ width: 1440, height: 1000 }); await page.goto(`${CMS}/admin`); }
  await expect(page.locator(".collections__card-list")).toHaveCount(0);   // lưới thẻ lặp menu đã bỏ
  await page.goto(`${CMS}/admin/ban-do-tu-khoa`);
  const dong = page.getByTestId("tk-dong").filter({ hasText: "Hai bài cùng từ khoá thử" });
  await expect(dong).toContainText("bài tranh nhau");
  const hang = dong.locator("li", { hasText: "Hai bài cùng từ khoá thử" });
  await expect(hang.getByRole("textbox")).toHaveValue("hai bài cùng từ khoá thử");
  await hang.getByRole("button", { name: "Đổi" }).click();
  await expect(hang).toContainText("Đã đổi thành");
  expect((await (await request.get(`${CMS}/api/bai-viet/${id2}?depth=0`, { headers: H })).json()).tu_khoa_chinh).toBe("hai bài cùng từ khoá thử");
  expect((await request.delete(`${CMS}/api/bai-viet/${id2}`, { headers: H })).ok()).toBeTruthy();
});

test("CMS-13: số liệu engine — cột phải gợi ý đúng bài, chèn vào đúng mục, chọn bằng /so, web hiện con số và bảng", async ({ page, request }) => {
  const H = { Authorization: `JWT ${await tokenQt(request)}` };
  const chu = (text: string) => ({ type: "text", text, version: 1, format: 0, detail: 0, mode: "normal", style: "" });
  const nut = (type: string, text: string, them = {}) => ({ type, version: 1, format: "", indent: 0, direction: "ltr", children: text ? [chu(text)] : [], ...them });
  const noi_dung = { root: { type: "root", version: 1, format: "", indent: 0, direction: "ltr", children: [
    nut("paragraph", "Nhiều người lo khi xem lá số."), nut("heading", "Mệnh vô chính diệu có hiếm không", { tag: "h2" }), nut("paragraph", "Đoạn trong mục thứ nhất."),
    nut("heading", "Nên làm gì tiếp", { tag: "h2" }), nut("paragraph", "Đoạn cuối bài.")] } };
  const r = await request.post(`${CMS}/api/bai-viet?draft=true`, { headers: H, data: { tieu_de: "Mệnh vô chính diệu là gì", slug: "cms-13-so-lieu", loai_bai: "tin_tuc", mang: "tu_vi", noi_dung, _status: "draft" } });
  expect(r.ok(), await r.text()).toBeTruthy();
  const id = (await r.json()).doc.id;
  const khoi = async () => ((await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0&draft=true`, { headers: H })).json()).noi_dung.root.children as { type: string; fields?: { ma?: string } }[])
    .map((n) => (n.type === "block" ? n.fields?.ma : n.type));

  await dangNhap(page);
  await page.goto(`${CMS}/admin/collections/bai-viet/${id}`);
  const cot = page.getByTestId("so-lieu-hop-bai");
  await expect(cot.locator(".hbt-sl-muc").first()).toContainText("16,4%");
  await cot.getByRole("button", { name: "Chèn vào bài" }).first().click();
  await expect(cot).toContainText("Đã chèn vào cuối mục “Mệnh vô chính diệu có hiếm không”");
  await expect(page.getByTestId("so-lieu-da-chon")).toContainText("16,4%");
  await expect.poll(khoi, { timeout: 30_000 }).toEqual(["paragraph", "heading", "paragraph", "vo-chinh-dieu", "heading", "paragraph"]);
  await cot.getByRole("button", { name: "Gỡ khỏi bài" }).click();
  await expect(page.getByTestId("so-lieu-da-chon")).toHaveCount(0);
  await cot.getByRole("button", { name: "Chèn vào bài" }).first().click();

  // Gõ "/" trong bài → khối số liệu → tìm không dấu → chọn
  const cuoi = page.locator('[data-lexical-editor="true"]').getByText("Đoạn cuối bài.");
  await cuoi.click(); await page.keyboard.press("Control+End"); await page.waitForTimeout(300); await page.keyboard.press("Enter");
  await page.keyboard.type("/so", { delay: 60 });
  await page.locator(".slash-menu-popup button", { hasText: "Số liệu Hiểu Bản Thân" }).click();
  await page.getByTestId("so-lieu-tim").fill("lich trung quoc");
  await page.locator(".hbt-sl-ds button").first().click();
  await expect(page.getByTestId("so-lieu-da-chon").last()).toContainText("717");
  await expect.poll(async () => (await khoi()).filter((x) => x && x.includes("-")), { timeout: 30_000 }).toEqual(["vo-chinh-dieu", "lich-viet-lich-trung"]);
  if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/cms13.png`, fullPage: true });

  const x = await request.patch(`${CMS}/api/bai-viet/${id}`, { headers: H, data: { _status: "published", tra_loi_nhanh: "Khoảng 16,4% lá số có cung Mệnh vô chính diệu.", mo_ta_ngan: "Con số thật về mệnh vô chính diệu." } });
  expect(x.ok(), await x.text()).toBeTruthy();
  await choWeb(request, "/blog/cms-13-so-lieu", (s, b) => s === 200 && b.includes("hbt-so-lieu"));
  await page.goto(`${WEB}/blog/cms-13-so-lieu`);
  const sl = page.locator(".hbt-so-lieu").first();
  await expect(sl).toContainText("16,4%");
  await expect(sl.locator("table tr")).toHaveCount(4);
  const [dai, ngan] = await sl.locator(".hbt-cot").evaluateAll((ds) => [ds[0]!.getBoundingClientRect().width, ds[2]!.getBoundingClientRect().width]);
  expect(dai!).toBeGreaterThan(ngan! * 2);   // cột vẽ theo tỉ lệ thật (50,4% so với 16,4%)
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (process.env.ANH) for (const [i, r0] of (["light", "dark"] as const).entries()) {
    await page.emulateMedia({ colorScheme: r0 });
    for (const w of [390, 1280]) { await page.setViewportSize({ width: w, height: 900 }); await sl.screenshot({ path: `${process.env.ANH}/web13-${w}-${i}.png` }); }
  }
  expect((await request.delete(`${CMS}/api/bai-viet/${id}`, { headers: H })).ok()).toBeTruthy();
});

test("CMS-14: bài sắp cũ — bấm Soạn bản năm mới, máy đổi năm và ngày âm, đánh dấu đoạn cần đọc, chưa xử lý thì không xuất bản được", async ({ page, request }) => {
  const H = { Authorization: `JWT ${await tokenQt(request)}` };
  const nay = new Date(), den = nay.getUTCFullYear() + (nay.getUTCMonth() >= 10 ? 1 : 0), tu = den - 1;
  const NAM = (JSON.parse(readFileSync(new URL("../src/so-lieu/nam.json", import.meta.url), "utf8")) as { nam: { nam: number; can: string; chi: string; thang: { tu: string; den: string }[] }[] }).nam;
  const a = NAM.find((x) => x.nam === tu)!, b = NAM.find((x) => x.nam === den)!;
  const v = (iso: string) => iso.split("-").reverse().join("/");
  const doan = (text: string) => ({ type: "paragraph", version: 1, format: "", indent: 0, direction: "ltr", children: [{ type: "text", text, version: 1, format: 0, detail: 0, mode: "normal", style: "" }] });
  const slug = `cms-14-lich-thang-am-nam-${tu}`;
  const r = await request.post(`${CMS}/api/bai-viet`, { headers: H, data: { tieu_de: `Lịch tháng âm năm ${tu} thử`, slug, loai_bai: "tin_tuc", mang: "xem_ngay", tu_khoa_chinh: `lịch tháng âm thử ${tu}`,
    mo_ta_ngan: `Tháng Giêng âm lịch năm ${tu}.`, tra_loi_nhanh: `Năm ${tu} là năm ${a.can} ${a.chi}.`, _status: "published",
    noi_dung: { root: { type: "root", version: 1, format: "", indent: 0, direction: "ltr", children: [doan(`Tháng Giêng âm lịch: ${v(a.thang[0]!.tu)}–${v(a.thang[0]!.den)}`), doan(`Người sinh 1990 thì năm ${tu} là ${tu - 1989} tuổi mụ.`)] } } } });
  expect(r.ok(), await r.text()).toBeTruthy();
  const id = (await r.json()).doc.id;

  await dangNhap(page);
  const viec = page.getByTestId("viec-nam_cu").locator("li", { hasText: `Lịch tháng âm năm ${tu} thử` });
  await viec.getByRole("button", { name: `Soạn bản ${den}` }).click();
  await page.waitForURL(new RegExp(`/bai-viet/${id}`));
  await expect(page.locator("#field-tieu_de")).toHaveValue(`Lịch tháng âm năm ${den} thử`);
  await expect(page.locator('[data-lexical-editor="true"]')).toContainText(`${v(b.thang[0]!.tu)}–${v(b.thang[0]!.den)}`);
  await expect(page.locator('[data-lexical-editor="true"]')).toContainText(`[Cần đọc lại cho ${den}: có năm 1990`);
  if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/cms14.png`, fullPage: true });

  // Người đọc vẫn thấy bản cũ; bản mới còn dấu thì chưa lên web được
  const cu = await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0`, { headers: H })).json();
  expect(cu.tieu_de).toContain(String(tu));
  const nhap = await (await request.get(`${CMS}/api/bai-viet/${id}?depth=0&draft=true`, { headers: H })).json();
  expect(nhap.slug).toBe("cms-14-lich-thang-am"); expect(nhap.slug_cu).toContain(slug); expect(nhap.tra_loi_nhanh).toBe(`Năm ${den} là năm ${b.can} ${b.chi}.`);
  expect(nhap.ghi_chu_duyet).toContain("Cần đọc lại 2 chỗ"); expect(nhap.ghi_chu_duyet).toContain(`- ${tu} → ${den}`);
  const dang = (noi_dung: unknown) => request.patch(`${CMS}/api/bai-viet/${id}`, { headers: H, data: { ...nhap, noi_dung, id: undefined, _status: "published" } });
  const chan = await dang(nhap.noi_dung);
  expect(chan.status()).toBe(400); expect(await chan.text()).toContain("Cần đọc lại cho");
  // Bấm lần hai khi đang có bản nháp: từ chối, không đè chữ người viết
  expect((await request.post(`${CMS}/api/bai-viet/${id}/soan-ban-nam`, { headers: H })).status()).toBe(409);
  // Xử lý xong (xoá dòng đánh dấu + đoạn cũ) → lên web, link cũ chuyển hướng
  nhap.noi_dung.root.children = nhap.noi_dung.root.children.filter((n: unknown) => !/Cần đọc lại cho|1990/.test(JSON.stringify(n)));
  const x = await dang(nhap.noi_dung);
  expect(x.ok(), await x.text()).toBeTruthy();
  await choWeb(request, "/blog/cms-14-lich-thang-am", (s, h) => s === 200 && h.includes(`Lịch tháng âm năm ${den} thử`));
  expect((await request.get(`${WEB}/blog/${slug}`, { maxRedirects: 0 })).status()).toBe(308);
  expect((await request.delete(`${CMS}/api/bai-viet/${id}`, { headers: H })).ok()).toBeTruthy();
});

test("CMS-15: số Google của đúng bài — chưa có Google thì báo, có thì nêu điều cần sửa, đổi từ khoá theo câu người ta gõ, bài lên đầu bàn làm việc", async ({ page, request }) => {
  const H = { Authorization: `JWT ${await tokenQt(request)}` };
  expect((await request.get(`${WEB}/api/cms/google`)).status()).toBe(401);
  const doan = (text: string) => ({ type: "paragraph", version: 1, format: "", indent: 0, direction: "ltr", children: [{ type: "text", text, version: 1, format: 0, detail: 0, mode: "normal", style: "" }] });
  const r = await request.post(`${CMS}/api/bai-viet`, { headers: H, data: { tieu_de: "Thử số Google của một bài", slug: "cms-15-so-google", loai_bai: "tin_tuc", mang: "phong_thuy", tu_khoa_chinh: "thử số google",
    mo_ta_ngan: "Bài để thử khung số Google.", tra_loi_nhanh: "Khung số Google nằm ở cột phải.", _status: "published", publishedAt: "2026-01-05T00:00:00.000Z",
    noi_dung: { root: { type: "root", version: 1, format: "", indent: 0, direction: "ltr", children: [doan("Chọn màu sơn cửa theo sở thích.")] } } } });
  expect(r.ok(), await r.text()).toBeTruthy();
  const id = (await r.json()).doc.id;

  await dangNhap(page);
  await expect(page.getByTestId("tq-google-chua")).toBeVisible();
  await page.goto(`${CMS}/admin/collections/bai-viet/${id}`);
  const khung = page.getByTestId("google-bai");
  await expect(khung.getByRole("button", { name: "Đọc lại" })).toBeVisible();

  const U = "https://hieuban.com/blog/cms-15-so-google";
  const gg = createServer((q, a) => {
    let than = ""; q.on("data", (x) => { than += x; }).on("end", () => {
      a.setHeader("content-type", "application/json");
      if (q.url === "/token") return a.end(JSON.stringify({ access_token: "ve-gia", expires_in: 3600 }));
      if (q.url === "/webmasters/v3/sites") return a.end(JSON.stringify({ siteEntry: [{ siteUrl: "sc-domain:hieuban.com", permissionLevel: "siteRestrictedUser" }] }));
      if (!q.url?.includes("sc-domain")) { a.statusCode = 403; return a.end("{}"); }
      const b = JSON.parse(than) as { dimensions: string[]; startDate: string };
      const cu = Date.now() - Date.parse(b.startDate) > 50 * 86_400_000;
      const d = (keys: string[], impressions: number, clicks: number, position: number) => ({ keys, impressions, clicks, ctr: 0, position });
      a.end(JSON.stringify({ rows: b.dimensions.length === 1 ? [d([U], cu ? 310 : 400, cu ? 4 : 1, 6)]
        : [d(["màu sơn cửa hợp tuổi", U], 90, 0, 6), d(["mau son cua hop tuoi", U], 30, 0, 6), d(["sơn cửa", U], 12, 1, 5), d(["thử số google", U], 5, 0, 8)] }));
    });
  });
  await new Promise<void>((x) => gg.listen(CONG_GOOGLE, "127.0.0.1", x));
  try {
    await khung.getByRole("button", { name: "Đọc lại" }).click();
    await expect(khung.locator(".hbt-gg-so")).toContainText("400lượt hiệntrước đó 310");
    await expect(khung.locator('[data-ma="it_bam"]')).toContainText("Hiện 400 lần, có 1 người bấm");
    const cau = khung.locator("li", { hasText: "màu sơn cửa hợp tuổi" });
    await expect(cau).toContainText("120 lần hiện"); await expect(cau).toHaveAttribute("data-cho", "chua");
    await expect(khung.locator("li", { hasText: /^sơn cửa/ })).toHaveAttribute("data-cho", "trong_bai");
    if (process.env.ANH) await khung.screenshot({ path: `${process.env.ANH}/cms15.png` });
    await khung.getByRole("button", { name: "Mở ô tiêu đề SEO" }).click();
    await expect(page.locator("#field-meta__title")).toBeFocused();
    await page.locator(".tabs-field__tab-button", { hasText: "Nội dung" }).click();
    await khung.locator('[data-ma="khac_tu"]').getByRole("button").click();
    await expect(page.locator("#field-tu_khoa_chinh")).toHaveValue("màu sơn cửa hợp tuổi");
    await expect(page.locator("#field-tu_khoa_chinh")).toBeFocused();
    await expect(khung.locator('[data-ma="khac_tu"]')).toHaveCount(0);

    // Bài khác đang chạy, không có bản sửa chờ → nằm ở việc đầu tiên của bàn làm việc
    expect((await request.patch(`${CMS}/api/bai-viet/${id}`, { headers: H, data: { tu_khoa_chinh: "màu sơn cửa hợp tuổi", _status: "published" } })).ok()).toBeTruthy();
    await page.goto(`${CMS}/admin`);
    await expect(page.getByTestId("tq-google-chua")).toHaveCount(0);
    await expect(page.getByTestId("tq-viec").locator("section").first()).toHaveAttribute("data-testid", "viec-gg_it_bam");
    await expect(page.getByTestId("viec-gg_it_bam")).toContainText("Thử số Google của một bài");
    if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/cms15-ban.png` });
    expect(await (await request.get(`${CMS}/api/bai-viet/${id}/google`)).status()).toBe(403);
  } finally { gg.close(); gg.closeAllConnections(); }
  expect((await request.delete(`${CMS}/api/bai-viet/${id}`, { headers: H })).ok()).toBeTruthy();
});

test("CMS không cho index, có header bảo mật; trang gốc vào thẳng admin", async ({ request }) => {
  const r = await request.get(`${CMS}/admin/login`);
  expect(r.headers()["x-robots-tag"]).toContain("noindex");
  expect(r.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(await (await request.get(`${CMS}/robots.txt`)).text()).toContain("Disallow: /");
  const goc = await request.get(`${CMS}/`, { maxRedirects: 0 });
  expect([307, 308]).toContain(goc.status());
});

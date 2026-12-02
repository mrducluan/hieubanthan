// Phương án C (2026-11-30) — khối "Các cách đọc khác" trong Luận giải toàn bộ Tử vi + Bát tự: gập sẵn; câu ghép hiện
// ngoài; mở ra đủ thẻ engine trả, mỗi thẻ có nguồn + "Đúng với mình"; chọn "Đọc trước" đưa trường phái ấy lên đầu và nhớ
// sau khi tải lại; đo chỉ mã. Không chữ tiếng Anh lọt ở bản Việt, không cuộn ngang ở 390px.
// Tải khi mở (2026-11-30): bài chỉ mang phần tóm (`tai`, `so_the`); bấm mở khối mới gọi /api/<mảng>/luan-giai/cach-doc.
import { test, expect, type Page, type Response } from "@playwright/test";
import { napHoSo } from "./_hoso";

type The = { phai: string; nhan: string; ma_mau: string; nguon: string };
type Tom = { tai: true; so_the: number; phai: string[]; gap_nhau?: string | null };
type C = { ma: string; khoa?: boolean; cach_doc?: Tom };
type D = { ma: string; cach_doc: { the: The[]; gap_nhau?: string | null } };

async function moBaoCao(page: Page, duong: string, api: string): Promise<C[]> {
  await napHoSo(page);
  const [res] = await Promise.all([page.waitForResponse((r) => r.url().endsWith(api)), page.goto(duong)]);
  expect(res.status()).toBe(200);
  return (await res.json()).chuong as C[];
}

/** Bắt lượt gọi route thẻ. CD-C3: trang tải sẵn thẻ khi khối còn cách màn hình ~600px (một lượt cho cả bài), nên lượt
 *  gọi có thể xảy ra TRƯỚC khi bấm mở — phải "nghe" từ trước khi tải / tải lại trang, không chờ đúng lúc bấm. */
function ngheThe(page: Page, api: string): () => Promise<Response> {
  let res: Response | null = null;
  page.on("response", (r) => { if (!res && r.url().endsWith(api)) res = r; });
  return async () => {
    await expect.poll(() => res !== null, { timeout: 30_000 }).toBe(true);
    return res!;
  };
}

/** Bấm mở khối → lượt tải thẻ (tải sẵn hoặc do bấm) → thẻ đầy đủ của chương `ma`. */
async function moKhoi(khoi: ReturnType<Page["getByTestId"]>, layThe: () => Promise<Response>, ma: string): Promise<D["cach_doc"]> {
  await khoi.getByTestId("cach-doc-mo").click();
  const res = await layThe();
  expect(res.status()).toBe(200);
  const d = ((await res.json()).chuong as D[]).find((x) => x.ma === ma);
  expect(d).toBeTruthy();
  return d!.cach_doc;
}

async function suKien(page: Page, kind: string) {
  return page.evaluate((k) => ((window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? [])
    .filter((e) => e.su_kien === "chart_interacted" && e.kind === k), kind);
}

test("Tử vi: khối Các cách đọc gập sẵn, đủ thẻ, chọn Đọc trước được nhớ", async ({ page }) => {
  const layThe = ngheThe(page, "/api/tuvi/luan-giai/cach-doc");
  const ds = await moBaoCao(page, "/tu-vi", "/api/tuvi/luan-giai");
  for (const k of ds.filter((x) => x.khoa)) expect(k.cach_doc).toBeUndefined();     // SAO-2: chương khoá không mang khối
  for (const x of ds.filter((y) => y.cach_doc)) expect(x.cach_doc).not.toHaveProperty("the");   // bài chỉ mang phần tóm
  // Hàng "Đọc trước" chỉ hiện khi có từ 3 thẻ → ưu tiên chương nhiều thẻ.
  const c = ds.find((x) => !x.khoa && (x.cach_doc?.so_the ?? 0) > 2) ?? ds.find((x) => !x.khoa && (x.cach_doc?.so_the ?? 0) > 1);
  test.skip(!c, "lá mẫu không có chương mở nào có từ hai thẻ");

  const ch = page.getByTestId(`lg-chuong-${c!.ma}`);
  if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
  const khoi = ch.getByTestId("cach-doc");
  await expect(khoi).toBeVisible();
  await expect(khoi.getByTestId("cach-doc-the").first()).toBeHidden();               // gập sẵn
  if (c!.cach_doc!.gap_nhau) await expect(khoi.getByTestId("cach-doc-gap")).toHaveText(c!.cach_doc!.gap_nhau);
  const cd = await moKhoi(khoi, layThe, c!.ma);
  expect(cd.the).toHaveLength(c!.cach_doc!.so_the);
  for (const t of cd.the) expect(t.ma_mau).toMatch(new RegExp(`^ds\\.${c!.ma}\\.cd\\.(sx|tc|pt)\\.`));
  await expect(khoi.getByTestId("cach-doc-the")).toHaveCount(Math.min(3, cd.the.length));
  await expect(khoi.getByTestId("cach-doc-the").first().getByRole("button", { name: "Đúng với mình" })).toBeVisible();
  const mo = await suKien(page, "cach_doc_mo");
  expect(mo).toHaveLength(1);
  expect(Object.keys(mo[0]!).sort()).toEqual(["chuong", "feature_version", "kind", "mo_dun", "so_the", "su_kien"]);

  const phaiCuoi = cd.the.at(-1)!.phai;
  const cacPhai = [...new Set(cd.the.map((t) => t.phai))];
  if (cd.the.length < 3) await expect(khoi.getByTestId(`cach-doc-dau-${phaiCuoi}`)).toHaveCount(0);
  if (cacPhai.length > 1 && cd.the.length >= 3) {
    await khoi.getByTestId(`cach-doc-dau-${phaiCuoi}`).click();
    await expect(khoi.getByTestId("cach-doc-the").first()).toHaveAttribute("data-phai", phaiCuoi);
    const dau = await suKien(page, "cach_doc_dau");
    expect(dau.at(-1)).toMatchObject({ kind: "cach_doc_dau", phai: phaiCuoi });
    const layThe2 = ngheThe(page, "/api/tuvi/luan-giai/cach-doc");
    await page.reload();
    const ch2 = page.getByTestId(`lg-chuong-${c!.ma}`);
    await expect(ch2).toBeVisible();
    if ((await ch2.getAttribute("data-mo")) !== "1") await ch2.getByTestId("lg-mo-chuong").click();
    await moKhoi(ch2.getByTestId("cach-doc"), layThe2, c!.ma);
    await expect(ch2.getByTestId("cach-doc-the").first()).toHaveAttribute("data-phai", phaiCuoi);
  }
});

test("Bát tự: chương Năng lượng có ba cách đọc, câu sách Cùng Thông Bảo Giám, 390px không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const layThe = ngheThe(page, "/api/battu/luan-giai/cach-doc");
  const ds = await moBaoCao(page, "/bat-tu", "/api/battu/luan-giai");
  const c = ds.find((x) => x.ma === "ngu_hanh");
  test.skip(!c || c.khoa === true, "chương Năng lượng đang khoá với người xem");
  expect(c!.cach_doc!.phai).toEqual(["can_suc", "thang_sinh", "theo_mua"]);
  const ch = page.getByTestId("lg-chuong-ngu_hanh");
  if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
  const khoi = ch.getByTestId("cach-doc");
  const cd = await moKhoi(khoi, layThe, "ngu_hanh");
  expect(cd.the.map((t) => t.phai)).toEqual(["can_suc", "thang_sinh", "theo_mua"]);
  await expect(khoi.getByTestId("cach-doc-the")).toHaveCount(3);
  await expect(khoi.locator('[data-phai="theo_mua"] [data-testid="cach-doc-trich"]')).toContainText("Cùng Thông Bảo Giám");
  // AUDIT-W3: chữ Hán trích dẫn trong "Vì sao nói vậy" đi qua CauHan (lang="zh-Hant") + nút "Đọc trước" ≥ 44px trên 390px.
  const theoMua = khoi.locator('[data-phai="theo_mua"]');
  await theoMua.getByTestId("vi-sao").getByRole("button").first().click();
  await expect(theoMua.getByTestId("cau-han").locator('[lang="zh-Hant"]')).toBeVisible();
  const nutDau = khoi.locator('[data-testid^="cach-doc-dau-"]').first();
  const box = await nutDau.boundingBox();
  expect(box && box.height).toBeGreaterThanOrEqual(44);
  const rong = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(rong).toBeLessThanOrEqual(0);
});

test("Tử vi: khối đóng có hướng từng cách; thẻ sách xưa ghi vế ứng với lá số; tự học phái từ phiếu Đúng; In tải đủ thẻ", async ({ page }) => {
  const layThe = ngheThe(page, "/api/tuvi/luan-giai/cach-doc");
  const ds = await moBaoCao(page, "/tu-vi", "/api/tuvi/luan-giai");
  // Khối đóng: chip mang hướng khi engine gửi `chieu`.
  const coChieu = ds.find((x) => !x.khoa && x.cach_doc && Object.keys((x.cach_doc as Tom & { chieu?: object }).chieu ?? {}).length);
  if (coChieu) {
    const ch = page.getByTestId(`lg-chuong-${coChieu.ma}`);
    if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
    await expect(ch.getByTestId("cach-doc-phai").locator("[data-chieu]").first()).toBeVisible();
  }
  // In / lưu PDF: tải đủ thẻ trước khi gọi print → mọi khối (kể cả chưa mở) đã có thẻ trong DOM.
  await page.evaluate(() => { (window as unknown as { __in: number }).__in = 0; window.print = () => { (window as unknown as { __in: number }).__in++; }; });
  // Thẻ có thể đã được tải sẵn trước khi bấm In (khối gần màn hình) — In dùng lại, không gọi lần hai.
  await page.getByTestId("lg-hanh-dong").getByRole("button", { name: /In/ }).click();
  expect((await layThe()).status()).toBe(200);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __in: number }).__in)).toBe(1);
  const coThe = ds.filter((x) => !x.khoa && x.cach_doc).map((x) => x.ma);
  for (const ma of coThe) {
    const ch = page.getByTestId(`lg-chuong-${ma}`);
    if ((await ch.getAttribute("data-mo")) !== "1") continue;            // chương gập: không vẽ thân
    expect(await ch.getByTestId("cach-doc-the").count()).toBeGreaterThan(0);
  }
  // Thẻ sách xưa: không in đậm ý chính; câu sách nói hai vế thì có dòng "Ở lá số của bạn…" (nếu lá có).
  for (const ma of coThe) {
    const ch = page.getByTestId(`lg-chuong-${ma}`);
    if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
  }
  const sx = page.locator('[data-testid="cach-doc-the"][data-phai="sach_xua"]');
  for (const t of await sx.all()) {
    await expect(t.getByTestId("cach-doc-dau")).toHaveCount(0);
    await expect(t.getByTestId("cach-doc-sach")).toHaveCount(1);
  }
  if (await sx.count()) await expect(page.getByTestId("cach-doc-cau-ket").first()).toBeAttached();
  // Tự học: bấm "Đúng với mình" ba thẻ Đường bay ở ba chương → khối có Đường bay mà không đứng đầu sẽ đưa nó lên trước.
  const db = page.locator('[data-testid="cach-doc-the"][data-phai="duong_bay"]');
  test.skip((await db.count()) < 3, "lá mẫu chưa đủ ba thẻ Đường bay");
  for (let i = 0; i < 3; i++) {
    const t = db.nth(i);
    const khoi = t.locator("xpath=ancestor::section[@data-testid='cach-doc']");
    if (!(await t.isVisible())) await khoi.getByTestId("cach-doc-mo").click();
    await t.getByRole("button", { name: "Đúng với mình" }).click();
  }
  await expect(page.getByTestId("cach-doc-tu-hoc").first()).toContainText("Đường bay");
  for (const k of await page.getByTestId("cach-doc").all()) {
    if (!(await k.getByTestId("cach-doc-the").first().isVisible())) continue;
    if (await k.locator('[data-phai="duong_bay"]').count()) await expect(k.getByTestId("cach-doc-the").first()).toHaveAttribute("data-phai", "duong_bay");
  }
});

test("AUDIT-W1: qua 0 giờ VN (/cach-doc trả 200 nhưng bỏ chương mở vào khoa[]) → lưu bài vẫn hiện cảnh báo thiếu thẻ", async ({ page }) => {
  await page.route("**/api/luan-giai/tuy-chon", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ tu_luu_luan_giai: false }) }));
  await page.route("**/api/luan-giai/luu", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "e2e-qua-0h" }) }));
  let maBoQua = "";
  await page.route("**/api/tuvi/luan-giai/cach-doc", async (r) => {
    const res = await r.fetch();
    const d = (await res.json()) as { chuong?: { ma: string; cach_doc: unknown }[]; khoa?: string[] };
    const ds = d.chuong ?? [];
    if (ds.length >= 2) {
      maBoQua = ds[ds.length - 1]!.ma;
      await r.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ chuong: ds.slice(0, -1), khoa: [...(d.khoa ?? []), maBoQua] }),
      });
      return;
    }
    await r.fulfill({ response: res });
  });
  const ds = await moBaoCao(page, "/tu-vi", "/api/tuvi/luan-giai");
  const moCoThe = ds.filter((x) => !x.khoa && x.cach_doc);
  test.skip(moCoThe.length < 2, "cần ít nhất 2 chương mở có khối Các cách đọc");
  await page.getByTestId("luu-bai-luan").getByRole("button", { name: "Lưu vào tài khoản" }).click();
  await expect(page.getByTestId("da-luu")).toBeVisible();
  await expect(page.getByTestId("luu-thieu-cach-doc")).toBeVisible();
  if (maBoQua) {
    const ch = page.getByTestId(`lg-chuong-${maBoQua}`);
    if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
    await ch.getByTestId("cach-doc-mo").click();
    await expect(ch.getByTestId("cach-doc-loi")).toBeVisible();
    // qua 0 giờ: "Thử lại" vô ích (vẫn khoá) → chỉ có nút "Tải lại trang" (mở lượt đọc của ngày mới)
    await expect(ch.getByTestId("cach-doc-loi").getByRole("button")).toHaveCount(1);
    await expect(ch.getByTestId("cach-doc-tai-lai")).toBeVisible();
  }
});

// Phương án C (2026-11-30) — khối "Các cách đọc khác" trong Luận giải toàn bộ Tử vi + Bát tự: gập sẵn; câu ghép hiện
// ngoài; mở ra đủ thẻ engine trả, mỗi thẻ có nguồn + "Đúng với mình"; chọn "Đọc trước" đưa trường phái ấy lên đầu và nhớ
// sau khi tải lại; đo chỉ mã. Không chữ tiếng Anh lọt ở bản Việt, không cuộn ngang ở 390px.
// Tải khi mở (2026-11-30): bài chỉ mang phần tóm (`tai`, `so_the`); bấm mở khối mới gọi /api/<mảng>/luan-giai/cach-doc.
import { test, expect, type Page } from "@playwright/test";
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

/** Bấm mở khối → chờ route thẻ trả → thẻ đầy đủ của chương `ma`. */
async function moKhoi(page: Page, khoi: ReturnType<Page["getByTestId"]>, api: string, ma: string): Promise<D["cach_doc"]> {
  const [res] = await Promise.all([page.waitForResponse((r) => r.url().endsWith(api)), khoi.getByTestId("cach-doc-mo").click()]);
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
  const ds = await moBaoCao(page, "/tu-vi", "/api/tuvi/luan-giai");
  for (const k of ds.filter((x) => x.khoa)) expect(k.cach_doc).toBeUndefined();     // SAO-2: chương khoá không mang khối
  for (const x of ds.filter((y) => y.cach_doc)) expect(x.cach_doc).not.toHaveProperty("the");   // bài chỉ mang phần tóm
  const c = ds.find((x) => !x.khoa && (x.cach_doc?.so_the ?? 0) > 1);
  test.skip(!c, "lá mẫu không có chương mở nào có từ hai thẻ");

  const ch = page.getByTestId(`lg-chuong-${c!.ma}`);
  if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
  const khoi = ch.getByTestId("cach-doc");
  await expect(khoi).toBeVisible();
  await expect(khoi.getByTestId("cach-doc-the").first()).toBeHidden();               // gập sẵn
  if (c!.cach_doc!.gap_nhau) await expect(khoi.getByTestId("cach-doc-gap")).toHaveText(c!.cach_doc!.gap_nhau);
  const cd = await moKhoi(page, khoi, "/api/tuvi/luan-giai/cach-doc", c!.ma);
  expect(cd.the).toHaveLength(c!.cach_doc!.so_the);
  for (const t of cd.the) expect(t.ma_mau).toMatch(new RegExp(`^ds\\.${c!.ma}\\.cd\\.(sx|tc|pt)\\.`));
  await expect(khoi.getByTestId("cach-doc-the")).toHaveCount(Math.min(3, cd.the.length));
  await expect(khoi.getByTestId("cach-doc-the").first().getByRole("button", { name: "Đúng với mình" })).toBeVisible();
  const mo = await suKien(page, "cach_doc_mo");
  expect(mo).toHaveLength(1);
  expect(Object.keys(mo[0]!).sort()).toEqual(["chuong", "feature_version", "kind", "mo_dun", "so_the", "su_kien"]);

  const phaiCuoi = cd.the.at(-1)!.phai;
  const cacPhai = [...new Set(cd.the.map((t) => t.phai))];
  if (cacPhai.length > 1) {
    await khoi.getByTestId(`cach-doc-dau-${phaiCuoi}`).click();
    await expect(khoi.getByTestId("cach-doc-the").first()).toHaveAttribute("data-phai", phaiCuoi);
    const dau = await suKien(page, "cach_doc_dau");
    expect(dau.at(-1)).toMatchObject({ kind: "cach_doc_dau", phai: phaiCuoi });
    await page.reload();
    const ch2 = page.getByTestId(`lg-chuong-${c!.ma}`);
    await expect(ch2).toBeVisible();
    if ((await ch2.getAttribute("data-mo")) !== "1") await ch2.getByTestId("lg-mo-chuong").click();
    await moKhoi(page, ch2.getByTestId("cach-doc"), "/api/tuvi/luan-giai/cach-doc", c!.ma);
    await expect(ch2.getByTestId("cach-doc-the").first()).toHaveAttribute("data-phai", phaiCuoi);
  }
});

test("Bát tự: chương Năng lượng có ba cách đọc, câu sách Cùng Thông Bảo Giám, 390px không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const ds = await moBaoCao(page, "/bat-tu", "/api/battu/luan-giai");
  const c = ds.find((x) => x.ma === "ngu_hanh");
  test.skip(!c || c.khoa === true, "chương Năng lượng đang khoá với người xem");
  expect(c!.cach_doc!.phai).toEqual(["can_suc", "thang_sinh", "theo_mua"]);
  const ch = page.getByTestId("lg-chuong-ngu_hanh");
  if ((await ch.getAttribute("data-mo")) !== "1") await ch.getByTestId("lg-mo-chuong").click();
  const khoi = ch.getByTestId("cach-doc");
  const cd = await moKhoi(page, khoi, "/api/battu/luan-giai/cach-doc", "ngu_hanh");
  expect(cd.the.map((t) => t.phai)).toEqual(["can_suc", "thang_sinh", "theo_mua"]);
  await expect(khoi.getByTestId("cach-doc-the")).toHaveCount(3);
  await expect(khoi.locator('[data-phai="theo_mua"] [data-testid="cach-doc-trich"]')).toContainText("Cùng Thông Bảo Giám");
  const rong = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(rong).toBeLessThanOrEqual(0);
});

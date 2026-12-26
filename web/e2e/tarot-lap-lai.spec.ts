// LAP — khối "Lá nào cứ quay lại?": chỉ gọi engine khi người dùng bấm, không gửi câu hỏi, ghép lại ngày + câu hỏi trên máy; vi + en.
import { test, expect, type Page } from "@playwright/test";

const l = (...m: string[]) => m.map((x) => ({ id: x.replace(/-$/, ""), nguoc: x.endsWith("-") }));
const LS = [
  { id: "a1", luc: "2026-12-20T09:00:00Z", trai_bai: "ba_la_loi_khuyen", la: l("dai_16", "coc_5-", "gay_3"), cau: "Tôi có nên đổi việc không?", chu_de: "cong_viec", tom_tat: "Tháp" },
  { id: "a2", luc: "2026-12-12T09:00:00Z", trai_bai: "ba_la_loi_khuyen", la: l("dai_16-", "kiem_2", "coc_5-"), cau: "Người ấy và tôi rồi sẽ ra sao?", chu_de: "tinh_cam", tom_tat: "Tháp" },
  { id: "a3", luc: "2026-12-02T09:00:00Z", trai_bai: "mot_la", la: l("dai_16-"), cau: "", chu_de: null, tom_tat: "Tháp" },
];
const nap = (page: Page, ds: unknown[]) => page.addInitScript((d) => localStorage.setItem("hbt.tarot.v1", JSON.stringify(d)), ds);

test("bấm mới gửi, thân gửi không có câu hỏi; lá, chiều, câu hỏi cũ hiện đúng; điện thoại không tràn ngang", async ({ page }) => {
  await nap(page, LS);
  const goi: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/tarot/lap-lai")) goi.push(r.postData() ?? ""); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tarot");
  const k = page.getByTestId("la-quay-lai");
  await expect(k).toContainText("Trong 3 lần rút gần đây có 2 lá đã ra hơn một lần");
  expect(goi).toHaveLength(0);
  await k.getByTestId("nut-la-quay-lai").click();
  const thap = k.locator('[data-la="dai_16"]');
  await expect(thap).toContainText("3 lần");
  await expect(thap).toContainText("Lần trước lá ra ngược, lần gần nhất ra xuôi");
  await expect(thap).toContainText("Tôi có nên đổi việc không?");
  await expect(k.getByTestId("lap-do-hiem")).toContainText("không phải điềm báo");
  expect(goi).toHaveLength(1);
  expect(goi[0]).not.toContain("đổi việc");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // xoá một lần rút → kết quả cũ không còn hiện
  await page.getByTestId("lich-su-tarot").getByRole("button", { name: "Xoá trải bài này" }).first().click();
  await expect(thap).toHaveCount(0);
  await expect(k.getByTestId("nut-la-quay-lai")).toBeVisible();
});

test("đọc bài có lá từng gặp → dòng nhắc trong bài mở khối; một lần rút thì không có khối", async ({ page }) => {
  await nap(page, LS);
  await page.goto("/tarot");
  await page.getByTestId("nut-xem-lai").first().click();
  await expect(page.getByTestId("la-gap-lai")).toContainText("Tháp", { timeout: 20_000 });
  await page.getByTestId("nut-xem-gap-lai").click();
  await expect(page.getByTestId("la-lap")).toHaveCount(2);
  await page.evaluate((d) => localStorage.setItem("hbt.tarot.v1", JSON.stringify(d)), LS.slice(0, 1));
  const p2 = await page.context().newPage();
  await p2.goto("/tarot");
  await expect(p2.getByTestId("lich-su-tarot")).toBeVisible();
  await expect(p2.getByTestId("la-quay-lai")).toHaveCount(0);
});

test("bản Anh: chữ và tên lá tiếng Anh", async ({ page }) => {
  await nap(page, LS.map((q) => ({ ...q, cau: "" })));
  await page.goto("/en/tarot");
  const k = page.getByTestId("la-quay-lai");
  await k.getByTestId("nut-la-quay-lai").click();
  await expect(k.locator('[data-la="dai_16"]')).toContainText("The Tower");
  expect(await k.innerText()).not.toMatch(/[ăâđêôơưạảấầậắằặẹẻếềệịọỏốồộớờợụủứừựỳỵ]/i);
});

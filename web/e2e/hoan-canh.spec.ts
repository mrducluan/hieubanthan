// EN-2 mục 5 — tình trạng (độc thân / có đôi) người dùng TỰ CHỌN, chỉ lưu trên máy, đi kèm lá số tới engine để báo cáo
// đời sống chọn lời ở chương Tình yêu / Gia đình. Người dưới 16 tuổi không được hỏi (TUOI-16).
import { test, expect, type Locator, type Page } from "@playwright/test";
import { chonNoi, HO_SO_MAU, napHoSo } from "./_hoso";

const { noi_sinh: _bo, ...THIEU_NOI_SINH } = HO_SO_MAU;
// NHAP-CHUNG: ba hàng nút thay ba ô thả xuống (chữ dài không còn bị cắt). Đang chọn = aria-pressed.
const hang = (p: Page, ten: string) => p.getByTestId("khoi-hoan-canh").getByRole("group", { name: ten, exact: true });
const nut = (h: Locator, v: string) => h.locator(`button[data-gia-tri="${v}"]`);
const dangChon = async (h: Locator) => h.locator('button[aria-pressed="true"]').evaluateAll((ds) => ds.map((d) => (d as HTMLElement).dataset.giaTri));

test("chọn tình trạng → lưu trên máy, gửi kèm lá số, báo cáo có hộp theo hoàn cảnh", async ({ page }) => {
  await napHoSo(page, THIEU_NOI_SINH);
  await page.goto("/tu-vi");
  await chonNoi(page.getByLabel("Nơi sinh"), "Hà Nội");
  const tt = hang(page, "Tình trạng hôn nhân");
  await expect.poll(() => dangChon(tt)).toEqual([]);
  await expect(page.getByTestId("tinh-trang-ghi-chu")).toContainText("máy chủ không lưu");
  await nut(tt, "ket_hon").click();
  await nut(hang(page, "Con cái"), "con_nho").click();
  await nut(hang(page, "Công việc hiện tại"), "kinh_doanh").click();
  // CRO-2: lập lá số xong Tử vi tự tải chương 1 — chờ chính lượt gọi đó (không còn nút mở).
  const [req, res] = await Promise.all([
    page.waitForRequest((r) => r.url().endsWith("/api/tuvi/luan-giai") && r.method() === "POST"),
    page.waitForResponse((r) => r.url().endsWith("/api/tuvi/luan-giai")),
    page.getByRole("button", { name: "Lập lá số của tôi" }).click(),
  ]);
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1")!));
  expect([h.tinh_trang, h.con_cai, h.cong_viec]).toEqual(["ket_hon", "con_nho", "kinh_doanh"]);
  const ls = req.postDataJSON().la_so;
  expect([ls.tinh_trang, ls.con_cai, ls.cong_viec]).toEqual(["ket_hon", "con_nho", "kinh_doanh"]);
  expect(res.status()).toBe(200);
  const bc = await res.json();
  // Lời theo hoàn cảnh ở trường riêng của chương; mã kiểm chứng + toàn bộ đầu ra KHÔNG mang tình trạng.
  type C = { ma: string; loi_hoan_canh?: { ma_mau?: string }; hoan_canh_mau?: { tu_chuong: string };
    luan_hoi?: { tra_loi: { ma: string }[] } };
  const tc = (bc.chuong as C[]).find((c) => c.ma === "tinh_cam");
  expect(tc?.loi_hoan_canh).toBeTruthy();
  expect(tc?.loi_hoan_canh?.ma_mau).toBeUndefined();            // lời theo tình trạng không nhận phiếu (một mã ↔ một lời)
  // HC-2: công việc đã khai → lời công việc theo hoàn cảnh, không nhận phiếu; sức khoẻ vẫn có mã.
  const sn = (bc.chuong as C[]).find((c) => c.ma === "su_nghiep");
  expect(sn?.loi_hoan_canh?.ma_mau).toBeUndefined();
  const sk = (bc.chuong as C[]).find((c) => c.ma === "suc_khoe");
  expect(sk?.loi_hoan_canh?.ma_mau).toMatch(/^ds\.suc_khoe\.hoan_canh\.[a-z_]+\.t\d+(_\d+)?$/);
  expect(tc?.luan_hoi?.tra_loi.map((t) => t.ma)).not.toContain("som_muon");      // đã kết hôn: không hỏi cưới sớm hay muộn
  expect((bc.chuong as C[])[0]?.hoan_canh_mau?.tu_chuong).toBe("tinh_cam");
  for (const gt of ["ket_hon", "con_nho", "tinh_trang"]) expect(JSON.stringify(bc)).not.toContain(gt);
  // Chương 1 (mở sẵn): dòng "đã chọn lời theo hoàn cảnh bạn khai" + một dòng "Với bạn lúc này" chép từ chương Tình yêu.
  await expect(page.getByTestId("khai-hoan-canh")).toContainText("Đã kết hôn");
  await expect(page.getByTestId("hoan-canh-mau")).toBeVisible();
  // Mở chương Tình yêu thấy dòng "Với bạn lúc này".
  const ch = page.getByTestId("lg-chuong-tinh_cam");
  await ch.getByTestId("lg-mo-chuong").click();
  await expect(ch.getByTestId("loi-hoan-canh")).toContainText("Với bạn lúc này");
});

test("tình trạng chỉ đi kèm nơi dùng tới: luận giải, bản đồ, nhìn lại, đường bay, nhịp 3 tháng; không theo lá số, vận hạn, lưu nguyệt", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, tinh_trang: "doc_than" });
  const cacBody: { url: string; body: string }[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/api/tuvi/")) cacBody.push({ url: r.url(), body: r.postData() ?? "" }); });
  await page.goto("/tu-vi");
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  // SAT-BAN: bốn đầu ra này đổi tên gọi cho hợp hoàn cảnh (chính sách quyền riêng tư đã nêu).
  const laSo = cacBody.filter((x) => !/\/(luan-giai|ban-do|nhin-lai|phi-hoa|nhip-3-thang)$/.test(x.url));
  expect(laSo.length).toBeGreaterThan(0);
  expect(laSo.every((x) => !x.body.includes("tinh_trang"))).toBe(true);
});

test("bỏ chọn tình trạng → xoá khỏi hồ sơ, không gửi", async ({ page }) => {
  await napHoSo(page, { ...THIEU_NOI_SINH, tinh_trang: "doc_than" });
  await page.goto("/tu-vi");
  await chonNoi(page.getByLabel("Nơi sinh"), "Hà Nội");
  const tt = hang(page, "Tình trạng hôn nhân");
  await expect.poll(() => dangChon(tt)).toEqual(["doc_than"]);
  await nut(tt, "doc_than").click(); // chạm lại = bỏ chọn
  expect(await dangChon(tt)).toEqual([]);
  await page.getByRole("button", { name: "Lập lá số của tôi" }).click();
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1")!));
  expect(h.tinh_trang).toBeUndefined();
});

test("người dưới 16 tuổi không được hỏi tình trạng", async ({ page }) => {
  await napHoSo(page, { ...THIEU_NOI_SINH, nam: new Date().getFullYear() - 14 });
  await page.goto("/tu-vi");
  await expect(page.getByLabel("Nơi sinh")).toBeVisible();
  await expect(hang(page, "Tình trạng hôn nhân")).toHaveCount(0);
});

test("chính sách quyền riêng tư nêu tình trạng chỉ lưu trên máy", async ({ page }) => {
  await page.goto("/chinh-sach-rieng-tu");
  await expect(page.locator("main")).toContainText("tình trạng hôn nhân, con cái, công việc hiện tại");
});

test("máy đã lưu \"Đang có đôi\" (trước HC-2) vẫn đọc được và được nhắc chọn lại", async ({ page }) => {
  await napHoSo(page, { ...THIEU_NOI_SINH, tinh_trang: "co_doi" });
  await page.goto("/tu-vi");
  await expect.poll(() => dangChon(hang(page, "Tình trạng hôn nhân"))).toEqual(["co_doi"]);
  await expect(page.getByTestId("tinh-trang-cu")).toBeVisible();
});

test("HC-2b: lựa chọn không hợp tuổi bị ẩn (24 tuổi không có \"Đã nghỉ hưu\", \"Con đã lớn\")", async ({ page }) => {
  await napHoSo(page, { ...THIEU_NOI_SINH, nam: new Date().getFullYear() - 24 });
  await page.goto("/tu-vi");
  await expect(hang(page, "Công việc hiện tại")).toBeVisible();
  await expect(nut(hang(page, "Công việc hiện tại"), "nghi_huu")).toHaveCount(0);
  await expect(nut(hang(page, "Con cái"), "con_lon")).toHaveCount(0);
  await expect(nut(hang(page, "Con cái"), "con_nho")).toHaveCount(1);
});

test("HC-2c: có \"Đã ly hôn, ly thân\" và \"Goá\"; máy đã lưu \"Đã từng kết hôn\" vẫn đọc được và được nhắc chọn lại", async ({ page }) => {
  await napHoSo(page, { ...THIEU_NOI_SINH, tinh_trang: "tung_ket_hon" });
  await page.goto("/tu-vi");
  const tt = hang(page, "Tình trạng hôn nhân");
  await expect.poll(() => dangChon(tt)).toEqual(["tung_ket_hon"]);
  await expect(page.getByTestId("tinh-trang-cu")).toContainText("Goá");
  await expect(nut(tt, "ly_hon")).toHaveCount(1);
  await expect(nut(tt, "goa")).toHaveCount(1);
  await nut(tt, "goa").click();
  await expect(nut(tt, "tung_ket_hon")).toHaveCount(0);
});

test("HC-2e: Chân dung tổng hợp gửi kèm điều tự khai, chương Công việc & tiền có dòng \"Với bạn lúc này\"", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, tinh_trang: "doc_than", cong_viec: "tim_viec" });
  const [req, res] = await Promise.all([
    page.waitForRequest((r) => r.url().endsWith("/api/chan-dung") && r.method() === "POST"),
    page.waitForResponse((r) => r.url().endsWith("/api/chan-dung")),
    page.goto("/chan-dung"),
  ]);
  const ls = req.postDataJSON().la_so;
  expect([ls.tinh_trang, ls.cong_viec]).toEqual(["doc_than", "tim_viec"]);
  expect(res.status()).toBe(200);
  const bc = await res.json();
  expect(JSON.stringify(bc)).not.toContain("tim_viec");          // đầu ra không mang giá trị đã khai
  type C = { ma: string; loi_hoan_canh?: { ma_mau?: string } };
  const cv = (bc.chuong as C[]).find((c) => c.ma === "cong_viec_tien");
  expect(cv?.loi_hoan_canh).toBeTruthy();
  expect(cv?.loi_hoan_canh?.ma_mau).toBeUndefined();
});

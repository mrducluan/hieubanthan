// UX-TD (thay PR #461) — khối "Tóm tắt lá số" đầu /tu-vi và /bat-tu + thứ tự trang + lời mời Hội viên có điều kiện.
// Tính chất khoá ở đây:
//   1. Khối tóm tắt CHỈ VẼ dữ kiện engine: mức năm nay trên khối = mức engine trả ở bản đồ lá số (một nguồn).
//   2. Thứ tự: Tóm tắt → chi tiết cung → Luận giải → mốc "đọc xong" (ngay sau bài luận, TRƯỚC phần đào sâu) → hỏi đáp.
//   3. Bấm giai đoạn 10 năm đang chứa năm nay giữ năm hiện tại (lỗi nhảy lùi về năm đầu giai đoạn).
//   4. Đang khoá Sao: nút mở trọn lấy số chương + giá từ chính báo cáo; câu đã trả lời miễn phí không mời lại như câu khoá;
//      lời mời Hội viên chỉ hiện khi máy chủ báo đang bán.
//   5. Trẻ chưa đủ 16 tuổi: không dòng tình cảm / con cái, không câu hỏi người lớn (engine quyết, web không đoán).
//   6. Có hồ sơ: 360 / 390px không cuộn ngang; nút trong khối tóm tắt ≥ 24×24px.
import { test, expect, type Page } from "@playwright/test";
import { HO_SO_MAU, napHoSo } from "./_hoso";

const LUAN = { ...HO_SO_MAU, ngay: 2, thang: 12, nam: 1988, gio: "23:00" };
const namNayVN = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric" }).format(new Date()));
const yTren = (page: Page, chon: string) => page.locator(chon).first().evaluate((e) => e.getBoundingClientRect().top + window.scrollY);

/** Giả trạng thái đang thu Sao: lấy báo cáo THẬT của engine rồi cắt như máy chủ (chương đầu mở, còn lại chỉ lời mời). */
async function khoaSao(page: Page, mang: "tuvi" | "battu", hoiVien: boolean) {
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: true, gia: 69, ...(hoiVien ? { hoi_vien: { gia_vnd: 599000, sao_thang: 15 } } : {}) } }));
  await page.route(`**/api/${mang}/luan-giai`, async (r) => {
    const j = await (await r.fetch()).json();
    const chuong = j.chuong.map((c: Record<string, unknown>, i: number) => i === 0 ? c
      : { ma: c.ma, tieu_de: c.tieu_de, khoa: true, moi_xem: c.moi_xem ?? { diem_nhan: "", cau_hoi: "?", so_doan: 3, phut_doc: 2 } });
    await r.fulfill({ json: {
      mo_dun: j.mo_dun, phien_ban: j.phien_ban, phai: j.phai, vai_doc: j.vai_doc, ket: j.ket, trang_thai: "xem_truoc", ngay_xem: j.ngay_xem,
      chuong, so_khoa: chuong.length - 1, thuat_ngu_bai: {},
      cot_loi: (j.cot_loi ?? []).filter((h: { tu_chuong?: string }) => h.tu_chuong === "tong_quan"),
      luu_y_mang: (j.luu_y_mang ?? []).map((x: Record<string, unknown>) => ({ ma: x.ma, ten: x.ten, muc: x.muc, nhan_muc: x.nhan_muc, tu_chuong: x.tu_chuong, khoa: true })),
      phi: { sao: 69, ly_do: "xem_truoc", khoa: true, dang_nhap: false, thuong_chao_mung: 10 },
    } });
  });
}

test("Tử vi: khối tóm tắt vẽ đúng mức engine, thứ tự trang, mốc đọc xong ngay sau bài luận, giai đoạn đang đi giữ năm nay", async ({ page }) => {
  const namNay = namNayVN();
  await napHoSo(page, LUAN);
  const choBanDo = page.waitForResponse((r) => r.url().includes("/api/tuvi/ban-do") && r.status() === 200);
  await page.goto("/tu-vi");
  const bd = await (await choBanDo).json();
  const nam0 = bd.thoi_gian.nam.find((n: { nam: number }) => n.nam === bd.thoi_gian.nam_xem);
  const tom = page.getByTestId("tom-dau-tuvi");
  await expect(tom).toBeVisible();
  // 1. một nguồn: lời + mức năm nay là của engine, mười năm đủ 10 ô
  await expect(tom.getByTestId("tom-dau-nam")).toContainText(nam0.y);
  await expect(tom.getByTestId("tom-dau-nam").locator("h3")).toContainText(nam0.nhan_muc);
  await expect(tom.getByTestId("tom-dau-muoi-nam").getByRole("button")).toHaveCount(10);
  // chạm một năm sau: chỉ có mức + lối sang chương Mười năm tới (lời từng năm không xuống trình duyệt)
  const nam1 = bd.thoi_gian.nam.find((n: { nam: number }) => n.nam === bd.thoi_gian.nam_xem + 1);
  await tom.getByRole("button", { name: new RegExp(`^Năm ${nam1.nam}:`) }).click();
  await expect(tom.getByTestId("tom-dau-nam-chon")).toContainText(nam1.nhan_muc);
  // mức 7 mảng + câu trả lời mẫu đến từ bản xem trước của chính bài luận
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  await expect(tom.getByTestId("tom-dau-mang-dong").first()).toBeVisible();
  await expect(tom.getByTestId("tom-dau-cau-mau")).toContainText("Tôi hợp nghề gì?");
  await expect(tom.getByTestId("tu-vi-den-luan-giai")).toHaveAttribute("href", "#luan-giai");

  // 2. thứ tự trang
  const [yTom, yCt, yLg, yXong, ySau, yHoi] = await Promise.all([
    yTren(page, '[data-testid="tom-dau-tuvi"]'), yTren(page, "#chi-tiet-cung"), yTren(page, "#luan-giai"),
    yTren(page, '[data-testid="doc-xong-tuvi"]'), yTren(page, "#dao-sau"), yTren(page, "#hoi-tu-vi"),
  ]);
  expect(yTom).toBeLessThan(yCt); expect(yCt).toBeLessThan(yLg);
  expect(yLg).toBeLessThan(yXong); expect(yXong).toBeLessThan(ySau); expect(ySau).toBeLessThan(yHoi);
  await expect(page.locator('#luan-giai [data-testid="doc-xong-tuvi"]')).toHaveCount(1);
  // bốn công cụ gom một hộp, giữ id cũ (link #hop-tham… vẫn mở đúng)
  const hop = page.getByTestId("hop-cong-cu-tuvi");
  for (const id of ["phi-hoa", "nhip-3-thang", "dinh-gio", "hop-tham"]) await expect(hop.locator(`#${id}`)).toHaveCount(1);

  // 3. cung Mệnh mặc định: giai đoạn đã qua có nhãn + lối sang cung đang đi; bấm giai đoạn đang đi giữ năm nay
  await expect(page.getByTestId("ct-trang-thai-dai-han")).toHaveAttribute("data-trang-thai", "da_qua");
  await page.getByTestId("ct-xem-dai-han-dang-chay").click();
  await expect(page.getByTestId("ct-trang-thai-dai-han")).toHaveAttribute("data-trang-thai", "dang_chay");
  await page.getByTestId("dai-han-nhay").locator("[aria-current='true']").click();
  await expect(page.getByRole("group", { name: "Năm xem hạn" })).toContainText(String(namNay));
});

test("Bát tự đang khoá Sao: nút mở trọn lấy số từ báo cáo, câu mẫu không bị mời lại, Hội viên chỉ hiện khi đang bán", async ({ page }) => {
  await napHoSo(page, LUAN);
  await khoaSao(page, "battu", true);
  const choBc = page.waitForResponse((r) => r.url().endsWith("/api/battu/luan-giai") && r.status() === 200);
  await page.goto("/bat-tu");
  const bc = await (await choBc).json();
  const tom = page.getByTestId("tom-dau-battu");
  const nut = tom.getByTestId("tom-dau-mo-khoa");
  await expect(nut).toContainText(`Mở ${bc.so_khoa} chương còn lại · 69 Sao`);
  await expect(nut).toContainText("69.000");
  // mảng mạnh nhất / cần để tâm: đúng của engine (chương 1 `tuong_phan`)
  const tp = bc.chuong[0].tuong_phan;
  if (tp?.manh) await expect(tom.getByTestId("tom-dau-tuong-phan")).toContainText(tp.manh.ten);
  // câu mẫu trả lời miễn phí ở trên → không nằm trong các câu còn khoá bên dưới
  const cauMau = bc.chuong[0].cau_mau.cau as string;
  await expect(tom.getByTestId("tom-dau-cau-mau")).toContainText(cauMau);
  const cau = await tom.getByTestId("tom-dau-cau").allInnerTexts();
  expect(cau.length).toBeGreaterThan(0);
  expect(cau.map((x) => x.trim())).not.toContain(cauMau);
  // Hội viên: có ở khối tóm tắt và ở hộp mở khoá của báo cáo, cùng trỏ /hoi-vien
  await expect(tom.getByTestId("neo-hoi-vien")).toContainText("599.000");
  await expect(tom.getByTestId("neo-hoi-vien").getByRole("link")).toHaveAttribute("href", "/hoi-vien");
  await expect(page.getByTestId("lg-hop-mo").getByTestId("neo-hoi-vien")).toHaveCount(1);
  // bấm một câu còn khoá → tới phần mời của bài luận (không nhảy trang, không trừ Sao)
  await tom.getByTestId("tom-dau-cau").first().click();
  await expect(page.getByTestId("lg-phan-khoa")).toBeInViewport({ timeout: 10_000 });
});

test("Hội viên chưa bán: không lời mời Hội viên ở Tử vi; /hop-doi không dẫn vào /hoi-vien", async ({ page }) => {
  await napHoSo(page, LUAN);
  await khoaSao(page, "tuvi", false);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("tom-dau-tuvi").getByTestId("tom-dau-mo-khoa")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("neo-hoi-vien")).toHaveCount(0);
  await expect(page.locator('main a[href="/hoi-vien"]')).toHaveCount(0);

  await page.goto("/hop-doi");
  await page.getByLabel(/Tên người ấy/).fill("Trần Thị Mai");
  await page.getByLabel("Ngày sinh người ấy").fill("13");
  await page.getByLabel("Tháng sinh người ấy").fill("5");
  await page.getByLabel("Năm sinh người ấy").fill("1990");
  await page.getByRole("button", { name: "Xem hai người" }).click();
  await expect(page.getByTestId("ket-qua-hop-doi")).toBeVisible();
  await expect(page.locator('main a[href="/hoi-vien"]')).toHaveCount(0);
  await expect(page.getByTestId("hop-doi-dich-vu")).toHaveCount(0);
});

test("Trẻ chưa đủ 16 tuổi: khối tóm tắt không có mảng tình cảm / con cái, không câu hỏi người lớn", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 19, thang: 9, nam: 2016, gio: "08:30" });
  for (const [duong, ma] of [["/tu-vi", "tuvi"], ["/bat-tu", "battu"]] as const) {
    await page.goto(duong);
    const tom = page.getByTestId(`tom-dau-${ma}`);
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
    await expect(tom.getByTestId("tom-dau-mang-dong").first()).toBeVisible();
    await expect(tom.getByRole("heading", { level: 2 })).toContainText("cha mẹ nên biết");   // bài cho cha mẹ đọc hộ (cờ engine)
    const chu = await tom.innerText();
    expect(chu).not.toMatch(/Tình cảm|hôn nhân|Con cái|vợ chồng|ngoại tình/i);
  }
});

for (const rong of [360, 390]) {
  test(`có hồ sơ, ${rong}px: /tu-vi và /bat-tu không cuộn ngang; nút trong khối tóm tắt ≥ 24×24px`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 800 });
    await napHoSo(page, LUAN);
    for (const [duong, ma] of [["/tu-vi", "tuvi"], ["/bat-tu", "battu"]] as const) {
      await khoaSao(page, ma, true);
      await page.goto(duong);
      const tom = page.getByTestId(`tom-dau-${ma}`);
      await expect(tom.getByTestId("tom-dau-mo-khoa")).toBeVisible({ timeout: 60_000 });
      const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(tran, `${duong} tràn ngang`).toBeLessThanOrEqual(0);
      const nho = await tom.evaluate((goc) => Array.from(goc.querySelectorAll("button, a")).filter((e) => {
        const r = e.getBoundingClientRect();
        const them = e.classList.contains("vung-cham") ? 10 : 0;   // lớp vung-cham nới vùng bấm bằng ::after
        return r.width > 0 && (r.width + 2 * them < 24 || r.height + 2 * them < 24);
      }).map((e) => `${e.textContent?.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`));
      expect(nho, `${duong} nút nhỏ`).toEqual([]);
    }
  });
}

// UX-GS — giao diện "Gương soi" (/tu-vi) và "Trục bây giờ" (/bat-tu) chủ dự án duyệt, số liệu một nguồn với engine.
// Tính chất khoá ở đây:
//   1. Mức của năm trên khối đầu trang = mức engine trả ở bản đồ lá số (một nguồn với chương Mười năm tới).
//   2. Thứ tự: khối đầu → Luận giải → mốc "đọc xong" (ngay sau bài luận) → bản đồ → lá số chi tiết → hỏi đáp.
//   3. Bấm giai đoạn 10 năm đang chứa năm nay giữ năm hiện tại.
//   4. Đang khoá Sao: nút mở trọn lấy số chương + giá từ chính báo cáo; câu đã trả lời miễn phí không mời lại như câu khoá;
//      lời mời Hội viên chỉ hiện khi máy chủ báo đang bán.
//   5. Trẻ chưa đủ 16 tuổi: khối đầu không có trục / chữ về tình cảm, hôn nhân, con cái (engine quyết, web không đoán).
//   6. Có hồ sơ: 360 / 390px không cuộn ngang; nút trong khối đầu ≥ 24×24px.
import { test, expect, type Page } from "@playwright/test";
import { HO_SO_MAU, hoi, napHoSo } from "./_hoso";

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

test("Tử vi: Gương soi vẽ đúng mức engine, thứ tự trang, mốc đọc xong ngay sau bài luận, giai đoạn đang đi giữ năm nay", async ({ page }) => {
  const namNay = namNayVN();
  await napHoSo(page, LUAN);
  const choBanDo = page.waitForResponse((r) => r.url().includes("/api/tuvi/ban-do") && r.status() === 200);
  await page.goto("/tu-vi");
  const bd = await (await choBanDo).json();
  const nam0 = bd.thoi_gian.nam.find((n: { nam: number }) => n.nam === bd.thoi_gian.nam_xem);
  const gs = page.getByTestId("guong-soi-tuvi");
  await expect(gs).toBeVisible();
  // 1. một nguồn: mức năm trên thẻ Lưu niên là của engine; hai biểu đồ có mặt
  await expect(gs.getByTestId("tuvi-muc-nam")).toHaveText(nam0.nhan_muc);
  await expect(gs.getByTestId("bieu-do-nhip-12-thang")).toBeVisible();
  // VH-2: dải 12 tháng chỉ MÔ TẢ (tháng nào rơi vào mảng nào) — không chấm thuận / khó; mức tháng trỏ về chương Năm nay
  const dai = gs.getByTestId("bieu-do-nhip-12-thang");
  expect(await dai.getByTestId("thang-o").count()).toBeGreaterThanOrEqual(12);
  await expect(dai).not.toContainText(/Thuận|Cần kỹ|vận khí/);
  await expect(dai.getByTestId("thang-ghi-chu")).toContainText("chưa nói tháng ấy thuận hay cần lưu ý");
  await dai.getByTestId("thang-o").nth(2).click();
  await expect(dai.getByTestId("thang-chon")).toContainText(/Tháng \d+ ÂL \(\d+\/\d+ – \d+\/\d+\) · rơi vào cung/);
  await expect(gs.getByTestId("bieu-do-radar-6-mang")).toBeVisible();
  await expect(gs.getByTestId("tu-vi-den-luan-giai")).toHaveAttribute("href", "#luan-giai");
  // TB-2: 7 mục là link + 1 mục nhóm "Công cụ" (nút mở bảng chọn).
  await expect(page.getByTestId("muc-luc-nhanh-tuvi").getByRole("link")).toHaveCount(7);
  await expect(page.getByTestId("muc-luc-nhom-cong-cu-chuyen-sau")).toBeVisible();
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });

  // 2. thứ tự trang
  const [yGs, yLg, yXong, yBd, yLs, yHoi] = await Promise.all([
    yTren(page, "#guong-soi-dau"), yTren(page, "#luan-giai"), yTren(page, '[data-testid="doc-xong-tuvi"]'),
    yTren(page, "#ban-do-12-cung"), yTren(page, "#la-so-chuyen-sau"), yTren(page, "#hoi-tu-vi"),
  ]);
  expect(yGs).toBeLessThan(yLg); expect(yLg).toBeLessThan(yXong); expect(yXong).toBeLessThan(yBd);
  expect(yBd).toBeLessThan(yLs); expect(yLs).toBeLessThan(yHoi);
  await expect(page.locator('#luan-giai [data-testid="doc-xong-tuvi"]')).toHaveCount(1);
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
  const choBd = page.waitForResponse((r) => r.url().includes("/api/battu/ban-do") && r.status() === 200);
  await page.goto("/bat-tu");
  const bc = await (await choBc).json();
  const bd = await (await choBd).json();
  const khoi = page.getByTestId("truc-bay-gio-battu");
  const cta = khoi.getByTestId("battu-cta-sao");
  await expect(cta.getByTestId("battu-cta-sao-nut")).toContainText(`Mở ${bc.so_khoa} chương · 69 Sao`);
  await expect(cta).toContainText("69.000");
  // mức năm trên thẻ Lưu niên = mức engine (bản đồ lá số); biểu đồ tháng nói rõ chưa phải mức của tháng
  const nam0 = bd.thoi_gian.nam.find((n: { nam: number }) => n.nam === bd.thoi_gian.nam_xem);
  await expect(khoi.getByTestId("battu-muc-nam")).toHaveText(nam0.nhan_muc);
  await expect(khoi.getByTestId("battu-ln-ghi-chu")).toContainText("chưa phải mức");
  // câu mẫu đã trả lời miễn phí trong chương 1 → không nằm trong các câu còn khoá
  const cauMau = bc.chuong[0].cau_mau.cau as string;
  const cau = await cta.getByTestId("battu-cta-sao-cau").getByRole("button").allInnerTexts();
  expect(cau.length).toBeGreaterThan(0);
  expect(cau.map((x) => x.trim())).not.toContain(cauMau);
  // Hội viên: có ở khối đầu trang và ở hộp mở khoá của báo cáo, cùng trỏ /hoi-vien
  await expect(cta.getByTestId("neo-hoi-vien")).toContainText("599.000");
  await expect(cta.getByTestId("neo-hoi-vien").getByRole("link")).toHaveAttribute("href", "/hoi-vien");
  await expect(page.getByTestId("lg-hop-mo").getByTestId("neo-hoi-vien")).toHaveCount(1);
  // bấm một câu còn khoá → tới phần mời của bài luận (không nhảy trang, không trừ Sao)
  await cta.getByTestId("battu-cta-sao-cau").getByRole("button").first().click();
  await expect(page.getByTestId("lg-phan-khoa")).toBeInViewport({ timeout: 10_000 });
});

test("Hội viên chưa bán: không lời mời Hội viên ở Tử vi; /hop-doi không dẫn vào /hoi-vien", async ({ page }) => {
  await napHoSo(page, LUAN);
  await khoaSao(page, "tuvi", false);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("guong-soi-cta-sao-nut")).toBeVisible({ timeout: 60_000 });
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

test("Trẻ chưa đủ 16 tuổi: khối đầu trang không có trục / chữ về tình cảm, hôn nhân, con cái", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 19, thang: 9, nam: 2016, gio: "08:30" });
  for (const [duong, khoi] of [["/tu-vi", "guong-soi-tuvi"], ["/bat-tu", "truc-bay-gio-battu"]] as const) {
    await page.goto(duong);
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
    if (duong === "/tu-vi") await expect(page.getByTestId("bieu-do-radar-6-mang")).toBeVisible();
    const chu = await page.getByTestId(khoi).innerText();
    expect(chu).not.toMatch(/Tình cảm|hôn nhân|Con cái|vợ chồng|ngoại tình/i);
  }
});

for (const rong of [360, 390]) {
  test(`có hồ sơ, ${rong}px: /tu-vi và /bat-tu không cuộn ngang; nút trong khối đầu trang ≥ 24×24px`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 800 });
    await napHoSo(page, LUAN);
    for (const [duong, ma, khoi, nut] of [["/tu-vi", "tuvi", "guong-soi-tuvi", "guong-soi-cta-sao-nut"], ["/bat-tu", "battu", "truc-bay-gio-battu", "battu-cta-sao-nut"]] as const) {
      await khoaSao(page, ma, true);
      await page.goto(duong);
      const tom = page.getByTestId(khoi);
      await expect(tom.getByTestId(nut)).toBeVisible({ timeout: 60_000 });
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

// UX-GS2 — thanh mục lục dính trên điện thoại + nút tròn nổi mở lá số.
for (const [duong, md, banDo] of [["/tu-vi", "tuvi", "ban-do-12-cung"], ["/bat-tu", "battu", "ban-do-bat-tu"]] as const) {
  test(`${duong}, 390px: thanh mục lục dính dưới thanh đầu trang, vuốt ngang được, không làm tràn trang`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await napHoSo(page, LUAN);
    await page.goto(duong);
    const nav = page.getByTestId(`muc-luc-nhanh-${md}`);
    await expect(nav).toBeVisible({ timeout: 60_000 });
    await expect(page.locator("[data-muc-luc-dinh]")).toHaveAttribute("data-muc-luc-dinh", "0");
    await page.locator(`#${banDo}`).waitFor({ timeout: 60_000 });
    // Chờ bài luận tải xong rồi mới cuộn: bài luận nằm TRÊN bản đồ, tải xong trang dài ra → vị trí vừa cuộn rơi vào giữa
    // báo cáo (ở đó thanh chương của báo cáo thay thanh mục lục, đúng thiết kế) — đo sớm thì kết quả tuỳ may rủi.
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.evaluate((i) => document.getElementById(i)?.scrollIntoView(), banDo);
    await expect(page.getByTestId("lg-thanh-chuong")).not.toHaveAttribute("data-hien", "1");
    await expect(page.locator("[data-muc-luc-dinh]")).toHaveAttribute("data-muc-luc-dinh", "1");
    const o = await page.evaluate((m) => {
      const k = document.querySelector<HTMLElement>(`[data-testid="muc-luc-nhanh-${m}"]`)!;
      const r = k.getBoundingClientRect();
      const dau = document.querySelector<HTMLElement>("[data-thanh-dau]")!.getBoundingClientRect().bottom;
      return { top: r.top, bottom: r.bottom, dau, cuon: k.scrollWidth > k.clientWidth, tran: document.documentElement.scrollWidth - innerWidth };
    }, md);
    expect(o.top).toBeGreaterThanOrEqual(o.dau - 1);   // không chui dưới thanh đầu trang
    expect(o.bottom).toBeLessThan(220);                 // vẫn nằm sát đỉnh màn hình sau khi cuộn
    expect(o.cuon).toBe(true);                          // nhiều mục hơn bề ngang → vuốt ngang
    expect(o.tran).toBeLessThanOrEqual(0);
    // Mục đang đọc được đưa vào tầm mắt của dải cuộn.
    const cur = nav.locator('[aria-current="location"]');
    await expect(cur).toBeVisible();
    await expect(cur).toBeInViewport();
  });

  test(`${duong}, 390px: nút tròn nổi mở lá số → phóng to → thu gọn → ẩn về nút tròn`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await napHoSo(page, LUAN);
    await page.goto(duong);
    const nut = page.getByTestId(`la-so-noi-nut-${md}`);
    await expect(nut).toBeVisible({ timeout: 60_000 });
    // BT-UI3b: ở màn đầu (lối tắt mảng / bốn trụ tóm tắt đang hiện) nút tròn lùi đi → cuộn xuống bài luận rồi mới bấm.
    await page.locator("#luan-giai").evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect(nut).not.toHaveClass(/opacity-0/);
    const hop = await nut.boundingBox();
    expect(hop!.width).toBeGreaterThanOrEqual(44);
    expect(hop!.x + hop!.width).toBeLessThanOrEqual(390);
    await nut.click();
    const bang = page.getByTestId(`la-so-noi-${md}`);
    await expect(bang).toHaveAttribute("data-trang-thai", "gon");
    await expect(bang.locator(md === "tuvi" ? "svg.la-so" : "[role=table]").first()).toBeVisible();
    const b = await bang.boundingBox();
    expect(b!.x).toBeGreaterThanOrEqual(0);
    expect(b!.x + b!.width).toBeLessThanOrEqual(390);
    // UX-GS3: nút phóng to có CHỮ cạnh nút Ẩn, cả hai nằm trọn trong màn hình 390px
    const co = page.getByTestId(`la-so-noi-co-${md}`);
    await expect(co).toHaveText("Phóng to");
    for (const n of [co, page.getByTestId(`la-so-noi-an-${md}`)]) {
      const h = await n.boundingBox();
      expect(h!.x).toBeGreaterThanOrEqual(0);
      expect(h!.x + h!.width).toBeLessThanOrEqual(390);
      expect(h!.height).toBeGreaterThanOrEqual(40);
    }
    await co.click();
    await expect(bang).toHaveAttribute("data-trang-thai", "to");
    await expect(co).toHaveText("Thu gọn");
    await page.getByTestId(`la-so-noi-co-${md}`).click();
    await expect(bang).toHaveAttribute("data-trang-thai", "gon");
    await page.keyboard.press("Escape");
    await expect(bang).toHaveCount(0);
    await expect(nut).toBeVisible();
    await nut.click();
    await page.getByTestId(`la-so-noi-an-${md}`).click();
    await expect(bang).toHaveCount(0);
    await expect(nut).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

// VH-2 — câu "vận hạn năm 2027": lá số trả lời trước; sao hạn tập quán chỉ còn MỘT dòng kèm lối sang bảng sao hạn của năm.
for (const duong of ["/tu-vi", "/bat-tu"]) {
  test(`VH-2 ${duong}: hỏi "vận hạn 2027" không mở bằng sao hạn, có dòng dẫn sang bảng sao hạn`, async ({ page }) => {
    await napHoSo(page, LUAN);
    await page.goto(duong);
    const ans = await hoi(page, "Vận hạn năm 2027 của tôi thế nào?");
    await expect(ans).not.toContainText("Theo tục xếp theo tuổi");
    const dong = ans.getByTestId("hoi-sao-han-ngan");
    await expect(dong).toContainText("không tính từ lá số");
    await expect(dong.getByRole("link")).toHaveAttribute("href", "/xem-sao-han/2027");
  });
}
test("/tu-vi, 390px: nút tròn 'Lá số' lùi đi khi hộp mở khoá Sao đang trong màn hình (không đè nút Mở)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page, LUAN);
  await khoaSao(page, "tuvi", false);
  await page.goto("/tu-vi");
  const hop = page.getByTestId("lg-hop-mo");
  await expect(hop).toBeAttached({ timeout: 60_000 });
  await hop.scrollIntoViewIfNeeded();
  await expect(page.getByTestId("la-so-noi-nut-tuvi")).toHaveAttribute("aria-hidden", "true");
  // nút mở trọn ở khối đầu trang: một dòng, cao vừa vùng chạm
  const box = await page.getByTestId("guong-soi-cta-sao-nut").boundingBox();
  expect(box!.height).toBeLessThanOrEqual(48);
});

test("hộp mở khoá dính đáy (390px) gọn ~2 dòng; đóng hộp nạp khi thiếu Sao → không có dòng đỏ lặp lại 'Cần … Sao'", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page, LUAN);
  await khoaSao(page, "tuvi", false);
  // Đã đăng nhập, ví thiếu: bấm Mở → máy chủ trả 402 'nap' → hộp nạp hiện; người dùng đóng hộp.
  await page.route("**/api/tuvi/luan-giai", async (r) => {
    if (!r.request().headers()["x-mo-khoa"]) return r.fallback();
    await r.fulfill({ status: 402, json: { error: "Cần 69 Sao, ví bạn còn 5 Sao.", can: "nap", gia: 69, so_du: 5 } });
  });
  await page.goto("/tu-vi");
  const hop = page.getByTestId("lg-hop-mo");
  await expect(hop).toBeAttached({ timeout: 60_000 });
  await hop.scrollIntoViewIfNeeded();
  const cao = (await hop.boundingBox())!.height;
  expect(cao).toBeLessThanOrEqual(150);   // đo trước sửa: 236px (đã đăng nhập) — sau: 126px
  await page.getByTestId("lg-mo-khoa").click();
  await expect(page.getByTestId("hop-thoai-sao")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("hop-thoai-sao")).toHaveCount(0);
  await expect(page.getByTestId("lg-mo-khoa")).toBeEnabled();
  await expect(hop.getByRole("alert")).toHaveCount(0);
});

// TB-2 — thanh mục lục sáng ĐÚNG mục đang đọc ở mọi khối (kể cả khối trước đây không có mục: Lưu nguyệt, Cách cục, Sách xưa)
// và mục "Công cụ" mở bảng chọn tới thẳng từng công cụ.
const toiKhoi = async (page: Page, chon: string) => {
  await page.locator(chon).first().evaluate((e) => window.scrollTo(0, window.scrollY + e.getBoundingClientRect().top - 190));
};
for (const [duong, md, diem] of [
  ["/tu-vi", "tuvi", [["#luan-giai", "Luận giải"], ["#ban-do-12-cung", "Bản đồ 12 cung"], ["#chi-tiet-cung", "Lá số"], ["#luu-nguyet-anchor", "Lưu nguyệt"],
    ["#cong-cu-chuyen-sau", "Công cụ"], ["#cach-cuc", "Cách cục & Sách xưa"], ["#sach-xua", "Cách cục & Sách xưa"], ["#hoi-tu-vi", "Hỏi đáp"]]],
  ["/bat-tu", "battu", [["#luan-giai", "Luận giải"], ["#ban-do-bat-tu", "Bánh xe đời"], ["#bang-tu-tru-chuyen-sau", "Bảng Tứ trụ"], ["#sach-xua", "Sách xưa"], ["#hoi-bat-tu", "Hỏi đáp"]]],
] as const) {
  test(`TB-2 ${duong}: thanh mục lục sáng đúng mục ở từng khối`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    await napHoSo(page);
    await page.goto(duong);
    const nav = page.getByTestId(`muc-luc-nhanh-${md}`);
    await expect(nav).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
    await page.locator("#sach-xua").waitFor({ timeout: 60_000 });
    for (const [chon, nhan] of diem) {
      await toiKhoi(page, chon);
      await expect(nav.locator('[aria-current="location"]'), `đang ở ${chon}`).toContainText(nhan);
      await expect(nav.locator('[aria-current="location"]')).toHaveCount(1);
    }
  });
}

test("TB-2 /tu-vi: mục Công cụ mở bảng chọn → chọn Xem lá số 2 người thì công cụ ấy tự mở; Esc đóng bảng", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  await page.locator("#cong-cu-chuyen-sau").waitFor({ timeout: 60_000 });
  await toiKhoi(page, "#luu-nguyet-anchor");
  const nhom = page.getByTestId("muc-luc-nhom-cong-cu-chuyen-sau");
  await nhom.click();
  const bang = page.getByTestId("muc-luc-bang");
  await expect(bang.getByRole("menuitem")).toHaveCount(5);
  const hop = (await bang.boundingBox())!;
  expect(hop.x).toBeGreaterThanOrEqual(0);
  expect(hop.x + hop.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(bang).toHaveCount(0);
  await nhom.click();
  await page.getByTestId("muc-luc-con-hop-tham").click();
  await expect(bang).toHaveCount(0);
  await expect(page.locator('#hop-tham button[aria-expanded="true"]')).toBeVisible();
  await expect(page.locator("#hop-tham")).toBeInViewport();
  await expect(nhom).toHaveAttribute("aria-current", "location");
});

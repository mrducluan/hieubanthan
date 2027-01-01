// Bát tự (HH-3): hồ sơ → tứ trụ + ngũ hành + dụng thần hai cách → hỏi.
import { test, expect } from "@playwright/test";
import { chonNoi, HO_SO_MAU, hoi, napHoSo, chonGioi } from "./_hoso";

test("tứ trụ từ hồ sơ + dụng thần hai cách", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  // Trục 2 UX: đầu trang là lời thường (câu về nhật chủ từ KB + nút xuống luận giải); bảng kỹ thuật gập trong
  // "Lá số chi tiết", mở thì máy nhớ cho lần sau.
  const lt = page.getByTestId("bat-tu-loi-thuong");
  await expect(lt).toContainText("hành Thủy");                              // nhật chủ Nhâm
  await expect(lt).toContainText("Bạn giống");
  await expect(lt.getByTestId("bat-tu-den-luan-giai")).toHaveAttribute("href", "#luan-giai");
  await expect(page.getByTestId("tu-tru")).toHaveCount(0);
  await expect(page.getByTestId("truong-phai-bat-tu")).toHaveCount(0);    // không sinh 23:xx → khung trường phái cũng gập
  await page.getByTestId("bat-tu-chi-tiet-mo").click();
  const tt = page.getByTestId("tu-tru");
  await expect(tt).toContainText("Nhâm");
  await expect(tt).toContainText("Dụng thần · Phù ức");
  await expect(tt).toContainText("Dụng thần · Điều hậu");
  // VZ-3: bảng tứ trụ đầy đủ + vòng địa chi + lưu niên
  const bang = page.getByRole("table", { name: "Bảng tứ trụ" });
  await expect(bang).toContainText("Lộ Bàng Thổ");           // nạp âm Canh Ngọ
  // Tiêu đề cột thẳng hàng với dữ liệu (lỗi cũ: ô "Mục" sr-only rơi khỏi lưới → lệch một cột)
  const giua = async (l: import("@playwright/test").Locator) => { const b = (await l.boundingBox())!; return b.x + b.width / 2; };
  expect(Math.abs(await giua(bang.getByRole("columnheader", { name: /Trụ năm/ })) - await giua(bang.getByText("Canh", { exact: true }).first()))).toBeLessThan(12);
  await expect(bang).toContainText("Thiên Ất Quý Nhân");
  await expect(tt).toContainText("Tự hình");                 // Ngọ–Ngọ
  await expect(page.getByTestId("dieu-hau-ctbg")).toContainText("Tỷ Kiên");
  const cc = page.getByTestId("cach-cuc-tbct");                                // KB-3b: Nhâm tháng Tỵ, Bính lộ giờ
  await expect(cc).toContainText("Thiên Tài cách");
  await expect(cc).toContainText("bản khí, đã lộ ra thiên can");
  await expect(cc).toContainText("Kỵ (phá cách do)");   // KB-3: Nhâm sinh tháng Tỵ → Nhâm đứng đầu
  await expect(page.getByTestId("luu-nien-bat-tu")).toContainText("12 lưu nguyệt");
  // EN-5.3: Thai nguyên · Mệnh cung · Thân cung (khớp oracle lunar-typescript cho 17/05/1990 12:30)
  const ct = page.getByTestId("cung-than");
  await ct.locator("summary").click();
  await expect(ct).toContainText("Nhâm Thân");
  await expect(ct).toContainText("Nhâm Ngọ");
  await expect(ct).toContainText("Mậu Tý");
  await expect(ct).toContainText("1990: Đinh Mùi");            // tiểu vận năm đầu = trụ giờ Bính Ngọ tiến một (oracle)
  // EN-5.3 (2026-11-02): Học Đường · Thiên La Địa Võng · Kim Thần tham khảo — Canh Ngọ là Lộ Bàng Thổ, tháng Tân Tỵ → Địa Võng
  await page.getByText(/Ý nghĩa các thần sát trong lá số/).click();
  const tk = page.getByTestId("than-sat-tham-khao");
  await expect(tk).toContainText("Địa Võng — có ở trụ tháng");
  await expect(tk).toContainText("Kim Thần — không có");
  await expect(tk).toContainText("Tam Mệnh Thông Hội");
  const ans = await hoi(page, "Dụng thần của tôi là gì?");
  await expect(ans).toContainText("Canh Ngọ · Tân Tỵ · Nhâm Ngọ · Bính Ngọ");
  await expect(ans).toContainText("không tự chọn");
  // Đã mở "Lá số chi tiết" → lần sau mở sẵn
  await page.reload();
  await expect(page.getByTestId("tu-tru")).toBeVisible();
});

test("câu hỏi chung về nhật chủ không cần hồ sơ", async ({ page }) => {
  await page.goto("/bat-tu");
  const ans = await hoi(page, "Nhật chủ Giáp là người thế nào?");
  await expect(ans).toContainText("cây đại thụ");
});

test("đổi năm xem → lưu niên đổi theo, giao diện giấy cổ", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  await page.getByTestId("bat-tu-chi-tiet-mo").click();
  await expect(page.getByTestId("luu-nien-bat-tu")).toBeVisible();
  await page.getByRole("tab", { name: "Giấy cổ" }).click();
  await expect(page.getByTestId("tu-tru")).toHaveClass(/la-so-giay/);   // dải chân (chan-la-so) cũng mang class giao diện nên không dùng .la-so-giay trần
  await page.getByRole("group", { name: "Năm xem" }).getByRole("button", { name: "Năm sau" }).click();
  const nam = await page.getByRole("group", { name: "Năm xem" }).locator("b").innerText();
  await expect(page.getByTestId("luu-nien-bat-tu")).toContainText(`Lưu niên ${nam}`);
});

test("luận giải toàn bộ Bát tự (engine thật, khung đời sống BT-ĐS)", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible();   // CRO-1: Bát tự tự mở chương 1 (không còn nút mở)
  const bc = page.getByTestId("luan-giai-toan-bo");
  await expect(bc).toHaveAttribute("data-phien-ban", "doi_song_1");
  for (const chuong of ["Con người bạn", "Năng lượng của bạn: thừa gì, thiếu gì", "Các giai đoạn cuộc đời", "Công việc & sự nghiệp",
    "Năm nay & tháng tới", "Lời khuyên dành cho bạn"]) {
    await expect(bc).toContainText(chuong);
  }
  await expect(bc.getByTestId("bieu-do-ngu-hanh").getByTestId("cot-hanh")).toHaveCount(5);
  await expect(bc.getByTestId("thanh-than")).toBeVisible();
});

test("tải ảnh tứ trụ: ra file PNG", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu#la-so-chi-tiet");   // link tới mục chi tiết → mở sẵn
  await expect(page.getByTestId("tu-tru")).toBeVisible();
  const [tai] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Tải ảnh" }).click()]);
  expect(tai.suggestedFilename()).toBe("bat-tu-Canh-Ngo_Tan-Ty_Nham-Ngo_Binh-Ngo.png");
  const duong = await tai.path();
  const { statSync, copyFileSync } = await import("node:fs");
  expect(statSync(duong!).size).toBeGreaterThan(50_000);
  if (process.env.LUU_ANH) copyFileSync(duong!, process.env.LUU_ANH);
});

test("đầu trang: một cú bấm 'Đọc luận giải đời thường' vừa cuộn vừa tải chương đầu (không phải bấm lần hai)", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  const nut = page.getByTestId("bat-tu-den-luan-giai");
  await expect(nut).toBeVisible();
  // CRO-1: bản Việt tự tải chương đầu khi có lá số — nút đầu trang chỉ còn việc cuộn tới bài luận.
  await nut.click();
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
});

test("EN-3: câu mơ hồ → khối 'hỏi lại' với câu cụ thể; bấm một câu là hỏi luôn, câu mới không còn hỏi lại", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/bat-tu");
  const ans = await hoi(page, "Bát tự tôi thế nào ạ");
  const hl = ans.getByTestId("hoi-lai");
  await expect(hl).toBeVisible();
  await hl.getByRole("button", { name: "Bát tự của tôi hợp nghề gì?" }).click();
  const moi = page.getByTestId("cau-tra-loi").last();
  await expect(moi).toContainText(/nghề|công việc/);
  await expect(moi.getByTestId("hoi-lai")).toHaveCount(0);
});

for (const [utc, can, chi, co] of [[undefined, "Kỷ", "Tỵ", true], [-5, "Canh", "Ngọ", false]] as const) {
  test(`EN-6 BI-3: sinh ở New York 03/02/1990 23:00, múi giờ ${utc ?? "chưa khai"} → trụ năm ${can} ${chi}`, async ({ page }) => {
    await napHoSo(page, { ...HO_SO_MAU, ngay: 3, thang: 2, nam: 1990, gio: "23:00", noi_sinh: "nuoc_ngoai",
                          ...(utc !== undefined ? { utc_noi_sinh: utc } : {}) });
    await page.goto("/bat-tu");
    await page.getByTestId("bat-tu-chi-tiet-mo").click();
    const bang = page.getByRole("table", { name: "Bảng tứ trụ" });
    // trụ năm: chưa khai → coi giờ địa phương như giờ Việt Nam, trước Lập xuân (Kỷ Tỵ); khai UTC−5 → sau Lập xuân (Canh Ngọ)
    // đúng Ô TRỤ NĂM (cột đầu) — trụ ngày Kỷ Hợi cũng có chữ "Kỷ" nên không so cả bảng
    await expect(bang.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Thiên can" }) })
      .getByRole("cell").first()).toContainText(can);
    await expect(bang.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Địa chi" }) })
      .getByRole("cell").first()).toContainText(chi);
    await expect(page.getByText(/Chưa khai múi giờ nơi sinh/)).toHaveCount(co ? 1 : 0);
  });
}

test("CTA-LS: chưa có hồ sơ → form xem tứ trụ ngay trên trang, nhập xong ra tứ trụ", async ({ page }) => {
  await napHoSo(page, (({ gio: _g, gioi_tinh: _t, noi_sinh: _n, ...h }) => h)(HO_SO_MAU));
  await page.goto("/bat-tu");
  await expect(page.locator("h1")).toHaveText("Xem Bát tự online: mệnh bạn thiếu hành gì?");
  const moi = page.getByTestId("moi-lap-la-so");
  await expect(moi.getByRole("heading", { level: 2 })).toContainText("Còn 3 thông tin nữa là có tứ trụ");
  await moi.getByLabel("Giờ sinh", { exact: true }).fill(HO_SO_MAU.gio!);
  await chonGioi(moi.getByLabel("Giới tính"), HO_SO_MAU.gioi_tinh as "nam");
  await chonNoi(moi.getByLabel("Nơi sinh"), "Hà Nội");
  await moi.getByRole("button", { name: "Xem năm hành của tôi" }).click();
  await expect(page.getByTestId("bat-tu-loi-thuong")).toBeVisible();
  await expect(page.getByTestId("moi-lap-la-so")).toHaveCount(0);
});

test("BT-UI3 điện thoại: đầu trang gọn khi đã có lá số, lối tắt mảng băn khoăn, góp ý + CTA ở cuối trang", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  await page.goto("/bat-tu");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  // Lời chân dung của chính người xem nằm trong màn hình đầu (lời dẫn + "Trả lời nhanh" thu lại trên điện thoại).
  const lt = await page.getByTestId("bat-tu-loi-thuong").boundingBox();
  expect(lt!.y).toBeLessThan(500);
  await expect(page.getByTestId("tra-loi-nhanh-dau")).toBeHidden();
  // Lối tắt theo mảng: lấy từ chính bài luận, bấm là mở đúng chương.
  const mang = page.getByTestId("mang-ban-khoan").getByRole("button");
  await expect(mang.first()).toBeVisible();
  await mang.first().click();
  await expect(page.locator('section[id^="lg-"][data-mo="1"]').first()).toBeVisible();
  // Phần chuyên sâu của "Trục bây giờ" gập sau một nút.
  await expect(page.getByTestId("battu-dung-than-kep")).toBeHidden();
  await page.getByTestId("battu-chuyen-sau-nut").click();
  await expect(page.getByTestId("battu-dung-than-kep")).toBeVisible();
  // Góp ý + "Đọc tiếp về bạn" nằm SAU hỏi đáp (cuối trang), không chen giữa bài luận và bản đồ lá số.
  const y = async (sel: string) => (await page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top + scrollY));
  expect(await y('[data-testid="gop-y"]')).toBeGreaterThan(await y("#hoi-bat-tu"));
  expect(await y("#ban-do-bat-tu")).toBeLessThan(await y("#hoi-bat-tu"));
  // Thẻ người liên quan: nhãn chiều quan hệ nằm TRÊN lời (lời rộng gần bằng thẻ).
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "battu", ma: "gia_dinh" } })));
  const the = page.locator("#lg-gia_dinh").getByTestId("lh-the-nguoi").first();
  await expect(the).toBeVisible();
  const [bt, bc] = [await the.boundingBox(), await the.locator('[data-testid^="nguoi-"] p').last().boundingBox()];
  expect(bc!.width).toBeGreaterThan(bt!.width * 0.7);
});

test("BT-UI3b điện thoại: nút nổi không che lối tắt ở màn đầu; mục lục chương gập; câu hỏi kiểm chứng gọn; Tử vi cũng có lối tắt mảng", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  await page.goto("/bat-tu");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("mang-ban-khoan")).toBeVisible();
  await expect(page.getByTestId("la-so-noi-nut-battu")).toHaveClass(/opacity-0/);   // lối tắt đang trong màn hình → nút tròn lùi đi
  const ml = page.getByTestId("lg-muc-luc");
  await expect(ml.getByRole("link")).toHaveCount(0);
  await ml.getByTestId("lg-muc-luc-nut").click();
  await expect(ml.getByRole("link")).toHaveCount(13);
  // Câu hỏi "Điều này có đúng với bạn?" chỉ còn cho trình đọc màn hình; hai nút vẫn đủ lớn.
  // UI-D2: hai nút nhỏ canh phải (hình 32px), vùng chạm vẫn ≥ 44px nhờ lớp `vung-cham`.
  const kc = page.getByTestId("luan-giai-toan-bo").getByTestId("kiem-chung").first();
  expect((await kc.locator("p").first().boundingBox())!.height).toBeLessThanOrEqual(2);
  const nutKc = kc.getByRole("button").first();
  expect((await nutKc.boundingBox())!.height).toBeGreaterThanOrEqual(32);
  expect(await nutKc.evaluate((e) => parseFloat(getComputedStyle(e, "::after").height))).toBeGreaterThanOrEqual(44);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 90_000 });
  const mang = page.getByTestId("mang-ban-khoan");
  await expect(mang).toBeVisible();
  // Hàng lối tắt cuộn ngang trong chính nó, không làm tiêu đề khối Gương soi tràn khỏi thẻ.
  const [gs, td] = [await page.getByTestId("guong-soi-tuvi").boundingBox(), await page.getByTestId("guong-soi-tuvi").locator("h2").boundingBox()];
  expect(td!.x + td!.width).toBeLessThanOrEqual(gs!.x + gs!.width);
  const hm = (await mang.boundingBox())!;
  expect(hm.y + hm.height).toBeLessThan(844 - 64);                          // trọn trong màn hình đầu, trên thanh tab dưới
});

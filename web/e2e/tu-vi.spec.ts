// Tử vi (HH-2): hồ sơ trên máy → lá số 12 cung (iztro) → hỏi.
import { test, expect } from "@playwright/test";
import { chonNoiSinh, HO_SO_MAU, hoi, napHoSo } from "./_hoso";

test("có hồ sơ đủ giờ sinh: vẽ lá số, chọn cung → chi tiết → hỏi", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  await expect(laSo).toContainText("Thổ Ngũ Cục");
  // Mặc định chọn cung Mệnh (không phải Lai nhân cung).
  await expect(laSo.getByRole("button", { pressed: true })).toHaveAccessibleName(/^Cung Mệnh/);
  await expect(laSo).toContainText("Tuần");
  await expect(page.getByTestId("cach-cuc")).toBeVisible();          // KB-2: cách cục quanh Mệnh
  // Cự Môn Đắc tại Mệnh: lời đời thường theo sao × cung (thẻ cung), thuật ngữ trong "Vì sao nói vậy".
  const gn = page.getByTestId("giai-nghia-sao").first();
  await expect(gn).toContainText("phân tích việc gì cũng tới nơi");
  await expect(gn.getByRole("button", { name: /Vì sao nói vậy/ })).toBeVisible();
  await laSo.getByRole("button", { name: /^Cung Quan Lộc/ }).click();
  await expect(page.getByRole("heading", { name: /Cung Quan Lộc/ })).toBeVisible();
  await page.getByRole("button", { name: "Hỏi về cung này" }).click();
  const ans = page.getByTestId("cau-tra-loi").last();
  await expect(ans).toContainText("Cung xem: Quan Lộc");
  await expect(ans.getByRole("button", { name: /Vì sao nói vậy/ })).toBeVisible();   // căn cứ: cung, sao, độ sáng
});

test("không có hồ sơ: vẫn hỏi được câu kiến thức chung", async ({ page }) => {
  await page.goto("/tu-vi");
  // CTA-LS: form lập lá số nằm ngay trên trang (không còn nút mở bảng trượt).
  const moi = page.getByTestId("moi-lap-la-so");
  await expect(moi).toBeVisible();
  await expect(moi.getByLabel("Nơi sinh")).toBeVisible();
  const ans = await hoi(page, "Tham Lang ở cung Quan Lộc có ý nghĩa gì?");
  await expect(ans).toContainText("Tham Lang ở cung Quan Lộc");
});

test("hồ sơ cũ thiếu nơi sinh: hỏi bổ sung đúng lúc → sinh ở nước ngoài, giờ mùa hè", async ({ page }) => {
  const { noi_sinh: _bo, ...cu } = HO_SO_MAU;
  await napHoSo(page, cu);
  await page.goto("/tu-vi");
  const noi = page.getByLabel("Nơi sinh");
  await noi.fill("làng nhỏ không có tên");      // không thấy nơi → lối thoát chọn múi giờ, khai tay
  await page.getByTestId("hs-chon-mui-gio").click();
  // QTE-2: khai tay nằm trong mục gập (mặc định chọn nước + thành phố)
  await page.getByText("Không thấy thành phố? Khai tay múi giờ và giờ mùa hè").click();
  await page.getByLabel(/giờ mùa hè/).check();
  await page.getByRole("button", { name: "Lập lá số của tôi" }).click();
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  await expect(laSo).toBeVisible();
  await expect(page.getByText(/giờ địa phương nơi sinh/)).toBeVisible();
  await expect(page.getByText(/Đã trừ 1 giờ mùa hè: giờ chuẩn địa phương 11:30/)).toBeVisible();
});

test("đổi giao diện giấy cổ, đổi năm xem → lớp lưu niên theo năm", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  await expect(laSo).toContainText("LƯU NIÊN");
  await page.getByRole("tab", { name: "Giấy cổ" }).click();
  await expect(page.locator("svg.la-so-giay")).toBeVisible();
  const nam = await page.getByRole("group", { name: "Năm xem hạn" }).locator("b").innerText();
  await page.getByRole("button", { name: "Năm sau" }).click();
  await expect(page.getByRole("group", { name: "Năm xem hạn" })).toContainText(String(Number(nam) + 1));
  await expect(laSo).toContainText(`Năm xem`);
  await page.reload();
  await expect(page.locator("svg.la-so-giay")).toBeVisible();   // nhớ giao diện trên máy
});

test("độ sáng sao: mặc định Nam phái, chuyển được sang phái Trung", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 19, thang: 3, nam: 1997, gio: "00:30" });
  await page.goto("/tu-vi");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  const menh = laSo.getByRole("button", { name: /^Cung Mệnh/ });
  await expect(menh).toHaveAccessibleName(/Tử Vi Bình/);              // lối Việt: Tử Vi tại Mão bình hoà
  await page.getByTestId("tv-hien-thi-mo").click();   // TM-1: lớp hạn + trường phái trong "Hiển thị"
  await page.getByRole("tab", { name: "Phái Trung" }).click();
  await expect(menh).toHaveAccessibleName(/Tử Vi Vượng/);             // bảng iztro
});

test("luận giải toàn bộ theo chương (miễn phí thử nghiệm)", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });   // CRO-2: Tử vi tự mở chương 1 (không còn nút)
  const bc = page.getByTestId("luan-giai-toan-bo");
  // LG-ĐS: engine trả bản "đời sống" (docs/LUAN-GIAI-DOI-SONG.md) — 13 chương (VH-1: + Vận hạn), có Điều quan trọng nhất + dòng thời gian.
  await expect(bc).toHaveAttribute("data-phien-ban", "doi_song_1");
  await expect(bc).toContainText("Con người bạn");
  await expect(bc).toContainText("Năm nay & 3 tháng tới");
  await expect(bc.getByTestId("lg-cot-loi")).toBeVisible();
  await expect(bc.getByText("Bạn đang ở đây")).toHaveCount(1);
  await expect(bc.getByRole("navigation", { name: "Mục lục" })).toBeVisible();
});

test("lá số trên màn hình có hieuban.com + mã QR ngay trong phần giữa (chụp màn hình vẫn mang link về web)", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const goc = page.getByTestId("la-so-tu-vi").getByTestId("la-so-goc-qr");
  await expect(goc).toBeVisible();
  await expect(goc).toContainText("hieuban.com");
  await expect(goc).toHaveAttribute("aria-label", /Mã QR mở hieuban\.com\/tu-vi/);
  await expect(page.getByTestId("chan-la-so")).toHaveCount(0);   // không còn dải chân thứ hai dưới lá số
});

test("tải ảnh lá số: ra file PNG", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  const [tai] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Tải ảnh" }).click()]);
  expect(tai.suggestedFilename()).toMatch(/^la-so-tu-vi-.+\.png$/);
  const duong = await tai.path();
  const { statSync } = await import("node:fs");
  expect(statSync(duong!).size).toBeGreaterThan(20_000);
});

test("luận giải có AI diễn đạt: hiện bản AI, chuyển được sang bản dữ liệu gốc", async ({ page }) => {
  await napHoSo(page);
  await page.route("**/api/tuvi/luan-giai", (r) => r.fulfill({ json: {
    mo_dun: "tuvi", ket: "Kết.", trang_thai: "nhap_ai", phi: { sao: 0, ly_do: "mien_phi_thu_nghiem" }, dien_dat: "tron",
    chuong: [
      { ma: "tong_quan", tieu_de: "Tổng quan bản mệnh", doan: ["Đoạn gốc tổng quan."], van_ai: "Bài AI viết lại.\n\nĐoạn thứ hai.", che_do: "llm" },
      { ma: "su_nghiep", tieu_de: "Sự nghiệp", doan: ["Đoạn gốc sự nghiệp."], che_do: "template_fallback" },
    ],
  } }));
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });   // CRO-2: Tử vi tự mở chương 1 (không còn nút)
  const bc = page.getByTestId("luan-giai-toan-bo");
  await expect(bc.getByTestId("dien-dat-ai")).toContainText("giữ bản gốc");
  await expect(bc).toContainText("Bài AI viết lại.");
  await expect(bc).not.toContainText("Đoạn gốc tổng quan.");
  await expect(bc).toContainText("Đoạn gốc sự nghiệp.");          // chương không đạt kiểm tra giữ bản gốc
  await bc.getByRole("button", { name: "Xem bản dữ liệu gốc" }).click();
  await expect(bc).toContainText("Đoạn gốc tổng quan.");
});

test("trường phái: Hoả/Linh lối Việt ↔ Trung Châu đổi cách cục (1997: Linh Tham → không còn)", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 19, thang: 3, nam: 1997, gio: "00:30" });
  await page.goto("/tu-vi");
  const cc = page.getByTestId("cach-cuc");
  await expect(cc).toContainText("Linh Tham");
  await page.getByTestId("tv-hien-thi-mo").click();   // TM-1: lớp hạn + trường phái trong "Hiển thị"               // TP-GON: khung trường phái thu gọn mặc định
  await page.getByRole("tab", { name: "Trung Châu" }).click();
  // Trung Châu: Hoả Tinh về Mão (Linh Tinh rời) → hết Linh Tham; Tham Lang Hãm ở Mão nên cũng không thành
  // Hoả Tham (DUYET-3b: sách đòi hai sao cùng sáng «二星守命同居庙旺»).
  await expect(cc).not.toContainText("Linh Tham");
  await expect(cc).not.toContainText("Hoả Tham");
  await expect(cc).toContainText("Đào hoa");
});

test("sinh nửa sau tháng nhuận: chọn cách tính tháng → cung Mệnh đổi", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 10, thang: 6, nam: 2001, gio: "15:30", gioi_tinh: "nu" });
  await page.goto("/tu-vi");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  const menh = laSo.getByRole("button", { name: /^Cung Mệnh/ });
  const truoc = await menh.getAttribute("aria-label");
  await expect(page.getByTestId("truong-phai-nhac")).toContainText("trong tháng nhuận");   // nhắc hiện cả khi khung đóng
  await page.getByTestId("tv-hien-thi-mo").click();   // TM-1: lớp hạn + trường phái trong "Hiển thị"
  await expect(page.getByTestId("chon-thang-nhuan")).toBeVisible();
  await page.getByRole("tab", { name: "Như tháng chính" }).click();
  await expect(menh).not.toHaveAttribute("aria-label", truoc!);
});

test("TV-NHUAN3: sinh nửa đầu tháng nhuận → có lựa chọn \"Cả tháng tính tháng sau\", cung Mệnh đổi", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 3, thang: 8, nam: 2025, gio: "08:00", gioi_tinh: "nam" });
  await page.goto("/tu-vi");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  const menh = laSo.getByRole("button", { name: /^Cung Mệnh/ });
  const truoc = await menh.getAttribute("aria-label");
  await expect(page.getByTestId("truong-phai-nhac")).toContainText("trong tháng nhuận");
  await page.getByTestId("tv-hien-thi-mo").click();
  await expect(page.getByTestId("chon-thang-nhuan")).toBeVisible();
  await page.getByRole("tab", { name: "Cả tháng tính tháng sau" }).click();
  await expect(menh).not.toHaveAttribute("aria-label", truoc!);
});

test("giá luận giải: công tắc thu Sao mặc định tắt → miễn phí, không đòi đăng nhập", async ({ page, request }) => {
  const r = await request.get("/api/luan-giai/phi");
  expect(await r.json()).toEqual({ thu: false, gia: 99 });
  // CRO-2: Tử vi tự tải chương 1 — giữ lượt tải đầu lại để kiểm khung chờ (dòng giá), rồi cho đi tiếp tới engine thật.
  let tha!: () => void;
  const cho = new Promise<void>((x) => { tha = x; });
  await page.route("**/api/tuvi/luan-giai", async (r) => { await cho; await r.continue(); });
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("gia-luan-giai")).toContainText("miễn phí");
  // Trục 1 (báo cáo UX mục 9): một dòng trung tính nói Sao là gì + giá dự kiến lấy từ API phí, link "Sao là gì?".
  const du = page.getByTestId("gia-du-kien");
  await expect(du).toContainText("dự kiến 99 Sao");
  await expect(du.getByRole("link", { name: "Sao là gì?" })).toHaveAttribute("href", "/dieu-khoan#sao");
  for (const cam of ["chỉ còn", "sắp hết", "nhanh tay"]) await expect(du).not.toContainText(cam);
  tha();
  await expect(page.getByTestId("luan-giai-toan-bo")).toContainText("Con người bạn");
});

test("KB-TV2: cách cục bổ sung có phiên âm phú cổ", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 15, thang: 1, nam: 1960, gio: "06:00" });
  await page.goto("/tu-vi");
  const cc = page.getByTestId("cach-cuc");
  await cc.getByRole("button", { name: /Cơ Lương Gia Hội/ }).click();
  await expect(cc.getByTestId("co-ca")).toContainText("Cơ Lương nhập miếu tối kham ngôn");
});

test("KB-TV2b: hỏi tính cách → độ sáng Nam phái + nghĩa riêng khi sao sáng", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const ans = await hoi(page, "Tính cách của tôi theo tử vi thế nào?");
  await expect(ans).toContainText("phân tích việc gì cũng tới nơi");   // lời khi Cự Môn sáng ở Mệnh
  await ans.getByRole("button", { name: /Vì sao nói vậy/ }).click();
  await expect(ans.getByTestId("can-cu")).toContainText("Cự Môn ở cung Mệnh (Đắc");     // Nam phái: Cự Môn tại Hợi
  await expect(ans.getByTestId("can-cu")).toContainText("lời nói có sức nặng");
});

test("TV-LICH: khung Trường phái — đổi lịch Việt ↔ Trung ra lá khác, tên vòng Thái Tuế theo phái", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 30, thang: 1, nam: 1985, gio: "10:00" });
  await page.goto("/tu-vi");
  const tp = page.getByTestId("truong-phai");
  await expect(page.getByTestId("truong-phai-nhac")).toContainText("lệch giữa lịch Việt và lịch Trung Quốc");
  await expect(tp.getByRole("tab", { name: "Lịch Trung Quốc" })).toHaveCount(0);   // TP-GON: đóng mặc định
  await page.getByTestId("tv-hien-thi-mo").click();   // TM-1: lớp hạn + trường phái trong "Hiển thị"
  await expect(tp).toContainText("lệch nhau");
  const laSo = page.getByRole("group", { name: /Lá số Tử vi/ });
  await expect(laSo).toContainText("Thái Tuế");                          // tên sách Việt
  const menh = laSo.getByRole("button", { name: /^Cung Mệnh/ });
  const truoc = await menh.getAttribute("aria-label");
  await tp.getByRole("tab", { name: "Lịch Trung Quốc" }).click();
  await expect(menh).not.toHaveAttribute("aria-label", truoc!);
  await tp.getByRole("tab", { name: "Phái Trung" }).click();
  await expect(laSo).toContainText("Tuế Kiện");                          // tên iztro (phái Trung)
  await expect(tp.getByTestId("phai-dang-dung")).toContainText("Lịch Trung Quốc");   // khung vẫn mở sau khi engine an lại
  await tp.getByTestId("phai-ve-mac-dinh").click();
  await expect(laSo).toContainText("Thái Tuế");
  await expect(menh).toHaveAttribute("aria-label", truoc!);
});

test("TV-LICH: ngày hai lịch trùng → báo đổi lịch không làm lá số thay đổi", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("truong-phai-nhac")).toHaveCount(0);   // không lệch lịch → không nhắc dưới hàng điều khiển
  await page.getByTestId("tv-hien-thi-mo").click();
  await expect(page.getByTestId("truong-phai")).toContainText("hai lịch trùng nhau");
});

test("TV-LN: lưu nguyệt theo phái — tháng Giêng 2026 ở Phu Thê (Đẩu Quân), đổi phái → cung khác, hỏi về tháng", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  // Đưa năm xem về 2026 (test không phụ thuộc ngày chạy).
  const nam = page.getByRole("group", { name: "Năm xem hạn" });
  await expect(nam).toContainText(/Năm \d{4}/);
  for (let k = 0; k < 30; k++) {
    const n = Number((await nam.textContent())?.match(/Năm (\d{4})/)?.[1]);
    if (n === 2026) break;
    await nam.getByRole("button", { name: n > 2026 ? "Năm trước" : "Năm sau" }).click();
  }
  const ln = page.getByTestId("luu-nguyet");
  await expect(ln).toContainText("Lưu nguyệt năm Bính Ngọ");
  await expect(ln.getByRole("list", { name: "Các tháng âm lịch" }).getByRole("listitem")).toHaveCount(12);
  await ln.getByRole("button", { name: /^Tháng 1\b/ }).click();
  const ct = page.getByTestId("luu-nguyet-chi-tiet");
  await expect(ct).toContainText("Mệnh của tháng ở cung Phu Thê (Dậu)");
  await expect(ct).toContainText("Hoá Khoa Thái Âm · Phu Thê · đúng cung tháng");
  await expect(page.getByTestId("so-sanh-phai")).toContainText("Theo địa chi của tháng");
  // Đổi phái: tháng Giêng tại cung lưu niên (Ngọ = Tật Ách). Lá số gốc giữ nguyên.
  await page.getByTestId("tv-hien-thi-mo").click();   // TM-1: lớp hạn + trường phái trong "Hiển thị"
  await page.getByTestId("truong-phai").getByRole("combobox", { name: "Phái tính lưu nguyệt" }).selectOption("luu_nien");
  await expect(ln).toContainText("Tháng Giêng tại cung lưu niên");
  await ln.getByRole("button", { name: /^Tháng 1\b/ }).click();
  await expect(ct).toContainText("Mệnh của tháng ở cung Tật Ách (Ngọ)");
  await ct.getByRole("button", { name: "Hỏi về tháng này" }).click();
  const ans = page.getByTestId("cau-tra-loi").last();
  await expect(ans).toContainText("Theo phái Tháng Giêng tại cung lưu niên, Mệnh của tháng rơi vào cung Tật Ách (Ngọ)");
});

test("EN-6 BI-3: khai tay múi giờ nơi sinh (mục gập) vẫn lưu vào hồ sơ trên máy", async ({ page }) => {
  const { noi_sinh: _bo, ...cu } = HO_SO_MAU;
  await napHoSo(page, cu);
  await page.goto("/tu-vi");
  await page.getByLabel("Nơi sinh").fill("làng nhỏ không có tên");
  await page.getByTestId("hs-chon-mui-gio").click();
  await page.getByText("Không thấy thành phố? Khai tay múi giờ và giờ mùa hè").click();
  const mg = page.getByLabel("Múi giờ chuẩn nơi sinh");
  await expect(mg).toHaveValue("");
  await mg.selectOption("-5");
  await page.getByRole("button", { name: "Lập lá số của tôi" }).click();
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1")!));
  expect(h.utc_noi_sinh).toBe(-5);
  expect(h.mui_gio).toBeUndefined();
});

test("QTE-2 giai đoạn 0: sinh ở nước ngoài → chọn nước + thành phố, engine tự suy giờ mùa hè, hồ sơ lưu mã thành phố", async ({ page }) => {
  const { noi_sinh: _bo, ...cu } = HO_SO_MAU;   // 17/05/1990 12:30 — Los Angeles đang giờ mùa hè (PDT)
  await napHoSo(page, cu);
  await page.goto("/tu-vi");
  await chonNoiSinh(page, "hs", "san jo", "San Jose");
  await expect(page.getByTestId("hs-noi-da-chon")).toContainText("California, Hoa Kỳ · 37,34°B 121,89°T");
  // dòng xác nhận do engine tra tzdata: UTC−8, đang giờ mùa hè
  await expect(page.getByTestId("xac-nhan-mui-gio")).toContainText("UTC−8");
  await expect(page.getByTestId("xac-nhan-mui-gio")).toContainText("đang giờ mùa hè");
  await page.getByRole("button", { name: "Lập lá số của tôi" }).click();
  await expect(page.getByRole("group", { name: /Lá số Tử vi/ })).toBeVisible();
  await expect(page.getByText(/Đã trừ 1 giờ mùa hè: giờ chuẩn địa phương 11:30/)).toBeVisible();
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem("hbt.hoso.v1")!));
  expect(h.mui_gio).toBe("gn-5392171");
  expect(h.noi_sinh).toBe("nuoc_ngoai");
  expect(h.utc_noi_sinh).toBeUndefined();   // không khai tay → engine tự suy từ thành phố
});

test("TV-ZW Cùng sao Mệnh: một dòng tỉ lệ dưới lá số, thuật ngữ trong \"Vì sao nói vậy\", đo chỉ mã", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/tu-vi");
  const d = page.getByTestId("cung-sao-menh");
  await expect(d).toContainText(/Cứ khoảng \d+ thời điểm sinh/);
  await expect(d).toContainText("Cùng sao Mệnh, không cùng cuộc đời");
  await expect(d).toContainText("Cự Môn");
  await d.getByText("Vì sao nói vậy").click();
  await expect(d).toContainText("không phải số người thật");
  await expect.poll(async () => (await page.evaluate(() => (window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? []))
    .some((e) => e.su_kien === "chart_interacted" && e.kind === "cung_sao_menh")).toBe(true);
});

test("CTA-LS: hồ sơ thần số (chỉ tên + ngày sinh) → khối mời nêu đúng mục còn thiếu, form điền sẵn", async ({ page }) => {
  const { gio: _g, gioi_tinh: _t, noi_sinh: _n, ...thanSo } = HO_SO_MAU;
  await napHoSo(page, thanSo);
  await page.goto("/tu-vi");
  const moi = page.getByTestId("moi-lap-la-so");
  await expect(moi.getByRole("heading", { level: 2 })).toHaveText("Còn 3 thông tin nữa là có lá số: giờ sinh, giới tính, nơi sinh");
  await expect(moi.getByLabel("Họ và tên đầy đủ")).toHaveValue(HO_SO_MAU.ho_ten);
  // Đầu trang gọn: không còn hàng chip lợi ích và nhãn "Diễn giải từ kho tri thức…" dưới lời dẫn.
  await expect(page.getByTestId("dau-chip")).toHaveCount(0);
  await expect(page.locator("main header").first()).not.toContainText("tham khảo văn hoá");
  await expect(page.locator("h1")).toHaveText("Xem Tử vi online: năm nay bạn nên chú ý gì?");
});

test("CTA-LS: điện thoại 360px — khối mời không tràn ngang, tiêu đề + form trước danh sách; hình đầu trang ẩn", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const duong of ["/tu-vi", "/bat-tu"]) {
    await page.goto(duong);
    const moi = page.getByTestId("moi-lap-la-so");
    await expect(moi).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), duong).toBeLessThanOrEqual(360);
    const yTieuDe = await moi.getByRole("heading", { level: 2 }).evaluate((e) => e.getBoundingClientRect().top);
    const yForm = await moi.getByLabel("Họ và tên đầy đủ").evaluate((e) => e.getBoundingClientRect().top);
    const yDs = await moi.getByText("Bạn nhận được").evaluate((e) => e.getBoundingClientRect().top);
    expect(yTieuDe).toBeLessThan(yForm);
    expect(yForm).toBeLessThan(yDs);
    await expect(page.getByTestId("hinh-dau-mang")).toBeHidden();
  }
});

test("Đầu trang 6 mảng ở 1440px: cột chữ thẳng một mép, hình trang trí ở cột phải, không tràn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const duong of ["/tu-vi", "/bat-tu", "/nhan-tuong", "/phong-thuy", "/kinh-dich", "/tarot"]) {
    await page.goto(duong);
    const dau = page.locator("main header").first();
    await expect(dau.locator("h1")).toBeVisible();
    await expect(dau.getByTestId("dau-chip")).toHaveCount(0);
    await expect(dau).not.toContainText("tham khảo văn hoá");
    const hinh = dau.getByTestId("hinh-dau-mang");
    await expect(hinh, duong).toBeVisible();
    // Hình có chữ thay thế (role=img + aria-label + <title>) nêu từ khoá của mảng.
    await expect(hinh).toHaveAttribute("role", "img");
    expect((await hinh.getAttribute("aria-label"))?.startsWith("Hình minh hoạ"), duong).toBe(true);
    await expect(hinh.locator("title").first()).toHaveText((await hinh.getAttribute("aria-label")) ?? "");
    expect(await page.evaluate(() => document.documentElement.scrollWidth), duong).toBeLessThanOrEqual(1440);
    // "Trả lời nhanh" (SEO-N2) vẫn ngay dưới lời dẫn, rộng bằng cột chữ; hình nằm hẳn bên phải cột chữ.
    // boundingBox() không tự chờ (trả null nếu phần tử chưa hiện đúng lúc đó, vd trang đang tải lại) → chờ hiện trước, báo đúng trang.
    const traLoi = dau.getByTestId("tra-loi-nhanh-dau");
    await expect(traLoi, `${duong}: thiếu "Trả lời nhanh" (tra_loi_nhanh trong lib/so-trang.ts)`).toBeVisible();
    const tl = await traLoi.boundingBox(), h1 = await dau.locator("h1").boundingBox(), hb = await hinh.boundingBox();
    expect(tl && h1 && hb, duong).toBeTruthy();
    expect(Math.abs(tl!.x - h1!.x), duong).toBeLessThanOrEqual(1);
    expect(Math.abs(tl!.width - h1!.width), duong).toBeLessThanOrEqual(1);
    expect(hb!.x, duong).toBeGreaterThanOrEqual(tl!.x + tl!.width + 24);
  }
});

test("TV-UI3 điện thoại: góp ý + CTA ở cuối trang sau hỏi đáp; hai biểu đồ Gương soi gập sau một nút; mốc đọc xong vẫn ngay sau bài luận", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  // hai biểu đồ: có trong HTML, ẩn tới khi bấm nút
  const bd = page.getByTestId("tuvi-bieu-do");
  await expect(bd).toBeHidden();
  const nut = page.getByTestId("tuvi-bieu-do-nut");
  await expect(nut).toHaveAttribute("aria-expanded", "false");
  await nut.click();
  await expect(bd).toBeVisible();
  await expect(page.getByTestId("bieu-do-radar-6-mang")).toBeVisible();
  await nut.click();
  await expect(bd).toBeHidden();
  // thứ tự: bài luận → mốc đọc xong (trong #luan-giai) → bản đồ → lá số → hỏi đáp → góp ý
  await expect(page.locator('#luan-giai [data-testid="doc-xong-tuvi"]')).toHaveCount(1);
  await expect(page.locator('#luan-giai [data-testid="gop-y"]')).toHaveCount(0);
  await expect(page.getByTestId("gop-y")).toHaveCount(1);
  const y = (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
  const [yLg, yBd, yHoi, yGop] = [await y("#luan-giai"), await y("#ban-do-12-cung"), await y("#hoi-tu-vi"), await y('[data-testid="gop-y"]')];
  expect(yLg).toBeLessThan(yBd); expect(yBd).toBeLessThan(yHoi); expect(yHoi).toBeLessThan(yGop);
});

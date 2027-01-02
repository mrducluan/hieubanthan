// KT-2 — chạy thử năm mảng như người xem (docs/soat/2026-12-master-2.md): Hỏi một quyết định hiểu đúng câu của người làm kinh
// doanh · Hợp đôi có lớp "theo tuổi" (không điểm) · Quản lý nhân sự nêu tên người và căn cứ · Chân dung tách "lệch một bậc" với
// "ngược nhau" và bấm dòng thì MỞ chương. Engine thật.
import { test, expect } from "@playwright/test";
import { napHoSo, HO_SO_MAU, dienNgaySinh, chonGioi } from "./_hoso";

test("/co-van: 'giám đốc kinh doanh … 6 tháng tới' là chuyển việc trong khung 6 tháng; vay ngân hàng có lời riêng", async ({ page }) => {
  await page.goto("/co-van");
  await page.getByTestId("co-van-o-cau-hoi").fill("Tôi có nên nhận lời mời làm giám đốc kinh doanh ở công ty khác trong 6 tháng tới không?");
  await dienNgaySinh(page.getByTestId("co-van-ngay-sinh"), "1982-08-15");
  await chonGioi(page.getByTestId("co-van-gioi-tinh"), "nam");
  await page.getByTestId("co-van-nut-gui").click();
  await expect(page.getByTestId("co-van-ket-qua")).toBeVisible({ timeout: 30_000 });
  const hieu = page.getByTestId("co-van-hieu-cau");
  await expect(hieu).toContainText("chuyển việc");
  await expect(hieu).toContainText("6 tháng tới");
  await expect(hieu).not.toContainText("tự kinh doanh");
  await expect(page.getByTestId("co-van-nhip-12")).toContainText("6 tháng tới");
  await expect(page.getByTestId("co-van-nhip-12").locator('[role="img"] > div')).toHaveCount(6);
  // chưa có giờ sinh → không cách nào chấm mức → nhãn nói thật, không "Làm được, chọn thời điểm" cho mọi người
  await expect(page.getByTestId("co-van-tra-loi")).toContainText("Chưa đủ dữ kiện để nghiêng");

  await page.getByTestId("co-van-o-cau-hoi").fill("Tôi có nên vay ngân hàng 2 tỷ để nhập hàng Tết không?");
  await page.getByTestId("co-van-nut-gui").click();
  await expect(page.getByTestId("co-van-hieu-cau")).toContainText("vay vốn", { timeout: 30_000 });
  await expect(page.getByTestId("co-van-dieu-kien").locator("li")).toHaveCount(3);
  await expect(page.getByTestId("co-van-chuyen-huong")).toHaveCount(0);
});

test("/hop-doi: lớp 'theo tuổi' ba lớp năm sinh, không điểm, dẫn sang Xem lá số 2 người; nhịp năm tới ở hai tháng cuối năm", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ngay: 15, thang: 8, nam: 1982 });
  await page.goto("/hop-doi");
  await page.getByTestId("quan-he-dong_nghiep").click();
  await page.getByLabel("Ngày sinh người ấy").fill("14");
  await page.getByLabel("Tháng sinh người ấy").fill("9");
  await page.getByLabel("Năm sinh người ấy").fill("1992");
  await page.getByRole("button", { name: "Xem hai người" }).click();
  const tt = page.getByTestId("theo-tuoi");
  await expect(tt).toBeVisible({ timeout: 30_000 });
  await expect(tt).toContainText("Nhâm Tuất");
  await expect(tt).toContainText("Nhâm Thân");
  for (const ma of ["chi", "menh", "can"]) await expect(tt.getByTestId(`lop-tuoi-${ma}`)).toHaveAttribute("data-muc", /^(thuan|binh|de_y)$/);
  await expect(tt).toContainText("Không cộng thành điểm");
  expect(await tt.innerText()).not.toMatch(/\d+\s*%|\d+\s*\/\s*100/);
  await expect(tt.getByTestId("theo-tuoi-sang-tu-vi")).toHaveAttribute("href", "/tu-vi#hop-tham");
  await tt.getByTestId("lop-tuoi-menh").getByText("Vì sao nói vậy").click();
  await expect(tt.getByTestId("lop-tuoi-menh")).toContainText("Nạp âm");
  // hai người cùng số năm cá nhân thì không nói "hai nhịp khác nhau"
  const nhip = page.getByTestId("nhip-nam");
  const so = await nhip.locator(".text-3xl").allInnerTexts();
  if (so[0] === so[1]) await expect(nhip).not.toContainText("hai nhịp khác nhau");
});

test("/quan-ly-nhan-su đội mẫu: kế hoạch nêu tên người liên quan; thẻ cộng sự có căn cứ con giáp; nhịp năm không còn một câu cho mọi người", async ({ page }) => {
  await page.goto("/quan-ly-nhan-su");
  await page.getByRole("button", { name: /Xem thử đội ngũ mẫu/ }).click();
  await expect(page.getByTestId("ke-hoach-30-ngay")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("ke-hoach-ai").first()).toContainText("Liên quan");
  await expect(page.getByTestId("chip-con-giap")).toBeVisible();
  const text = await page.locator("#cong-cu-dieu-hanh").innerText();
  expect(text.toLowerCase()).not.toContain("ông chủ");
  // bốn người mẫu: câu "Nhịp làm việc năm nay" phải có ít nhất hai pha khác nhau (trước: cả bốn cùng "Pha xây nền")
  const pha = new Set<string>();
  const the = page.getByRole("button", { name: /\(Mẫu\)/ });
  const n = await the.count();
  for (let i = 0; i < n; i++) {
    await the.nth(i).click();
    const t = await page.locator("#cong-cu-dieu-hanh").innerText();
    const m = /Nhịp làm việc năm nay\s+(Pha [^—\n]+)/.exec(t);
    if (m) pha.add(m[1]!.trim());
  }
  expect(pha.size).toBeGreaterThan(1);
});

test("/chan-dung: ma trận tách 'lệch một bậc' với 'ngược nhau', có dòng đếm; bấm một dòng thì chương mở ra", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ho_ten: "Trần Minh Quân", ngay: 15, thang: 8, nam: 1982, gio: "10:15" });
  await page.goto("/chan-dung");
  const mt = page.getByTestId("ma-tran-ba-cach");
  await expect(page.getByTestId("chan-dung-net")).toBeVisible({ timeout: 60_000 });
  await page.getByTestId("cd-mang-doi").locator("summary").click();          // CD-3: phần phụ, gập sẵn
  await expect(mt.getByTestId("mt-dem")).toContainText("lệch một bậc");
  const dong = mt.locator("tbody tr");
  const n = await dong.count();
  for (let i = 0; i < n; i++) {
    const dt = await dong.nth(i).getAttribute("data-dong-thuan");
    const dl = await dong.nth(i).getAttribute("data-do-lech");
    if (dt === "cung") expect(dl).toBe("cung");
    if (dt === "khac") expect(["gan", "nguoc"]).toContain(dl);
  }
  // bấm (hoặc Enter) một dòng → chương "Từng mảng đời" MỞ
  await mt.getByTestId("mt-nam_nay").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#lg-mang_doi")).toHaveAttribute("data-mo", "1", { timeout: 10_000 });
});

// ---- MASTER-2b: sáu việc chốt theo hướng có lợi cho người dùng ----
test("/co-van: hỏi THỜI ĐIỂM tuyển thêm người được trả lời (không xét chọn ai); câu chọn người theo tuổi vẫn bị từ chối", async ({ page }) => {
  await page.goto("/co-van");
  await page.getByTestId("co-van-o-cau-hoi").fill("Tháng 3 tôi có nên tuyển thêm 2 nhân viên không?");
  await dienNgaySinh(page.getByTestId("co-van-ngay-sinh"), "1982-08-15");
  await chonGioi(page.getByTestId("co-van-gioi-tinh"), "nam");
  await page.getByTestId("co-van-nut-gui").click();
  await expect(page.getByTestId("co-van-ket-qua")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("co-van-hieu-cau")).toContainText("tuyển thêm người");
  await expect(page.getByTestId("co-van-dieu-kien").locator("li")).toHaveCount(3);
  await expect(page.getByTestId("co-van-ket-qua")).toContainText("không xét theo tuổi hay ngày sinh");
  // chọn người theo tuổi → vẫn từ chối
  await page.getByTestId("co-van-o-cau-hoi").fill("Tôi nên tuyển nhân viên tuổi nào thì hợp?");
  await page.getByTestId("co-van-nut-gui").click();
  await expect(page.getByTestId("co-van-an-toan")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("co-van-ket-qua")).toHaveCount(0);
});

test("/chan-dung: 'Một câu hỏi, hai lá số trả lời' — hai cột Tử vi · Bát tự, gom một chương", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ho_ten: "Trần Minh Quân", ngay: 15, thang: 8, nam: 1982, gio: "10:15" });
  await page.goto("/chan-dung");
  const mt = page.getByTestId("ma-tran-ba-cach");
  await expect(page.getByTestId("chan-dung-net")).toBeVisible({ timeout: 60_000 });
  await page.getByTestId("cd-mang-doi").locator("summary").click();          // CD-3: phần phụ, gập sẵn
  await mt.getByTestId("mt-cong_viec").click();
  const ch = page.locator("#lg-mang_doi");
  await expect(ch).toHaveAttribute("data-mo", "1", { timeout: 10_000 });
  const htl = ch.getByTestId("hai-tra-loi");
  await expect(htl).toBeVisible();
  await expect(htl).toContainText("Hệ thống không gộp và không chọn bên nào đúng hơn");
  expect(await htl.locator("li[data-testid^='htl-']").count()).toBeGreaterThanOrEqual(3);
  const dau = htl.locator("li[data-testid^='htl-']").first();
  await expect(dau).toContainText("Tử vi");
  await expect(dau).toContainText("Bát tự");
  expect(["cung", "gan", "nguoc"]).toContain(await dau.getAttribute("data-lech"));
});

test("/quan-ly-nhan-su đội mẫu: nhãn tách 'hành lá số cần thêm' với 'hành ít nhất'; form nhập không điền sẵn ngày sinh mẫu", async ({ page }) => {
  await page.goto("/quan-ly-nhan-su");
  for (const id of ["dc-chu", "dc-tv-init-1"]) {
    for (const o of ["ngay", "thang", "nam"]) await expect(page.locator(`#${id}-${o}`)).toHaveValue("");
    await expect(page.locator(`#${id}-gt`)).toHaveAttribute("data-gia-tri", "");
  }
  await page.getByRole("button", { name: /Xem thử đội ngũ mẫu/ }).click();
  await expect(page.getByTestId("radar-can-them")).toContainText("Hành lá số bạn cần thêm", { timeout: 30_000 });
  await expect(page.locator("#cong-cu-dieu-hanh")).not.toContainText("Bù đúng hành bạn đang thiếu");
});

test("/hop-doi link mời quan hệ sếp: người nhận chọn được 'Ai là sếp?' và kết quả tính lại theo chiều ấy", async ({ page, browser }) => {
  await napHoSo(page, { ...HO_SO_MAU, ho_ten: "Trần Minh Quân", ngay: 15, thang: 8, nam: 1982 });
  await page.goto("/hop-doi");
  await page.getByLabel(/Tên hiển thị trên link/).fill("Quân");
  await page.getByRole("button", { name: "Tạo link mời" }).click();
  const link = await page.getByLabel("Link chia sẻ").inputValue();
  const ctx = await browser.newContext({ reducedMotion: "reduce", timezoneId: "Asia/Ho_Chi_Minh" });
  const b = await ctx.newPage();
  await napHoSo(b, { ...HO_SO_MAU, ho_ten: "Trần Thị Mai", ngay: 13, thang: 5, nam: 1990 });
  const goi: boolean[] = [];
  b.on("request", (r) => { if (r.url().includes("/api/hop-doi/moi") && r.method() === "POST") goi.push(!!(r.postDataJSON() as { dao?: boolean }).dao); });
  await b.goto(link + "?qh=sep");
  await expect(b.getByTestId("ket-qua-hop-doi")).toBeVisible({ timeout: 30_000 });
  await expect(b.getByTestId("sep-la-toi")).toHaveAttribute("aria-pressed", "true");
  await b.getByTestId("sep-la-nguoi-moi").click();
  await expect(b.getByTestId("sep-la-nguoi-moi")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => goi.includes(true), { timeout: 15_000 }).toBe(true);
  await expect(b.getByTestId("ket-qua-hop-doi")).toBeVisible();
  await ctx.close();
});

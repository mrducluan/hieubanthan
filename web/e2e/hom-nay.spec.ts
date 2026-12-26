// HN-1 — "Hôm nay của bạn": H1 có sẵn trong HTML máy chủ, thẻ hiện số engine tính, chuỗi ngày ghé đếm trên máy.
import { test, expect } from "@playwright/test";
import { napHoSo } from "./_hoso";
import { capNhatChuoi } from "../app/hom-nay/HomNay";

test("chuỗi ngày ghé: cùng ngày giữ nguyên, hôm sau +1, cách quãng thì bắt đầu lại", () => {
  expect(capNhatChuoi(null, "2026-10-10")).toEqual({ ngay: "2026-10-10", chuoi: 1 });
  expect(capNhatChuoi({ ngay: "2026-10-10", chuoi: 3 }, "2026-10-10")).toEqual({ ngay: "2026-10-10", chuoi: 3 });
  expect(capNhatChuoi({ ngay: "2026-10-31", chuoi: 3 }, "2026-11-01")).toEqual({ ngay: "2026-11-01", chuoi: 4 });
  expect(capNhatChuoi({ ngay: "2026-10-08", chuoi: 9 }, "2026-10-10")).toEqual({ ngay: "2026-10-10", chuoi: 1 });
});

test("chưa có hồ sơ: H1 trong HTML máy chủ + mời nhập hồ sơ", async ({ page, request }) => {
  const html = await (await request.get("/hom-nay")).text();
  expect(html).toMatch(/<h1[^>]*>Hôm nay của bạn<\/h1>/);
  await page.goto("/hom-nay");
  // ĐY-1: máy chưa đồng ý xử lý dữ liệu → nút form là "Đồng ý và xem kết quả" (nhãn riêng "Xem hôm nay của tôi" hiện sau khi đã đồng ý).
  await expect(page.getByRole("button", { name: "Đồng ý và xem kết quả" })).toBeVisible();
  await expect(page.getByTestId("dong-y-du-lieu")).toBeVisible();
});

test("có hồ sơ: thẻ khớp số engine, có câu tự soi, ngày mai, chuỗi ngày", async ({ page, request }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  await expect(page.getByTestId("the-hom-nay")).toBeVisible();
  const api = await (await request.post("/api/thanso/hom-nay", { data: { ngay: 17, thang: 5, nam: 1990 } })).json();
  await expect(page.getByTestId("so-ngay-ca-nhan")).toHaveText(String(api.ngay_ca_nhan.so));
  // EN-2 (P2-15): một câu ghép các tín hiệu trong ngày, đúng câu engine dựng
  await expect(page.getByTestId("hom-nay-tom-lai")).toHaveText(api.tom_lai);
  await expect(page.getByText(api.ngay_ca_nhan.tu_soi)).toBeVisible();
  await expect(page.getByText(`Ngày mai — Ngày cá nhân ${api.ngay_mai.so}:`)).toBeVisible();
  await expect(page.getByTestId("chuoi-ngay")).toContainText("Ngày đầu tiên");
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: { su_kien: string; chuoi?: number }[] }).__hbt_su_kien ?? []);
  expect(sk.some((e) => e.su_kien === "daily_viewed" && e.chuoi === 1)).toBe(true);
  // Mở lại cùng ngày: chuỗi không tăng
  await page.reload();
  await expect(page.getByTestId("chuoi-ngay")).toContainText("Ngày đầu tiên");
});

test("API từ chối đầu vào lạ / ngày không tồn tại; nhận ngày hôm nay theo múi giờ máy người dùng (QTE-2)", async ({ request }) => {
  expect((await request.post("/api/thanso/hom-nay", { data: { ngay: 17, thang: 5, nam: 1990, ngay_xem: "2020-01-01" } })).status()).toBe(422);
  expect((await request.post("/api/thanso/hom-nay", { data: { ngay: 17, thang: 5, nam: 1990, la: 1 } })).status()).toBe(422);
  expect((await request.post("/api/thanso/hom-nay", { data: { ngay: 31, thang: 2, nam: 1990 } })).status()).toBe(422);
  // người ở múi giờ đi trước / đi sau Việt Nam: "hôm nay" của họ có thể là ngày mai / hôm qua theo UTC → vẫn nhận
  const mai = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const r = await request.post("/api/thanso/hom-nay", { data: { ngay: 17, thang: 5, nam: 1990, ngay_xem: mai } });
  expect(r.status()).toBe(200);
  expect((await r.json()).ngay_xem).toBe(mai);
});

test("HN-GOP: /ban-than chuyển hướng về nhịp 'Về tôi' của Hôm nay; ô 'Hôm nay của bạn' đổi nhịp tại chỗ", async ({ page }) => {
  await napHoSo(page);
  const r = await page.request.get("/ban-than", { maxRedirects: 0 });
  expect(r.status()).toBe(308);
  expect(r.headers().location).toBe("/hom-nay#ve-toi");
  expect((await page.request.get("/ban-than/bai-da-luu", { maxRedirects: 0 })).status()).toBe(200);   // trang con giữ nguyên
  await page.goto("/ban-than");
  await expect(page).toHaveURL(/\/hom-nay#ve-toi$/);
  await expect(page.getByTestId("nhip-tab-toi")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("the-danh-tinh")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await page.getByTestId("ban-than-loi-di").getByRole("link", { name: /Hôm nay của bạn/ }).click();
  await expect(page.getByTestId("nhip-tab-hom_nay")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("the-hom-nay")).toBeVisible();
  await expect(page.getByTestId("the-danh-tinh")).toBeHidden();
});

test("HN-GOP: ba nhịp — mặt số khớp số engine, dải danh tính mở 'Về tôi', neo #tuan-nay mở nhịp tuần, bàn phím đổi nhịp", async ({ page, request }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  const ngay = await page.evaluate(() => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
  const hn = (await (await request.post("/api/thanso/hom-nay", { data: { ngay: 17, thang: 5, nam: 1990, ngay_xem: ngay } })).json()) as { ngay_ca_nhan: { so: number } };
  const lg = (await (await request.post("/api/thanso/luan-giai", { data: { ho_ten: ["Nguyễn Đức Luân"], ngay: 17, thang: 5, nam: 1990, quy_uoc_duong_doi: "tung_phan" } })).json()) as { cac_vi_tri: { vi_tri: string; gia_tri: number }[] };
  const mat = page.getByTestId("mat-so-ngay");
  await expect(mat).toHaveAttribute("data-so", String(hn.ngay_ca_nhan.so));
  await expect(page.getByTestId("so-ngay-ca-nhan")).toHaveText(String(hn.ngay_ca_nhan.so));
  await expect(page.getByTestId("mat-so-kim")).toHaveAttribute("data-goc", String((hn.ngay_ca_nhan.so % 9) * 40));
  // Bốn con số trên dải danh tính và dòng chú thích = đúng số engine trả (web không tính, không rút gọn).
  const bon = lg.cac_vi_tri.filter((v) => ["duong_doi", "su_menh", "linh_hon", "nhan_cach"].includes(v.vi_tri)).map((v) => String(v.gia_tri));
  await expect(page.getByTestId("dai-so").locator("b")).toHaveText(bon);
  await expect(page.getByTestId("mat-so-chu-thich").locator("b")).toHaveText(bon);
  // Chấm trên vòng: mỗi số 1–9 khác số hôm nay một chấm.
  const canCham = [...new Set(lg.cac_vi_tri.map((v) => v.gia_tri).filter((n) => n >= 1 && n <= 9 && n !== hn.ngay_ca_nhan.so))];
  await expect(mat.getByTestId("mat-so-cham")).toHaveCount(canCham.length);
  // Nhịp chưa mở thì chưa dựng; mở rồi thì giữ.
  await expect(page.getByTestId("nhip-tuan")).toHaveCount(0);
  await page.getByTestId("nhip-tab-hom_nay").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("nhip-tab-tuan")).toHaveAttribute("aria-selected", "true");
  await expect(page).toHaveURL(/#tuan-thang$/);
  await expect(page.getByTestId("tuan-cua-toi")).toBeVisible();
  await expect(page.getByTestId("thang-nam")).toBeVisible();
  await expect(page.getByTestId("the-hom-nay")).toBeHidden();
  await page.getByTestId("dai-danh-tinh").click();
  await expect(page).toHaveURL(/#ve-toi$/);
  await expect(page.getByTestId("bay-cach-nhin")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  // Link neo của khối ở nhịp khác (thông báo sáng thứ Hai mở /hom-nay#tuan-nay).
  await page.goto("/hom-nay#tuan-nay");
  await expect(page.getByTestId("nhip-tab-tuan")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("tuan-cua-toi")).toBeVisible();
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? []);
  expect(sk.filter((e) => e.kind === "nhip_doi").map((e) => e.muc)).toEqual(["tuan", "toi"]);   // hai lần người dùng đổi; mở bằng neo không ghi thêm
});

test("HN-GOP (điện thoại 390px): ba nhịp không tràn ngang, tab cao ≥ 44px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  for (const neo of ["", "#tuan-thang", "#ve-toi"]) {
    await page.goto(`/hom-nay${neo}`);
    await expect(page.getByTestId("thanh-nhip")).toBeVisible();
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
  for (const b of await page.getByTestId("thanh-nhip").getByRole("tab").all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test("Mặt số 390px: kim ở cả chín số đều nằm gọn trong mặt số, trang không cuộn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await napHoSo(page);
  await page.goto("/hom-nay");
  const kim = page.getByTestId("mat-so-kim");
  await expect(kim).toHaveCount(1);
  // Số của ngày đang chạy chỉ là một trong chín → đặt tay từng góc (lỗi cũ chỉ lộ vào những ngày kim quay chéo).
  const lech = await kim.evaluate((k) => {
    const mat = k.parentElement!.getBoundingClientRect(), r: { goc: number; ra: number; ngang: number }[] = [];
    for (let i = 0; i < 9; i++) {
      (k as HTMLElement).style.transform = `rotate(${i * 40}deg)`;
      const b = k.getBoundingClientRect(), d = document.documentElement;
      r.push({ goc: i * 40, ra: Math.max(mat.left - b.left, b.right - mat.right, mat.top - b.top, b.bottom - mat.bottom), ngang: d.scrollWidth - d.clientWidth });
    }
    return r;
  });
  expect(lech.filter((x) => x.ra > 3 || x.ngang > 0)).toEqual([]);
});

test("HN-2: chọn ý định + gõ câu → engine trả nhịp, cách làm, câu tự soi; chỉ mã ý định được nhớ/đo", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  const khoi = page.getByTestId("y-dinh");
  await expect(khoi.getByRole("heading", { name: "Hôm nay bạn định làm gì, đang thắc mắc gì?" })).toBeVisible();
  await khoi.getByRole("button", { name: "Việc ở chỗ làm" }).click();
  await khoi.getByLabel("Dự định hôm nay").fill("tối nay đi tập gym với Nguyễn Văn B");
  await khoi.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  const kq = page.getByTestId("y-dinh-ket-qua");
  await expect(kq.locator("li")).toHaveCount(2);
  await expect(kq).toContainText("Tự soi:");
  await expect(page.getByText("Nguyễn Văn B")).toHaveCount(0);
  const luu = await page.evaluate(() => localStorage.getItem("hbt.hom_nay_y_dinh") ?? "");
  expect(luu).not.toContain("gym");
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: { su_kien: string; y_dinh?: string; go_tay?: number }[] }).__hbt_su_kien ?? []);
  expect(sk.some((e) => e.su_kien === "daily_intent_set" && e.y_dinh === "cong_viec,van_dong" && e.go_tay === 1)).toBe(true);
  // Mở lại trong ngày: ý định đã chọn vẫn hiện kết quả
  await page.reload();
  await expect(page.getByTestId("y-dinh-ket-qua").locator("li")).toHaveCount(2);
  // BT-UI: câu hỏi nổi bật + phái Chaldea nằm ở tầng "Đọc thêm" (mục gập, tiêu đề luôn hiện).
  await expect(page.getByTestId("cau-hoi-noi-bat").locator("summary")).toContainText("Câu hỏi nổi bật hôm nay");
  await expect(page.getByTestId("ngay-chaldea")).toContainText("Theo phái Chaldea");
});

test("HN-2: câu khủng hoảng → lời hỗ trợ, không luận ý định", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  await page.getByLabel("Dự định hôm nay").fill("mình không muốn sống nữa");
  await page.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  await expect(page.getByTestId("ho-tro")).toContainText("115");
  await expect(page.getByTestId("y-dinh-ket-qua")).toHaveCount(0);
});

test("HN-4: câu gõ không nhận ra → chỉ đo mã nhóm cố định, không gửi câu", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  await page.getByLabel("Dự định hôm nay").fill("sáng mai đi lễ chùa cùng chị Hoa");
  await page.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  await expect.poll(async () => page.evaluate(() =>
    ((window as unknown as { __hbt_su_kien?: { su_kien: string }[] }).__hbt_su_kien ?? []).filter((e) => e.su_kien === "daily_intent_set").length)).toBeGreaterThan(0);
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? []);
  const e = sk.find((x) => x.su_kien === "daily_intent_set")!;
  expect(e.nhan_ra).toBe(0);
  expect(e.nhom_chua_ho_tro).toBe("le_bai");
  expect(JSON.stringify(sk)).not.toContain("Hoa");
});

test("Q7: hộp đã bấm 'Đúng với mình' 35 ngày trước → Hôm nay hỏi lại hai câu ba mức, gửi phiếu sau (chỉ mã), không hỏi lại lần hai", async ({ page }) => {
  await napHoSo(page);
  // Ngày theo giờ VN (trang đếm ngày theo giờ VN) — tính theo UTC thì sau nửa đêm VN lệch 1 ngày.
  const ngay = new Date(Date.now() + 7 * 3_600_000 - 35 * 86_400_000).toISOString().slice(0, 10);
  await page.addInitScript((g) => localStorage.setItem("hbt.kc_sau.v1", g), JSON.stringify([
    { loai: "doi_song", mau: "ds.phongthuy.tung_phong.luu_y.xa_ngang", phai: "bat_trach_huyen_khong", nhan: "Giường, bàn dưới xà ngang", mo_dun: "phongthuy", ngay, da_hoi: false },
  ]));
  const goi: unknown[] = [];
  await page.route("**/api/kiem-chung/sau", async (route) => { goi.push(route.request().postDataJSON()); await route.fulfill({ json: { ok: true, da_luu: true } }); });
  await page.goto("/hom-nay");
  const h = page.getByTestId("hoi-sau-30");
  await expect(h).toContainText("35 ngày trước");
  await expect(h).toContainText("Giường, bàn dưới xà ngang");
  await h.getByRole("radio", { name: "Làm một phần" }).click();
  await h.getByRole("button", { name: "Dễ chịu hơn" }).click();
  await expect(h).toContainText("Cảm ơn bạn");
  expect(goi).toEqual([{ loai: "doi_song", mau: "ds.phongthuy.tung_phong.luu_y.xa_ngang", phai: "bat_trach_huyen_khong", da_lam: "mot_phan", thay_khac: "tot_hon", sau_ngay: 35 }]);
  await page.reload();
  await expect(page.getByTestId("hoi-sau-30")).toHaveCount(0);
});

test("KD-2c (P8) Quẻ ngày của riêng bạn: hai số tự chọn → quẻ Mai Hoa theo số khớp engine, nhớ trên máy theo ngày, link đọc kỹ điền sẵn hai số", async ({ page, request }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  await page.getByTestId("que-ngay").locator("summary").click();   // BT-UI: quẻ nằm trong mục gập "Đọc thêm"
  const q = page.getByTestId("que-rieng");
  await expect(q).toContainText("Quẻ ngày của riêng bạn");
  await q.getByLabel("Số thứ nhất của bạn").fill("7");
  await q.getByLabel("Số thứ hai của bạn").fill("12");
  const gioVN = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 19);
  await q.getByTestId("que-rieng-khoi").click();
  const kq = q.getByTestId("que-rieng-kq");
  await expect(kq).toBeVisible();
  const api = await (await request.post("/api/kinhdich/que-rieng", { data: { so: [7, 12], thoi_diem: gioVN } })).json();
  await expect(q.getByTestId("que-rieng-ten")).toHaveText(api.ten);
  await expect(kq).toContainText(`số 7 và 12, giờ ${api.dau_vao.chi_gio}`);
  await expect(q.getByTestId("que-rieng-doc-ky")).toHaveAttribute("href", "/kinh-dich?cach=mai_hoa_so&so=7,12");
  // nhớ trên máy: tải lại vẫn còn, không khởi lại
  await page.reload();
  await expect(page.getByTestId("que-rieng-ten")).toHaveText(api.ten);
  const luu = await page.evaluate(() => localStorage.getItem("hbt.que_rieng.v1") ?? "");
  expect(luu).toContain('"so":[7,12]');
  // API từ chối số 0 / thiếu số
  expect((await request.post("/api/kinhdich/que-rieng", { data: { so: [0, 12] } })).status()).toBe(422);
  expect((await request.post("/api/kinhdich/que-rieng", { data: { so: [7] } })).status()).toBe(422);
});

test("DC-MB: có hồ sơ cửa hàng trên máy → thẻ 'Tháng này cửa hàng của bạn' (không rõ năm xây thì không gửi năm), thẻ nhà không đổi", async ({ page }) => {
  await napHoSo(page);
  await page.addInitScript((v) => localStorage.setItem("hbt.mat_bang.v1", v),
    JSON.stringify({ v: 1, loai_hinh: "cua_hang", do_huong: 180, cach_nam: "khong_ro" }));
  const yc = page.waitForRequest((r) => r.url().includes("/api/phongthuy/thang-nay") && r.method() === "POST");
  await page.goto("/hom-nay#tuan-thang");
  const body = (await yc).postDataJSON() as Record<string, unknown>;
  expect(body).toEqual({ huong_do: 180 });
  const the = page.getByTestId("thang-nay-cua-hang");
  await expect(the).toBeVisible({ timeout: 15000 });
  await expect(the).toContainText("Tháng này cửa hàng của bạn");
  await expect(the).toContainText("phía cửa Nam");
  await expect(the.getByRole("link", { name: /Mặt bằng/ })).toHaveAttribute("href", "/quan-ly-nhan-su");
  // Chưa có hồ sơ nhà → thẻ nhà vẫn là lời mời đo hướng như cũ
  await expect(page.getByTestId("thang-nay-nha-trong")).toBeVisible();
  const sk = await page.evaluate(() => (window as unknown as { __hbt_su_kien?: Record<string, unknown>[] }).__hbt_su_kien ?? []);
  expect(sk.filter((e) => e.su_kien === "chart_interacted" && e.kind === "cua_hang_thang_nay")).toHaveLength(1);
});

test("DC-MB: hồ sơ cửa hàng biết năm xây → gửi năm xây", async ({ page }) => {
  await napHoSo(page);
  await page.addInitScript((v) => localStorage.setItem("hbt.mat_bang.v1", v),
    JSON.stringify({ v: 1, loai_hinh: "cua_hang", do_huong: 90, cach_nam: "khoang", nam_xay: 2010 }));
  const yc = page.waitForRequest((r) => r.url().includes("/api/phongthuy/thang-nay") && r.method() === "POST");
  await page.goto("/hom-nay#tuan-thang");
  expect((await yc).postDataJSON()).toEqual({ huong_do: 90, nam_xay: 2010 });
  await expect(page.getByTestId("thang-nay-cua-hang")).toBeVisible({ timeout: 15000 });
});

test("CN-BV: hồ sơ cửa hàng + gần Lập xuân → thẻ 'khu giữ yên sắp đổi chỗ' (chỉ gửi hướng cửa)", async ({ page }) => {
  await napHoSo(page);
  await page.addInitScript((v) => localStorage.setItem("hbt.mat_bang.v1", v),
    JSON.stringify({ v: 1, loai_hinh: "cua_hang", do_huong: 0, cach_nam: "khong_ro" }));
  await page.route("**/api/doanh-chu/khu-giu-yen", async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>;
    expect(body).toEqual({ do_huong: 0 });                             // chỉ hướng cửa, không ngày sinh
    // giả "hôm nay" là 20/1/2027 (còn 15 ngày tới Lập xuân 4/2/2027) để thẻ hiện
    const r = await route.fetch({ postData: JSON.stringify({ ...body, ngay_xem: "2027-01-20" }) });
    await route.fulfill({ response: r });
  });
  await page.goto("/hom-nay");
  const the = page.getByTestId("khu-giu-yen-sap-doi");
  await expect(the).toContainText("Còn 15 ngày", { timeout: 20_000 });
  await expect(the).toContainText("Phía cửa Bắc nằm trong khu giữ yên năm 2027");
});


// HN-NL — khối "Hôm nay nên làm, nên cân nhắc": web chỉ vẽ danh sách engine trả (nhịp ý định × ngày cá nhân + việc lịch).
test("HN-NL: khối nên làm / nên cân nhắc khớp engine, ba dòng hiện sẵn, phần còn lại gập", async ({ page }) => {
  await napHoSo(page);
  const cho = page.waitForResponse((r) => r.url().includes("/api/thanso/hom-nay") && r.request().method() === "POST" && r.ok());
  await page.goto("/hom-nay");
  const the = await (await cho).json();
  const nl = the.nen_lam as { nen: { ten: string; loi: string; nhan_nguon: string }[]; can_nhac: { ten: string }[]; luu_y: string };
  expect(nl.nen.length + nl.can_nhac.length).toBeGreaterThan(0);
  const khoi = page.getByTestId("nen-lam");
  await expect(khoi.getByRole("heading", { name: "Hôm nay nên làm, nên cân nhắc" })).toBeVisible();
  for (const [loai, ds] of [["nen", nl.nen], ["can_nhac", nl.can_nhac]] as const) {
    if (!ds.length) continue;
    const cot = page.getByTestId(`nen-lam-${loai}`);
    await expect(cot.getByTestId("nen-lam-dong").first()).toContainText(ds[0]!.ten);
    await expect(cot.locator("> ul").getByTestId("nen-lam-dong")).toHaveCount(Math.min(3, ds.length));
    if (ds.length > 3) {
      await expect(cot.getByTestId("nen-lam-dong").nth(3)).toBeHidden();
      await cot.getByTestId(`nen-lam-them-${loai}`).click();
      await expect(cot.getByTestId("nen-lam-dong")).toHaveCount(ds.length);
      await expect(cot.getByTestId("nen-lam-dong").nth(3)).toBeVisible();
    }
  }
  await expect(khoi).toContainText(nl.nen[0]?.loi ?? nl.can_nhac[0]!.ten);
  await expect(khoi).toContainText(nl.luu_y);
  // 390px: không tràn ngang.
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

// HN-HOI — ô "đang thắc mắc gì": câu hỏi gõ ở ô Hôm nay → engine trả lối tới nơi có lời giải; web chỉ vẽ.
test("HN-HOI: gõ một câu hỏi → khối lối giải; lối 'Hỏi một quyết định' điền sẵn câu, không qua URL; câu khủng hoảng không có lối", async ({ page }) => {
  await napHoSo(page);
  await page.goto("/hom-nay");
  const cau = "Tôi có nên đổi việc không?";
  await page.getByLabel("Dự định hôm nay").fill(cau);
  const cho = page.waitForResponse((r) => r.url().includes("/api/thanso/hom-nay") && r.request().method() === "POST" && r.ok());
  await page.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  const the = await (await cho).json();
  expect(JSON.stringify(the)).not.toContain(cau);                     // engine không trả lại câu gõ
  const lg = page.getByTestId("loi-giai");
  await expect(lg).toBeVisible();
  await expect(lg).toHaveAttribute("data-ma", "cong_viec");
  const loi = lg.getByTestId("loi-giai-loi");
  await expect(loi).toHaveCount(the.loi_giai.loi.length);
  const dau = loi.first();
  await expect(dau).toHaveAttribute("data-mo-dun", "co_van");
  for (const a of await loi.all()) expect(await a.getAttribute("href")).toMatch(/^\/[^?]*$|^\/[a-z-]+\?[a-z_]+=[a-z_]+$/);   // câu không lên URL

  await page.getByLabel("Dự định hôm nay").fill("mình không muốn sống nữa");
  await page.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  await expect(page.getByTestId("ho-tro")).toBeVisible();
  await expect(page.getByTestId("loi-giai")).toHaveCount(0);

  // Lối "Hỏi một quyết định": câu đi qua bộ nhớ phiên, trang Cố vấn điền sẵn (không tự gửi), URL không mang câu.
  await page.getByLabel("Dự định hôm nay").fill(cau);
  await page.getByRole("button", { name: "Xem nhịp hôm nay" }).click();
  await page.getByTestId("loi-giai").getByTestId("loi-giai-loi").first().click();
  await expect(page).toHaveURL(/\/co-van$/);
  await expect(page.getByTestId("co-van-o-cau-hoi")).toHaveValue(cau);
});

// MENU-HN (2026-12-24): mục cha "Bản thân" trỏ thẳng /hom-nay; ba menu con đầu mở đúng ba nhịp của trang — kể cả khi
// đang đứng ở chính trang này (link của Next không phát hashchange) và khi đi từ trang khác.
test("MENU-HN: menu Bản thân trỏ thẳng /hom-nay; 'Tuần & tháng này', 'Về tôi' mở đúng nhịp tại chỗ và từ trang khác", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await napHoSo(page);
  await page.goto("/hom-nay");
  await expect(page.getByTestId("the-hom-nay")).toBeVisible({ timeout: 30_000 });
  const menu = page.getByTestId("menu-dau-trang");
  const cha = menu.getByRole("link", { name: "Bản thân", exact: true });
  await expect(cha).toHaveAttribute("href", "/hom-nay");
  await expect(cha).toHaveAttribute("aria-current", "page");
  const mo = async (ten: RegExp) => { await cha.hover(); await menu.getByRole("link", { name: ten }).click(); };
  await mo(/Về tôi/);
  await expect(page).toHaveURL(/\/hom-nay#ve-toi$/);
  await expect(page.getByTestId("the-danh-tinh")).toBeVisible({ timeout: 20_000 });
  await mo(/Tuần & tháng này/);
  await expect(page).toHaveURL(/\/hom-nay#tuan-thang$/);
  await expect(page.locator("#tuan-nay")).toBeVisible({ timeout: 20_000 });
  await mo(/Hôm nay của bạn/);
  await expect(page.getByTestId("the-hom-nay")).toBeVisible();
  await page.goto("/gia-dinh");
  await expect(cha).toHaveAttribute("aria-current", "page");   // Nhà Tôi vẫn thuộc "Bản thân"
  await mo(/Về tôi/);
  await expect(page).toHaveURL(/\/hom-nay#ve-toi$/);
  await expect(page.getByTestId("the-danh-tinh")).toBeVisible({ timeout: 20_000 });
  expect(await page.locator('a[href="/ban-than"]').count()).toBe(0);
});

// SAO-2 — cửa Sao phía trình duyệt: bản xem trước Luận giải toàn bộ (chương khoá + lời mời), mở khoá cần đăng nhập /
// nạp nhanh, hỏi đáp vượt lượt miễn phí → hộp đồng ý trừ Sao rồi gửi lại kèm x-dong-y-sao. Máy chủ được giả lập bằng
// page.route (e2e không có Supabase); quy tắc máy chủ kiểm ở supabase/kiem_thu/thu_sao_2.sql + test thuần bên dưới.
import { test, expect, type Page } from "@playwright/test";
import { napHoSo, hoi } from "./_hoso";
import { catXemTruoc } from "../lib/sao-xem-truoc";
import { ghiLuot } from "../lib/hoi-mang";

const MOI = (cau: string) => ({ diem_nhan: "Trong lá số của bạn, Thiên Đồng ở cung Phu Thê (Đắc)", cau_hoi: cau, so_doan: 4, phut_doc: 2 });
const XEM_TRUOC = {
  mo_dun: "tuvi", ket: "Kết.", trang_thai: "nhap_ai", dien_dat: "mau", so_khoa: 2,
  chuong: [
    { ma: "tong_quan", tieu_de: "Tổng quan bản mệnh", doan: ["Đoạn mở miễn phí."] },
    { ma: "tinh_cam", tieu_de: "Tình cảm, hôn nhân", khoa: true, moi_xem: MOI("Bạn thật sự tìm gì ở người bạn đời?") },
    { ma: "van_han", tieu_de: "Vận hạn hiện tại", khoa: true, moi_xem: MOI("Mười năm này xoay quanh chủ đề gì?") },
  ],
  phi: { sao: 10, ly_do: "xem_truoc", khoa: true, dang_nhap: false, so_du: null, thuong_chao_mung: 10 },
};
const DAY_DU = { ...XEM_TRUOC, so_khoa: 0, phi: { sao: 10, ly_do: "da_tru_sao", so_du: 20 }, chuong: [
  { ma: "tong_quan", tieu_de: "Tổng quan bản mệnh", doan: ["Đoạn mở miễn phí."] },
  { ma: "tinh_cam", tieu_de: "Tình cảm, hôn nhân", doan: ["Nội dung chương tình cảm đã mở."] },
  { ma: "van_han", tieu_de: "Vận hạn hiện tại", doan: ["Nội dung vận hạn đã mở."] },
] };

async function giaLapLuanGiai(page: Page, moKhoa: (route: Parameters<Parameters<Page["route"]>[1]>[0]) => Promise<void>) {
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: true, gia: 10 } }));
  await page.route("**/api/tuvi/luan-giai", (r) => r.request().headers()["x-mo-khoa"] === "1" ? moKhoa(r) : r.fulfill({ json: XEM_TRUOC }));
  await napHoSo(page);
  await page.goto("/tu-vi");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });   // CRO-2: Tử vi tự mở chương 1 (không còn nút)
}

test("thuần: cắt bản xem trước bỏ hẳn đoạn văn chương khoá; dòng lượt hỏi", () => {
  const bc = { mo_dun: "tuvi", chuong: [
    { ma: "a", tieu_de: "A", doan: ["mở"] },
    { ma: "b", tieu_de: "B", doan: ["BÍ MẬT"], van_ai: "BÍ MẬT AI", moi_xem: MOI("Hỏi?") },
  ] };
  const x = catXemTruoc(bc, 1);
  expect(x.so_khoa).toBe(1);
  expect(JSON.stringify(x)).not.toContain("BÍ MẬT");
  expect(x.chuong[1]).toEqual({ ma: "b", tieu_de: "B", khoa: true, moi_xem: MOI("Hỏi?") });
  expect(catXemTruoc(bc, 0).so_khoa).toBe(2);
  expect(catXemTruoc(bc, 9).so_khoa).toBe(0);
  // LG-ĐS: trường ngoài `chuong` (cot_loi, thoi_gian_bieu) không lộ nội dung chương đang khoá.
  const ds = { mo_dun: "tuvi", chuong: [
    { ma: "tong_quan", tieu_de: "Con người bạn", doan: ["mở"] },
    { ma: "cuoc_doi", tieu_de: "Các giai đoạn", doan: ["BÍ MẬT GIAI ĐOẠN"] },
    { ma: "tinh_cam", tieu_de: "Tình cảm", doan: ["BÍ MẬT TÌNH CẢM"] },
  ], cot_loi: [
    { tieu_de: "Hộp mở", noi_dung: "từ chương mở", tu_chuong: "tong_quan" },
    { tieu_de: "Hộp khoá", noi_dung: "BÍ MẬT HỘP", tu_chuong: "tinh_cam" },
    { tieu_de: "Hộp không rõ chương", noi_dung: "BÍ MẬT KHÔNG NGUỒN" },
  ], thoi_gian_bieu: [{ tu_tuoi: 6, mot_cau: "BÍ MẬT DÒNG THỜI GIAN" }] };
  const xt = catXemTruoc(ds, 1);
  expect(JSON.stringify(xt)).not.toContain("BÍ MẬT");
  expect((xt as { cot_loi?: unknown[] }).cot_loi).toHaveLength(1);
  expect("thoi_gian_bieu" in xt).toBe(false);
  const xt2 = catXemTruoc(ds, 2) as { cot_loi?: unknown[]; thoi_gian_bieu?: unknown[] };
  expect(xt2.thoi_gian_bieu).toHaveLength(1);
  expect(JSON.stringify(xt2)).not.toContain("BÍ MẬT HỘP");
  expect(catXemTruoc(ds, 3)).toMatchObject({ so_khoa: 0, cot_loi: ds.cot_loi, thoi_gian_bieu: ds.thoi_gian_bieu });
  expect(ghiLuot({ con_lai: 5, tran: 10, tai_khoan: true })).toBeUndefined();
  expect(ghiLuot({ con_lai: 2, tran: 10, tai_khoan: true })).toBe("Còn 2 câu miễn phí hôm nay.");
  expect(ghiLuot({ con_lai: 0, tran: 3, tai_khoan: false })).toContain("Đăng nhập để hỏi thêm");
  expect(ghiLuot({ sao_da_tru: 1, so_du: 4 })).toBe("Đã dùng 1 Sao cho câu này · ví còn 4 Sao.");
});

test("xem trước: chương đầu đọc được, chương sau khoá kèm điểm nhấn + câu hỏi; mở khoá khi chưa đăng nhập → mời đăng nhập", async ({ page }) => {
  await giaLapLuanGiai(page, (r) => r.fulfill({ status: 402, json: { error: "Đăng nhập để mở toàn bộ báo cáo (10 Sao).", can: "dang_nhap", gia: 10, thuong: 10 } }));
  const bc = page.getByTestId("luan-giai-toan-bo");
  await expect(bc).toContainText("Đoạn mở miễn phí.");
  const khoa = page.getByTestId("lg-phan-khoa");
  await expect(khoa).toContainText("Đã đọc 1/3 chương");
  await expect(page.getByTestId("lg-chuong-khoa")).toHaveCount(2);
  await expect(khoa).toContainText("Bạn thật sự tìm gì ở người bạn đời?");
  await expect(khoa).toContainText("Đọc tiếp 2 chương còn lại");
  await expect(page.getByTestId("lg-goi-y")).toHaveText("Đăng nhập nhận 10 Sao — đủ mở ngay báo cáo này.");
  // Bấm "Mở toàn bộ" khi chưa đăng nhập → đi THẲNG tới trang đăng nhập (không qua hộp thoại), kèm quà chào mừng.
  await page.getByTestId("lg-mo-khoa").click();
  await expect(page).toHaveURL(/\/dang-nhap\?tiep=%2Ftu-vi&tu=bao_cao&qua=10$/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Báo cáo chờ mở lưu ở localStorage (sống qua tab mới), gắn route + lá số, có hạn.
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem("lg:cho-mo")))!)).toMatchObject({ d: "/api/tuvi/luan-giai" });
  // Bỏ dở đăng nhập, quay lại → lượt tự mở hiện HỘP (không chuyển trang lần nữa — không vòng lặp).
  await page.goBack();
  const hop = page.getByTestId("hop-thoai-sao");
  await expect(hop).toHaveAttribute("data-can", "dang_nhap");
  await expect(page).toHaveURL(/\/tu-vi$/);
  await expect(hop.getByTestId("sao-dang-nhap")).toHaveAttribute("href", "/dang-nhap?tiep=%2Ftu-vi");
  // Bấm đóng ("để sau") → bỏ chờ, không tự bật lại khi quay về.
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => localStorage.getItem("lg:cho-mo"))).toBeNull();
});

test("mở khoá thiếu Sao → nạp nhanh ngay trong hộp, gợi ý gói nhỏ nhất đủ dùng", async ({ page }) => {
  await page.route("**/api/thanh-toan/goi", (r) => r.fulfill({ json: { cong: "pay2s", goi: [
    { ma: "thu", ten: "Thử", gia_vnd: 29000, sao: 30, nhan: null, mo_ta: "Đủ 3 lần" },
    { ma: "pho_bien", ten: "Phổ biến", gia_vnd: 99000, sao: 110, nhan: "Phổ biến", mo_ta: null },
  ] } }));
  await giaLapLuanGiai(page, (r) => r.fulfill({ status: 402, json: { error: "Cần 10 Sao, ví bạn còn 3 Sao.", can: "nap", gia: 10, so_du: 3 } }));
  await page.getByTestId("lg-mo-khoa").click();
  const hop = page.getByTestId("hop-thoai-sao");
  await expect(hop).toHaveAttribute("data-can", "nap");
  await expect(hop.getByTestId("nap-nhanh-nut")).toHaveText(/Quét QR nạp 30 Sao · 29\.000/);
});

test("mở khoá đủ Sao → báo cáo đầy đủ, hết phần khoá", async ({ page }) => {
  await giaLapLuanGiai(page, (r) => r.fulfill({ json: DAY_DU }));
  await page.getByTestId("lg-mo-khoa").click();
  const bc = page.getByTestId("luan-giai-toan-bo");
  await expect(bc).toContainText("Nội dung chương tình cảm đã mở.");
  await expect(page.getByTestId("lg-phan-khoa")).toHaveCount(0);
});

test("hỏi đáp hết lượt miễn phí: hộp đồng ý 1 Sao → gửi lại kèm x-dong-y-sao, hiện Sao đã dùng", async ({ page }) => {
  let dongY = "";
  await page.route("**/api/tuvi/hoi", (r) => {
    if (r.request().headers()["x-dong-y-sao"] !== "1") {
      return r.fulfill({ status: 402, json: { error: "Hết 10 câu miễn phí hôm nay. Hỏi tiếp: 1 Sao mỗi câu.", can: "xac_nhan_sao", gia: 1, so_du: 5, tran: 10 } });
    }
    dongY = "1";
    return r.fulfill({ json: { cau_tra_loi: "Câu trả lời sau khi dùng Sao.", che_do: "template", luot: { sao_da_tru: 1, so_du: 4 } } });
  });
  await napHoSo(page);
  await page.goto("/tu-vi");
  const traLoi = hoi(page, "Cung Mệnh của tôi nói gì?");
  const hop = page.getByTestId("hop-thoai-sao");
  await expect(hop).toHaveAttribute("data-can", "xac_nhan_sao");
  await expect(hop).toContainText("ví còn 5 Sao");
  await hop.getByTestId("sao-dong-y").click();
  await expect(await traLoi).toContainText("Câu trả lời sau khi dùng Sao.");
  expect(dongY).toBe("1");
  await expect(page.getByTestId("ghi-luot").last()).toContainText("Đã dùng 1 Sao cho câu này · ví còn 4 Sao.");
});

test("hỏi đáp: khách hết lượt → mời đăng nhập, khung chat báo lỗi nhẹ", async ({ page }) => {
  await page.route("**/api/tuvi/hoi", (r) => r.fulfill({ status: 402, json: { error: "Bạn đã dùng hết 3 câu hỏi miễn phí hôm nay.", can: "dang_nhap", tran: 3, thuong: 10 } }));
  await napHoSo(page);
  await page.goto("/tu-vi");
  void hoi(page, "Cung Mệnh của tôi nói gì?");
  const hop = page.getByTestId("hop-thoai-sao");
  await expect(hop).toHaveAttribute("data-can", "dang_nhap");
  await expect(hop).toContainText("Hết câu hỏi miễn phí hôm nay");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Bạn đã dùng hết 3 câu hỏi miễn phí hôm nay.").last()).toBeVisible();
});

test("AUDIT-W2 (Bát tự SAO-2): xem trước khoá chương Năng lượng, mở khoá bằng Sao trả đủ nội dung", async ({ page }) => {
  const BT_XEM_TRUOC = {
    mo_dun: "battu", ket: "Kết.", trang_thai: "nhap_ai", dien_dat: "mau", so_khoa: 1,
    chuong: [
      { ma: "tong_quan", tieu_de: "Tổng quan Bát tự", doan: ["Đoạn mở miễn phí Bát tự."] },
      { ma: "ngu_hanh", tieu_de: "Năng lượng ngũ hành", khoa: true, moi_xem: MOI("Ngũ hành của bạn thiên về chiều nào?") },
    ],
    phi: { sao: 10, ly_do: "xem_truoc", khoa: true, dang_nhap: true, so_du: 25, thuong_chao_mung: 10 },
  };
  const BT_DAY_DU = {
    ...BT_XEM_TRUOC, so_khoa: 0, phi: { sao: 10, ly_do: "da_tru_sao", so_du: 15 },
    chuong: [
      { ma: "tong_quan", tieu_de: "Tổng quan Bát tự", doan: ["Đoạn mở miễn phí Bát tự."] },
      { ma: "ngu_hanh", tieu_de: "Năng lượng ngũ hành", doan: ["Nội dung chương Năng lượng Bát tự đã mở."] },
    ],
  };
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: true, gia: 10 } }));
  await page.route("**/api/battu/luan-giai", (r) =>
    r.request().headers()["x-mo-khoa"] === "1" ? r.fulfill({ json: BT_DAY_DU }) : r.fulfill({ json: BT_XEM_TRUOC }),
  );
  await napHoSo(page);
  await page.goto("/bat-tu");
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Đoạn mở miễn phí Bát tự.")).toBeVisible();
  await expect(page.getByTestId("lg-phan-khoa")).toContainText("Ngũ hành của bạn thiên về chiều nào?");
  await page.getByTestId("lg-mo-khoa").first().click();
  await expect(page.getByText("Nội dung chương Năng lượng Bát tự đã mở.")).toBeVisible();
  await expect(page.getByTestId("lg-phan-khoa")).toHaveCount(0);
});

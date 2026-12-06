// Kiểm thử toàn diện cho tái thiết kế UX & CRO trên /tu-vi và /bat-tu:
//  1. Sửa lỗi P0 nhảy lùi năm 2019 khi bấm vào Đại hạn đang chứa năm hiện tại (lá số 02/12/1988 23:00).
//  2. Nhãn trạng thái thời gian Đại hạn (Đã qua · Kiểm chứng / Đang chạy / Sắp tới) + nút nhảy sang cung Đại hạn đang chạy.
//  3. Khối Gương soi + 2 biểu đồ SVG đầu trang /tu-vi & thứ tự ưu tiên Luận giải nằm TRƯỚC Thiên Bàn chi tiết.
//  4. Khối Trục Bây Giờ + Dụng thần song song + 12 lưu nguyệt SVG trên /bat-tu & Upsell Hội viên Năm (/hoi-vien).
//  5. Không tràn ngang ở 360px & sạch dấu tiếng Việt trên /en/zi-wei-dou-shu và /en/bazi.
import { test, expect } from "@playwright/test";
import { HO_SO_MAU, napHoSo } from "./_hoso";

const VIET_RX = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

const namNayVN = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric" }).format(new Date()));

test("Tử vi: bấm đại hạn đang chứa năm nay giữ nguyên năm hiện tại (không nhảy lùi về 2019) + nhãn trạng thái đại hạn", async ({ page }) => {
  const namNay = namNayVN();
  await napHoSo(page, {
    ...HO_SO_MAU,
    ho_ten: "Nguyen Duc Luan",
    ngay: 2,
    thang: 12,
    nam: 1988,
    gio: "23:00",
    gioi_tinh: "nam",
  });
  await page.goto("/tu-vi");

  // 1. Gương soi & 2 biểu đồ SVG hiện ngay đầu trang
  await expect(page.getByTestId("guong-soi-tuvi")).toBeVisible();
  await expect(page.getByTestId("bieu-do-nhip-12-thang")).toBeVisible();
  await expect(page.getByTestId("bieu-do-radar-6-mang")).toBeVisible();
  await expect(page.getByTestId("luan-giai-toan-bo")).toBeVisible({ timeout: 60_000 });

  // 2. Thứ tự kinh doanh: Luận giải 13 chương nằm TRÊN Thiên Bàn chi tiết
  const yLuanGiai = await page.locator("#luan-giai").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const yLaSo = await page.locator("#la-so-chuyen-sau").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(yLuanGiai).toBeLessThan(yLaSo);

  // 3. Mặc định chọn cung Mệnh → đại hạn 2–11t có nhãn "Đã qua · Kiểm chứng" và nút sang cung đại hạn đang chạy
  await expect(page.getByTestId("ct-trang-thai-dai-han")).toHaveAttribute("data-trang-thai", "da_qua");
  await expect(page.getByTestId("ct-nhac-dai-han-qua")).toContainText("đã qua");
  await page.getByTestId("ct-xem-dai-han-dang-chay").click();
  await expect(page.locator("#ten-cung-chon")).toContainText("Điền Trạch");
  await expect(page.getByTestId("ct-trang-thai-dai-han")).toHaveAttribute("data-trang-thai", "dang_chay");

  // 4. Bấm ô đại hạn đang chứa năm nay trên dải 12 giai đoạn → giữ năm hiện tại, không lùi về 2019
  const dai = page.getByTestId("dai-han-nhay");
  const dangChayBtn = dai.locator("[aria-current='true']");
  await dangChayBtn.click();
  await expect(page.getByRole("group", { name: "Năm xem hạn" })).toContainText(String(namNay));
  await expect(page.locator("#tieu-de-luu-nguyet")).not.toContainText("Lưu nguyệt năm Kỷ Hợi");

  // 5. Đổi năm nhanh ngay trên thẻ Gương soi đầu trang → đồng bộ cùng một state namXem với thanh điều khiển và Lưu nguyệt
  await page.getByTestId("guong-soi-tuvi").getByRole("button", { name: "Tiến một chu kỳ năm" }).click();
  await expect(page.getByRole("group", { name: "Năm xem hạn" })).toContainText(String(namNay + 1));

  // 6. Khối CuoiBaiDoc nằm dưới khối Hỏi đáp ở cuối trang (không kẹt giữa trang)
  const chatY = (await page.locator("#hoi-tu-vi").boundingBox())!.y;
  const cuoiY = (await page.getByTestId("doc-xong-tuvi").boundingBox())!.y;
  expect(cuoiY).toBeGreaterThan(chatY);
});

test("Bát tự: Trục Bây Giờ, Dụng thần song song, 12 lưu nguyệt SVG & Upsell Hội viên Năm khi khoá Sao", async ({ page }) => {
  await napHoSo(page);
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: true, gia: 69 } }));
  await page.route("**/api/battu/luan-giai", (r) => r.fulfill({
    json: {
      mo_dun: "battu",
      ket: "Kết.",
      trang_thai: "xem_truoc",
      so_khoa: 2,
      phi: { sao: 69, ly_do: "xem_truoc", khoa: true, dang_nhap: false, thuong_chao_mung: 10 },
      chuong: [
        { ma: "tong_quan", tieu_de: "Con người bạn", doan: ["Đoạn mở đầu miễn phí."] },
        { ma: "su_nghiep", tieu_de: "Sự nghiệp", khoa: true, moi_xem: { phut_doc: 3, cau_hoi: "Hợp nghề nào?", cau_tra_loi: [] } },
        { ma: "tien_bac", tieu_de: "Tiền bạc", khoa: true, moi_xem: { phut_doc: 3, cau_hoi: "Giữ tiền thế nào?", cau_tra_loi: [] } },
      ],
    },
  }));

  await page.goto("/bat-tu");
  await expect(page.getByTestId("bat-tu-loi-thuong")).toBeVisible();
  await expect(page.getByTestId("truc-bay-gio-battu")).toBeVisible();
  await expect(page.getByTestId("battu-dung-than-kep")).toBeVisible();
  await expect(page.getByTestId("bieu-do-luu-nguyet-battu")).toBeVisible();
  await expect(page.getByTestId("lg-mo-khoa")).toContainText("69 Sao");
  await expect(page.getByTestId("lg-upsell-hoi-vien")).toHaveAttribute("href", "/hoi-vien");

  // Thứ tự ưu tiên: Luận giải nằm TRƯỚC bảng tứ trụ chuyên sâu; CuoiBaiDoc nằm SAU khối Hỏi đáp ở cuối trang
  const yLg = await page.locator("#luan-giai").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const yBang = await page.locator("#bang-tu-tru-chuyen-sau").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const yHoi = await page.locator("#hoi-bat-tu").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const yCuoi = await page.getByTestId("doc-xong-battu").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(yLg).toBeLessThan(yBang);
  expect(yCuoi).toBeGreaterThan(yHoi);
});

test("360px/390px không tràn ngang & trang tiếng Anh /en/zi-wei-dou-shu + /en/bazi sạch chữ Việt", async ({ page }) => {
  await napHoSo(page, { ...HO_SO_MAU, ho_ten: "Alex Nguyen" });

  for (const [duong, rong] of [["/tu-vi", 360], ["/bat-tu", 360], ["/en/zi-wei-dou-shu", 360], ["/en/bazi", 390]] as const) {
    await page.setViewportSize({ width: rong, height: 800 });
    await page.goto(duong);
    await expect(page.locator("main h1")).toBeVisible();
    if (duong.includes("zi-wei") || duong === "/tu-vi") {
      const gs = page.getByTestId("guong-soi-tuvi");
      await expect(gs).toBeVisible({ timeout: 30_000 });
      expect((await gs.boundingBox())!.width, `${duong} guong-soi`).toBeLessThanOrEqual(rong);
    } else {
      const tb = page.getByTestId("truc-bay-gio-battu");
      await expect(tb).toBeVisible({ timeout: 30_000 });
      expect((await tb.boundingBox())!.width, `${duong} truc-bay-gio`).toBeLessThanOrEqual(rong);
    }
    const tran = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(tran, `${duong} tràn ngang ${tran}px ở ${rong}px`).toBeLessThanOrEqual(0);

    if (duong.startsWith("/en/")) {
      const chu = await page.locator("main").innerText();
      const dongLoi = chu.split("\n").filter((l) => VIET_RX.test(l));
      expect(dongLoi, `${duong} còn chữ Việt: ${dongLoi.join(" | ")}`).toEqual([]);
    }
  }
});

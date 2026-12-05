// NL-1 (CLAUDE.md, docs/KE-HOACH-NOI-LUAN-GIAI-DONG-BO.md) — pilot Bát tự: khối "Mảng mạnh nhất · Mảng cần để tâm nhất" ở
// chương 1 (bấm → mở đúng chương), câu tóm tắt chương có phiếu "Đúng với mình" riêng (mã `ds.bt.<chương>.tom.<hop|kb>.<mức>`).
// Báo cáo = fixture sinh từ engine thật (luan-giai-bat-tu.json) + hai trường NL-1 gắn tay theo đúng hình dạng engine trả.
import { test, expect, type Request } from "@playwright/test";
import { napHoSo } from "./_hoso";
import FX from "./fixtures/luan-giai-bat-tu.json";

const TOM = "Đây là mảng thuận của bạn: dám nhận việc khó, việc gấp. Chỉ cần giữ một điều: áp lực trách nhiệm dễ quá sức.";
const BC = {
  ...FX.bao_cao,
  chuong: FX.bao_cao.chuong.map((c) => {
    if (c.ma === "tong_quan") {
      return { ...c, tuong_phan: {
        manh: { ma: "su_nghiep", ten: "Công việc & sự nghiệp", muc: "thuan", nhan_muc: "Thuận lợi", diem: "Dám nhận việc khó, việc gấp." },
        can_tam: { ma: "gia_dinh", ten: "Gia đình: cha mẹ, anh em, con cái", muc: "can_chu_dong", nhan_muc: "Cần lưu ý", diem: "Sớm phải tự lo." },
        nhan_manh: "Mảng mạnh nhất", nhan_tam: "Mảng cần để tâm nhất" } };
    }
    if (c.ma === "su_nghiep") {
      return { ...c, tom_tat: TOM, doan: [TOM, ...c.doan.slice(1)], tom_kc: { ma_mau: "ds.bt.su_nghiep.tom.hop.thuan", phai: "tu_binh" } };
    }
    return c;
  }),
};

test("NL-1: tương phản ở chương 1 mở đúng chương; câu tóm tắt có phiếu riêng", async ({ page }) => {
  const kiemChung: Request[] = [];
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: false, gia: 10 } }));
  await page.route("**/api/battu/luan-giai", (r) => r.fulfill({ json: BC }));
  await page.route("**/api/kiem-chung/ty-le**", (r) => r.fulfill({ json: FX.ty_le }));
  await page.route("**/api/kiem-chung", (r) => { kiemChung.push(r.request()); return r.fulfill({ json: { ok: false, ly_do: "chua_bat" } }); });
  await page.route("**/api/luan-giai/tuy-chon", (r) => r.fulfill({ json: { tu_luu_luan_giai: false } }));
  await napHoSo(page);
  await page.goto("/bat-tu");
  const tq = page.getByTestId("lg-chuong-tong_quan");
  await expect(tq.getByTestId("tuong-phan")).toBeVisible();
  await expect(tq.getByTestId("tuong-phan-manh")).toContainText("Mảng mạnh nhất");
  await expect(tq.getByTestId("tuong-phan-manh")).toContainText("Dám nhận việc khó");
  await expect(tq.getByTestId("tuong-phan-tam")).toContainText("Sớm phải tự lo.");

  // Bấm "mạnh nhất" → chương Công việc mở, câu tóm tắt dựng từ hộp hiện một lần (không lặp ở thân bài).
  await tq.getByTestId("tuong-phan-manh").click();
  const sn = page.getByTestId("lg-chuong-su_nghiep");
  await expect(sn).toHaveAttribute("data-mo", "1");
  await expect(sn.getByTestId("tom-tat")).toHaveText(TOM);
  const chu = await sn.innerText();
  expect(chu.split("Đây là mảng thuận của bạn").length - 1).toBe(1);

  await sn.getByTestId("tom-tat-kiem-chung").getByRole("button", { name: "Đúng với mình" }).click();
  await expect.poll(() => kiemChung.length).toBe(1);
  expect(kiemChung[0]!.postDataJSON()).toEqual({ loai: "doi_song", mau: "ds.bt.su_nghiep.tom.hop.thuan", phai: "tu_binh",
    ket_qua: "dung", ngon_ngu: "vi" });

  // Chương không có `tom_kc` thì không có phiếu câu tóm tắt.
  await page.getByTestId("lg-mo-het").click();
  await expect(page.getByTestId("lg-chuong-tien_bac").getByTestId("tom-tat-kiem-chung")).toHaveCount(0);
});

test("NL-1: điện thoại 360px — khối tương phản xếp dọc, không tràn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.route("**/api/luan-giai/phi*", (r) => r.fulfill({ json: { thu: false, gia: 10 } }));
  await page.route("**/api/battu/luan-giai", (r) => r.fulfill({ json: BC }));
  await page.route("**/api/kiem-chung/ty-le**", (r) => r.fulfill({ json: FX.ty_le }));
  await page.route("**/api/luan-giai/tuy-chon", (r) => r.fulfill({ json: { tu_luu_luan_giai: false } }));
  await napHoSo(page);
  await page.goto("/bat-tu");
  const tp = page.getByTestId("tuong-phan");
  await expect(tp).toBeVisible();
  const [a, b] = await Promise.all([page.getByTestId("tuong-phan-manh").boundingBox(), page.getByTestId("tuong-phan-tam").boundingBox()]);
  expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

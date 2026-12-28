// NAP-QR chuỗi THẬT (không page.route): Lì xì Tết 2027 và Hỏi chuyên gia trả tiền bằng mã VietQR NGAY trên trang mua —
// không sang trang Pay2S, không qua /nap-sao/ket-qua. Cổng giả của e2e-that báo đã trả → bao lì xì hiện ở "Bao bạn đã tạo";
// câu hỏi chuyển sang /tai-khoan/cau-hoi. Đơn kiểm trực tiếp trong DB bằng khoá service_role.
import fs from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { createHmac } from "node:crypto";
import { HO_SO_MAU } from "../e2e/_hoso";

const SB = "http://localhost:54321";
const MAIL = `${process.env.SB_THU ?? "/tmp/sb-thu"}/mail`;
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const SERVICE = (() => {
  const h = b64({ alg: "HS256", typ: "JWT" }), p = b64({ role: "service_role", iss: "supabase", iat: 1700000000, exp: 2000000000 });
  return `${h}.${p}.${createHmac("sha256", "e2e-that-jwt-chi-dung-cho-kiem-thu-0123456789").update(`${h}.${p}`).digest("base64url")}`;
})();
const H = { apikey: SERVICE, authorization: `Bearer ${SERVICE}` };

async function uid(email: string): Promise<string> {
  const r = await fetch(`${SB}/auth/v1/admin/users?per_page=1000`, { headers: H });
  return ((await r.json()) as { users: { id: string; email: string }[] }).users.find((u) => u.email === email)!.id;
}
async function datCauHinh(khoa: string, giaTri: unknown) {
  const r = await fetch(`${SB}/rest/v1/cau_hinh`, {
    method: "POST", headers: { ...H, "content-type": "application/json", prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ khoa, gia_tri: giaTri }),
  });
  expect(r.status).toBeLessThan(300);
}
async function dangNhap(page: Page, email: string) {
  await expect(page).toHaveURL(/\/dang-nhap/);
  await page.locator("#email").fill(email);
  const tep = `${MAIL}/${email}.eml`;
  fs.rmSync(tep, { force: true });
  await page.getByRole("button", { name: "Gửi mã đăng nhập" }).click();
  await expect.poll(() => fs.existsSync(tep), { timeout: 20_000 }).toBe(true);
  const ma = fs.readFileSync(tep, "utf8").replace(/=\r?\n/g, "").match(/\b(\d{6})\b/)![1]!;
  await page.getByLabel("Mã xác nhận").fill(ma);
  await page.getByRole("button", { name: "Xác nhận" }).click();
}
async function donMoiNhat(email: string, loai: string) {
  const r = await fetch(`${SB}/rest/v1/don_nap?user_id=eq.${await uid(email)}&loai=eq.${loai}&select=ma_don,so_tien,trang_thai&order=ma_don.desc&limit=1`, { headers: H });
  return ((await r.json()) as { ma_don: number; so_tien: number; trang_thai: string }[])[0];
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((h) => {
    localStorage.setItem("hbt.dong-y-cookie.v1", "tu_choi");
    if (!localStorage.getItem("hbt.hoso.v1")) localStorage.setItem("hbt.hoso.v1", h);
  }, JSON.stringify(HO_SO_MAU));
});
test.afterAll(async () => {
  for (const k of ["sao.li_xi.bat", "sao.chuyen_gia.bat"]) {
    await fetch(`${SB}/rest/v1/cau_hinh?khoa=eq.${k}`, { method: "DELETE", headers: H });
  }
});

/** Hộp chuyển khoản trên trang: mã VietQR đúng số tiền + nội dung HBT…, không còn ở trang Pay2S. */
async function kiemHop(page: Page, loai: string, duong: RegExp, soTien: number) {
  const hop = page.getByTestId("hop-chuyen-khoan");
  await expect(hop).toHaveAttribute("data-loai", loai);
  await expect(page).toHaveURL(duong);
  await expect(hop.getByTestId("ck-so-tien")).toHaveText(`${soTien.toLocaleString("vi-VN")} ₫`);
  await expect(hop.getByTestId("ck-noi-dung")).toHaveText(/^HBT\d{7}$/);
  await expect(hop.getByTestId("ck-nhac-so-0")).toContainText("số 0");
  const qr = await hop.getByTestId("ck-qr").getAttribute("data-qr");
  expect(qr).toContain(`54${String(soTien).length.toString().padStart(2, "0")}${soTien}`);
  await expect(hop).not.toContainText("0 Sao");
  return hop;
}

test("Lì xì Tết 2027: trả bằng QR ngay trên trang → bao hiện ở 'Bao bạn đã tạo'", async ({ page }) => {
  const email = `lixi${Date.now()}@thu.local`;
  await datCauHinh("sao.li_xi.bat", true);
  await expect.poll(async () => {
    await page.goto("/li-xi-tet-2027");
    return page.getByTestId("lx-nut-mua").waitFor({ timeout: 5_000 }).then(() => true, () => false);
  }, { timeout: 90_000, intervals: [3_000] }).toBe(true);
  await page.getByTestId("lx-nut-mua").click();
  await dangNhap(page, email);
  await expect(page).toHaveURL(/\/li-xi-tet-2027/);
  await page.getByTestId("lx-nut-mua").click();
  await expect(page.getByTestId("hop-chuyen-khoan")).toBeVisible({ timeout: 30_000 });
  const don = await donMoiNhat(email, "li_xi");
  const hop = await kiemHop(page, "li_xi", /\/li-xi-tet-2027/, don!.so_tien);
  await expect(hop).toContainText("Lì xì Tết 2027");
  await hop.getByTestId("ck-gia-lap").click();
  await expect(hop.getByTestId("ck-da-tra")).toContainText("Bao lì xì đã sẵn sàng", { timeout: 30_000 });
  await expect(page.getByTestId("lx-da-tang")).toBeVisible({ timeout: 30_000 });
  expect((await donMoiNhat(email, "li_xi"))!.trang_thai).toBe("da_tra");
  await expect(page).toHaveURL(/\/li-xi-tet-2027/);
});

test("Hỏi chuyên gia: trả bằng QR ngay trên trang → sang 'Câu hỏi của tôi'", async ({ page }) => {
  const email = `cg${Date.now()}@thu.local`;
  await datCauHinh("sao.chuyen_gia.bat", true);
  await expect.poll(async () => {
    await page.goto("/hoi-chuyen-gia");
    return page.getByTestId("cg-form").waitFor({ timeout: 5_000 }).then(() => true, () => false);
  }, { timeout: 90_000, intervals: [3_000] }).toBe(true);
  const cau = "Năm tới tôi nên chuyển sang công việc kinh doanh riêng hay tiếp tục làm công ăn lương thì hợp hơn?";
  await page.getByLabel("Câu hỏi cho chuyên gia").fill(cau);
  await page.getByTestId("cg-gui").click();
  await dangNhap(page, email);
  await expect(page).toHaveURL(/\/hoi-chuyen-gia/);
  await expect(page.getByTestId("cg-gui")).toBeEnabled({ timeout: 30_000 });
  await page.getByTestId("cg-gui").click();
  await expect(page.getByTestId("hop-chuyen-khoan")).toBeVisible({ timeout: 30_000 });
  const don = await donMoiNhat(email, "chuyen_gia");
  const hop = await kiemHop(page, "chuyen_gia", /\/hoi-chuyen-gia/, don!.so_tien);
  await hop.getByTestId("ck-gia-lap").click();
  await expect(hop.getByTestId("ck-da-tra")).toContainText("câu hỏi đã gửi chuyên gia", { timeout: 30_000 });
  await expect(page).toHaveURL(new RegExp(`/tai-khoan/cau-hoi\\?don=${don!.ma_don}`), { timeout: 15_000 });
  expect((await donMoiNhat(email, "chuyen_gia"))!.trang_thai).toBe("da_tra");
});

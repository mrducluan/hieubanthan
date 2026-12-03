// TL-2 — lối ra của "Trợ lực & nhịp kích hoạt" (dữ liệu engine thật):
//  · /tu-vi?cung=quan_loc chọn sẵn cung Quan Lộc và hiện khối trợ lực của cung đó;
//  · khối trợ lực có nút "Đọc chương …" (chương Công việc) và nút "Đúng với mình" cho từng cặp sao (khi có cặp).
import { test, expect } from "@playwright/test";
import { napHoSo, HO_SO_MAU } from "./_hoso";

test("vào /tu-vi?cung=quan_loc: chọn sẵn cung, khối trợ lực có lối sang chương Luận giải", async ({ page }) => {
  await napHoSo(page, HO_SO_MAU);
  await page.goto("/tu-vi?cung=quan_loc#chi-tiet-cung");
  const chiTiet = page.locator("section[aria-labelledby='ten-cung-chon']");
  await expect(chiTiet.locator("#ten-cung-chon")).toContainText("Quan Lộc");
  const tl = chiTiet.getByTestId("tro-luc-cung");
  await expect(tl).toBeVisible();
  await expect(tl.getByTestId("tro-luc-doc-chuong")).toContainText("Công việc");
});

test("route tro-luc-nam trả danh sách mảnh ghép theo năm, mỗi mục có cung để dẫn về lá số", async ({ request }) => {
  const r = await request.post("/api/tuvi/tro-luc-nam", { data: {
    la_so: { birth_date: "1990-05-17", birth_time: "08:30", gender: "nam", noi_sinh: "ha-noi" }, nam_xem: 2026 } });
  expect(r.ok()).toBeTruthy();
  const j = await r.json();
  expect(j.nam_xem).toBe(2026);
  for (const m of j.kich_hoat) {
    expect(m.cac_cung.length).toBeGreaterThan(0);
    expect(m.ma_mau).toMatch(/^ds\.tro_luc\./);
  }
});

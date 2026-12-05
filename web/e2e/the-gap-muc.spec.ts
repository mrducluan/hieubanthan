// NL-1 đợt 2b — thẻ chương đang gập của báo cáo đời sống có vạch màu theo mức chương (cùng màu chip mức); chương đang
// mở không có; vạch nằm trong thẻ, không làm thẻ rộng ra / cuộn ngang ở 390px.
import { test, expect } from "@playwright/test";
import { napHoSo } from "./_hoso";

type C = { ma: string; muc?: string | null; khoa?: boolean };

test("Bát tự: thẻ chương gập mang vạch mức, mở ra thì hết", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await napHoSo(page);
  const [res] = await Promise.all([page.waitForResponse((r) => r.url().endsWith("/api/battu/luan-giai")), page.goto("/bat-tu")]);
  expect(res.status()).toBe(200);
  const ds = (await res.json()).chuong as C[];
  const c = ds.find((x, i) => i > 0 && !x.khoa && x.muc);
  test.skip(!c, "lá mẫu không có chương mở nào có mức ngoài chương đầu");

  const ch = page.getByTestId(`lg-chuong-${c!.ma}`);
  await ch.scrollIntoViewIfNeeded();
  if ((await ch.getAttribute("data-mo")) === "1") await ch.getByTestId("lg-mo-chuong").click();
  await expect(ch).toHaveAttribute("data-gap-muc", c!.muc!);
  const vach = await ch.evaluate((el) => {
    const s = getComputedStyle(el, "::before"), r = el.getBoundingClientRect();
    return { rong: s.width, nen: s.backgroundColor, trong: r.left >= 0 && r.right <= window.innerWidth };
  });
  expect(vach.rong).toBe("3px");
  expect(vach.nen).not.toBe("rgba(0, 0, 0, 0)");
  expect(vach.trong).toBe(true);
  // vạch cùng màu với chip mức của chính chương ấy (một bảng màu)
  const mauChip = await ch.locator(".chip-muc").first().evaluate((el) => getComputedStyle(el).color.match(/\d+/g)!.slice(0, 3).join(","));
  expect(vach.nen.match(/\d+/g)!.slice(0, 3).join(",")).toBe(mauChip);

  await ch.getByTestId("lg-mo-chuong").click();
  await expect(ch).toHaveAttribute("data-mo", "1");
  await expect(ch).not.toHaveAttribute("data-gap-muc", /.+/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

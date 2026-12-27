import { test } from "node:test";
import assert from "node:assert/strict";
import { paypalUngHo } from "./ung-ho.ts";

test("email PayPal → liên kết donate paypal.com, đơn vị USD", () => {
  const u = paypalUngHo("nguoi.nhan@example.com");
  assert.ok(u);
  const x = new URL(u);
  assert.equal(x.origin + x.pathname, "https://www.paypal.com/donate/");
  assert.equal(x.searchParams.get("business"), "nguoi.nhan@example.com");
  assert.equal(x.searchParams.get("currency_code"), "USD");
});

test("paypal.me/tên → liên kết PayPal.Me", () => {
  assert.equal(paypalUngHo("paypal.me/hieuban"), "https://www.paypal.me/hieuban");
  assert.equal(paypalUngHo("https://www.paypal.me/Hieuban"), "https://www.paypal.me/Hieuban");
});

test("giá trị lạ / rỗng / có ký tự chèn → null (không bao giờ dựng liên kết)", () => {
  for (const v of [undefined, "", "abc", "a@b", "x@y.com&return=evil", "javascript:alert(1)", "https://evil.com/paypal.me/ab", "paypal.me/ab", "a b@c.com"]) assert.equal(paypalUngHo(v), null, String(v));
});

test("bản Anh có cách ủng hộ khi có PayPal hoặc ví; tài khoản ngân hàng Việt Nam không tính", async () => {
  const { coUngHoEn } = await import("./ung-ho.ts");
  const giu = { ...process.env };
  for (const k of ["UNG_HO_PAYPAL", "UNG_HO_VI", "UNG_HO_NGAN_HANG"]) delete process.env[k];
  assert.equal(coUngHoEn(), false);
  process.env.UNG_HO_NGAN_HANG = "VCB|0123456789|NGUYEN VAN A";
  assert.equal(coUngHoEn(), false);
  process.env.UNG_HO_PAYPAL = "paypal.me/hieuban";
  assert.equal(coUngHoEn(), true);
  Object.assign(process.env, giu);
  if (!("UNG_HO_PAYPAL" in giu)) delete process.env.UNG_HO_PAYPAL;
  if (!("UNG_HO_NGAN_HANG" in giu)) delete process.env.UNG_HO_NGAN_HANG;
});

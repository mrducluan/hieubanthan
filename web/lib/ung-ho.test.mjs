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

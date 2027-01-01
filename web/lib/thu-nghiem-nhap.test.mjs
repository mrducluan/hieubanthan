import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { KHOA_NHOM_NHAP, maChonNhomNhap, soSanhNhap } from "./thu-nghiem-nhap.ts";

function chay({ search = "", nho = {}, hep = true, ua = "Mozilla/5.0 (Linux; Android 14)", r = 0.1, e2e = false, chan = false, tiLe = 0.5 } = {}) {
  const dataset = {}, kho = { ...nho };
  vm.runInNewContext(maChonNhomNhap(e2e, tiLe), {
    document: { documentElement: { dataset } }, location: { search }, navigator: { userAgent: ua },
    matchMedia: () => ({ matches: hep }), Math: { random: () => r },
    localStorage: { getItem: (k) => { if (chan) throw new Error("chặn"); return kho[k] ?? null; }, setItem: (k, v) => { kho[k] = v; } },
  });
  return { ...dataset, luu: kho[KHOA_NHOM_NHAP] };
}

test("chia ngẫu nhiên một lần rồi giữ nguyên nhóm", () => {
  assert.deepEqual(chay({ r: 0.1 }), { nhap: "buoc", luu: "buoc" });
  assert.deepEqual(chay({ r: 0.9 }), { nhap: "form", luu: "form" });
  assert.equal(chay({ r: 0.1, nho: { [KHOA_NHOM_NHAP]: "form" } }).nhap, "form");
});
test("máy tính, bot, e2e, bộ nhớ bị chặn → ngoài thử nghiệm", () => {
  assert.equal(chay({ hep: false }).nhap, undefined);
  assert.equal(chay({ ua: "Mozilla/5.0 (Linux; Android) (compatible; Googlebot/2.1)" }).nhap, undefined);
  assert.equal(chay({ e2e: true }).nhap, undefined);
  assert.equal(chay({ chan: true }).nhap, undefined);
});
test("tỉ lệ 1 hoặc 0: mọi điện thoại cùng một cách, không nhớ gì trên máy, bộ nhớ bị chặn vẫn đúng", () => {
  assert.deepEqual(chay({ tiLe: 1, r: 0.99, chan: true }), { nhap: "buoc", luu: undefined });
  assert.equal(chay({ tiLe: 1, nho: { [KHOA_NHOM_NHAP]: "form" } }).nhap, "buoc");
  assert.equal(chay({ tiLe: 0, r: 0 }).nhap, "form");
  assert.equal(chay({ tiLe: 1, hep: false }).nhap, undefined);
});
test("?nhap= ép nhóm, không ghi nhớ, đánh dấu lượt thử", () => {
  assert.deepEqual(chay({ search: "?a=1&nhap=buoc", r: 0.9, e2e: true }), { nhap: "buoc", nhapThu: "1", luu: undefined });
  assert.equal(chay({ search: "?nhap=lung_tung", r: 0.9 }).nhap, "form");
});
test("so sánh: chỉ kết luận khi đủ mẫu và vượt sai số", () => {
  const n = (mo, xong) => ({ mo, bat_dau: mo, xong });
  assert.equal(soSanhNhap(n(100, 40), n(100, 5)), "chua_du_mau");
  assert.equal(soSanhNhap(n(1000, 62), n(1000, 60)), "chua_khac_biet");
  assert.equal(soSanhNhap(n(1000, 110), n(1000, 60)), "buoc_hon");
  assert.equal(soSanhNhap(n(1000, 30), n(1000, 60)), "form_hon");
  assert.equal(soSanhNhap(n(400, 0), n(400, 0)), "chua_khac_biet");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { docKe, ghiKe, soNam, tongKet, KHOA_NHIN_LAI } from "./nhin-lai-tuvi.ts";

const luat = { toi_thieu: 4, nguoc: 3 };
const cau = [["2023", "can_bang"], ["2022", "thuan"], ["2021", "thuan"], ["2019", "can_chu_dong"], ["2018", "can_chu_dong"], ["2017", "can_bang"]].map(([n, muc]) => ({ nam: Number(n), muc }));
const T = "thuan", B = "can_bang", V = "can_chu_dong", K = "khong_nho";
const ke = (...x) => Object.fromEntries(x.map((m, i) => [cau[i].nam, m]));

test("so một năm", () => {
  assert.equal(soNam(T, T), "khop"); assert.equal(soNam(B, T), "gan"); assert.equal(soNam(V, T), "nguoc"); assert.equal(soNam(K, T), null); assert.equal(soNam(undefined, T), null);
});
test("tổng kết theo luật engine", () => {
  const k = (...x) => tongKet({ cau, luat }, ke(...x));
  assert.equal(k(B, T, T).ma, null);
  assert.equal(k(B, T, T, K, K, K).ma, null);                 // "không nhớ" không tính
  assert.deepEqual(k(B, T, T, V, B, V), { n: 6, khop: 4, nguoc: 0, ma: "khop" });
  assert.equal(k(B, B, B, B, B, B).ma, "mot_kieu");
  assert.deepEqual(k(T, V, V, T, T, T), { n: 6, khop: 0, nguoc: 4, ma: "lech" });
  assert.equal(k(T, B, B, B, B, T).ma, "it_khop");            // không khớp nhưng không ngược: chưa nghi giờ sinh
  assert.equal(k(B, T, T, T, T, T).ma, "nua_nua");
});
test("nhớ trên máy: tách lá số, tối đa 8, dữ liệu hỏng thì bỏ", () => {
  const kho = new Map();
  globalThis.localStorage = { getItem: (k) => kho.get(k) ?? null, setItem: (k, v) => void kho.set(k, v) };
  for (let i = 0; i < 10; i++) ghiKe(`la${i}`, { ke: { 2020: T }, xong: false });
  assert.deepEqual(docKe("la9"), { ke: { 2020: T }, xong: false }); assert.deepEqual(docKe("la0"), { ke: {}, xong: false });
  ghiKe("la9", { ke: { 2020: V }, xong: true }); assert.deepEqual(docKe("la9"), { ke: { 2020: V }, xong: true });
  kho.set(KHOA_NHIN_LAI, JSON.stringify({ x: { ke: { 2020: "la", abc: T, 2021: B }, xong: 1 } })); assert.deepEqual(docKe("x"), { ke: { 2021: B }, xong: false });
  kho.set(KHOA_NHIN_LAI, "{hỏng"); assert.deepEqual(docKe("x"), { ke: {}, xong: false });
});

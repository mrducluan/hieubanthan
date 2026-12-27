// HARNESS đợt 1 — test bộ luật tĩnh web (scripts/kiem-luat-web.mjs) trên mẫu nguồn nhỏ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { kiemNguon } from "../scripts/kiem-luat-web.mjs";

const luat = (ten, src) => kiemNguon(ten, src).map((l) => l.luat);

test("tự viết lang zh-Hant trên thẻ HTML bị bắt; SVG text và CauHan.tsx được miễn", () => {
  assert.deepEqual(luat("components/a.tsx", `export const A = () => <span lang="zh-Hant">天乙</span>;`), ["han_thu_cong"]);
  assert.deepEqual(luat("components/a.tsx", `export const A = () => <p lang={"zh-Hant"}>天</p>;`), ["han_thu_cong"]);
  assert.deepEqual(luat("components/a.tsx", `export const A = () => <svg><text lang="zh-Hant">天</text></svg>;`), []);
  assert.deepEqual(luat("components/huyen-hoc/CauHan.tsx", `export const A = () => <span lang="zh-Hant">天</span>;`), []);
  assert.deepEqual(luat("components/a.tsx", `export const A = () => <span lang="vi">x</span>;`), []);
});

test("useEffect gắn sự kiện thiếu mảng phụ thuộc bị bắt; có mảng thì qua", () => {
  const thieu = `useEffect(() => { window.addEventListener("x", f); return () => window.removeEventListener("x", f); });`;
  const du = `useEffect(() => { window.addEventListener("x", f); return () => window.removeEventListener("x", f); }, [f]);`;
  const khongGan = `useEffect(() => { setA(1); });`;
  assert.deepEqual(luat("components/a.tsx", thieu), ["effect_su_kien"]);
  assert.deepEqual(luat("components/a.tsx", du), []);
  assert.deepEqual(luat("components/a.tsx", khongGan), []);
  assert.deepEqual(luat("components/a.tsx", `useLayoutEffect(() => { const t = setInterval(g, 9); return () => clearInterval(t); });`), ["effect_su_kien"]);
});

test("cặp chữ Việt / Anh viết cứng bị bắt; mã, lớp CSS và bảng chữ thì qua", () => {
  assert.deepEqual(luat("components/a.tsx", `const a = en ? "Read the full reading" : "Đọc trọn bài";`), ["nhanh_hai_ngon_ngu"]);
  assert.deepEqual(luat("components/a.tsx", "const a = ngonNgu === \"en\" ? `Open ${n} chapters` : `Mở ${n} chương`;"), ["nhanh_hai_ngon_ngu"]);
  assert.deepEqual(luat("components/a.tsx", `const a = en ? "en" : "vi"; const b = en ? "/en/today" : "/hom-nay";`), []);
  assert.deepEqual(luat("components/a.tsx", `const a = mo ? "Đang mở" : "Đang đóng";`), []);
  assert.deepEqual(luat("components/a.tsx", `const a = CHU[ngonNgu].doc;`), []);
});

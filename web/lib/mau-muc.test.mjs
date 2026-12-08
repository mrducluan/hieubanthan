// Soát #469: mức "Cần lưu ý" / "Nên chậm" luôn hổ phách (token --chuy / --chuy-chu), không bao giờ đỏ (VH-1, LG-ĐS, KM-2).
// Cửa tĩnh: dòng mã nào nói về mức cần lưu ý (can_chu_dong, cham, phong_thu, nen_cham, luu_y) mà dùng màu đỏ
// (cinnabar — dành cho báo lỗi / hành Hoả —, rose-, red-, mã hex đỏ) là đỏ test. Cửa đo màu thật: e2e/ui-v2-cua.spec.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const GOC = new URL("..", import.meta.url).pathname;
function quet(d, ra = []) {
  for (const t of readdirSync(d)) {
    const p = join(d, t);
    if (statSync(p).isDirectory()) { if (t !== "node_modules" && !t.startsWith(".")) quet(p, ra); }
    else if (/\.tsx?$/.test(t)) ra.push(p);
  }
  return ra;
}
const MUC = /\b(can_chu_dong|phong_thu|nen_cham|luu_y|chuan_bi)\b/;
const DO = /\b(?:text|bg|border|ring|fill|stroke)-(?:cinnabar|rose-\d+|red-\d+)\b|#(?:ef233c|dc2642|e11d48|be123c|fb7185)\b/i;

test("mức cần lưu ý không dùng màu đỏ trong component", () => {
  const sai = [];
  for (const f of [...quet(join(GOC, "components")), ...quet(join(GOC, "app"))]) {
    readFileSync(f, "utf8").split("\n").forEach((dong, i) => {
      if (MUC.test(dong) && DO.test(dong)) sai.push(`${f.slice(GOC.length)}:${i + 1}`);
    });
  }
  assert.deepEqual(sai, []);
});

// Soát #469: TheNgay tự lập danh sách trực tốt / xấu (có Kiến — engine không coi là tốt) → nói ngược engine.
// Xếp loại trực, sao, ngày là việc của engine (hoang_lich.TRUC_TOT); web không giữ danh sách tên trực.
test("web không tự giữ danh sách xếp loại trực (12 trực)", () => {
  const TRUC = ["Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp", "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế"];
  const sai = [];
  for (const f of [...quet(join(GOC, "components")), ...quet(join(GOC, "app")), ...quet(join(GOC, "lib"))]) {
    readFileSync(f, "utf8").split("\n").forEach((dong, i) => {
      const dem = TRUC.filter((t) => dong.includes(`"${t}"`)).length;
      if (dem >= 3) sai.push(`${f.slice(GOC.length)}:${i + 1}`);
    });
  }
  assert.deepEqual(sai, []);
});

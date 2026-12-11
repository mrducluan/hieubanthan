#!/usr/bin/env node
// HARNESS đợt 1 — cửa ngân sách tải trang (chạy SAU `npm run build`, trong CI job `web`).
// Đo đúng thứ MỌI trang phải tải vì nằm ở bố cục gốc (app/layout): CSS, JS, số khai báo @font-face mỗi phông.
// Lỗi lọt ở PR #449: thêm một độ đậm cho phông Hán làm CSS chặn hiển thị của mọi trang gấp đôi (+35 KB nén) mà CI vẫn xanh.
// Ngân sách ở web/ngan-sach.json. Vượt → đỏ. Muốn nới thì sửa số trong CHÍNH PR đó (anh thấy trong diff) kèm lý do.
//   node scripts/kiem-ngan-sach.mjs            kiểm
//   node scripts/kiem-ngan-sach.mjs --do       chỉ in số đo (không so)
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NEXT = path.join(WEB, ".next");
const NGAN_SACH = path.join(WEB, "ngan-sach.json");

const gz = (rel) => zlib.gzipSync(fs.readFileSync(path.join(NEXT, rel)), { level: 9 }).length;

/** Đếm @font-face theo tên phông trong một chuỗi CSS (hàm thuần, có test). */
export function demFontFace(css) {
  const dem = {};
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const ten = /font-family:\s*([^;]+)/.exec(m[1])?.[1].trim().replace(/^["']|["']$/g, "");
    if (ten && !/ Fallback$/.test(ten)) dem[ten] = (dem[ten] ?? 0) + 1;
  }
  return dem;
}

export function doBanBuild() {
  const tep = path.join(NEXT, "server", "app", "page_client-reference-manifest.js");
  if (!fs.existsSync(tep)) throw new Error("Chưa có bản build (.next) — chạy `npm run build` trước.");
  globalThis.__RSC_MANIFEST = {};
  // Manifest là tệp JS gán vào globalThis — chạy trong hàm riêng, không cần require.
  new Function(fs.readFileSync(tep, "utf8"))();
  const m = globalThis.__RSC_MANIFEST["/page"];
  const css = (m.entryCSSFiles["[project]/app/layout"] ?? []).map((x) => x.path);
  const js = [...new Set([
    ...JSON.parse(fs.readFileSync(path.join(NEXT, "build-manifest.json"), "utf8")).rootMainFiles,
    ...(m.entryJSFiles["[project]/app/layout"] ?? []),
  ])];
  const cssChu = css.map((p) => fs.readFileSync(path.join(NEXT, p), "utf8")).join("\n");
  return {
    css_bo_cuc_gz: css.reduce((s, p) => s + gz(p), 0),
    js_bo_cuc_gz: js.reduce((s, p) => s + gz(p), 0),
    font_face: demFontFace(cssChu),
  };
}

/** Tên phông chữ Hán viết tay ở lib/phong-han.ts phải khớp tên next/font sinh trong CSS của bản build (tốc độ 2026-12-11):
 *  lệch là chữ Hán âm thầm rơi về phông hệ thống. Trả lỗi hoặc null (hàm thuần, có test). */
export function kiemTenPhongHan(phongHanTs, cssTatCa) {
  const ten = /"([^"]+)"/.exec(/PHONG_HAN\s*=\s*`([^`]+)`/.exec(phongHanTs)?.[1] ?? "")?.[1];
  if (!ten) return "Không đọc được tên phông trong lib/phong-han.ts";
  return new RegExp(`font-family:\\s*["']?${ten}["']?\\s*[;,}]`).test(cssTatCa)
    ? null : `Tên phông chữ Hán "${ten}" (lib/phong-han.ts) không có trong CSS bản build — next/font đổi tên?`;
}

/** So số đo với ngân sách — trả danh sách lỗi (hàm thuần, có test). */
export function soNganSach(do_, ns) {
  const loi = [];
  for (const k of ["css_bo_cuc_gz", "js_bo_cuc_gz"]) {
    if (ns[k] != null && do_[k] > ns[k]) loi.push(`${k}: ${do_[k]} byte > ngân sách ${ns[k]} (+${do_[k] - ns[k]})`);
  }
  for (const [ten, n] of Object.entries(do_.font_face)) {
    const cho = ns.font_face?.[ten];
    if (cho == null) loi.push(`@font-face "${ten}": ${n} khai báo — phông mới ở bố cục gốc, chưa có trong ngân sách`);
    else if (n > cho) loi.push(`@font-face "${ten}": ${n} khai báo > ngân sách ${cho} (thêm độ đậm / bộ chữ? cân nhắc phông biến thiên)`);
  }
  return loi;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = doBanBuild();
  console.log(JSON.stringify(d, null, 2));
  if (process.argv.includes("--do")) process.exit(0);
  const ns = JSON.parse(fs.readFileSync(NGAN_SACH, "utf8"));
  const loi = soNganSach(d, ns);
  const cssTatCa = fs.readdirSync(path.join(NEXT, "static", "chunks")).filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(path.join(NEXT, "static", "chunks", f), "utf8")).join("\n");
  const loiTen = kiemTenPhongHan(fs.readFileSync(path.join(WEB, "lib", "phong-han.ts"), "utf8"), cssTatCa);
  if (loiTen) loi.push(loiTen);
  if (loi.length) {
    console.error("Cửa ngân sách ĐỎ (sửa ngân sách trong web/ngan-sach.json chỉ khi có lý do, ghi vào mô tả PR):");
    for (const l of loi) console.error("  " + l);
    process.exit(1);
  }
  const du = ["css_bo_cuc_gz", "js_bo_cuc_gz"].filter((k) => ns[k] && d[k] < ns[k] * 0.9);
  if (du.length) console.log(`Gợi ý: ${du.join(", ")} đã thấp hơn ngân sách ≥ 10% — hạ ngân sách cho chặt lại.`);
  console.log("Cửa ngân sách: đạt.");
}

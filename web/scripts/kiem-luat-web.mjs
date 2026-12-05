#!/usr/bin/env node
// HARNESS đợt 1 — cửa luật tĩnh cho web (chạy trong CI job `web` và `scripts/truoc-khi-day.sh`).
// Đọc mã nguồn bằng bộ phân tích TypeScript (không regex trên chữ) và chặn các lỗi đã lọt qua review thật:
//   han_thu_cong   — tự viết `lang="zh-Hant"` trên thẻ HTML thay vì dùng ChuHan / VanTron / CauHan
//                    (components/huyen-hoc/CauHan.tsx là MỘT chỗ gắn ngôn ngữ + phông chữ Hán — RS-5 PR 2).
//                    Miễn: chính CauHan.tsx; thẻ SVG <text>/<tspan>/<title> (ChuHan là <span>, không nằm được trong SVG).
//   effect_su_kien — useEffect / useLayoutEffect gắn sự kiện / hẹn giờ / bộ quan sát mà KHÔNG có mảng phụ thuộc
//                    → gỡ rồi gắn lại sau MỌI lần vẽ (lỗi effect la bàn ở PR #449).
// Nợ cũ ghi theo từng tệp trong scripts/luat-web-no.json. Luật "bánh cóc": số lỗi của một tệp chỉ được giữ hoặc giảm;
// tệp mới không được có lỗi; giảm mà chưa hạ sổ nợ cũng đỏ (để sổ không bao giờ rộng hơn thực tế).
//   node scripts/kiem-luat-web.mjs              kiểm
//   node scripts/kiem-luat-web.mjs --ha-no      hạ sổ nợ xuống đúng số hiện tại (không bao giờ nâng)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SO_NO = path.join(WEB, "scripts", "luat-web-no.json");
const THU_MUC = ["app", "components", "lib"];
const MIEN_HAN = new Set(["components/huyen-hoc/CauHan.tsx"]);
const THE_SVG = new Set(["text", "tspan", "title", "textPath"]);
const GAN = /\b(addEventListener|setInterval|setTimeout|requestAnimationFrame|ResizeObserver|IntersectionObserver|MutationObserver|matchMedia)\b/;

export const LUAT = {
  han_thu_cong: "Chữ Hán phải đi qua ChuHan / VanTron / CauHan (components/huyen-hoc/CauHan.tsx), không tự viết lang=\"zh-Hant\".",
  effect_su_kien: "useEffect gắn sự kiện / hẹn giờ / bộ quan sát phải có mảng phụ thuộc (thường là [] hoặc các biến nó đọc).",
};

function duyet(dir, out = []) {
  for (const t of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, t.name);
    if (t.isDirectory()) { if (t.name !== "node_modules" && !t.name.startsWith(".")) duyet(p, out); }
    else if (/\.tsx?$/.test(t.name) && !/\.d\.ts$/.test(t.name)) out.push(p);
  }
  return out;
}

/** Trả về [{luat, dong}] của một tệp (hàm thuần trên chữ nguồn — dùng lại trong test). */
export function kiemNguon(tenTep, nguon) {
  const sf = ts.createSourceFile(tenTep, nguon, ts.ScriptTarget.Latest, true, tenTep.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const loi = [];
  const dong = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const visit = (n) => {
    if (!MIEN_HAN.has(tenTep) && ts.isJsxAttribute(n) && n.name.getText(sf) === "lang") {
      const v = n.initializer;
      const giaTri = v && ts.isStringLiteral(v) ? v.text
        : v && ts.isJsxExpression(v) && v.expression && ts.isStringLiteralLike(v.expression) ? v.expression.text : null;
      const the = n.parent.parent; // JsxAttributes → JsxOpeningElement | JsxSelfClosingElement
      const tenThe = (ts.isJsxOpeningElement(the) || ts.isJsxSelfClosingElement(the)) ? the.tagName.getText(sf) : "";
      if (giaTri && /^zh/i.test(giaTri) && !THE_SVG.has(tenThe)) loi.push({ luat: "han_thu_cong", dong: dong(n) });
    }
    if (ts.isCallExpression(n)) {
      const ten = n.expression.getText(sf);
      if ((ten === "useEffect" || ten === "useLayoutEffect" || ten === "React.useEffect" || ten === "React.useLayoutEffect")
        && n.arguments.length === 1 && GAN.test(n.arguments[0].getText(sf))) {
        loi.push({ luat: "effect_su_kien", dong: dong(n) });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return loi;
}

export function kiemTatCa() {
  const ket = {};
  for (const d of THU_MUC) {
    for (const p of duyet(path.join(WEB, d))) {
      const rel = path.relative(WEB, p).split(path.sep).join("/");
      for (const l of kiemNguon(rel, fs.readFileSync(p, "utf8"))) {
        ((ket[l.luat] ??= {})[rel] ??= []).push(l.dong);
      }
    }
  }
  return ket;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ket = kiemTatCa();
  const no = fs.existsSync(SO_NO) ? JSON.parse(fs.readFileSync(SO_NO, "utf8")) : {};
  if (process.argv.includes("--ha-no")) {
    const moi = {};
    for (const luat of Object.keys(LUAT)) {
      for (const [tep, n] of Object.entries(no[luat] ?? {})) {
        const hien = ket[luat]?.[tep]?.length ?? 0;
        if (hien > 0) (moi[luat] ??= {})[tep] = Math.min(n, hien);
      }
    }
    fs.writeFileSync(SO_NO, JSON.stringify(moi, null, 2) + "\n");
    console.log("Đã hạ sổ nợ theo số hiện tại (không nâng).");
    process.exit(0);
  }
  const loi = [];
  const giam = [];
  for (const luat of Object.keys(LUAT)) {
    const tepCo = new Set([...Object.keys(ket[luat] ?? {}), ...Object.keys(no[luat] ?? {})]);
    for (const tep of [...tepCo].sort()) {
      const hien = ket[luat]?.[tep] ?? [];
      const cho = no[luat]?.[tep] ?? 0;
      if (hien.length > cho) loi.push(`${tep}:${hien.join(",")} — ${luat}: ${hien.length} chỗ (sổ nợ cho ${cho}). ${LUAT[luat]}`);
      else if (hien.length < cho) giam.push(`${tep} — ${luat}: còn ${hien.length}, sổ nợ ghi ${cho}`);
    }
  }
  if (giam.length) {
    console.error("Nợ đã giảm — chạy `node scripts/kiem-luat-web.mjs --ha-no` để hạ sổ nợ (sổ không được rộng hơn thực tế):");
    for (const g of giam) console.error("  " + g);
  }
  if (loi.length) {
    console.error("Cửa luật tĩnh web ĐỎ:");
    for (const l of loi) console.error("  " + l);
  }
  if (loi.length || giam.length) process.exit(1);
  console.log("Cửa luật tĩnh web: đạt.");
}

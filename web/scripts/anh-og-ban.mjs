// CS-BAN — ảnh xem trước link (og:image, 1200 × 630) cho trang của ba bản 한국어 · 繁體 · 简体. Máy chủ không có phông Hàn / Hán
// (ảnh /og động vẽ bằng phông Latin) nên ảnh được DỰNG SẴN: HTML + Chromium → JPEG trong public/og-ban/<mã>/, kèm sổ lib/ban/og.json
// (đường dẫn trang → ảnh). Chạy lại khi thêm trang / đổi tên môn:   node scripts/anh-og-ban.mjs
// Cần mạng tới fonts.googleapis.com (Noto Sans KR / TC / SC — OFL) lúc dựng; trang web KHÔNG tải phông này.
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({ load: (u, ctx, tiep) => (u.endsWith(".json") ? { format: "module", shortCircuit: true, source: `export default ${fs.readFileSync(fileURLToPath(u), "utf8")}` } : tiep(u, ctx)), resolve(s, ctx, tiep) {
  if (!s.startsWith("@/") && !(s.startsWith(".") && !/\.\w+$/.test(s))) return tiep(s, ctx);
  const b = s.startsWith("@/") ? path.join(WEB, s.slice(2)) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
  const f = [b, `${b}.ts`, `${b}.tsx`, `${b}/index.ts`].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  return tiep(f ? pathToFileURL(f).href : s, ctx);
} });

const BAN = [
  { ma: "ko", tep: "lib/ban/ko.ts", goc: "/ko", lang: "ko", phong: "Noto Sans KR", nhan: "Hieuban · 무료" },
  { ma: "zh-hant", tep: "lib/ban/zh-hant.ts", goc: "/zh-hant", lang: "zh-Hant", phong: "Noto Sans TC", nhan: "Hieuban · 免費" },
  { ma: "zh-hans", tep: "lib/ban/zh-hans.ts", goc: "/zh-hans", lang: "zh-Hans", phong: "Noto Sans SC", nhan: "Hieuban · 免费" },
];
const LOGO = fs.readFileSync(path.join(WEB, "public/thuong-hieu/logo-dau-nen-toi-trong-suot.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** Bỏ dấu nhấn `*…*` và chỗ chèn năm ("{nam}년 ", "{nam} 年") của chữ trang. */
const gon = (s) => String(s ?? "").replace(/\*/g, "").replace(/\{nam\}\s*[년年]?\s*/g, "").replace(/\s+/g, " ").trim();

function html(b, t) {
  const vach = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 - Math.PI / 2, r1 = 196, r2 = 222;
    return `<line x1="${250 + Math.cos(a) * r1}" y1="${250 + Math.sin(a) * r1}" x2="${250 + Math.cos(a) * r2}" y2="${250 + Math.sin(a) * r2}" stroke="#3F7FE0" stroke-width="7" stroke-linecap="round"/>`; }).join("");
  return `<!doctype html><html lang="${b.lang}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=${b.phong.replace(/ /g, "+")}:wght@500;700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:"${b.phong}",sans-serif;color:#F4F1FA;
background:radial-gradient(circle at 76% 46%,#2a2350 0%,#0b0a1a 62%);position:relative;word-break:keep-all;overflow-wrap:anywhere}
.khung{position:absolute;inset:22px;border:2px solid rgba(233,196,106,.32);border-radius:28px}
.trai{position:absolute;left:84px;top:84px;width:590px;height:462px;display:flex;flex-direction:column}
.nhan{font-size:28px;font-weight:500;color:#E9C46A;letter-spacing:2px}
h1{font-size:${[...t.lon].length > 14 ? 60 : [...t.lon].length > 8 ? 76 : 96}px;line-height:1.16;font-weight:700;margin-top:30px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
p{font-size:35px;line-height:1.42;color:#B9B3D6;margin-top:26px;font-weight:500;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mien{margin-top:auto;padding-top:18px;font-size:30px;font-weight:700;color:#E9C46A}
.phai{position:absolute;right:70px;top:65px;width:500px;height:500px}
.phai svg.vong{position:absolute;inset:0}.logo{position:absolute;left:110px;top:158px;width:280px}.logo svg{width:280px;height:auto}
i{position:absolute;border-radius:50%;background:#fff}</style></head><body>
${Array.from({ length: 60 }, (_, i) => { const x = (i * 7919) % 1200, y = (i * 104729) % 630, r = 1 + (i % 3); return `<i style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;opacity:${0.15 + (i % 5) * 0.1}"></i>`; }).join("")}
<div class="khung"></div>
<div class="trai"><div class="nhan">${thoat(b.nhan)}</div><h1>${thoat(t.lon)}</h1>${t.phu ? `<p>${thoat(t.phu)}</p>` : ""}<div class="mien">hieuban.com${b.goc}</div></div>
<div class="phai"><svg class="vong" viewBox="0 0 500 500"><circle cx="250" cy="250" r="230" fill="rgba(233,196,106,.07)"/><circle cx="250" cy="250" r="180" fill="none" stroke="#E9C46A" stroke-width="4"/>${vach}</svg><div class="logo">${LOGO}</div></div>
</body></html>`;
}

const so = {};
const br = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const trang = await br.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const b of BAN) {
  const { TD } = await import(pathToFileURL(path.join(WEB, b.tep)).href);
  const ds = [{ duong: b.goc, lon: gon(TD.trangChu.h1), phu: gon(TD.trangChu.loiDan) }];
  for (const c of [...TD.congCu, TD.namToi, TD.lich, TD.tarot, TD.kyMon, TD.kinhDich, TD.nhanTuong, TD.chiemTinh, TD.chiTay, TD.thanSo, TD.phongThuy]) {
    if (!c?.duong || ds.some((x) => x.duong === c.duong)) continue;
    ds.push({ duong: c.duong, lon: gon(c.ten), phu: gon(c.h1) });
  }
  const thuMuc = path.join(WEB, "public/og-ban", b.ma);
  fs.mkdirSync(thuMuc, { recursive: true });
  for (const t of ds) {
    const ten = t.duong === b.goc ? "index" : t.duong.slice(b.goc.length + 1).replace(/\//g, "-");
    await trang.setContent(html(b, t), { waitUntil: "networkidle" });
    await trang.evaluate(() => document.fonts.ready);
    const phong = await trang.evaluate((f) => document.fonts.check(`700 40px "${f}"`), b.phong);
    if (!phong) throw new Error(`Chưa tải được phông ${b.phong} — cần mạng tới fonts.googleapis.com`);
    await trang.screenshot({ path: path.join(thuMuc, `${ten}.jpg`), type: "jpeg", quality: 86 });
    so[t.duong] = `/og-ban/${b.ma}/${ten}.jpg`;
  }
  console.log(b.ma, ds.length, "ảnh");
}
await br.close();
fs.writeFileSync(path.join(WEB, "lib/ban/og.json"), JSON.stringify(so, null, 1) + "\n");

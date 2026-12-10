// BLOG-15 — bản chụp bài blog dự phòng. Sự cố 10/12/2026: CMS sập (500) → /blog/<slug> 404. Mỗi lần build, kéo mọi bài
// ĐÃ XUẤT BẢN từ CMS vào lib/blog-du-phong.json; lúc chạy, CMS lỗi (không phải 404) thì web đọc bài từ bản chụp này
// (lib/cms.ts). Không bao giờ làm hỏng build: CMS chưa nối / lỗi / trống → giữ bản chụp cũ (cache build Vercel, rồi tệp trong git).
//   CMS_URL  địa chỉ CMS (như web).   BLOG_CHUP_BO_QUA=1  bỏ qua (dev).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const goc = join(dirname(fileURLToPath(import.meta.url)), "..");
const dich = join(goc, "lib/blog-du-phong.json");
const nho = join(goc, ".next/cache/blog-du-phong.json");   // Vercel giữ .next/cache giữa các lần build
const cms = (process.env.CMS_URL || "").replace(/\/+$/, "");
const nhat = (...a) => console.log("[chup-bai-blog]", ...a);

function khoiPhuc(lyDo) {
  nhat(`${lyDo} — giữ bản chụp cũ.`);
  if (existsSync(nho)) { copyFileSync(nho, dich); nhat("đã khôi phục từ cache build."); }
}

if (process.env.BLOG_CHUP_BO_QUA === "1" || !cms) { khoiPhuc("bỏ qua / chưa đặt CMS_URL"); process.exit(0); }

try {
  const bai = [];
  for (let trang = 1; trang <= 10; trang++) {
    const q = new URLSearchParams({ "where[_status][equals]": "published", sort: "-publishedAt", limit: "50", page: String(trang), depth: "2" });
    const r = await fetch(`${cms}/api/bai-viet?${q}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`CMS trả ${r.status}`);
    const j = await r.json();
    bai.push(...(j.docs ?? []).filter((b) => b?.slug && b?.tieu_de));
    if (!j.hasNextPage) break;
  }
  if (!bai.length) { khoiPhuc("CMS không có bài đã xuất bản"); process.exit(0); }
  const noiDung = JSON.stringify({ tao_luc: new Date().toISOString(), bai });
  writeFileSync(dich, noiDung);
  mkdirSync(dirname(nho), { recursive: true });
  writeFileSync(nho, noiDung);
  nhat(`đã chụp ${bai.length} bài (${(noiDung.length / 1e6).toFixed(2)} MB).`);
} catch (e) {
  khoiPhuc(`không kéo được bài (${e?.message ?? e})`);
}

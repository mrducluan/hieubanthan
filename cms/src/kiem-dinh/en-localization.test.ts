// Kiểm thử EN CMS validator (BM-1, cum_cam_en, nl1, giọng AI, rò tiếng Việt) + cấu hình Payload localization.
// Chạy cùng bộ unit test: `cd cms && npm test`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { goiYMuaEn, kiemDinhBai, kiemRanhGioi, laTiengAnh, type BaiKiem } from "./kiem-dinh.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cmsSrc = path.resolve(__dirname, "..");

const chu = (text: string) => ({ type: "text", text, format: 0, version: 1 });
const doan = (...con: unknown[]) => ({ type: "paragraph", children: con, version: 1 });
const tieuDe = (tag: string, text: string) => ({ type: "heading", tag, children: [chu(text)], version: 1 });
const lien = (url: string, text: string, linkType = "custom") =>
  ({ type: "link", fields: { url, linkType }, children: [chu(text)], version: 1 });
const ds = (...muc: string[]) => ({ type: "list", listType: "bullet", children: muc.map((m) => ({ type: "listitem", children: [chu(m)] })) });
const anh = (alt?: string) => ({ type: "upload", relationTo: "media", value: { id: 1, alt: alt ?? "" }, fields: alt === undefined ? {} : { alt } });
const goc = (...con: unknown[]) => ({ root: { type: "root", children: con, version: 1 } });
const words = (n: number, w = "clarity") => Array.from({ length: n }, () => w).join(" ");

function enPostGood(): BaiKiem {
  const intro = "Life Path 7 is a reflective number associated with research, quiet observation, and thoughtful questions about how things work.";
  return {
    ngon_ngu: "en",
    tieu_de: "Life Path 7: Personality, Career, and Relationships",
    slug: "life-path-7-guide",
    tu_khoa_chinh: "life path 7",
    mo_ta_ngan: "Understand Life Path 7 in modern Pythagorean numerology.",
    tra_loi_nhanh: "Life Path 7 describes a reflective and analytical style in numerology. " + words(38, "reflection"),
    meta: {
      title: "Life Path 7: Personality, Career, and Relationships",
      description: "What does Life Path 7 mean in numerology? Explore its strengths, blind spots, career patterns, and practical reflection prompts.",
      image: 1,
    },
    anh_bia: 1,
    noi_dung: goc(
      doan(chu(intro)),
      tieuDe("h2", "What is Life Path 7?"),
      doan(chu(words(120))),
      doan(chu(words(130)), lien("/en/numerology", "calculate your Life Path number", "custom")),
      ds("Analytical mindset", "Independent study", "Calm reflection"),
      tieuDe("h2", "How does Life Path 7 approach work?"),
      doan(chu(words(120))),
      doan(chu(words(130)), lien("https://hieuban.com/en/numerology/life-path/7", "read the full Life Path 7 profile")),
      anh("Life Path 7 chart overview"),
      tieuDe("h3", "Practical reflection"),
      doan(chu("This guide is for self-reflection only. It is not medical advice, not financial advice, and not legal advice. " + words(110))),
    ),
    hoi_dap: [
      { cau_hoi: "How do you calculate Life Path 7?", tra_loi: "Add the digits of your birth date and reduce to a single digit." },
      { cau_hoi: "Which careers fit Life Path 7?", tra_loi: "Research, writing, engineering, and independent analysis often fit well." },
      { cau_hoi: "Can Life Path 7 change over time?", tra_loi: "Your birth number stays constant, while personal year cycles shift each year." },
    ],
    nguon: [{ ten: "Modern Pythagorean numerology tradition" }],
    ky_ten: "ban_bien_tap",
  };
}

test("laTiengAnh detects en / en-us and keeps vi default", () => {
  assert.equal(laTiengAnh("en"), true);
  assert.equal(laTiengAnh("en-US"), true);
  assert.equal(laTiengAnh(undefined, "en"), true);
  assert.equal(laTiengAnh("vi"), false);
  assert.equal(laTiengAnh(undefined, undefined), false);
});

test("EN clean post passes with high score, zero blocking errors, and EN-specific SEO/GEO checks", () => {
  const kq = kiemDinhBai(enPostGood());
  assert.equal(kq.loi_chan.length, 0, JSON.stringify(kq.loi_chan));
  assert.ok(kq.diem >= 85, `score ${kq.diem}: ` + JSON.stringify(kq.muc.filter((m) => m.muc_do !== "dat")));
  const byCode = new Map(kq.muc.map((m) => [m.ma, m]));
  assert.equal(byCode.get("cta_cong_cu")?.muc_do, "dat");
  assert.equal(byCode.get("dinh_nghia")?.muc_do, "dat");
  assert.equal(byCode.get("tieu_de_cau_hoi")?.muc_do, "dat");
  assert.equal(byCode.get("con_tieng_viet")?.muc_do, "dat");
  assert.match(byCode.get("slug")?.thong_diep ?? "", /\/en\/blog\/life-path-7-guide/);
  // VI-only diacritic checks should not run on EN posts
  assert.equal(byCode.has("kieu_dau"), false);
  assert.equal(byCode.has("tieng_viet"), false);
});

test("BM-1 internal leaks are blocked in EN posts and kiemRanhGioi", () => {
  for (const leak of ["iztro", "lasotuvi", "OpenRouter", "Supabase", "Payload", "Payload CMS", "Vercel", "Render"]) {
    const b = enPostGood();
    b.noi_dung = goc(doan(chu(`Our chart engine uses ${leak} behind the scenes. ` + words(500))));
    const kq = kiemDinhBai(b);
    assert.ok(kq.loi_chan.some((m) => m.ma === "ten_noi_bo"), `Expected BM-1 block for ${leak}`);
    assert.ok(kiemRanhGioi(`Powered by ${leak}`, { locale: "en" }).some((m) => m.ma === "ten_noi_bo" && m.chan), `kiemRanhGioi BM-1 for ${leak}`);
  }
});

test("EN banned fatalistic / guarantee / financial / medical / gambling phrases block publishing", () => {
  const blocked: [string, string][] = [
    ["In 2028 you will divorce your spouse.", "vung_cam"],
    ["This reading is guaranteed to work.", "vung_cam"],
    ["Your destiny is fixed from birth.", "vung_cam"],
    ["This is 100% accurate for everyone.", "vung_cam"],
    ["Use these lucky lottery numbers this week.", "vung_cam"],
    ["You should buy this stock before Friday.", "vung_cam"],
    ["Here is financial advice based on your chart.", "vung_cam"],
    ["Here is legal advice for your contract.", "vung_cam"],
    ["This chart shows a risk of cancer next year.", "ten_benh"],
    ["People with this placement will develop depression.", "ten_benh"],
  ];
  for (const [sentence, code] of blocked) {
    const b = enPostGood();
    b.noi_dung = goc(doan(chu(sentence + " " + words(500))));
    const kq = kiemDinhBai(b);
    assert.ok(kq.loi_chan.some((m) => m.ma === code), `"${sentence}" -> expected ${code}, got ${JSON.stringify(kq.loi_chan)}`);
    assert.ok(kiemRanhGioi(sentence, { locale: "en" }).some((m) => m.ma === code && m.chan), `kiemRanhGioi EN: "${sentence}"`);
  }
});

test("EN disclaimers and supportive depression note are allowed", () => {
  const ok = "This reflection is not medical advice, not financial advice, and not legal advice. Numerology does not diagnose depression — please see a doctor.";
  const rg = kiemRanhGioi(ok, { locale: "en" });
  assert.deepEqual(rg.filter((m) => m.chan), []);
  assert.ok(rg.some((m) => m.ma === "ten_benh_ho_tro" && m.muc_do === "canh_bao"));
});

test("EN item-buying / luck-changing remedies (nl1) block unless negated", () => {
  for (const bad of [
    "Buy a bracelet to change luck this year.",
    "Wear a lucky charm to attract wealth.",
    "Order a feng shui item to ward off bad luck.",
    "Place a bagua mirror above the door.",
  ]) {
    assert.ok(goiYMuaEn(bad).length > 0, `goiYMuaEn should flag: ${bad}`);
    assert.ok(kiemRanhGioi(bad, { locale: "en" }).some((m) => m.ma === "vat_pham_en" && m.chan), bad);
  }
  for (const ok of [
    "You do not need to buy a bracelet to change your luck.",
    "Never buy a talisman to fix your chart.",
    "There is no need to order feng shui items.",
  ]) {
    assert.deepEqual(goiYMuaEn(ok), [], `goiYMuaEn should allow negation: ${ok}`);
  }
});

test("EN AI-slop phrases (delve, tapestry, unlock your potential, embark on) are blocked", () => {
  for (const slop of [
    "Let us delve into your BaZi pillars.",
    "Life is a rich tapestry of elements.",
    "This reading is a testament to your strength.",
    "Unlock your full potential with this guide.",
    "Embark on a journey of self-discovery today.",
    "In conclusion, remember to reflect.",
  ]) {
    const b = enPostGood();
    b.noi_dung = goc(doan(chu(slop + " " + words(500))));
    assert.ok(kiemDinhBai(b).loi_chan.some((m) => m.ma === "giong_ai_en"), `Expected giong_ai_en for: ${slop}`);
    assert.ok(kiemRanhGioi(slop, { locale: "en" }).some((m) => m.ma === "giong_ai_en" && m.chan), slop);
  }
});

test("EN validator catches leaked Vietnamese diacritics while allowing Tết proper noun", () => {
  const b = enPostGood();
  b.noi_dung = goc(doan(chu("Lunar New Year (Tết) marks the start of the lunisolar year. " + words(500))));
  assert.equal(kiemDinhBai(b).loi_chan.length, 0);

  const leak = enPostGood();
  leak.noi_dung = goc(doan(chu("Số chủ đạo 7 is an analytical number. " + words(500))));
  assert.ok(kiemDinhBai(leak).loi_chan.some((m) => m.ma === "con_tieng_viet"));
  assert.ok(kiemRanhGioi("Xem lá số hôm nay", { locale: "en" }).some((m) => m.ma === "con_tieng_viet" && m.chan));
});

test("EN kiemRanhGioi blocks fake expert-reviewed and scarcity/fear CTAs", () => {
  assert.ok(kiemRanhGioi("This page is expert-reviewed for accuracy.", { locale: "en" }).some((m) => m.ma === "tham_dinh_gia" && m.chan));
  assert.deepEqual(kiemRanhGioi("This page is expert-reviewed for accuracy.", { locale: "en", choThamDinh: true }).filter((m) => m.chan), []);
  assert.ok(kiemRanhGioi("Last chance — countdown ends in 2 hours!", { locale: "en", loiMoi: true }).some((m) => m.ma === "doa" && m.chan));
});

test("Payload config, globals, collections, and migrations match localization architecture", () => {
  const read = (rel: string) => readFileSync(path.join(cmsSrc, rel), "utf8");

  const cfg = read("payload.config.ts");
  assert.match(cfg, /localization:\s*\{/);
  assert.match(cfg, /code:\s*"vi"/);
  assert.match(cfg, /code:\s*"en"/);
  assert.match(cfg, /defaultLocale:\s*"vi"/);
  assert.match(cfg, /fallback:\s*true/, "tắt fallback thì REST không kèm ?locale trả ô theo locale TRỐNG");

  // Global giao diện + Trang website / Mẫu cụm dùng localized: true (Mẫu cụm lấy trường từ NoiDungTrang + blocks/trang)
  for (const rel of [
    "globals/TrangChu.ts",
    "globals/MenuDauTrang.ts",
    "globals/DieuHuong.ts",
    "globals/LoiDiTiep.ts",
    "globals/ChuChung.ts",
    "collections/NoiDungTrang.ts",
  ]) {
    assert.match(read(rel), /localized:\s*true/, `${rel} must enable localized: true on user-facing fields`);
  }

  // Tác giả, Trang đích, Kệ mùa, Tính năng: CHƯA localization (ngoài phạm vi QTE-1b — thêm sau bằng migration riêng)
  for (const rel of ["collections/TacGia.ts", "collections/TrangDich.ts", "globals/KeMua.ts", "globals/TinhNang.ts"])
    assert.doesNotMatch(read(rel), /localized:\s*true/, `${rel} chưa thuộc phạm vi localization`);

  // Blog posts & categories use separate-document model (NO field-level localized: true)
  for (const rel of ["collections/BaiViet.ts", "collections/ChuyenMuc.ts"]) {
    const s = read(rel);
    assert.doesNotMatch(s, /localized:\s*true/, `${rel} must use separate-document model, not localized: true`);
    assert.match(s, /name:\s*"ngon_ngu"/);
    assert.match(s, /name:\s*"ban_goc"/);
    assert.match(s, /slugTheoNgonNgu/);
    assert.match(s, /kiemTrungSlugNgonNgu/);
    assert.match(s, /fields:\s*\["ngon_ngu",\s*"slug"\],\s*unique:\s*true/);
  }

  // Ô SEO của plugin mặc định localized → phải tắt, nếu không Bài viết sinh bảng bai_viet_locales
  assert.equal((read("collections/BaiViet.ts").match(/overrides:\s*\{\s*localized:\s*false\s*\}/g) ?? []).length, 3);

  // Migration do `payload migrate:create` sinh, có bước chép dữ liệu cũ sang locale vi trước khi xoá cột, và chép ngược khi down
  const migIndex = read("migrations/index.ts");
  const ten = "20261209_005918_en_localization";
  assert.match(migIndex, new RegExp(ten));
  const migFile = read(`migrations/${ten}.ts`);
  assert.match(migFile, /export async function up/);
  assert.match(migFile, /export async function down/);
  const chep = migFile.indexOf('INSERT INTO "cms"."noi_dung_trang_locales"');
  const xoa = migFile.indexOf('ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "tieu_de_seo"');
  assert.ok(chep > 0 && xoa > chep, "phải chép sang locale vi TRƯỚC khi xoá cột cũ");
  const taoBang = [...migFile.matchAll(/CREATE TABLE "cms"\."(\w+_locales)"/g)].map((m) => m[1]);
  assert.ok(taoBang.length >= 19);
  for (const b of taoBang) {
    assert.ok(migFile.includes(`INSERT INTO "cms"."${b}"`), `${b}: thiếu bước chép dữ liệu tiếng Việt`);
    assert.ok(migFile.includes(`FROM "cms"."${b}" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi'`), `${b}: down thiếu bước chép ngược`);
  }
  assert.doesNotMatch(migFile, /bai_viet_locales|chuyen_muc_locales|tac_gia_locales|trang_dich_locales/);
});

test("BLOG-HOP đợt 2: 'Cancer' viết hoa là cung Cự Giải trong bài chiêm tinh, không phải tên bệnh", () => {
  const sign = kiemRanhGioi("Aries, Gemini and Cancer are cardinal and mutable signs; Leo follows Cancer.", { ngonNgu: "en" });
  assert.ok(!sign.some((m) => m.ma === "ten_benh"), JSON.stringify(sign));
  const benh = kiemRanhGioi("Aries and Leo people worry about cancer risk.", { ngonNgu: "en" });
  assert.ok(benh.some((m) => m.ma === "ten_benh"));
  const mot = kiemRanhGioi("Cancer runs in some families, Aries or not.", { ngonNgu: "en" });
  assert.ok(mot.some((m) => m.ma === "ten_benh"));
});

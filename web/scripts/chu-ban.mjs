// UI-6 — chữ giao diện của bản dùng lớp phủ (/zh-hant, /ko; /zh-hans sinh từ zh-hant). Nguồn: chiều `en` của các bảng lib/chu + câu
// `D("…")` viết tại chỗ. Tách câu chưa viết → người viết bản xứ → gộp vào lib/ban/phu/<mã>.json. `kiem` báo câu thiếu / sai biến.
//   node scripts/chu-ban.mjs tach <mã> <tệp ra> · node scripts/chu-ban.mjs gop <mã> <tệp đã viết> · node scripts/chu-ban.mjs kiem
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({ load: (u, ctx, tiep) => (u.endsWith(".json") ? { format: "module", shortCircuit: true, source: `export default ${fs.readFileSync(fileURLToPath(u), "utf8")}` } : tiep(u, ctx)), resolve(s, ctx, tiep) {      // "@/lib/x" và đường dẫn không đuôi như trong mã web
  if (!s.startsWith("@/") && !(s.startsWith(".") && !/\.\w+$/.test(s))) return tiep(s, ctx);
  const b = s.startsWith("@/") ? path.join(WEB, s.slice(2)) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
  const f = [b, `${b}.ts`, `${b}.tsx`, `${b}/index.ts`].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  return tiep(f ? pathToFileURL(f).href : s, ctx);
} });
/** Bảng chữ mà trang công cụ của ba bản đọc: khoá lớp phủ → [tệp, tên bảng]. */
export const BANG = {
  bt: ["lib/chu/bat-tu.ts", "CHU_BAT_TU_UI"], tv: ["lib/chu/tu-vi.ts", "CHU_TU_VI_UI"], bao_cao: ["lib/chu/bao-cao.ts", "CHU_BAO_CAO"],
  hoi_dap: ["lib/chu/hoi-dap.ts", "CHU_HOI_DAP"], chung: ["lib/chu/chung.ts", "CHU_CHUNG"], lich: ["lib/chu/lich.ts", "CHU_LICH_UI"],
  tarot: ["lib/chu/tarot.ts", "CHU_TAROT_UI"], tarot_dau: ["lib/chu/cong-cu.ts", "CHU_TAROT"], thoi_gian: ["lib/chu/chan-dung.ts", "CHU_THOI_GIAN_UI"],
  chan_dung: ["lib/chu/chan-dung.ts", "CHU_CHAN_DUNG_UI"], gd: ["lib/chu/giao-dien.ts", "CHU_GIAO_DIEN"], km: ["lib/chu/ky-mon.ts", "CHU_KY_MON_UI"], kd: ["lib/chu/kinh-dich.ts", "CHU_KINH_DICH_UI"], pt: ["lib/chu/phong-thuy.ts", "CHU_PHONG_THUY_UI"], nt: ["lib/chu/nhan-tuong.ts", "CHU_NHAN_TUONG_UI"], nt_dau: ["lib/chu/cong-cu.ts", "CHU_NHAN_TUONG"], ts: ["lib/chu/than-so.ts", "CHU_THAN_SO_UI"], ts_dau: ["lib/chu/cong-cu.ts", "CHU_THAN_SO"], cs: ["lib/chu/hop-chia-se.ts", "CHU_HOP_CHIA_SE"],
};
/** Bảng chữ dạng đối tượng có hàm ghép câu (lib/chu/phu-chu.ts): khoá lớp phủ → [tệp, bảng Việt, bảng Anh]. */
export const BANG_HAM = { ct: ["lib/chu/chi-tay.ts", "CHU_CT_VI", "CHU_CT_EN"], ct_trang: ["lib/chu/chi-tay-trang.ts", "CHU_CT_TRANG_VI", "CHU_CT_TRANG_EN"], chup: ["lib/chu/chup-tay.ts", "CHU_CHUP_VI", "CHU_CHUP_EN"] };
const TRANG = ["app/bat-tu/BatTu.tsx", "app/tu-vi/TuVi.tsx", "app/tarot/Tarot.tsx", "app/thoi-gian-toi/ThoiGianToi.tsx", "app/kinh-dich/KinhDich.tsx", "app/phong-thuy/PhongThuy.tsx", "app/nhan-tuong/NhanTuong.tsx", "app/than-so/ThanSo.tsx", "components/chiem-tinh/KhungChiemTinh.tsx", "components/huyen-hoc/ONoiSinhGon.tsx", "components/ky-mon/BanKyMon.tsx", "components/ky-mon/TheoGioMay.tsx", "components/hoang-lich/XemNgayTot.tsx", "components/hoang-lich/NgayTotTheoViec.tsx", "components/hoang-lich/DoiChieuHiepKy.tsx", "components/chi-tay/ChonVanTay.tsx", "components/chi-tay/ChonChiTayTay.tsx", "components/chia-se/HopTrangBan.tsx"];
/** Trang xem ngày tốt chỉ kéo lớp chữ của nó (dựng ở máy chủ, đi cùng HTML). */
const TRANG_LICH = ["components/hoang-lich/XemNgayTot.tsx", "components/hoang-lich/DoiChieuHiepKy.tsx", "components/ky-mon/KyMonTheoNgay.tsx"], BANG_LICH = ["lich", "km", "gd", "chung", "ten"];
export const lopLich = (p) => lopRieng(p, TRANG_LICH, BANG_LICH);
export const lopKm = (p) => lopRieng(p, TRANG_KM, BANG_KM);
function lopRieng(p, trang, bang) {
  // Nhãn đóng của bảng trượt (ui/sheet.tsx) đọc thẳng `ban.phu.cau.Close`, không qua D("…") vì ngân sách tải trang → luôn kéo theo.
  const cau = cauTaiCho(trang).set("Close", {}), ra = Object.fromEntries(bang.map((k) => [k, p[k] ?? {}]));
  ra.cau = Object.fromEntries(Object.entries(p.cau ?? {}).filter(([k]) => cau.has(k)));
  return JSON.stringify(ra, null, 1) + "\n";
}
/** Trang Kỳ Môn: cũng dựng ở máy chủ, chỉ kéo lớp chữ của nó. */
const TRANG_KM = ["components/ky-mon/BanKyMon.tsx", "components/ky-mon/TheoGioMay.tsx"], BANG_KM = ["km", "gd", "chung", "ten"];
/** BA-8 — trang Chỉ tay: dựng ở máy chủ, chỉ kéo lớp chữ của nó. */
const TRANG_CT = ["components/chi-tay/ChupBanTay.tsx", "components/chi-tay/ChonVanTay.tsx", "components/chi-tay/ChonChiTayTay.tsx", "components/nhan-tuong/DoiChieuTuongMenh.tsx"], BANG_CT = ["cs", "ct", "ct_trang", "chup", "nt", "gd", "chung", "ten"];
export const lopCt = (p) => lopRieng(p, TRANG_CT, BANG_CT);
/** Hộp chia sẻ TRANG: chỉ tải khi người đọc bấm nút. */
export const lopCs = (p) => lopRieng(p, ["components/chia-se/HopTrangBan.tsx"], ["cs"]);
/** BA-11 — ô nơi sinh trong form đầu trang của ba bản: chỉ chữ của ô. */
export const lopNs = (p) => JSON.stringify({ gd: Object.fromEntries(Object.entries(p.gd ?? {}).filter(([k]) => k.startsWith("ns.") || ["hs.dang_tai", "hs.mui_gio_noi_sinh", "hs.chon_mui_gio", "hs.may_ban"].includes(k))) }, null, 1) + "\n";
const doc = (ma) => { const p = path.join(WEB, "lib/ban/phu", `${ma}.json`); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {}; };

function doThi(goc = TRANG) {
  const thay = new Map();
  const tim = (tu, s) => {
    const b = s.startsWith("@/") ? path.join(WEB, s.slice(2)) : s.startsWith(".") ? path.resolve(path.dirname(tu), s) : null;
    return b && ["", ".tsx", ".ts", "/index.tsx", "/index.ts"].map((e) => b + e).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  };
  const di = (f) => {
    if (thay.has(f) || !/\.tsx?$/.test(f)) return;
    const t = fs.readFileSync(f, "utf8"); thay.set(f, t);
    for (const m of t.matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)) { const r = tim(f, m[1]); if (r) di(r); }
  };
  goc.forEach((t) => di(path.join(WEB, t)));
  return thay;
}
/** Câu `D("…")` trong mọi tệp ba trang công cụ kéo theo. */
export function cauTaiCho(goc) {
  const ra = new Map();
  for (const [f, t] of doThi(goc)) {
    if (!t.includes("components/khung/cau") || f.endsWith("khung/cau.ts")) continue;
    const sf = ts.createSourceFile(f, t, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const v = (n) => {
      if (ts.isCallExpression(n) && n.expression.getText(sf) === "D" && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) {
        const vi = n.parent && ts.isConditionalExpression(n.parent) ? n.parent.whenFalse.getText(sf).slice(0, 300) : undefined;
        if (!ra.has(n.arguments[0].text)) ra.set(n.arguments[0].text, { o: path.relative(WEB, f), vi });
      }
      ts.forEachChild(n, v);
    };
    v(sf);
  }
  return ra;
}
export async function nguon() {
  const ra = [];
  for (const [k, [tep, ten]] of Object.entries(BANG)) {
    const b = (await import(pathToFileURL(path.join(WEB, tep)).href))[ten];
    for (const [kh, o] of Object.entries(b)) if (o.en) ra.push({ i: `${k}|${kh}`, o: ten, vi: o.mac_dinh, en: o.en });
  }
  const { traiChu } = await import(pathToFileURL(path.join(WEB, "lib/chu/phu-chu.ts")).href);
  for (const [k, [tep, vi, en]] of Object.entries(BANG_HAM)) {
    const b = await import(pathToFileURL(path.join(WEB, tep)).href), v = traiChu(b[vi]);
    for (const [kh, x] of Object.entries(traiChu(b[en]))) if (x.trim(" ;")) ra.push({ i: `${k}|${kh}`, o: tep, vi: v[kh], en: x });
  }
  for (const [c, x] of cauTaiCho()) ra.push({ i: `cau|${c}`, o: x.o, vi: x.vi, en: c });
  return ra;
}
const BIEN = /\{[^{}]*\}/g, bien = (s) => [...new Set(s.match(BIEN) ?? [])].sort().join();
/** Tên tổ chức hỗ trợ khủng hoảng: người gọi cần đúng tên này, không dịch. */
const TEN_TO_CHUC = /Befrienders|SOS|findahelpline/g;
export function loi(ma, en, s) {
  if (typeof s !== "string" || !s.trim()) return "thiếu";
  if (bien(en) !== bien(s)) return `biến khác: cần ${bien(en)}`;
  const la = s.replace(BIEN, "").replace(TEN_TO_CHUC, "").match(/[A-Za-zÀ-ỹ]{2,}/g)?.filter((w) => !/^(hieuban|pdf|ai|qr|utc|gps|com|fps|gmt|png|zoom|google|maps|chrome|safari|tab|shift|delete|enter|esc|ctrl|km|webgl)$/i.test(w));
  return la?.length ? `còn chữ Latin ${la.slice(0, 3)}` : null;
}
async function main() {
  const [viec, ma, tep] = process.argv.slice(2), ds = await nguon();
  if (viec && viec !== "kiem" && !["zh-hant", "zh-hans", "ko"].includes(ma)) { console.error("Thiếu mã ngôn ngữ: zh-hant | zh-hans | ko"); process.exit(2); }
  if (viec === "ten") {      // tên riêng dự phòng (vòng 12 chi, năm hành…): một nguồn với engine kb/data/<mã>/ten_en.json
    const p = doc(ma), t = JSON.parse(fs.readFileSync(path.join(WEB, "../engine/app/kb/data", ma, "ten_en.json"), "utf8")), ra = {};
    for (const muc of [t.can_chi, t.phongthuy, t.lich]) for (const [nhom, b] of Object.entries(muc ?? {})) for (const [k, v] of Object.entries(b ?? {})) if (v?.en) ra[`${nhom}|${k}`] = v.en;
    p.ten = ra;
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `${ma}.json`), JSON.stringify(p, null, 1) + "\n");
    console.log(ma, Object.keys(ra).length, "tên");
  } else if (viec === "lich") {
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `lich-${ma}.json`), lopLich(doc(ma)));
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `km-${ma}.json`), lopKm(doc(ma)));
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `ct-${ma}.json`), lopCt(doc(ma)));
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `ns-${ma}.json`), lopNs(doc(ma)));
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `cs-${ma}.json`), lopCs(doc(ma)));
  } else if (viec === "tach") {
    const p = doc(ma), con = ds.filter((x) => { const [k] = x.i.split("|"); return p[k]?.[x.i.slice(k.length + 1)] === undefined; });
    fs.writeFileSync(tep, "[\n" + con.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
    console.log(ma, con.length, "câu cần viết /", ds.length);
  } else if (viec === "gop") {
    const p = doc(ma), moi = JSON.parse(fs.readFileSync(tep, "utf8")), en = new Map(ds.map((x) => [x.i, x.en]));
    let sai = 0;
    for (const [i, s] of Object.entries(moi)) {
      const e = en.has(i) ? loi(ma, en.get(i), s) : "khoá lạ";
      if (e) { sai++; console.log(i.slice(0, 80), e, "|", String(s).slice(0, 60)); continue; }
      const k = i.split("|")[0]; (p[k] ??= {})[i.slice(k.length + 1)] = s;
    }
    fs.mkdirSync(path.join(WEB, "lib/ban/phu"), { recursive: true });
    fs.writeFileSync(path.join(WEB, "lib/ban/phu", `${ma}.json`), JSON.stringify(p, null, 1) + "\n");
    console.log(ma, Object.keys(moi).length - sai, "câu ghi,", sai, "lỗi");
    process.exitCode = sai ? 1 : 0;
  } else {
    let sai = 0;
    for (const m of ["zh-hant", "zh-hans", "ko"]) {
      const p = doc(m);
      for (const x of ds) { const k = x.i.split("|")[0], e = loi(m, x.en, p[k]?.[x.i.slice(k.length + 1)]); if (e) { sai++; if (sai < 40) console.log(m, x.i.slice(0, 90), e); } }
    }
    console.log(sai ? `${sai} câu thiếu / sai` : `đủ ${ds.length} câu × 3 bản`);
    process.exitCode = sai ? 1 : 0;
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

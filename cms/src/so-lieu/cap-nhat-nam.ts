// CMS-14 — soạn bản cập nhật cho bài có năm sắp cũ ("Sinh con năm 2026…" → 2027). Hàm thuần, tất định, không AI.
// Nguyên tắc: máy chỉ đổi điều engine TÍNH được (số năm, can chi, ngày Tết, ngày đầu / cuối tháng âm); đoạn nào còn điều máy không
// chắc thì đặt dấu "[Cần đọc lại cho 2027: …]" ngay trước đoạn đó. Kiểm định chặn xuất bản tới khi không còn dấu nào.
import NAM_JSON from "./nam.json" with { type: "json" };
import { timSoLieu } from "./index.ts";

type Thang = { t: number; nhuan: boolean; tu: string; den: string };
export type Nam = { nam: number; can: string; chi: string; con: string; con_en: string; hanh_can_en: string; nap_am: string; hanh: string; nhuan: number; tet: string;
  thang: Thang[]; hop: string[]; xung: string; tam_tai: string[] };
export const NAM = new Map((NAM_JSON as unknown as { nam: Nam[] }).nam.map((n) => [n.nam, n]));
export const DAU_CAN_DOC = "[Cần đọc lại cho ";

export type Nut = { type?: string; text?: string; tag?: string; children?: Nut[]; fields?: Record<string, unknown>; value?: unknown; [k: string]: unknown };
export type BaiNam = { tieu_de?: string | null; slug?: string | null; ngon_ngu?: string | null; mo_ta_ngan?: string | null; tra_loi_nhanh?: string | null; tu_khoa_chinh?: string | null;
  tu_khoa_phu?: unknown; the?: unknown; meta?: { title?: string | null; description?: string | null; [k: string]: unknown } | null; noi_dung?: unknown;
  hoi_dap?: { cau_hoi?: string | null; tra_loi?: string | null; [k: string]: unknown }[] | null; nguon?: { ten?: string | null; url?: string | null }[] | null };
export type CanDoc = { cho: string; ly_do: string };
export type KetQuaNam = { data: Record<string, unknown>; da_doi: number; lech_lich: number; can_doc: CanDoc[] };

const THANG_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tach = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return { y: y!, m: m!, d: d! }; };
const dmy = (iso: string) => { const { y, m, d } = tach(iso); return `${d}/${m}/${y}`; };
const thoatRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** "Hỏa / Hoả", "Thủy / Thuỷ": bài viết theo cả hai kiểu bỏ dấu. */
const haiKieu = (s: string) => thoatRe(s.normalize("NFC")).replace(/Thuỷ/g, "(?:Thuỷ|Thủy)").replace(/Hoả/g, "(?:Hoả|Hỏa)");

type Moc = { cu: string; moi: string };
/** Mốc ngày của năm cũ → mốc tương ứng năm mới (cùng tháng âm). */
function moc(a: Nam, b: Nam) {
  const cap = a.thang.flatMap((t) => { const moi = b.thang.find((x) => x.t === t.t && x.nhuan === t.nhuan); return moi ? [{ cu: t, moi }] : []; });
  return { cap, don: cap.flatMap(({ cu, moi }): Moc[] => [{ cu: cu.tu, moi: moi.tu }, { cu: cu.den, moi: moi.den }]) };
}
const lech = (iso: string, ngay: number) => { const { y, m, d } = tach(iso); return new Date(Date.UTC(y, m - 1, d + ngay)).toISOString().slice(0, 10); };
const khop = (iso: string, d: string, m: string, y?: string) => { const t = tach(iso); return t.d === Number(d) && t.m === Number(m) && (!y || t.y === Number(y)); };
/** Khoảng ngày trong bài ứng với tháng âm nào: nhận cả khi mỗi đầu lệch một ngày (bài chép sai hoặc theo lịch nước khác). */
const gan = (iso: string, d: string, m: string, y?: string) => [0, -1, 1].some((k) => khop(lech(iso, k), d, m, y));

const KHOANG = (nh: string) => String.raw`(?<![\d/])(\d{1,2})([/.])(\d{1,2})(?:\2(20\d{2}))?(\s*(?:–|—|-|${nh})\s*)(\d{1,2})[/.](\d{1,2})(?:[/.](20\d{2}))?(?![\d/])`;
const NGAY = String.raw`(\d{1,2})([/.])(\d{1,2})(?:\2(20\d{2}))?(?![\d/])`;
type Ngu = { a: Nam; b: Nam; en: boolean; cap: ReturnType<typeof moc>["cap"]; don: Moc[]; dem0: boolean; coNgay: boolean; doi: number; lech: number; la: Set<string> };

/** Đổi mọi điều chắc chắn trong một đoạn chữ; mốc không đối chiếu được đi vào `g.la`. */
export function doiChu(s: string, g: Ngu): string {
  const { a, b } = g, Y = a.nam, Z = b.nam, k = Z - Y;
  // Ngày đã đổi giữ chỗ bằng ký tự riêng để các bước sau (đổi số năm) không đụng lần hai.
  const giu: string[] = [];
  const cho = (x: string) => { giu.push(x); g.doi++; return `\uE000${giu.length - 1}\uE001`; };
  const so = (n: number) => (g.dem0 && n < 10 ? `0${n}` : String(n));
  const viet = (iso: string, sep: string, y0: string | undefined, yDung: number) => {
    const { y, m, d } = tach(iso);
    return `${so(d)}${sep}${so(m)}${y0 || y !== yDung ? `${sep}${y}` : ""}`;
  };
  const la = (x: string) => { g.la.add(x.trim()); return x; };
  let t = s;
  if (g.coNgay) t = t.replace(new RegExp(KHOANG("đến|tới|to"), "g"), (goc, d1, s1, m1, y1, giua, d2, m2, y2) => {
    const c = g.cap.find((x) => gan(x.cu.tu, d1, m1, y1) && gan(x.cu.den, d2, m2, y2));
    if (!c) return goc;
    if (!khop(c.cu.tu, d1, m1) || !khop(c.cu.den, d2, m2)) g.lech++;
    const y2m = tach(c.moi.den).y;
    return cho(viet(c.moi.tu, s1, y1, y2 ? y2m : tach(c.moi.tu).y) + giua + viet(c.moi.den, s1, y2, y2m));
  });
  const motNgay = (goc: string, d: string, m: string, y: string | undefined, ra: (iso: string) => string) => {
    const c = g.don.find((x) => khop(x.cu, d, m, y));
    if (!c) { if (y ? Number(y) === Y || Number(y) === Y + 1 : g.coNgay) la(goc); return y ? cho(goc) : goc; }
    if (!y && !g.coNgay) return goc;
    return cho(ra(c.moi));
  };
  t = t.replace(new RegExp(`(?<![\\d/])${NGAY}`, "g"), (goc, d, sep, m, y) => (Number(m) > 12 || Number(d) > 31 ? goc : motNgay(goc, d, m, y, (iso) => viet(iso, sep, y, tach(iso).y))));
  t = t.replace(/(?<!\d)(\d{1,2}) tháng (\d{1,2})(?: năm (20\d{2}))?(?!\d)/g, (goc, d, m, y) =>
    motNgay(goc, d, m, y, (iso) => { const n = tach(iso); return `${n.d} tháng ${n.m}${y ? ` năm ${n.y}` : ""}`; }));
  if (g.en) t = t.replace(new RegExp(`\\b(${THANG_EN.map((x) => `${x}|${x.slice(0, 3)}`).join("|")})\\.? (\\d{1,2})(?:, (20\\d{2}))?(?!\\d)`, "g"), (goc, ten: string, d, y) =>
    motNgay(goc, d, String(THANG_EN.findIndex((x) => x.startsWith(ten.slice(0, 3))) + 1), y, (iso) => { const n = tach(iso), x = THANG_EN[n.m - 1]!; return `${ten.length > 3 || x.length === 3 ? x : x.slice(0, 3)} ${n.d}${y ? `, ${n.y}` : ""}`; }));
  // "tháng 2/2027", "tháng 2 năm 2026": tháng dương ứng với năm mới chưa chắc giống → giữ nguyên, để người viết đọc.
  t = t.replace(/(tháng )?(?<![\d/])(\d{1,2})(\/| năm )(20\d{2})(?!\d)/gi, (goc, chu, _m, _s, y) => ((chu || _s === "/") && (Number(y) === Y || Number(y) === Y + 1) ? (la(goc), cho(goc)) : goc));
  t = t.replace(new RegExp(`(?<!\\d)${Y}(\\s*[–—-]\\s*)${Y + 1}(?!\\d)`, "g"), (_x, n) => cho(`${Z}${n}${Z + 1}`));
  t = t.replace(new RegExp(`(?<![\\d.,/])${Y}(?![\\d/]|[.,]\\d)`, "g"), () => cho(String(Y + k)));
  if (g.en) t = t.replace(new RegExp(`\\b${a.hanh_can_en} ${a.con_en}\\b`, "g"), () => cho(`${b.hanh_can_en} ${b.con_en}`));
  t = t.replace(new RegExp(`${a.can} ${a.chi}`, "g"), () => cho(`${b.can} ${b.chi}`));
  if (a.nap_am !== b.nap_am) t = t.replace(new RegExp(haiKieu(a.nap_am), "gi"), () => cho(b.nap_am));
  return t.replace(/\uE000(\d+)\uE001/g, (_x, i) => giu[Number(i)]!);
}

const chuCua = (n: Nut): string => (typeof n.text === "string" ? n.text : n.type === "linebreak" ? "\n" : (n.children ?? []).map(chuCua).join(n.type === "tablerow" || n.type === "list" ? " · " : ""));
const duyet = (n: Nut, f: (n: Nut) => void) => { f(n); (n.children ?? []).forEach((c) => duyet(c, f)); };
/** Link trong site có năm trong đường dẫn (/nam/2026/…, /lich-am/2026, …-thang-3-2026): trang năm sau cũng có → đổi theo. */
const doiLink = (u: string, Y: number, Z: number) => (/^\/(?!\/)|^https?:\/\/(www\.)?hieuban\.com\//.test(u) ? u.replace(new RegExp(`(^|[/-])${Y}(?=$|[/?#])`, "g"), `$1${Z}`) : u);

const l0 = (link: string[], Y: number, Z: number) => link.find((u) => u.includes(String(Y)) && doiLink(u, Y, Z) === u);
function lyDoCua(van: string, link: string[], g: Ngu): string[] {
  const { a, b } = g, Y = a.nam, ra: string[] = [];
  if (g.la.size) ra.push(`mốc ${[...g.la].slice(0, 3).map((x) => `“${x}”`).join(", ")} chưa đối chiếu được (Tết ${b.nam} là ${dmy(b.tet)}, năm âm kết thúc ${dmy(b.thang.at(-1)!.den)})`);
  if (!l0(link, Y, b.nam) && new RegExp(`(?:theo|nguồn|according to)\\s[^.,;:]{0,40}${Y}`, "iu").test(van)) ra.push(`đoạn dẫn một nguồn của năm ${Y}`);
  const l = l0(link, Y, b.nam);
  if (l) ra.push(`link nguồn nói về ${Y} (${l.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)})`);
  const vanTru = van.replace(new RegExp(`${a.can} ${a.chi}|${b.can} ${b.chi}|${a.hanh_can_en} ${a.con_en}`, "g"), "");
  const conGiap = g.en ? new RegExp(`\\b${a.con_en}s?\\b`) : new RegExp(`(?<!\\p{L})(?:(?:năm|tuổi|con|giáp) (?:${a.chi}|${a.con})|mệnh ${haiKieu(a.hanh)})(?!\\p{L})`, "iu");
  if (conGiap.test(vanTru)) ra.push(g.en ? `it describes the ${a.con_en} year` : `nói riêng về năm ${a.chi} (${a.con.toLocaleLowerCase("vi")}): năm ${b.nam} hợp tuổi ${b.hop.join(", ")}, xung tuổi ${b.xung}, Tam tai tuổi ${b.tam_tai.join(", ")}`);
  if (a.nhuan !== b.nhuan && /tháng nhuận|năm nhuận|12 tháng âm|13 tháng/i.test(van)) ra.push(b.nhuan ? `năm ${b.nam} nhuận tháng ${b.nhuan}, có 13 tháng âm` : `năm ${b.nam} không nhuận, có 12 tháng âm`);
  return ra;
}

/** Bản cập nhật của bài: dữ liệu mới + danh sách chỗ người viết phải đọc. `altAnh`: mã ảnh → alt (ảnh nói về năm cũ thì nhắc thay). */
export function doiNam(bai: BaiNam, tu: number, den: number, altAnh: Record<string, string> = {}): KetQuaNam {
  const a = NAM.get(tu), b = NAM.get(den);
  if (!a || !b) throw new Error(`Chưa có dữ kiện năm ${tu} hoặc ${den}.`);
  const { cap, don } = moc(a, b), en = bai.ngon_ngu === "en";
  const kq: KetQuaNam = { data: {}, da_doi: 0, lech_lich: 0, can_doc: [] };
  const coMoc = (van: string) => [...van.matchAll(new RegExp(`(?<![\\d/])${NGAY}`, "g"))].some((m) => m[4] && don.some((x) => { const t = tach(x.cu); return t.d === Number(m[1]) && t.m === Number(m[3]) && t.y === Number(m[4]); }))
    || (/tháng (âm|giêng|chạp)|tháng \p{L}+ âm/iu.test(van) && /\d{1,2}[/.]\d{1,2}/.test(van));
  const ngu = (van: string): Ngu => ({ a, b, en, cap, don, dem0: /(?<!\d)0\d[/.]\d|\d[/.]0\d/.test(van), coNgay: coMoc(van), doi: 0, lech: 0, la: new Set() });
  /** Ví dụ tính với một năm khác ("2026 trừ 1990 cộng 1"): đổi số là sai phép tính → không đụng. */
  const namKhac = (van: string) => [...van.matchAll(/(?<![\d.,/])(1[89]\d{2}|20\d{2})(?![\d]|[.,]\d)/g)].map((m) => Number(m[1])).find((y) => y !== tu && y !== tu + 1);
  const nhacCu = (van: string) => new RegExp(`(?<!\\d)${tu}(?!\\d)|${a.can} ${a.chi}`).test(van);
  const gop = (g: Ngu) => { kq.da_doi += g.doi; kq.lech_lich += g.lech; };
  const loi = (ds: string[], trong = false) => `${DAU_CAN_DOC}${den}: ${ds.join("; ")}. ${trong ? "Sửa câu sau rồi xoá phần trong ngoặc này" : "Sửa đoạn dưới rồi xoá dòng này"}.]`;

  const chuoi = (s: unknown, cho: string, dau: boolean): string => {
    const v = String(s ?? "");
    if (!v.trim()) return v;
    const nk = namKhac(v);
    if (nk && nhacCu(v)) { const ds = [`có năm ${nk} đi cùng ${tu}, tính lại tay`]; kq.can_doc.push({ cho, ly_do: ds[0]! }); return dau ? `${loi(ds, true)} ${v}` : v; }
    const g = ngu(v), m = doiChu(v, g), ds = lyDoCua(v, [], g);
    gop(g);
    if (ds.length) kq.can_doc.push({ cho, ly_do: ds.join("; ") });
    return ds.length && dau ? `${loi(ds, true)} ${m}` : m;
  };
  const ngan = (s: unknown) => { const v = String(s ?? ""); const g = ngu(v); const m = doiChu(v, g); kq.da_doi += g.doi; return m; };   // tiêu đề, từ khoá, thẻ

  const goc = structuredClone((bai.noi_dung as { root?: Nut } | null)?.root ?? null);
  if (goc) {
    let muc = "Đoạn mở đầu";
    goc.children = (goc.children ?? []).flatMap((n): Nut[] => {
      const van = chuCua(n);
      if (n.type === "heading") muc = `Mục “${van.trim().slice(0, 60)}”`;
      if (n.type === "block") {
        const ma = String(n.fields?.ma ?? ""), moi = ma.replace(new RegExp(`-${tu}$`), `-${den}`);
        if (ma !== moi) { if (timSoLieu(moi)) { n.fields = { ...n.fields, ma: moi }; kq.da_doi++; } else { const ds = [`chưa có số liệu ${den} cho khối này`]; kq.can_doc.push({ cho: muc, ly_do: ds[0]! }); return [ghiChu(loi(ds)), n]; } }
        const truoc = kq.can_doc.length;
        for (const k of ["tieu_de", "noi_dung", "loi_moi"]) if (typeof n.fields?.[k] === "string") n.fields = { ...n.fields, [k]: chuoi(n.fields[k], muc, false) };
        return kq.can_doc.length > truoc ? [ghiChu(loi(kq.can_doc.slice(truoc).map((x) => x.ly_do))), n] : [n];
      }
      if (n.type === "upload") {
        const alt = altAnh[String(typeof n.value === "object" && n.value ? (n.value as { id: unknown }).id : n.value)] ?? "";
        if (!new RegExp(`(?<!\\d)${tu}(?!\\d)`).test(alt)) return [n];
        const ds = [`ảnh dưới đây nói về ${tu}, thay ảnh mới`];
        kq.can_doc.push({ cho: muc, ly_do: ds[0]! });
        return [ghiChu(loi(ds)), n];
      }
      const link: string[] = [];
      duyet(n, (x) => { if (x.type === "link" && typeof x.fields?.url === "string") link.push(x.fields.url); });
      const lienQuan = nhacCu(van) || coMoc(van) || link.some((u) => u.includes(String(tu)));
      if (!lienQuan && !lyDoCua(van, link, ngu(van)).length) return [n];
      const nk = namKhac(van), g = ngu(van);
      if (nk && nhacCu(van)) { const ds = [`có năm ${nk} đi cùng ${tu}, tính lại tay`]; kq.can_doc.push({ cho: muc, ly_do: ds[0]! }); return [ghiChu(loi(ds)), n]; }
      duyet(n, (x) => {
        if (typeof x.text === "string") x.text = doiChu(x.text, g);
        if (x.type === "link" && typeof x.fields?.url === "string") { const u = doiLink(x.fields.url, tu, den); if (u !== x.fields.url) { x.fields = { ...x.fields, url: u }; g.doi++; } }
      });
      if (n.type === "heading") muc = `Mục “${chuCua(n).trim().slice(0, 60)}”`;
      gop(g);
      const ds = lyDoCua(van, link, g);
      if (!ds.length && nhacCu(chuCua(n))) ds.push(`còn nhắc năm ${tu}`);
      if (!ds.length) return [n];
      kq.can_doc.push({ cho: muc, ly_do: ds.join("; ") });
      return [ghiChu(loi(ds)), n];
    });
    kq.data.noi_dung = { ...(bai.noi_dung as object), root: goc };
  }
  kq.data.tieu_de = ngan(bai.tieu_de);
  kq.data.mo_ta_ngan = chuoi(bai.mo_ta_ngan, "Sapo", true);
  kq.data.tra_loi_nhanh = chuoi(bai.tra_loi_nhanh, "Trả lời nhanh", true);
  if (bai.tu_khoa_chinh) kq.data.tu_khoa_chinh = ngan(bai.tu_khoa_chinh);
  for (const k of ["tu_khoa_phu", "the"] as const) if (Array.isArray(bai[k])) kq.data[k] = (bai[k] as unknown[]).map((x) => (typeof x === "string" ? ngan(x) : x));
  if (bai.meta) kq.data.meta = { ...bai.meta, title: ngan(bai.meta.title), description: ngan(bai.meta.description) };
  if (bai.hoi_dap?.length) kq.data.hoi_dap = bai.hoi_dap.map((h, i) => ({ ...h, cau_hoi: ngan(h.cau_hoi), tra_loi: chuoi(h.tra_loi, `Hỏi đáp câu ${i + 1}`, true) }));
  for (const n of bai.nguon ?? []) if (String(n?.ten ?? "").includes(String(tu)) || String(n?.url ?? "").includes(String(tu))) kq.can_doc.push({ cho: "Nguồn tham khảo", ly_do: `“${n?.ten}” là nguồn của năm ${tu}` });
  return kq;
}

const ghiChu = (text: string): Nut => ({ type: "paragraph", version: 1, format: "", indent: 0, direction: "ltr", textFormat: 1, textStyle: "", children: [{ type: "text", text, version: 1, format: 1, detail: 0, mode: "normal", style: "" }] });

/** Đường dẫn bỏ hẳn năm ("sinh-con-nam-2026-thang-nao-dep" → "sinh-con-thang-nao-dep"): năm sau chỉ đổi nội dung, không phải đổi link nữa. */
export function slugBoNam(slug: string, tu: number): string {
  const s = slug.replace(new RegExp(`(^|-)(?:(?:nam|year|in)-)?${tu}(?=-|$)`), "$1").replace(/-{2,}/g, "-").replace(/^-|-$/g, "");
  return s.split("-").length >= 3 ? s : slug;
}

/** Soát khoảng ngày của tháng âm trong một bài: khoảng nào ứng với một tháng âm nhưng lệch một ngày thì trả chỗ sai + mốc đúng (lịch Việt Nam).
 *  Chỉ xét khoảng ngày gần trọn một tháng (28–30 ngày) nên không đụng khoảng ngày thường. */
export function soatNgayAm(van: string): { viet: string; dung: string }[] {
  if (!/âm|lunar/i.test(van)) return [];
  const ra: { viet: string; dung: string }[] = [];
  for (const m of van.matchAll(new RegExp(KHOANG("đến|tới|to"), "g"))) {
    const [goc, d1, , m1, y1, , d2, m2, y2] = m;
    const y = Number(y2 ?? y1);
    if (!y) continue;
    const ds = [...(NAM.get(y - 1)?.thang ?? []), ...(NAM.get(y)?.thang ?? [])];
    const t = ds.find((x) => gan(x.tu, d1!, m1!, y1) && gan(x.den, d2!, m2!, y2));
    if (t && (!khop(t.tu, d1!, m1!) || !khop(t.den, d2!, m2!))) ra.push({ viet: goc.trim(), dung: `${dmy(t.tu)}–${dmy(t.den)}` });
  }
  return ra;
}

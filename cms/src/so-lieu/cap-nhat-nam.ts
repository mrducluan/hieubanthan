// CMS-14 — soạn bản cập nhật cho bài có năm sắp cũ ("Sinh con năm 2026…" → 2027). Hàm thuần, tất định, không AI.
// Nguyên tắc "đóng mặc định": máy chỉ đổi điều engine TÍNH được VÀ ngữ cảnh nói rõ (số năm, can chi, ngày Tết, ngày đầu / cuối tháng âm,
// thứ trong tuần của ngày vừa đổi). Mọi thứ khác còn dính tới thời gian (ngày lạ, năm kế tiếp, số liệu, câu trích, link ngoài, số tuổi)
// đều được đánh dấu "[Cần đọc lại cho 2027: …]"; câu nào đổi năm là thành sai (trích dẫn, số liệu, câu nhắc cả hai năm) thì giữ NGUYÊN VĂN.
// Đổi năm trong một câu văn thì máy KHÔNG biết câu còn đúng không ("2026 là năm giữa của Tam tai") → mọi câu bị đổi năm mà không có dấu riêng
// được gom vào MỘT dấu ở đầu bài: không câu nào lên web khi chưa ai đọc. Xét theo từng đơn vị nhỏ (đoạn, dòng bảng, mục danh sách). Kiểm định chặn xuất bản tới khi không còn dấu nào.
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
export type DaDoi = { truoc: string; sau: string; lan: number };
export type KetQuaNam = { data: Record<string, unknown>; da_doi: number; lech_lich: number; can_doc: CanDoc[]; /** Mọi chỗ máy đã đổi, gộp trùng: Chủ biên đọc bảng này thay vì dò cả bài. */ bang: DaDoi[] };

const THANG_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tach = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return { y: y!, m: m!, d: d! }; };
const dmy = (iso: string) => { const { y, m, d } = tach(iso); return `${d}/${m}/${y}`; };
const thoatRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** "Hỏa / Hoả", "Thủy / Thuỷ": bài viết theo cả hai kiểu bỏ dấu. */
const haiKieu = (s: string) => thoatRe(s.normalize("NFC")).replace(/Thuỷ/g, "(?:Thuỷ|Thủy)").replace(/Hoả/g, "(?:Hoả|Hỏa)");

const CAN_CHI = (n: Pick<Nam, "can" | "chi">) => `(?<!\\p{L})${n.can}[ -]${n.chi}(?!\\p{L})`;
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
/** Một ngày: có năm thì nhận cả "/", ".", "-"; không năm thì CHỈ "/" ("17.2" là số thập phân, "17-2" là khoảng). */
const NGAY = String.raw`(?<![\d/.,-])(\d{1,2})(?:([/.-])(\d{1,2})\2(20\d{2})|/(\d{1,2}))(?![\d/]|[.,-]\d)`;
const NGAY_CHU = String.raw`(?<!\d)(\d{1,2}) tháng (\d{1,2})(?:,? năm (20\d{2}))?(?!\d)`;
const EN_THANG = `(${THANG_EN.map((x) => `${x}|${x.slice(0, 3)}`).join("|")})`;
/** Ngày lễ dương lịch cố định: năm nào cũng vậy, không phải mốc cần tính lại. */
const LE = new Set(["1/1", "14/2", "8/3", "30/4", "1/5", "1/6", "27/7", "2/9", "10/10", "20/10", "31/10", "20/11", "24/12", "25/12", "31/12"]);
const PHAN_SO = new Set(["1/2", "1/3", "2/3", "1/4", "3/4", "24/7"]);
const SAU_PHAN_SO = /^\s*(?:%|(?:tuổi|cung|tháng|năm(?! 20)|người|bài|mục|lá|quẻ|điểm|sao|hành|con giáp|phần|trường|số|months?|people|years|signs|cases|of)(?!\p{L}))/iu;
const NHAN_LE = /quốc khánh|giải phóng|lao động|giáng sinh|noel|valentine|tình nhân|phụ nữ|nhà giáo|thiếu nhi|tết dương|năm mới dương|halloween|christmas|new year's day/iu;
/** Số hiệu văn bản ("12/2026/NĐ-CP"): không phải ngày tháng. */
const SO_HIEU = /(?<!\d)\d{1,4}\/20\d{2}\/[\p{Lu}\d-]+/gu;
const NOI_MOC = String.raw`(?:là|vào|rơi|nhằm|đúng|bắt đầu|kết thúc|từ|đến|tới|ngày|dương lịch|âm lịch|lịch|năm đó|năm nay|năm|is|was|falls?|fell|begins?|starts?|on|the|[:(,–-]|${"\uE000"}\d+${"\uE001"}|20\d{2}|chủ nhật|thứ \p{L}+|\p{L}+day)`;
/** Chữ ngay TRƯỚC ngày nói thẳng đây là Tết / tháng âm, giữa hai bên chỉ có từ nối ("Tết Bính Ngọ 2026 rơi vào thứ Ba, …"). "Sau Tết, ngày …" thì không. */
const TRUOC_TET = new RegExp(String.raw`(?<!(?:sau|trước|hết|nghỉ|qua|dịp|gần|cận|trong|ngoài|after|before) )(?<!\p{L})(?:(?:mùng|mồng) (?:1|một)(?: tháng (?:1|giêng))?(?: âm(?: lịch)?)?(?: tết)?|tết|tet|(?:lunar|vietnamese|chinese) new year)(?: nguyên đán| âm lịch| ta)?(?: \p{Lu}\p{Ll}* \p{Lu}\p{Ll}*)?(?:\s*${NOI_MOC})*\s*$`, "u");
const SAU_TET = /^\s*(?:\(|,|là|chính là|nhằm|is|was)?\s*(?:ngày )?(?:(?:mùng|mồng) (?:1|một)(?!\d)|tết(?! dương)|tet(?!\p{L})|lunar new year)/iu;
const TRUOC_THANG = new RegExp(String.raw`(?<!\p{L})tháng (?:giêng|chạp|\p{L}+ âm|\d{1,2} âm)(?: lịch)?(?:\s*${NOI_MOC})*\s*$`, "iu");
const CO_AM = /(?<!\p{L})(?:âm|giêng|chạp|tết|tet|mùng|mồng|nguyên đán|lunar|new year)(?!\p{L})/iu;
const THU_VI = ["Chủ Nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
const THU_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const RE_THU = String.raw`(?<!\p{L})(?:chủ nhật|thứ (?:hai|ba|tư|năm|sáu|bảy|[2-7](?!\\d))|${THU_EN.join("|")})(?!\p{L})`;
const thuCua = (iso: string) => { const { y, m, d } = tach(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const vietThu = (cu: string, iso: string) => {
  const k = thuCua(iso);
  if (/day$/i.test(cu)) return THU_EN[k]!;
  if (/\d/.test(cu) && k) return cu.replace(/\d/, String(k + 1));
  const x = THU_VI[k]!;
  return /^\p{Lu}/u.test(cu) ? x[0]!.toUpperCase() + x.slice(1) : x;
};

type Ngu = { a: Nam; b: Nam; en: boolean; cap: ReturnType<typeof moc>["cap"]; don: Moc[]; dem0: boolean;
  /** Đoạn / mục / đầu bảng nói về tháng âm hay Tết. */ am: boolean; /** Trong bảng có ngày không phải mốc tháng âm → ô ngày đứng một mình không đủ chắc. */ banLan: boolean;
  /** Chữ cả dòng bảng, để ô ngày đứng một mình biết dòng nói về gì. */ dong: string; /** Số chỗ đã tính lại thứ trong tuần. */ thu: number;
  doi: number; lech: number; la: Set<string>; bang: [string, string][] };

const amThuan = (truoc: string, sau: string) => /(?:mùng|mồng|rằm|ngày âm|(?<!tháng \p{L}{1,8} )âm lịch(?: là| ngày)?)\s*$/iu.test(truoc) || /^\s*\(?\s*(?:âm(?!\p{L})|al(?!\p{L})|lunar)/iu.test(sau);
const laPhanSo = (d: string, m: string, truoc: string, sau: string) => SAU_PHAN_SO.test(sau) || (PHAN_SO.has(`${Number(d)}/${Number(m)}`) && !/(?:ngày|từ|đến|tới|on)\s*$/iu.test(truoc));
/** Mọi chỗ trong chữ trông như một ngày cần xét lại (bỏ phân số, ngày lễ cố định, ngày âm). */
function ngayTrong(van: string): { d: string; m: string; y?: string }[] {
  const ra: { d: string; m: string; y?: string }[] = [];
  const xet = (d: string, m: string, y: string | undefined, i: number, dai: number, gach: boolean) => {
    const truoc = van.slice(Math.max(0, i - 30), i), sau = van.slice(i + dai, i + dai + 20);
    if (Number(m) > 12 || Number(d) > 31 || !Number(d) || !Number(m)) return;
    if (!y && (LE.has(`${Number(d)}/${Number(m)}`) || amThuan(truoc, sau) || (gach && laPhanSo(d, m, truoc, sau)))) return;
    ra.push({ d, m, y });
  };
  for (const x of van.matchAll(new RegExp(NGAY, "g"))) xet(x[1]!, (x[3] ?? x[5])!, x[4], x.index, x[0].length, true);
  for (const x of van.matchAll(new RegExp(NGAY_CHU, "g"))) xet(x[1]!, x[2]!, x[3], x.index, x[0].length, false);
  return ra;
}

/** Đổi mọi điều chắc chắn trong một đoạn chữ; mốc không đối chiếu được đi vào `g.la`. */
export function doiChu(s: string, g: Ngu): string {
  const { a, b } = g, Y = a.nam, Z = b.nam, k = Z - Y;
  // Chỗ đã xét giữ bằng ký tự riêng để các bước sau (đổi số năm) không đụng lần hai. `iso`: ngày mới, để tính lại thứ trong tuần.
  const giu: { x: string; iso?: string }[] = [];
  const cat = (x: string, iso?: string) => { giu.push({ x, iso }); return `\uE000${giu.length - 1}\uE001`; };
  const cho = (x: string, goc: string, iso?: string) => { if (x !== goc) { g.doi++; g.bang.push([goc.trim(), x.trim()]); } return cat(x, iso); };
  const la = (x: string, them = "") => { g.la.add(x.trim() + them); return cat(x); };
  const so = (n: number) => (g.dem0 && n < 10 ? `0${n}` : String(n));
  const viet = (iso: string, sep: string, y0: string | undefined, yDung: number) => {
    const { y, m, d } = tach(iso);
    return `${so(d)}${sep}${so(m)}${y0 || y !== yDung ? `${sep}${y}` : ""}`;
  };
  let t = s.replace(SO_HIEU, (x) => cat(x));
  t = t.replace(new RegExp(KHOANG("đến|tới|to"), "g"), (goc, d1, s1, m1, y1, giua, d2, m2, y2) => {
    if (!(g.am || y1 || y2) || (s1 === "." && !y1 && !y2)) return goc;
    const c = g.cap.find((x) => gan(x.cu.tu, d1, m1, y1) && gan(x.cu.den, d2, m2, y2));
    if (!c) return goc;
    if (!khop(c.cu.tu, d1, m1) || !khop(c.cu.den, d2, m2)) g.lech++;
    const y2m = tach(c.moi.den).y;
    return cho(viet(c.moi.tu, s1, y1, y2 ? y2m : tach(c.moi.tu).y) + giua + viet(c.moi.den, s1, y2, y2m), goc);
  });
  /** Một ngày đứng riêng: chỉ đổi khi là mốc tháng âm VÀ chữ sát bên nói về âm lịch / Tết (hoặc cả ô bảng chỉ có ngày đó). */
  const motNgay = (goc: string, d: string, m: string, y: string | undefined, i: number, ca: string, ra: (iso: string) => string): string => {
    const truoc = ca.slice(Math.max(0, i - 90), i), sau = ca.slice(i + goc.length, i + goc.length + 25), dm = `${Number(d)}/${Number(m)}`;
    if (Number(m) > 12 || Number(d) > 31 || !Number(d) || !Number(m)) return goc;
    if (amThuan(truoc, sau)) return y && Number(y) === Y ? cho(goc.replace(y, String(Z)), goc) : cat(goc);   // ngày ÂM: tháng ngày giữ nguyên
    if (!y && goc.includes("/") && laPhanSo(d, m, truoc, sau)) return cat(goc);
    if (y && Number(y) !== Y && Number(y) !== Y + 1) return cat(goc);
    const c = g.don.find((x) => khop(x.cu, d, m, y)), motMinh = ca.trim() === goc.trim(), tet = c?.cu === a.tet;
    const hoa = (x: string) => x.replace(/(Tết|Tet|Mùng|Mồng|Lunar|New Year|Vietnamese|Chinese|Một|Là|Vào|Ngày|Từ|Năm|Dương|Âm|Chủ|Thứ)/g, (w) => w.toLowerCase());
    const chac = c && ((tet && (TRUOC_TET.test(hoa(truoc)) || SAU_TET.test(sau))) || TRUOC_THANG.test(truoc)
      || (motMinh && ((g.am && !g.banLan) || (tet && /(?:mùng|mồng) (?:1|một)(?!\d)/iu.test(g.dong)))));
    if (c && chac) return cho(ra(c.moi), goc, c.moi);
    if (LE.has(dm) && (!y || NHAN_LE.test(ca))) return y ? cho(goc.replace(y, String(Number(y) + k)), goc, `${Number(y) + k}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`) : cat(goc);
    return la(goc, c ? ` (nếu là đầu hay cuối tháng âm thì năm ${Z} là ${dmy(c.moi)})` : "");
  };
  t = t.replace(/(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)/g, (goc, y, m, d, i, ca) => motNgay(goc, d, m, y, i, ca, (iso) => iso));
  t = t.replace(new RegExp(NGAY, "g"), (goc, d, sep, m, y, m0, i, ca) => motNgay(goc, d, m ?? m0, y, i, ca, (iso) => viet(iso, sep ?? "/", y, tach(iso).y)));
  t = t.replace(/(?<![\d/])\d{1,2}([/.-])\d{1,2}\1(\d{2})(?!\d|[/.]\d)/g, (goc, _s, yy) => (Number(yy) === Y % 100 || Number(yy) === (Y + 1) % 100 ? la(goc) : goc));
  t = t.replace(new RegExp(NGAY_CHU, "g"), (goc, d, m, y, i, ca) =>
    motNgay(goc, d, m, y, i, ca, (iso) => { const n = tach(iso); return `${n.d} tháng ${n.m}${y ? ` năm ${n.y}` : ""}`; }));
  if (g.en) {
    const ten = (cu: string, n: { m: number }) => { const x = THANG_EN[n.m - 1]!; return cu.length > 3 || x.length === 3 ? x : x.slice(0, 3); };
    const th = (x: string) => String(THANG_EN.findIndex((q) => q.startsWith(x.slice(0, 3))) + 1);
    t = t.replace(new RegExp(`\\b${EN_THANG}\\.? (\\d{1,2})(?:, (20\\d{2}))?(?!\\d)`, "g"), (goc, x: string, d, y, i, ca) =>
      motNgay(goc, d, th(x), y, i, ca, (iso) => { const n = tach(iso); return `${ten(x, n)} ${n.d}${y ? `, ${n.y}` : ""}`; }));
    t = t.replace(new RegExp(`(?<!\\d)(\\d{1,2}) ${EN_THANG}\\b\\.?(?: (20\\d{2}))?`, "g"), (goc, d, x: string, y, i, ca) =>
      motNgay(goc, d, th(x), y, i, ca, (iso) => { const n = tach(iso); return `${n.d} ${ten(x, n)}${y ? ` ${n.y}` : ""}`; }));
    t = t.replace(new RegExp(`\\b${EN_THANG} (${Y}|${Y + 1})\\b`, "g"), (goc) => la(goc));
  }
  // Thứ trong tuần đứng cạnh ngày vừa đổi → tính lại; còn thứ nào khác trong đoạn có ngày thì nhắc.
  const oThu = (x: string, i: string) => { const iso = giu[Number(i)]?.iso; if (!iso) return null; g.thu++; return cho(vietThu(x, iso), x); };
  t = t.replace(new RegExp(`(${RE_THU})(,? (?:ngày )?\\(?)\uE000(\\d+)\uE001`, "giu"), (goc, x, giua, i) => { const m = oThu(x, i); return m ? `${m}${giua}\uE000${i}\uE001` : goc; });
  t = t.replace(new RegExp(`\uE000(\\d+)\uE001(,? ?\\(?)(${RE_THU})`, "giu"), (goc, i, giua, x) => { const m = oThu(x, i); return m ? `\uE000${i}\uE001${giua}${m}` : goc; });
  // Ngày viết cách, viết bằng chữ ("17 / 2 / 2026", "17 tháng Hai", "ngày mười bảy tháng hai").
  t = t.replace(/(?<!\d)\d{1,2} \/ \d{1,2}(?: \/ 20\d{2})?(?!\d)/g, (goc) => la(goc));
  t = t.replace(/(?<!(?:mùng|mồng|rằm) )(?:(?<!\d)\d{1,2}|(?<!\p{L})ngày (?:mười|hai mươi|ba mươi)(?: \p{Ll}+)?) tháng (?:một|hai|ba|tư|năm|sáu|bảy|tám|chín|mười)(?!\p{L})(?! âm)(?: năm)?(?: 20\d{2})?/giu, (goc) => la(goc));
  // "tháng 2/2027", "tháng 2 năm 2026": tháng dương ứng với năm mới chưa chắc giống → giữ nguyên, để người viết đọc.
  t = t.replace(/(tháng )?(?<![\d/])(\d{1,2})(\/| năm )(20\d{2})(?!\d)/gi, (goc, chu, _m, _s, y) => ((chu || _s === "/") && (Number(y) === Y || Number(y) === Y + 1) ? la(goc) : goc));
  t = t.replace(new RegExp(`(?<!\\d)${Y}(\\s*[–—-]\\s*)${Y + 1}(?!\\d)`, "g"), (goc, n) => cho(`${Z}${n}${Z + 1}`, goc));
  t = t.replace(new RegExp(`(?<![\\d.,/])${Y}(?![\\d/]|[.,]\\d)`, "g"), (goc) => cho(String(Z), goc));
  if (g.en) t = t.replace(new RegExp(`\\b${a.hanh_can_en} ${a.con_en}\\b`, "g"), (goc) => cho(`${b.hanh_can_en} ${b.con_en}`, goc));
  t = t.replace(new RegExp(CAN_CHI(a), "giu"), (goc) => {
    const x = `${b.can}${goc.includes("-") ? "-" : " "}${b.chi}`;
    return cho(goc === goc.toLocaleUpperCase("vi") ? x.toLocaleUpperCase("vi") : goc === goc.toLocaleLowerCase("vi") ? x.toLocaleLowerCase("vi") : x, goc);
  });
  if (a.nap_am !== b.nap_am) t = t.replace(new RegExp(haiKieu(a.nap_am), "gi"), (goc) => cho(b.nap_am, goc));
  return t.replace(/\uE000(\d+)\uE001/g, (_x, i) => giu[Number(i)]!.x);
}

const chuCua = (n: Nut): string => (typeof n.text === "string" ? n.text : n.type === "linebreak" ? "\n" : (n.children ?? []).map(chuCua).join(n.type === "tablerow" || n.type === "list" ? " · " : ""));
const duyet = (n: Nut, f: (n: Nut) => void) => { f(n); (n.children ?? []).forEach((c) => duyet(c, f)); };
const trongSite = (u: string) => /^(?:\/(?!\/)|#)|^https?:\/\/(www\.)?hieuban\.com(?:\/|$)/.test(u);
/** Link tới cụm trang CÓ MỌI NĂM (/nam/2026/…, /lich-am/2026, …-thang-3-2026) → đổi theo. Trang khác có năm trong đường dẫn (bài blog, trang chiến
 *  dịch, trang một ngày): không chắc năm sau có → giữ và nhắc. */
const TRANG_NAM = (Y: number) => new RegExp(`^((?:https?://(?:www\\.)?hieuban\\.com)?/(?:nam|lich-am|xem-tuoi-lam-nha|tuoi-xong-dat|xem-sao-han|phong-thuy/huong-xau-nam)/|(?:https?://(?:www\\.)?hieuban\\.com)?/xem-ngay-tot/(?:[a-z-]+-)?thang-\\d{1,2}-)${Y}(?=$|[/?#])`);
const doiLink = (u: string, Y: number, Z: number) => u.replace(TRANG_NAM(Y), `$1${Z}`);

// Câu mang số liệu hoặc dẫn nguồn: con số thuộc về đúng năm đó, đổi năm là thành sai sự thật.
const NGUON_THUONG = /(?<!\p{L})(?:theo|nguồn|according to)[\s:]+(?:(?:các|những|một|the|a) )?(?:báo cáo|số liệu|thống kê|nghiên cứu|khảo sát|điều tra|dữ liệu|công bố|bộ (?:y tế|công an|giáo dục|lao động|tài chính|xây dựng)|report|survey|data|study|statistics)/iu;
const NGUON_TEN = /(?<!\p{L})(?:[Tt]heo|[Nn]guồn:?|[Aa]ccording to) (?!(?:Tết|Lập|Bát|Tứ|Tử|Can|Âm|Dương|Tam|Ngũ|Kinh|Hiệp|Phong|Thần|Lịch|Hiểu|Năm|Tháng|Thái|Kim|Hoang|Vietnamese|Chinese|Hieuban)(?!\p{L}))\p{Lu}\p{L}*/u;
const SO_LIEU = /(?<!\p{L})(?:thống kê|khảo sát|điều tra|số liệu|báo cáo|dự báo|tổng cục|survey|statistics|forecast)(?!\p{L})|(?<![\d.,])(?!20\d{2}(?!\d))\d+(?:[.,]\d+)*\s*(?:%|(?:triệu|tỷ|tỉ|nghìn|ngàn|đồng|vnd|usd|người|trẻ|em bé|million|billion|percent|people|births)(?!\p{L}))/iu;
const LA_NAM = (y: number) => `(?<![\\d.])${y}(?!\\d|\\.\\d)`;
const CAN = "Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý", CHI = "Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi";
const CAN_CHI_BAT_KY = `(?<!\\p{L})(?:(?:${CAN})[ -](?:${CHI})|(?:Jia|Yi|Bing|Ding|Wu|Ji|Geng|Xin|Ren|Gui) (?:Zi|Chou|Yin|Mao|Chen|Si|Wu|Wei|Shen|You|Xu|Hai))(?!\\p{L})`;
const LOI_NGUOI = /(?:nói|viết|cho biết|chia sẻ|nhận định|khẳng định|cho rằng|said|says|wrote)[^.“"«]{0,25}[“"«]/iu;
const SU_KIEN = /(?<!\p{L})(?:luật|nghị định|thông tư|(?:có )?hiệu lực|world cup|olympic|sea games|asiad|bầu cử|đăng lần đầu|cập nhật|xuất bản|phát hành|ra mắt|first published|updated|released)(?!\p{L})/iu;
/** Điều tính lại theo từng năm: hướng kiêng, sao năm, tuổi hợp / xung, Tam tai, cung phi, tiết khí, ngày lễ theo lịch, con số cộng từ năm. */
const DAC_NAM = new RegExp(String.raw`(?<!\p{L})(?:[Tt]am [Tt]ai|Kim [Ll]âu|Hoang [Ốố]c|Thái Tuế|Tuế Phá|Tam Sát|Ngũ Hoàng|Nhị Hắc|[Ss]ao hạn|(?:[Hh]ướng|[Pp]hía) (?:chính )?(?:Đông|Tây|Nam|Bắc)|[Pp]hương (?:chính )?(?:Nam|Bắc|(?:Đông|Tây) (?:Nam|Bắc))|[Cc]ung phi|cung (?:Khảm|Khôn|Chấn|Tốn|Càn|Đoài|Cấn|Ly)|(?:[Tt]uổi|[Nn]ăm|[Cc]on|[Gg]iáp|[Xx]ung|[Hh]ợp) (?:${CHI}|Chuột|Trâu|Hổ|Mèo|Rồng|Rắn|Ngựa|Dê|Khỉ|Gà|Chó|Heo|Lợn)|(?:can|chi|hành|mệnh) \p{Lu}\p{L}*|[Nn]ăm (?:thế giới|cá nhân|phổ quát)|Lập [Xx]uân|Đông [Cc]hí|Hạ [Cc]hí|Xuân [Pp]hân|Thu [Pp]hân|Thanh [Mm]inh|Trung [Tt]hu|Đoan [Nn]gọ|Vu [Ll]an|Tai Sui|personal year|universal year|(?:Rat|Ox|Tiger|Cat|Rabbit|Dragon|Snake|Horse|Goat|Monkey|Rooster|Dog|Pig)s?)(?!\p{L})|\d\s*\+\s*\d|(?<!\p{L})[Ss]ố \d{1,2}(?![\d.,]|\p{L})|(?<![\d/.-])(?!1[23] tháng)\d{1,3} (?:ngày|tháng(?!\s+\d)|tuần|days|weeks)(?!\p{L})`, "gu");
const NAM_NOI = /(?<!\p{L})(?:năm nay|năm ngoái|năm trước|năm sau|năm tới|sang năm|this year|last year|next year)(?!\p{L})/iu;
const TUOI = /(?<!(?:từ|trên|dưới|đủ|sau|trước|khoảng|ngoài|hơn|over|under|from) )(?<![\d–-])\d{1,3} (?:tuổi|years? old)(?!\p{L})/iu;
const THANG_MO = /(?:đầu|giữa|cuối) tháng \d{1,2}(?!\d)|tháng \d{1,2} dương|(?:early|mid|late)[ -](?:January|February|March|April|May|June|July|August|September|October|November|December)/iu;
const cauTrong = (van: string) => van.split(/(?<=[.!?…])\s+|\n+| · /);

const NAM_HAI_SO = /(?<![\d/])\d{1,2}([/.-])\d{1,2}\1\d{2}(?!\d|[/.]\d)/;

type Xet = { /** Giữ nguyên văn cả đơn vị. */ giu: boolean; ds: string[] };
/** Xét TRƯỚC khi đổi: câu nào đổi năm là thành sai → giữ nguyên, nói vì sao. */
function xetTruoc(vanGoc: string, tu: number, a: Nam, trich = false): Xet {
  const van = vanGoc.replace(SO_HIEU, "");
  const coY = new RegExp(`${LA_NAM(tu)}|${CAN_CHI(a)}`, "iu"), ds: string[] = [];
  const nk = [...van.matchAll(/(?<![\d.,/])(1[89]\d{2}|20\d{2})(?![\d]|[.,]\d)/g)].map((m) => Number(m[1])).find((y) => y !== tu && y !== tu + 1);
  if (nk && coY.test(van)) ds.push(`có năm ${nk} đi cùng ${tu}, tính lại tay`);
  if (trich && coY.test(van)) ds.push(`câu trích của năm ${tu}, không đổi lời người khác`);
  // Năm kế tiếp đứng riêng ("sang năm 2027"): dời cả hai hay chỉ một là tuỳ ý câu, máy không đoán.
  const rieng = van.replace(new RegExp(`${tu}\\s*[–—-]\\s*${tu + 1}`, "g"), "").replace(new RegExp(NGAY, "g"), "").replace(new RegExp(NGAY_CHU, "g"), "")
    .replace(/\d{1,2}(?:\/| năm )20\d{2}/g, "").replace(new RegExp(`${EN_THANG}\\.? (?:\\d{1,2},? )?20\\d{2}`, "g"), "").replace(/20\d{2}-\d{2}-\d{2}/g, "");
  if (new RegExp(`(?<![\\d.,/])${tu + 1}(?![\\d/]|[.,]\\d)`).test(rieng)) ds.push(coY.test(rieng) ? `nhắc cả ${tu} và ${tu + 1}` : `nhắc riêng năm ${tu + 1}`);
  // Can chi khác đi cùng (năm trước, năm sau, tháng, ngày): "tới năm Đinh Mùi", "tháng Canh Dần".
  const kc = coY.test(van) ? [...van.matchAll(new RegExp(CAN_CHI_BAT_KY, "gu"))].map((m) => m[0]).find((x) => x.toLocaleLowerCase("vi").replace("-", " ") !== `${a.can} ${a.chi}`.toLocaleLowerCase("vi")) : undefined;
  if (kc) ds.push(`có can chi khác đi cùng: “${kc}”`);
  if (coY.test(van) && LOI_NGUOI.test(van)) ds.push(`lời của người khác nói về năm ${tu}`);
  const sk = cauTrong(van).find((c) => coY.test(c) && SU_KIEN.test(c));
  if (sk) ds.push(`việc xảy ra đúng năm ${tu}: “${sk.trim().slice(0, 70)}${sk.trim().length > 70 ? "…" : ""}”`);
  const sl = cauTrong(van).find((c) => coY.test(c) && (NGUON_THUONG.test(c) || NGUON_TEN.test(c) || SO_LIEU.test(c)));
  if (sl) ds.push(`số liệu hoặc nguồn của năm ${tu}: “${sl.trim().slice(0, 70)}${sl.trim().length > 70 ? "…" : ""}”`);
  return { giu: ds.length > 0, ds };
}

type Link = { url: string; chu: string };
/** Xét SAU khi đổi: phần còn lại máy không tự chắc được. */
function lyDoCua(van: string, link: Link[], g: Ngu, coNam: boolean): string[] {
  const { a, b } = g, Y = a.nam, ra: string[] = [];
  if (g.la.size) ra.push(`mốc ${[...g.la].slice(0, 4).map((x) => `“${x}”`).join(", ")}${g.la.size > 4 ? ` và ${g.la.size - 4} mốc nữa` : ""} chưa đối chiếu được (Tết ${b.nam} là ${dmy(b.tet)}, năm âm kết thúc ${dmy(b.thang.at(-1)!.den)})`);
  const l = link.find((x) => (x.url.includes(String(Y)) && doiLink(x.url, Y, b.nam) === x.url) || (!trongSite(x.url) && new RegExp(LA_NAM(Y)).test(x.chu)));
  if (l) ra.push(`link ${trongSite(l.url) ? "tới trang riêng của" : "nguồn nói về"} ${Y} (${l.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)})`);
  const vanTru = van.replace(new RegExp(`${a.can} ${a.chi}|${b.can} ${b.chi}|${a.hanh_can_en} ${a.con_en}`, "g"), "");
  const conGiap = g.en ? new RegExp(`\\b${a.con_en}s?\\b`) : new RegExp(`(?<!\\p{L})(?:(?:năm|tuổi|con|giáp) (?:${a.chi}|${a.con})|mệnh ${haiKieu(a.hanh)})(?!\\p{L})`, "iu");
  if (conGiap.test(vanTru)) ra.push(g.en ? `it describes the ${a.con_en} year` : `nói riêng về năm ${a.chi} (${a.con.toLocaleLowerCase("vi")}): năm ${b.nam} hợp tuổi ${b.hop.join(", ")}, xung tuổi ${b.xung}, Tam tai tuổi ${b.tam_tai.join(", ")}`);
  if (a.nhuan !== b.nhuan && /nhuận|1[23] tháng|mười (?:hai|ba) tháng|36[56] ngày|leap/iu.test(van)) ra.push(b.nhuan ? `năm ${b.nam} nhuận tháng ${b.nhuan}, có 13 tháng âm` : `năm ${b.nam} không nhuận, có 12 tháng âm`);
  else if (coNam) { const x = [...new Set([...vanTru.matchAll(DAC_NAM)].map((m) => m[0].trim()))]; if (x.length) ra.push(`điều tính riêng cho từng năm: ${x.slice(0, 4).map((y) => `“${y}”`).join(", ")}`); }
  const thu = [...van.matchAll(new RegExp(RE_THU, "giu"))].filter((m) => !/^thứ (?:hai|ba|tư|năm)$/u.test(m[0]) || /(?:vào|là|ngày|sáng|chiều|tối|:|\|)\s*$/iu.test(van.slice(0, m.index))).length;
  if (thu > g.thu && (coNam || g.am || ngayTrong(van).length)) ra.push("có thứ trong tuần, năm mới sẽ khác");
  if (g.doi && /(?:^| · )\s*\d{1,3}\s*(?=$| · )/.test(van)) ra.push("có con số đi cùng ngày vừa đổi (số ngày của tháng?)");
  if (coNam && TUOI.test(van)) ra.push(`có số tuổi, mà sang ${b.nam} thì tuổi thay đổi`);
  if ((coNam || g.am) && THANG_MO.test(van)) ra.push(`có tháng dương ước chừng “${THANG_MO.exec(van)![0]}” (Tết ${b.nam} là ${dmy(b.tet)})`);
  return ra;
}

/** Bản cập nhật của bài: dữ liệu mới + danh sách chỗ người viết phải đọc. `altAnh`: mã ảnh → alt (ảnh nói về năm cũ thì nhắc thay). */
export function doiNam(bai: BaiNam, tu: number, den: number, altAnh: Record<string, string> = {}): KetQuaNam {
  const a = NAM.get(tu), b = NAM.get(den);
  if (!a || !b) throw new Error(`Chưa có dữ kiện năm ${tu} hoặc ${den}.`);
  const { cap, don } = moc(a, b), en = bai.ngon_ngu === "en";
  const kq: KetQuaNam = { data: {}, da_doi: 0, lech_lich: 0, can_doc: [], bang: [] };
  const laMoc = (x: { d: string; m: string; y?: string }) => don.some((c) => khop(c.cu, x.d, x.m, x.y));
  const ngu = (van: string, boi = "", banLan = false): Ngu => ({ dong: van, thu: 0, a, b, en, cap, don, dem0: /(?<!\d)0\d[/.-]\d|\d[/.-]0\d(?!\d*%)/.test(van),
    am: CO_AM.test(`${boi} ${van}`), banLan, doi: 0, lech: 0, la: new Set(), bang: [] });
  const nhacCu = (van: string) => new RegExp(`${LA_NAM(tu)}|${CAN_CHI(a)}`, "iu").test(van.replace(SO_HIEU, ""));
  /** Câu bị đổi năm mà không có dấu riêng → gom lại cho người đọc. Khoảng ngày của tháng âm là số engine tính, không cần. */
  const daDoiNam: string[] = [];
  const cauMoi = (van: string) => { for (const c of cauTrong(van)) if (new RegExp(`${LA_NAM(den)}|${LA_NAM(den + 1)}|${CAN_CHI(b)}`, "iu").test(c.replace(new RegExp(KHOANG("đến|tới|to"), "g"), "")) || NAM_NOI.test(c)) daDoiNam.push(c.replace(/\s+/g, " ").trim()); };
  const gop = (g: Ngu) => {
    kq.da_doi += g.doi; kq.lech_lich += g.lech;
    for (const [truoc, sau] of g.bang) { const x = kq.bang.find((y) => y.truoc === truoc && y.sau === sau); if (x) x.lan++; else kq.bang.push({ truoc, sau, lan: 1 }); }
  };
  const loi = (ds: string[], trong = false) => `${DAU_CAN_DOC}${den}: ${ds.join("; ")}. ${trong ? "Sửa câu sau rồi xoá phần trong ngoặc này" : "Sửa đoạn dưới rồi xoá dòng này"}.]`;

  const mot = (v: string, boi = ""): { ra: string; ds: string[] } => {
    const tr = xetTruoc(v, tu, a);
    if (tr.giu) return { ra: v, ds: tr.ds };
    const g = ngu(v, boi), m = doiChu(v, g), ds = lyDoCua(v, [], g, nhacCu(v));
    gop(g);
    if (!ds.length && (g.doi || NAM_NOI.test(v)) && v !== bai.tieu_de && v !== bai.meta?.title && !/\?\s*$/.test(v)) cauMoi(m);
    return { ra: m, ds };
  };
  const chuoi = (s: unknown, cho: string, dau: boolean): string => {
    const v = String(s ?? "");
    if (!v.trim()) return v;
    const { ra, ds } = mot(v);
    if (ds.length) kq.can_doc.push({ cho, ly_do: ds.join("; ") });
    return ds.length && dau ? `${loi(ds, true)} ${ra}` : ra;
  };
  /** Chữ ngắn không chèn dấu được (tiêu đề, mô tả SEO, câu hỏi): chỗ ngờ gom thành một dấu ở đầu thân bài để vẫn chặn xuất bản. */
  const ngoai: string[] = [];
  const ngan = (s: unknown, cho?: string) => {
    const v = String(s ?? "");
    if (!cho) { const g = ngu(v); const m = doiChu(v, g); kq.da_doi += g.doi; return m; }   // từ khoá, thẻ
    const { ra, ds } = mot(v);
    if (ds.length) { kq.can_doc.push({ cho, ly_do: ds.join("; ") }); ngoai.push(`${cho}: ${ds.join("; ")}`); }
    return ra;
  };

  kq.data.tieu_de = ngan(bai.tieu_de, "Tiêu đề");
  if (bai.meta) kq.data.meta = { ...bai.meta, title: ngan(bai.meta.title, "Tiêu đề SEO"), description: ngan(bai.meta.description, "Mô tả SEO") };
  if (bai.hoi_dap?.length) kq.data.hoi_dap = bai.hoi_dap.map((h, i) => ({ ...h, cau_hoi: ngan(h.cau_hoi, `Câu hỏi ${i + 1}`), tra_loi: chuoi(h.tra_loi, `Hỏi đáp câu ${i + 1}`, true) }));

  const goc = structuredClone((bai.noi_dung as { root?: Nut } | null)?.root ?? null);
  if (goc) {
    let muc = "Đoạn mở đầu", dauMuc = "", dauGoc = "";
    /** Đổi một đơn vị (đoạn, dòng bảng, mục danh sách) tại chỗ; trả lý do cần đọc lại. */
    const donVi = (n: Nut, boi: string, banLan: boolean, trich: boolean): string[] => {
      const van = chuCua(n), link: Link[] = [];
      duyet(n, (x) => { if (x.type === "link" && typeof x.fields?.url === "string") link.push({ url: x.fields.url, chu: chuCua(x) }); });
      const lienQuan = nhacCu(van) || new RegExp(`(?<!\\d)${tu + 1}(?!\\d)`).test(van) || ngayTrong(van).length > 0 || NAM_HAI_SO.test(van) || NAM_NOI.test(van) || nhacCu(dauGoc) || new RegExp(CAN_CHI(NAM.get(tu + 1) ?? b), "iu").test(van) || link.some((x) => x.url.includes(String(tu)));
      if (!lienQuan && !lyDoCua(van, link, ngu(van, boi), false).length) return [];
      const tr = xetTruoc(van, tu, a, trich);
      if (tr.giu) return tr.ds;
      const g = ngu(van, boi, banLan);
      const doi = (x: Nut, ngoaiSite: boolean) => {
        if (typeof x.text === "string" && !ngoaiSite) x.text = doiChu(x.text, g);
        if (x.type === "link" && typeof x.fields?.url === "string") {
          const u = doiLink(x.fields.url, tu, den);
          if (u !== x.fields.url) { g.doi++; g.bang.push([x.fields.url, u]); x.fields = { ...x.fields, url: u }; }
          ngoaiSite = !trongSite(u);
        }
        (x.children ?? []).forEach((c) => doi(c, ngoaiSite));
      };
      doi(n, false);
      gop(g);
      const ds = lyDoCua(van, link, g, nhacCu(van) || nhacCu(dauGoc));
      if (!ds.length && (g.doi || NAM_NOI.test(van)) && n.type !== "heading") cauMoi(chuCua(n));
      if (!ds.length && nhacCu(chuCua(n))) ds.push(`còn nhắc năm ${tu}`);
      return ds;
    };
    goc.children = (goc.children ?? []).flatMap((n): Nut[] => {
      const van = chuCua(n);
      if (n.type === "heading") { if (n.tag !== "h3" || !nhacCu(dauGoc)) dauGoc = van; dauMuc = van; muc = `Mục “${van.trim().slice(0, 60)}”`; }
      if (n.type === "block") {
        const ma = String(n.fields?.ma ?? ""), moi = ma.replace(new RegExp(`-${tu}$`), `-${den}`);
        if (ma !== moi) { if (timSoLieu(moi)) { n.fields = { ...n.fields, ma: moi }; kq.da_doi++; } else { const ds = [`chưa có số liệu ${den} cho khối này`]; kq.can_doc.push({ cho: muc, ly_do: ds[0]! }); return [ghiChu(loi(ds)), n]; } }
        const truoc = kq.can_doc.length;
        for (const k of ["tieu_de", "noi_dung", "loi_moi"]) if (typeof n.fields?.[k] === "string") n.fields = { ...n.fields, [k]: chuoi(n.fields[k], muc, false) };
        return kq.can_doc.length > truoc ? [ghiChu(loi(kq.can_doc.slice(truoc).map((x) => x.ly_do))), n] : [n];
      }
      if (n.type === "upload") {
        const alt = altAnh[String(typeof n.value === "object" && n.value ? (n.value as { id: unknown }).id : n.value)] ?? "";
        if (!nhacCu(alt)) return [n];
        const ds = [`ảnh dưới đây nói về ${tu}, thay ảnh mới`];
        kq.can_doc.push({ cho: muc, ly_do: ds[0]! });
        return [ghiChu(loi(ds)), n];
      }
      const nho = n.type === "table" || n.type === "list" ? (n.children ?? []) : [n], nhieu = nho.length > 1;
      const boi = `${dauMuc} ${n.type === "table" ? chuCua(nho[0] ?? {}) : ""}`, banLan = nhieu && ngayTrong(van).some((x) => !laMoc(x));
      // Nhiều dòng cùng một lý do → nói một lần, kèm tên vài dòng.
      const theo = new Map<string, string[]>();
      for (const x of nho) { const ten = chuCua(x).replace(/\s+/g, " ").trim().slice(0, 40); for (const d of donVi(x, boi, banLan, n.type === "quote")) theo.set(d, [...(theo.get(d) ?? []), ten]); }
      if (n.type === "heading") { dauMuc = chuCua(n); muc = `Mục “${dauMuc.trim().slice(0, 60)}”`; }
      if (!theo.size) return [n];
      const ds = [...theo].map(([d, ten]) => (nhieu ? `dòng ${ten.slice(0, 2).map((x) => `“${x}”`).join(", ")}${ten.length > 2 ? ` và ${ten.length - 2} dòng nữa` : ""}: ${d}` : d));
      const gon = ds.length > 5 ? [...ds.slice(0, 5), `và ${ds.length - 5} chỗ nữa trong khối này`] : ds;
      kq.can_doc.push({ cho: muc, ly_do: gon.join("; ") });
      return [ghiChu(loi(gon)), n];
    });
    if (ngoai.length) goc.children = [ghiChu(`${DAU_CAN_DOC}${den}: ${ngoai.join("; ")}. Sửa các ô đó rồi xoá dòng này.]`), ...(goc.children ?? [])];
    kq.data.noi_dung = { ...(bai.noi_dung as object), root: goc };
  }
  kq.data.mo_ta_ngan = chuoi(bai.mo_ta_ngan, "Sapo", true);
  kq.data.tra_loi_nhanh = chuoi(bai.tra_loi_nhanh, "Trả lời nhanh", true);
  if (bai.tu_khoa_chinh) kq.data.tu_khoa_chinh = ngan(bai.tu_khoa_chinh);
  for (const k of ["tu_khoa_phu", "the"] as const) if (Array.isArray(bai[k])) kq.data[k] = (bai[k] as unknown[]).map((x) => (typeof x === "string" ? ngan(x) : x));
  const goi = (kq.data.noi_dung as { root: Nut } | undefined)?.root;
  if (daDoiNam.length && goi) {
    const ds = [...new Set(daDoiNam)], k = ds.length;
    const gon = ds.slice(0, 12).map((c) => `“${c.slice(0, 110)}${c.length > 110 ? "…" : ""}”`).join("; ");
    goi.children = [ghiChu(`${DAU_CAN_DOC}${den}: ${k} câu máy chỉ đổi số năm, đọc xem còn đúng không: ${gon}${k > 12 ? `; và ${k - 12} câu nữa (tìm “${den}” trong bài)` : ""}. Đúng hết thì xoá dòng này.]`), ...(goi.children ?? [])];
    kq.can_doc.push({ cho: "Đầu bài", ly_do: `${k} câu máy chỉ đổi số năm, đọc lướt xem còn đúng không` });
  }
  for (const n of bai.nguon ?? []) if (String(n?.ten ?? "").includes(String(tu)) || String(n?.url ?? "").includes(String(tu))) kq.can_doc.push({ cho: "Nguồn tham khảo", ly_do: `“${n?.ten}” là nguồn của năm ${tu}` });
  kq.bang.sort((x, y) => y.lan - x.lan);
  return kq;
}

const ghiChu = (text: string): Nut => ({ type: "paragraph", version: 1, format: "", indent: 0, direction: "ltr", textFormat: 1, textStyle: "", children: [{ type: "text", text, version: 1, format: 1, detail: 0, mode: "normal", style: "" }] });

/** Ghi chú duyệt: chỗ cần đọc trước, rồi bảng "trước → sau"; vừa trong `toiDa` ký tự (ô ghi chú giới hạn 2000). */
export function ghiChuNam(kq: Pick<KetQuaNam, "da_doi" | "lech_lich" | "can_doc" | "bang">, tu: number, den: number, toiDa = 1950): string {
  const dong = [`CMS-14: máy soạn bản ${den} từ bài ${tu}, đổi ${kq.da_doi} chỗ.`,
    ...(kq.lech_lich ? [`Bài cũ ghi lệch ${kq.lech_lich} mốc tháng âm, bản này đã dùng ngày đúng theo lịch Việt Nam.`] : [])];
  let dai = dong.join("\n").length;
  const them = (dau: string, ds: string[], tran: number) => {
    if (!ds.length) return;
    dong.push(dau); dai += dau.length + 1;
    ds.forEach((x, i) => { if (dai < 0) return; if (dai + x.length + 1 > tran - 30) { dong.push(`… và ${ds.length - i} chỗ nữa`); dai = -1; return; } dong.push(x); dai += x.length + 1; });
    if (dai < 0) dai = dong.join("\n").length;
  };
  them(`Cần đọc lại ${kq.can_doc.length} chỗ:`, kq.can_doc.map((x) => `- ${x.cho}: ${x.ly_do.slice(0, 110)}`), toiDa * 0.55);
  if (!kq.can_doc.length) dong.push("Không có chỗ nào máy ngờ, vẫn nên đọc lướt trước khi xuất bản.");
  dai = dong.join("\n").length;
  them("Đã đổi (trước → sau):", kq.bang.map((x) => `- ${x.truoc} → ${x.sau}${x.lan > 1 ? ` (${x.lan} lần)` : ""}`), toiDa);
  return dong.join("\n");
}

/** Câu hỏi về riêng một năm ("lịch âm 2026 có nhuận không", "2026 là năm con gì"): bỏ năm thì đường dẫn mất nghĩa → đổi sang năm mới. */
const HOI_RIENG_NAM = /(^|-)(?:co-nhuan|nhuan-thang|la-nam|nam-con-gi|menh-gi|con-gi|roi-vao|ngay-nao|bao-nhieu-tuoi|leap|zodiac|what-animal)(?=-|$)/;
/** Đường dẫn bỏ hẳn năm ("sinh-con-nam-2026-thang-nao-dep" → "sinh-con-thang-nao-dep"): năm sau chỉ đổi nội dung, không phải đổi link nữa. */
export function slugBoNam(slug: string, tu: number, den = tu + 1): string {
  if (HOI_RIENG_NAM.test(slug)) return slug.replace(new RegExp(`(^|-)${tu}(?=-|$)`), `$1${den}`);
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

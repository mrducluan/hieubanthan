// CMS-13 — kho số liệu do ENGINE tính, để chèn vào bài viết. `so-lieu.json` dựng bằng `python -m scripts.so_lieu_blog` (engine),
// test engine bắt lệch phép tính. Bài chỉ lưu MÃ mục: chữ và số dựng lại mỗi lần đọc bài, nên kho đổi là bài đổi theo.
// Hàm thuần, chạy được ở trình duyệt, máy chủ và node --test.
import KHO_JSON from "./so-lieu.json" with { type: "json" };

export type NoiDungSoLieu = { hoi: string; cau: string; so: string; nhan: string; dau: string[]; dong: string[][]; cach: string; link: string };
export type SoLieu = { ma: string; mang: string; tu_khoa: string[]; link: string; link_en: string; nam?: number; ve?: number[]; vi: NoiDungSoLieu; en: NoiDungSoLieu };
export const KHO = (KHO_JSON as unknown as { muc: SoLieu[] }).muc;
export const KIEU = ["day_du", "so", "bang"] as const;
export type Kieu = (typeof KIEU)[number];

export const timSoLieu = (ma: unknown): SoLieu | undefined => KHO.find((m) => m.ma === ma);

const boDau = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
  .replace(/[^a-z0-9%]+/g, " ").trim();
/** Cụm nằm trọn trong câu (theo từ). Cụm có dấu thì so có dấu trước: "hướng tây" không khớp "hương tay". */
const co = (van: string, vanBoDau: string, cum: string) => {
  const c = cum.normalize("NFC").toLowerCase();
  return ` ${van} `.includes(` ${c} `) || (boDau(c) === c && ` ${vanBoDau} `.includes(` ${c} `));
};
const chuan = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, " ").trim();

/** Tên môn đứng một mình nói rất ít về điều bài hỏi → cộng nhẹ, kẻo át cụm cụ thể ("khuyết hành" phải thắng "bát tự"). */
const TEN_MON = new Set(["thần số học", "tử vi", "lá số tử vi", "bát tự", "tứ trụ", "ngũ hành", "kinh dịch", "gieo quẻ", "tarot", "kỳ môn", "độn giáp",
  "tướng mặt", "nhân tướng", "chiêm tinh", "con giáp", "lịch âm", "numerology", "zi wei dou shu", "bazi", "i ching", "feng shui", "qi men",
  "face reading", "chinese zodiac", "tet", "five elements"]);

export type NguCanh = { tieu_de?: unknown; tu_khoa_chinh?: unknown; mang?: unknown; than?: string; nam?: number };
/** Xếp mục theo độ hợp với bài: từ khoá nằm trong tiêu đề / từ khoá chính (nặng), trong thân bài (nhẹ), cùng mảng. Mục của năm đã qua
 *  xuống cuối. `diem` = 0: không liên quan. */
export function xepSoLieu(b: NguCanh, kho: SoLieu[] = KHO): { m: SoLieu; diem: number }[] {
  const dau = chuan(`${b.tieu_de ?? ""} ${b.tu_khoa_chinh ?? ""}`), dau0 = boDau(dau);
  const than = chuan(b.than ?? ""), than0 = boDau(than);
  const nay = b.nam ?? new Date().getFullYear();
  return kho.map((m, i) => {
    let d = 0;
    for (const t of m.tu_khoa) {
      if (/^\d{4}$/.test(t)) { if (co(dau, dau0, t)) d += 2; continue; }
      if (co(dau, dau0, t)) d += TEN_MON.has(t) ? 1 : 3 + t.split(" ").length;       // cụm dài khớp chắc hơn
      else if (!TEN_MON.has(t) && co(than, than0, t)) d += 1;
    }
    if (d && b.mang === m.mang) d += 2;
    if (m.nam && m.nam < nay) d = Math.min(d, 0);
    return { m, diem: d, i };
  }).sort((x, y) => y.diem - x.diem || Number(y.m.mang === b.mang) - Number(x.m.mang === b.mang) || x.i - y.i).map(({ m, diem }) => ({ m, diem }));
}

/** Ô tìm trong bộ chọn: mọi từ gõ vào phải có trong câu hỏi, câu trả lời hoặc từ khoá (không cần dấu). */
export function locSoLieu(q: string, m: SoLieu): boolean {
  const kho = boDau([m.vi.hoi, m.vi.cau, m.en.hoi, ...m.tu_khoa].join(" "));
  return boDau(q).split(" ").every((t) => kho.includes(t));
}

type Nut = { type?: string; text?: string; tag?: string; children?: Nut[]; fields?: Record<string, unknown> };
const chuCua = (n: Nut): string => (typeof n.text === "string" ? n.text : (n.children ?? []).map(chuCua).join(n.type === "root" ? "\n" : ""));
const con = (nd: unknown): Nut[] => {
  const c = (nd as { root?: { children?: unknown } } | null)?.root?.children;
  return Array.isArray(c) ? (c as Nut[]) : [];
};
export const chuThan = (nd: unknown): string => con(nd).map(chuCua).join("\n");
export const maTrongBai = (nd: unknown): string[] =>
  con(nd).flatMap((n) => (n.type === "block" && n.fields?.blockType === "so_lieu" && typeof n.fields.ma === "string" ? [n.fields.ma] : []));

/** Chỗ chèn: cuối mục (H2) nói gần nhất với số liệu; không mục nào hợp → sau đoạn mở đầu. Trả vị trí + tên mục để báo người viết. */
export function choChen(nd: unknown, m: SoLieu): { viTri: number; muc: string | null } {
  const ds = con(nd);
  const h2 = ds.flatMap((n, i) => (n.type === "heading" && n.tag === "h2" ? [i] : []));
  let tot = { d: 0, dau: -1 };
  h2.forEach((dau, k) => {
    const het = h2[k + 1] ?? ds.length;
    const d = xepSoLieu({ tieu_de: chuCua(ds[dau]!), than: ds.slice(dau + 1, het).map(chuCua).join("\n"), nam: 0 }, [m])[0]!.diem;
    if (d > tot.d) tot = { d, dau };
  });
  if (tot.dau < 0) return { viTri: h2[0] ?? ds.length, muc: null };
  return { viTri: h2.find((i) => i > tot.dau) ?? ds.length, muc: chuCua(ds[tot.dau]!).trim() };
}

/** Bài mới có thêm khối số liệu (không sửa đối tượng cũ). */
export function chenSoLieu<T>(nd: T, m: SoLieu, id: string): T {
  const goc = (nd as { root?: Record<string, unknown> } | null)?.root;
  const nut = { type: "block", version: 2, format: "", fields: { id, blockName: "", blockType: "so_lieu", ma: m.ma, kieu: "day_du" } };
  const ds = con(nd), { viTri } = choChen(nd, m);
  return { ...(nd as object), root: { type: "root", format: "", indent: 0, version: 1, direction: "ltr", ...goc, children: [...ds.slice(0, viTri), nut, ...ds.slice(viTri)] } } as T;
}
export function goSoLieu<T>(nd: T, ma: string): T {
  const goc = (nd as { root?: Record<string, unknown> } | null)?.root;
  return { ...(nd as object), root: { ...goc, children: con(nd).filter((n) => !(n.type === "block" && n.fields?.blockType === "so_lieu" && n.fields.ma === ma)) } } as T;
}

const thoat = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** HTML của khối (web lọc lại bằng allowlist, lib/cms-html.ts). Cột vẽ bằng lớp `hbt-w-<5…100>`: không style nội dòng; web chưa có lớp
 *  này thì vẫn là một bảng số đọc được. */
export function htmlSoLieu(f: { ma?: unknown; kieu?: unknown }, nn: "vi" | "en"): string {
  const m = timSoLieu(f.ma);
  if (!m) return "";
  const x = m[nn], kieu = KIEU.includes(f.kieu as Kieu) ? (f.kieu as Kieu) : "day_du";
  const bang = kieu === "so" ? "" : `<table><thead><tr>${x.dau.map((d) => `<th>${thoat(d)}</th>`).join("")}</tr></thead><tbody>${x.dong.map((h, i) =>
    `<tr>${h.map((o, k) => `<td>${thoat(o)}${k === 0 && m.ve?.[i] ? `<span class="hbt-cot hbt-w-${m.ve[i]}"></span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const so = kieu === "bang" ? "" : `<p class="hbt-so-lon"><strong>${thoat(x.so)}</strong> ${thoat(x.nhan)}</p><p>${thoat(x.cau)}</p>`;
  const nguon = nn === "en" ? "Source: Hieuban calculation." : "Nguồn: Hiểu Bản Thân tính.";
  return `<figure class="hbt-so-lieu"><p class="hbt-so-hoi">${thoat(x.hoi)}</p>${so}${bang}<figcaption>${nguon} ${thoat(x.cach)} <a href="${nn === "en" ? m.link_en : m.link}">${thoat(x.link)}</a></figcaption></figure>`;
}

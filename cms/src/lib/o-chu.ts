// CMS-10 — "Ô chữ" của một trang: danh sách phẳng mọi chỗ sửa được (tiêu đề, lời dẫn, hỏi đáp, chữ trên trang, khối…) kèm chữ gốc trong
// code và chữ đang nằm trong form. Dùng ở ba nơi, một luật: thanh "Đã sửa N ô / thay đổi chưa xuất bản" (trình duyệt), "Dán câu thấy trên
// web → mở đúng ô" (trình duyệt), tìm một câu trên toàn site (máy chủ). Thuần, không gọi mạng.
import { bangCua, bangHinhCua, chuGoc, maAnh } from "./chu-trang.ts";

type Dong = Record<string, unknown>;
export type OChu = {
  /** Mã ô: "h1", "chu:hero.dong_1", "hoi_dap:2", "muc:quyen", "hinh:hero.hinh", "khoi_tren". */ o: string;
  nhan: string; nhom: string;
  /** Chữ gốc trong code (nhiều đoạn nếu là danh sách). */ goc: string[];
  /** Chữ đang ở CMS; rỗng = web dùng chữ gốc. */ nay: string[];
  /** Dấu để so hai bản khi ô không phải chữ (ảnh, khối). */ dau?: string;
  /** Không sửa được ở CMS (nói cho người sửa biết sửa ở đâu). */ khongSua?: string;
};

const chu = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const mang = (v: unknown): Dong[] => (Array.isArray(v) ? v.filter((x): x is Dong => Boolean(x) && typeof x === "object") : []);
const loc = (ds: unknown[]): string[] => ds.map(chu).filter(Boolean);

/** Bỏ khoá rỗng + mã nội bộ để hai bản cùng nội dung ra cùng một chuỗi (form và REST khác nhau ở null / undefined / thứ tự khoá). */
export function dauVet(v: unknown): string {
  const gon = (x: unknown): unknown => {
    if (Array.isArray(x)) { const a = x.map(gon).filter((y) => y !== undefined); return a.length ? a : undefined; }
    if (x && typeof x === "object") {
      const e = Object.entries(x).filter(([k]) => k !== "id" && k !== "blockName").map(([k, y]) => [k, gon(y)] as const).filter(([, y]) => y !== undefined);
      return e.length ? Object.fromEntries(e.sort(([a], [b]) => (a < b ? -1 : 1))) : undefined;
    }
    return x === null || x === undefined || x === "" || x === false ? undefined : x;
  };
  return JSON.stringify(gon(v) ?? null);
}
const coDau = (v: unknown): string | undefined => { const d = dauVet(v); return d === "null" ? undefined : d; };

const VAN_BAN: [string, string, string, string][] = [
  // [trường, nhãn, nhóm (tên tab), ô `o` cho phép]
  ["h1", "Tiêu đề trang (H1)", "Đầu trang", "dau_trang"], ["loi_dan", "Lời dẫn", "Đầu trang", "dau_trang"],
  ["tieu_de_seo", "Tiêu đề trên Google", "SEO", "seo"], ["mo_ta_seo", "Mô tả trên Google", "SEO", "seo"],
];
const TEN_KHOI: Record<string, string> = { khoi_tren: "Khối phía trên", khoi_duoi: "Khối phía dưới", khoi_cuoi: "Khối cuối trang" };

const chuTrong = (v: unknown, ra: string[] = []): string[] => {
  if (typeof v === "string") { if (v.trim().length > 3 && !v.startsWith("/") && !/^https?:/.test(v)) ra.push(v.trim()); }
  else if (Array.isArray(v)) v.forEach((x) => chuTrong(x, ra));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!["id", "blockType", "blockName", "ma_do"].includes(k)) chuTrong(x, ra);
  return ra;
};

/** Mọi ô của một tài liệu "Trang website" / "Mẫu cụm". `locale` "en": web chỉ đọc "Chữ trên trang" ở bản Anh → chỉ liệt kê ô đó. */
export function dsOChu(d: Dong, locale?: string | null): OChu[] {
  const md = (d.mac_dinh && typeof d.mac_dinh === "object" ? d.mac_dinh : {}) as Dong;
  const duoc = Array.isArray(d.o) ? (d.o as unknown[]).map(String) : [];
  const ra: OChu[] = [];
  const en = locale === "en";
  if (!en) {
    for (const [k, nhan, nhom, can] of VAN_BAN) if (duoc.includes(can)) ra.push({ o: k, nhan, nhom, goc: loc([md[k]]), nay: loc([d[k]]) });
    if (duoc.includes("seo")) ra.push({ o: "anh_chia_se", nhan: "Ảnh chia sẻ", nhom: "SEO", goc: [], nay: [],
      dau: coDau((d.anh_chia_se as Dong | null)?.id ?? d.anh_chia_se) });
    if (duoc.includes("gioi_thieu")) {
      const G = "Giới thiệu & hỏi đáp";
      ra.push({ o: "doan", nhan: "Đoạn giới thiệu", nhom: G, goc: loc((md.doan as unknown[]) ?? []), nay: loc(mang(d.doan).map((x) => x.chu)) });
      ra.push({ o: "hoi_dap", nhan: "Hỏi đáp", nhom: G, goc: mang(md.hoi_dap).flatMap((x) => loc([x.hoi, x.dap])),
        nay: mang(d.hoi_dap).flatMap((x) => loc([x.cau_hoi, x.tra_loi])) });
      ra.push({ o: "lien_ket", nhan: "Đọc thêm", nhom: G, goc: mang(md.lien_ket).flatMap((x) => loc([x.ten])),
        nay: mang(d.lien_ket).flatMap((x) => loc([x.nhan])), dau: coDau(mang(d.lien_ket)) });
      const tl = md.tra_loi_nhanh as Dong | undefined;
      if (tl) ra.push({ o: "-tra_loi_nhanh", nhan: "Trả lời nhanh dưới tiêu đề", nhom: "Chưa sửa được ở CMS", goc: loc([tl.hoi, tl.dap]), nay: [],
        khongSua: "Khối \"Trả lời nhanh\" nằm trong code của web, CMS chưa sửa được. Nhắn người viết code đổi giúp." });
    }
    if (duoc.includes("muc")) {
      const cms = mang(d.muc);
      const neo = [...new Set([...mang(md.muc).map((m) => chu(m.id)), ...cms.map((m) => chu(m.neo))])].filter(Boolean);
      for (const n of neo) {
        const g = mang(md.muc).find((m) => m.id === n), c = cms.find((m) => m.neo === n);
        ra.push({ o: `muc:${n}`, nhan: `Mục "${chu(c?.tieu_de) || chu(g?.tieu_de)}"`, nhom: "Mục văn bản", goc: loc([g?.tieu_de]),
          nay: c ? [...loc([c.tieu_de]), ...chuTrong(c.noi_dung).filter((x) => x.length > 8)] : [], dau: c ? coDau([c.tieu_de, c.noi_dung]) : undefined });
      }
    }
  }
  const da = (d.chu && typeof d.chu === "object" && !Array.isArray(d.chu) ? d.chu : {}) as Dong;
  for (const [k, m] of Object.entries(bangCua(md))) {
    if (en && m.lua_chon) continue;
    ra.push({ o: `chu:${k}`, nhan: m.nhan || k, nhom: "Chữ trên trang", goc: loc([m.lua_chon ? "" : chuGoc(m, locale)]), nay: loc([da[k]]) });
  }
  if (!en) {
    const h = (d.hinh && typeof d.hinh === "object" && !Array.isArray(d.hinh) ? d.hinh : {}) as Dong;
    for (const [k, m] of Object.entries(bangHinhCua(md))) {
      const id = maAnh(h[k]);
      ra.push({ o: `hinh:${k}`, nhan: m.nhan || k, nhom: "Hình trên trang", goc: [], nay: [], dau: id == null ? undefined : String(id) });
    }
    for (const [k, nhan] of Object.entries(TEN_KHOI)) {
      const ds = mang(d[k]);
      ra.push({ o: k, nhan, nhom: "Khối thêm", goc: [], nay: ds.flatMap((x) => chuTrong(x)), dau: coDau(ds) });
    }
    if (mang(d.loi_di_tiep).length) ra.push({ o: "loi_di_tiep", nhan: "Lối đi tiếp", nhom: "Lối đi tiếp", goc: [], nay: chuTrong(d.loi_di_tiep), dau: coDau(d.loi_di_tiep) });
  }
  return ra;
}

const gia = (x: OChu) => x.dau ?? (x.nay.length ? x.nay.join("\n") : "");
const chuanDau = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();
/** Ô đã có nội dung CMS khác chữ gốc. */
export const daSua = (x: OChu): boolean => !x.khongSua && Boolean(gia(x)) && (Boolean(x.dau) || chuanDau(x.nay.join("\n")) !== chuanDau(x.goc.join("\n")));
/** Ô luôn có mặt để sửa (khối, lối đi tiếp chỉ tính khi đã thêm). */
export const demO = (ds: OChu[]) => ds.filter((x) => !x.khongSua && (daSua(x) || !(x.o in TEN_KHOI || x.o === "loi_di_tiep"))).length;

export type ThayDoi = { o: string; nhan: string; nhom: string; truoc: string; sau: string };
/** Khác biệt giữa bản đang chạy trên web (`cu` = null: web đang dùng toàn bộ chữ gốc) và bản trong form. */
export function thayDoi(moi: OChu[], cu: OChu[] | null): ThayDoi[] {
  const m = new Map((cu ?? []).map((x) => [x.o, x]));
  const loi = (x: OChu | undefined, goc: string[]) => {
    const s = (x && daSua(x) ? (x.nay.length ? x.nay : ["(đã đặt)"]) : goc).join(" · ");
    return s.length > 160 ? `${s.slice(0, 157)}…` : s || "(chữ gốc của trang)";
  };
  const ra: ThayDoi[] = [];
  for (const x of moi) {
    if (x.khongSua) continue;
    const c = m.get(x.o); m.delete(x.o);
    const a = daSua(x) ? chuanDau(gia(x)) : "", b = c && daSua(c) ? chuanDau(gia(c)) : "";
    if (a !== b) ra.push({ o: x.o, nhan: x.nhan, nhom: x.nhom, truoc: loi(c, x.goc), sau: loi(x, x.goc) });
  }
  for (const c of m.values()) if (daSua(c)) ra.push({ o: c.o, nhan: c.nhan, nhom: c.nhom, truoc: loi(c, c.goc), sau: loi(undefined, c.goc) });
  return ra;
}

// ------------------------------------------------------------------ tìm câu

/** Người dán link (đủ địa chỉ hoặc chỉ "/tu-vi") thay vì một câu? */
export const laLink = (s: string): boolean => /^(https?:\/\/\S+|(www\.)?hieuban\.com(\/\S*)?|\/\S*)$/i.test(s.trim());
/** Link → đường dẫn trong site (bỏ tên miền, ?query, #neo, dấu / cuối). Link site khác → null. */
export function duongTuLink(link: string, goc = "https://hieuban.com"): string | null {
  const s = link.trim();
  if (!laLink(s) || s.startsWith("//")) return null;
  try {
    const u = new URL(s.startsWith("/") ? goc + s : /^https?:/i.test(s) ? s : `https://${s}`);
    if (![new URL(goc).host, "hieuban.com", "www.hieuban.com"].includes(u.host)) return null;
    return decodeURI(u.pathname).replace(/\/+$/, "") || "/";
  } catch { return null; }
}

export const chuanCau = (s: string): string => s.normalize("NFC").replace(/\*/g, "").replace(/[\s\u00a0]+/g, " ").trim().toLowerCase();

/** Điểm khớp giữa câu thấy trên web và chữ của một ô (0 = không khớp). Chữ ô có {bien} → chỗ đó nhận chữ bất kỳ. */
export function diemKhop(cau: string, cua: string): number {
  const a = chuanCau(cau), b = chuanCau(cua);
  if (a.length < 2 || b.length < 2) return 0;
  if (a === b) return 100;
  if (/\{[a-z_]+\}/.test(b)) {
    const phan = b.split(/\{[a-z_]+\}/);
    if (phan.join("").replace(/[\s\p{P}]/gu, "").length >= 4
      && new RegExp(`^${phan.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".{0,120}?")}$`, "u").test(a)) return 90;
  }
  // Câu dán là một đoạn của ô, hoặc ô nằm trọn trong câu dán (bấm trúng khung bao): càng khít càng cao.
  if (a.length >= 6 && b.includes(a)) return 50 + Math.round((30 * a.length) / b.length);
  if (b.length >= 10 && a.includes(b)) return 40 + Math.round((30 * b.length) / a.length);
  return 0;
}

export type KetQuaTim = { o: OChu; diem: number };
/** Các ô khớp nhất. `cau`: câu dán vào (1 phần tử) hoặc chuỗi chữ từ phần tử được bấm đi ra ngoài (phần tử gần thắng). */
export function timCau(ds: OChu[], cau: string[], toiDa = 6): KetQuaTim[] {
  const ra: KetQuaTim[] = [];
  for (const x of ds) {
    let tot = 0;
    cau.forEach((c, bac) => { for (const s of [...x.nay, ...x.goc]) {
      const d = diemKhop(c, s);
      if (d >= 90 || bac === 0) tot = Math.max(tot, d - bac * 4);   // khung bao ngoài chứa nhiều câu khác → chỉ tính khi trùng cả câu
    } });
    if (tot > 0) ra.push({ o: x, diem: tot });
  }
  return ra.sort((p, q) => q.diem - p.diem).slice(0, toiDa);
}
/** Ô tìm trong form: khớp câu trước, không có thì tìm theo từ (nhãn, chữ, mã ô). */
export function timTrongTrang(ds: OChu[], q: string, toiDa = 8): KetQuaTim[] {
  const k = timCau(ds, [q], toiDa);
  if (k.length) return k;
  const c = chuanCau(q);
  if (c.length < 2) return [];
  return ds.filter((x) => [x.nhan, x.o, ...x.nay, ...x.goc].some((s) => chuanCau(s).includes(c))).slice(0, toiDa).map((o) => ({ o, diem: 10 }));
}

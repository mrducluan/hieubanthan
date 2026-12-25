// CMS-15 — gom số Search Console theo TỪNG BÀI BLOG cho khung "Google nói gì về bài này" của CMS. Hàm thuần, không gọi mạng.
// `trang` = dòng theo [page] (tổng thật của trang); `cap` = dòng theo [query, page] (Google giấu câu tìm ít người gõ nên tổng nhỏ hơn).
type Dong = { keys: string[]; clicks: number; impressions: number; position: number };
export type So = { hien: number; bam: number; vi_tri: number };
/** `khac` = trang khác của site cũng hiện cho đúng câu tìm này, trang hiện nhiều nhất. */
export type CauTim = So & { tu: string; khac?: { duong: string; hien: number; vi_tri: number } };
export type TrangGoogle = So & { truoc: So | null; cau: CauTim[] };
export type BaoCaoBlog = { tu: string; den: string; trang: Record<string, TrangGoogle> };

export const TOI_DA_CAU = 20;
const LA_BAI = /^(\/en)?\/blog\/(?!(mang|trang|chuyen-muc|topic|category|page)\/)[^/]+$/;

/** URL Google trả → đường dẫn trong site. `neo` = kết quả nhảy tới mục (#…): Google đếm lượt hiện riêng cho nó. */
export function duongCua(url: string): { duong: string; neo: boolean } | null {
  try {
    const u = new URL(url);
    let p = u.pathname;
    try { p = decodeURIComponent(p); } catch { /* giữ nguyên */ }
    return { duong: p.normalize("NFC").replace(/\/+$/, "") || "/", neo: u.hash.length > 1 };
  } catch { return null; }
}

/** Cộng dồn, vị trí theo trọng số lượt hiện. Dòng có neo chỉ cộng lượt bấm (lượt hiện đã nằm ở dòng chính của trang). */
function gom(ds: Dong[], khoa: (d: Dong) => string | null, trangCua: (d: Dong) => string): Map<string, So> {
  const ra = new Map<string, So>();
  for (const d of ds) {
    const k = khoa(d); if (!k) continue;
    const neo = duongCua(trangCua(d))?.neo, s = ra.get(k) ?? { hien: 0, bam: 0, vi_tri: 0 };
    const hien = neo ? 0 : d.impressions;
    s.vi_tri = s.hien + hien ? (s.vi_tri * s.hien + d.position * hien) / (s.hien + hien) : s.vi_tri || d.position;
    s.hien += hien; s.bam += d.clicks; ra.set(k, s);
  }
  return ra;
}
const tron = (s: So): So => ({ hien: s.hien, bam: s.bam, vi_tri: Math.round(s.vi_tri * 10) / 10 });

export function gomBlog(trang: Dong[], truoc: Dong[], cap: Dong[], ky: { tu: string; den: string }): BaoCaoBlog {
  const theo = (d: Dong) => duongCua(d.keys[0] ?? "")?.duong ?? null;
  const nay = gom(trang, theo, (d) => d.keys[0]!), cu = gom(truoc, theo, (d) => d.keys[0]!);
  const doi = gom(cap, (d) => { const p = duongCua(d.keys[1] ?? "")?.duong; return p ? `${d.keys[0]}\n${p}` : null; }, (d) => d.keys[1]!);
  const theoCau = new Map<string, { duong: string; s: So }[]>();
  for (const [k, s] of doi) { const [q, p] = k.split("\n") as [string, string]; theoCau.set(q, [...(theoCau.get(q) ?? []), { duong: p, s }]); }
  const ra: BaoCaoBlog = { ...ky, trang: {} };
  for (const p of new Set([...nay.keys(), ...cu.keys()])) if (LA_BAI.test(p)) {
    const t = cu.get(p);
    ra.trang[p] = { ...tron(nay.get(p) ?? { hien: 0, bam: 0, vi_tri: 0 }), truoc: t ? tron(t) : null, cau: [] };
  }
  for (const [tu, ds] of theoCau) for (const { duong, s } of ds) {
    const khac = ds.filter((x) => x.duong !== duong && x.s.hien > 0).sort((a, b) => b.s.hien - a.s.hien)[0];
    ra.trang[duong]?.cau.push({ tu, ...tron(s), ...(khac ? { khac: { duong: khac.duong, hien: khac.s.hien, vi_tri: tron(khac.s).vi_tri } } : {}) });
  }
  for (const t of Object.values(ra.trang)) t.cau = t.cau.sort((a, b) => b.hien - a.hien || b.bam - a.bam).slice(0, TOI_DA_CAU);
  return ra;
}

export type MucGsc = { siteUrl: string; permissionLevel?: string };
/** Search Console coi "https://hieuban.com/" và "sc-domain:hieuban.com" là HAI mục, quyền riêng. Chọn mục tài khoản thật sự xem được:
 *  mục đã đặt ở GSC_SITE_URL nếu có quyền → mục tên miền (đủ số cả site) → mục theo địa chỉ. Không mục nào → null. */
export function chonMuc(ds: MucGsc[], dat: string, mien = "hieuban.com"): string | null {
  const co = ds.filter((x) => x.permissionLevel !== "siteUnverifiedUser").map((x) => x.siteUrl);
  return [dat, `sc-domain:${mien}`, `https://${mien}/`, `https://www.${mien}/`].find((x) => co.includes(x)) ?? null;
}

// IDX-1 — trạng thái lập chỉ mục của từng bài (URL Inspection API). Hàm thuần: đọc câu trả lời của Google → một trong các loại dưới.
export type LoaiChiMuc = "da_lap" | "tai_chua_lap" | "chua_tai" | "chuyen_huong" | "trung" | "chan" | "loi" | "khac";
export type ChiMuc = { loai: LoaiChiMuc; /** nguyên văn trạng thái Google trả */ chu: string; lan_tai: string | null; canonical_google: string | null };
export type KetQuaKiemUrl = { inspectionResult?: { indexStatusResult?: { verdict?: string; coverageState?: string; lastCrawlTime?: string; googleCanonical?: string; pageFetchState?: string; robotsTxtState?: string; indexingState?: string } } };

export function phanLoaiChiMuc(k: KetQuaKiemUrl): ChiMuc {
  const r = k.inspectionResult?.indexStatusResult ?? {}, chu = r.coverageState ?? "", c = chu.toLowerCase();
  const loai: LoaiChiMuc =
    r.verdict === "PASS" || /^(submitted and )?indexed|indexed, not submitted/.test(c) ? "da_lap"
    : /crawled\s*[-–]\s*currently not indexed/.test(c) ? "tai_chua_lap"
    : /discovered|unknown to google/.test(c) ? "chua_tai"
    : /redirect/.test(c) ? "chuyen_huong"
    : /duplicate|alternate page|canonical/.test(c) ? "trung"
    : /noindex|blocked|robots/.test(c) || r.robotsTxtState === "DISALLOWED" || r.indexingState === "BLOCKED_BY_META_TAG" ? "chan"
    : /error|not found|404|5xx|soft 404/.test(c) || (r.pageFetchState && r.pageFetchState !== "SUCCESSFUL" && r.pageFetchState !== "PAGE_FETCH_STATE_UNSPECIFIED") ? "loi"
    : "khac";
  return { loai, chu, lan_tai: r.lastCrawlTime ?? null, canonical_google: r.googleCanonical ?? null };
}
/** Đếm theo loại, để nói một câu "x / y bài đã vào chỉ mục". */
export function demChiMuc(cm: Record<string, ChiMuc>): Record<LoaiChiMuc, number> & { tong: number } {
  const ra = { da_lap: 0, tai_chua_lap: 0, chua_tai: 0, chuyen_huong: 0, trung: 0, chan: 0, loi: 0, khac: 0, tong: 0 };
  for (const x of Object.values(cm)) { ra[x.loai]++; ra.tong++; }
  return ra;
}

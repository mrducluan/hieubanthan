// QT-4 — kéo số liệu tăng trưởng từ Search Console, GA4 (tài khoản dịch vụ Google, CHỈ ĐỌC) và PostHog (khoá cá nhân
// CHỈ ĐỌC) cho /quan-tri/tang-truong. Chỉ chạy ở MÁY CHỦ, không thêm thư viện: ký JWT RS256 bằng node:crypto.
// Env (đều tuỳ chọn — thiếu thì mục đó báo "chưa kết nối"):
//   GOOGLE_SERVICE_ACCOUNT_JSON  nội dung file JSON khoá tài khoản dịch vụ (dán nguyên, hoặc base64)
//   GSC_SITE_URL                 không bắt buộc: web tự chọn mục mà tài khoản xem được
//   GA4_PROPERTY_ID              số property GA4 (vd 412345678)
//   POSTHOG_PERSONAL_API_KEY + POSTHOG_PROJECT_ID (+ POSTHOG_API_HOST, mặc định https://us.posthog.com)
// Kết quả cache 1 giờ (số liệu Google trễ 1–2 ngày, gọi dày không có ích, lại tốn hạn mức API).
import { createSign } from "node:crypto";
import { unstable_cache } from "next/cache";
import { chonMuc, demChiMuc, duongCua, gomBlog, phanLoaiChiMuc, type BaoCaoBlog, type ChiMuc, type KetQuaKiemUrl, type MucGsc } from "@/lib/gsc-blog";
import type { DongKiemChung } from "@/lib/kiem-chung";
import type { SoPheuThe } from "@/lib/pheu-the";
import type { SoNhom } from "@/lib/thu-nghiem-nhap";

export class ChuaKetNoi extends Error {}

const doiNgay = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

// ------------------------------------------------------------------ Google
interface KhoaDichVu { client_email: string; private_key: string; token_uri?: string }

export function docKhoaDichVu(tho = process.env.GOOGLE_SERVICE_ACCOUNT_JSON): KhoaDichVu | null {
  if (!tho?.trim()) return null;
  const s = tho.trim();
  try {
    const j = JSON.parse(s.startsWith("{") ? s : Buffer.from(s, "base64").toString("utf8")) as KhoaDichVu;
    return j.client_email && j.private_key ? j : null;
  } catch {
    return null;
  }
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

/** JWT ký RS256 để đổi lấy access token (OAuth 2.0 cho tài khoản dịch vụ). Xuất ra để kiểm thử. */
export function kyJwt(k: KhoaDichVu, scope: string, bayGio = Math.floor(Date.now() / 1000)): string {
  const dau = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const than = b64url(JSON.stringify({
    iss: k.client_email, scope, aud: k.token_uri ?? "https://oauth2.googleapis.com/token", iat: bayGio, exp: bayGio + 3600,
  }));
  const ky = createSign("RSA-SHA256").update(`${dau}.${than}`).sign(k.private_key.replace(/\\n/g, "\n"));
  return `${dau}.${than}.${b64url(ky)}`;
}

const PHAM_VI = "https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly";
let veGoogle: { token: string; het: number } | null = null;

async function tokenGoogle(): Promise<string> {
  const k = docKhoaDichVu();
  if (!k) throw new ChuaKetNoi("Chưa đặt GOOGLE_SERVICE_ACCOUNT_JSON.");
  if (veGoogle && veGoogle.het > Date.now() + 60_000) return veGoogle.token;
  const r = await fetch(k.token_uri ?? "https://oauth2.googleapis.com/token", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(15_000),
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: kyJwt(k, PHAM_VI) }),
  });
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number };
  if (!r.ok || !j.access_token) throw new Error(`Google từ chối khoá tài khoản dịch vụ (${r.status}).`);
  veGoogle = { token: j.access_token, het: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return j.access_token;
}

async function goiGoogle<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(20_000),
    headers: { authorization: `Bearer ${await tokenGoogle()}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.status === 403) throw new Error(/SERVICE_DISABLED|has not been used/.test(await r.text().catch(() => ""))
    ? "Google Cloud chưa bật API này cho project của tài khoản dịch vụ." : "Tài khoản dịch vụ chưa được thêm vào Search Console / GA4 (quyền Xem).");
  if (!r.ok) throw new Error(`Google API lỗi ${r.status}.`);
  return (await r.json()) as T;
}

export interface DongGsc { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }
export interface BaoCaoGsc {
  tong: { clicks: number; impressions: number; ctr: number; position: number } | null;
  theoNgay: DongGsc[]; truyVan: DongGsc[]; trang: DongGsc[]; coHoi: DongGsc[];
}

/** GSC_API_URL chỉ để e2e trỏ về máy chủ giả. */
const GSC = () => `${process.env.GSC_API_URL || "https://www.googleapis.com"}/webmasters/v3/sites`;
let mucNho: { muc: string; het: number } | null = null;
/** Địa chỉ hỏi số, ở đúng mục mà tài khoản xem được (chonMuc). Không đọc được danh sách mục → dùng mục đã đặt như trước. */
async function gscMuc(): Promise<string> {
  const dat = process.env.GSC_SITE_URL?.trim() || "sc-domain:hieuban.com";
  if (mucNho && mucNho.het > Date.now()) return mucNho.muc;
  const r = await fetch(GSC(), { cache: "no-store", signal: AbortSignal.timeout(15_000), headers: { authorization: `Bearer ${await tokenGoogle()}` } }).catch(() => null);
  if (!r?.ok) return dat;
  const muc = chonMuc(((await r.json()) as { siteEntry?: MucGsc[] }).siteEntry ?? [], dat);
  if (!muc) throw new Error("Tài khoản dịch vụ chưa xem được hieuban.com trong Search Console. Thêm email ở dòng client_email của tệp khoá vào Cài đặt → Người dùng và quyền.");
  mucNho = { muc, het: Date.now() + 3_600_000 };
  return muc;
}
const gscUrl = async () => `${GSC()}/${encodeURIComponent(await gscMuc())}/searchAnalytics/query`;

async function gsc(dimensions: string[], rowLimit: number): Promise<DongGsc[]> {
  const j = await goiGoogle<{ rows?: DongGsc[] }>(
    await gscUrl(),
    { startDate: doiNgay(30), endDate: doiNgay(2), dimensions, rowLimit, dataState: "final" });
  return j.rows ?? [];
}

/** "Cơ hội": truy vấn đang ở trang 1–2 (vị trí 4–20), nhiều hiển thị nhưng ít nhấp → viết/sửa nội dung là lên. */
export function locCoHoi(ds: DongGsc[], toiDa = 20): DongGsc[] {
  return ds.filter((d) => d.position >= 4 && d.position <= 20 && d.impressions >= 20 && d.ctr < 0.05)
    .sort((a, b) => b.impressions * (1 - b.ctr) - a.impressions * (1 - a.ctr)).slice(0, toiDa);
}

/** ND-6: số theo ngày của MỘT trang / một cụm URL (bộ lọc page) từ `tu` tới 2 ngày trước (số liệu chốt). */
export async function gscTheoNgay(loc: { dimension: "page"; operator: string; expression: string }, tu: string): Promise<DongGsc[]> {
  const den = doiNgay(2);
  if (tu > den) return [];
  const j = await goiGoogle<{ rows?: DongGsc[] }>(
    await gscUrl(),
    { startDate: tu, endDate: den, dimensions: ["date"], dimensionFilterGroups: [{ filters: [loc] }], rowLimit: 200, dataState: "final" });
  return j.rows ?? [];
}
export const ngayChotGsc = () => doiNgay(2);

/** CMS-15: số của từng bài blog, 28 ngày gần nhất so 28 ngày trước đó. Câu tìm lấy trên cả site để biết trang nào đang hiện cùng bài. */
async function gscBlogTho(): Promise<BaoCaoBlog> {
  const hoi = async (dimensions: string[], tu: number, den: number, blog: boolean) => (await goiGoogle<{ rows?: DongGsc[] }>(await gscUrl(), {
    startDate: doiNgay(tu), endDate: doiNgay(den), dimensions, rowLimit: 25_000, dataState: "final",
    ...(blog ? { dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "contains", expression: "/blog/" }] }] } : {}) })).rows ?? [];
  const [nay, truoc, cap] = await Promise.all([hoi(["page"], 29, 2, true), hoi(["page"], 57, 30, true), hoi(["query", "page"], 29, 2, false)]);
  return gomBlog(nay, truoc, cap, { tu: doiNgay(29), den: doiNgay(2) });
}

/** IDX-1: hỏi Google trạng thái lập chỉ mục của TỪNG bài blog đang cho index (URL Inspection API, hạn mức 2.000 lượt / ngày / mục →
 *  nhớ 12 giờ, tối đa 300 bài mỗi lượt, 6 lượt hỏi cùng lúc). Bài hỏi lỗi thì bỏ qua bài đó, không làm hỏng cả bảng. */
async function chiMucBlogTho(): Promise<Record<string, ChiMuc>> {
  const [muc, { dsBaiCms }] = await Promise.all([gscMuc(), import("@/lib/cms")]);
  const goc = "https://hieuban.com", ds = (await dsBaiCms()).filter((b) => !b.noindex && (!b.canonical || b.canonical.replace(/^https:\/\/(www\.)?hieuban\.com/, "") === `/blog/${b.slug}`)).slice(0, 300);
  const api = `${process.env.GSC_KIEM_URL || "https://searchconsole.googleapis.com"}/v1/urlInspection/index:inspect`;
  const ra: Record<string, ChiMuc> = {};
  let i = 0, loiDau: unknown = null;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < ds.length) {
      const duong = `/blog/${ds[i++]!.slug}`;
      try { ra[duong] = phanLoaiChiMuc(await goiGoogle<KetQuaKiemUrl>(api, { inspectionUrl: goc + duong, siteUrl: muc, languageCode: "en-US" })); }
      catch (e) { loiDau ??= e; }
    }
  }));
  if (!Object.keys(ra).length && loiDau) throw loiDau;
  return ra;
}

/** IDX-1: đường dẫn /en/… có ít nhất một lượt hiện trên Google trong 28 ngày (một lượt hỏi, nhớ 12 giờ). */
async function enCoHienTho(): Promise<string[]> {
  const j = await goiGoogle<{ rows?: DongGsc[] }>(await gscUrl(), { startDate: doiNgay(29), endDate: doiNgay(2), dimensions: ["page"], rowLimit: 25_000, dataState: "final",
    dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "contains", expression: "/en/" }] }] });
  return [...new Set((j.rows ?? []).filter((d) => d.impressions > 0).flatMap((d) => duongCua(d.keys[0] ?? "")?.duong ?? []))];
}

/** IDX-1: sitemap tiếng Anh có nên tạm bỏ trang dựng theo mẫu chưa có lượt hiện không. Chỉ "có" khi ĐỌC ĐƯỢC cả hai số và blog Việt
 *  đang dưới ngưỡng chỉ mục; mọi trường hợp khác (chưa nối Google, Google chậm quá `hanMs`, ít bài) → null = giữ đủ như cũ. */
export async function enGonTheoChiMuc(hanMs = 2_500, nguong = 0.6): Promise<Set<string> | null> {
  if (process.env.SITEMAP_EN_GON === "0" || !docKhoaDichVu()) return null;
  const cho = new Promise<null>((r) => setTimeout(() => r(null), hanMs));
  const kq = await Promise.race([Promise.all([chiMucBlog(), enCoHien()]), cho]).catch(() => null);
  if (!kq || !kq[0].ok || !kq[1].ok) return null;
  const d = demChiMuc(kq[0].du);
  return d.tong >= 20 && d.da_lap / d.tong < nguong ? new Set(kq[1].du) : null;
}

async function baoCaoGscTho(): Promise<BaoCaoGsc> {
  const [ngay, truyVan, trang, cap, tong] = await Promise.all([
    gsc(["date"], 40), gsc(["query"], 25), gsc(["page"], 25), gsc(["query", "page"], 1000), gsc([], 1),
  ]);
  return { tong: tong[0] ?? null, theoNgay: ngay, truyVan, trang, coHoi: locCoHoi(cap) };
}

export interface BaoCaoGa4 { tong: Record<string, number>; kenh: { ten: string; phien: number; nguoi: number }[]; suKien: { ten: string; so: number }[] }

async function baoCaoGa4Tho(): Promise<BaoCaoGa4> {
  const id = process.env.GA4_PROPERTY_ID?.trim();
  if (!id || !/^\d+$/.test(id)) throw new ChuaKetNoi("Chưa đặt GA4_PROPERTY_ID.");
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${id}:runReport`;
  const ky = [{ startDate: "28daysAgo", endDate: "yesterday" }];
  type Bc = { rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[] };
  const [tong, kenh, sk] = await Promise.all([
    goiGoogle<Bc>(url, { dateRanges: ky, metrics: [{ name: "activeUsers" }, { name: "newUsers" }, { name: "sessions" }, { name: "engagedSessions" }] }),
    goiGoogle<Bc>(url, { dateRanges: ky, dimensions: [{ name: "sessionDefaultChannelGroup" }], metrics: [{ name: "sessions" }, { name: "activeUsers" }], limit: 12 }),
    goiGoogle<Bc>(url, { dateRanges: ky, dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }], limit: 25 }),
  ]);
  const t = tong.rows?.[0]?.metricValues.map((m) => Number(m.value)) ?? [];
  return {
    tong: { nguoi: t[0] ?? 0, nguoi_moi: t[1] ?? 0, phien: t[2] ?? 0, phien_tuong_tac: t[3] ?? 0 },
    kenh: (kenh.rows ?? []).map((r) => ({ ten: r.dimensionValues?.[0]?.value ?? "?", phien: Number(r.metricValues[0]?.value ?? 0), nguoi: Number(r.metricValues[1]?.value ?? 0) })),
    suKien: (sk.rows ?? []).map((r) => ({ ten: r.dimensionValues?.[0]?.value ?? "?", so: Number(r.metricValues[0]?.value ?? 0) })),
  };
}

// ------------------------------------------------------------------ PostHog
/** Phễu theo mục tiêu tăng trưởng (docs/MUC-TIEU-TANG-TRUONG.md) — tên sự kiện trong lib/do-luong.ts. */
export const PHEU: [string, string][] = [
  ["landing_viewed", "Vào trang"], ["reading_started", "Bắt đầu xem"], ["reading_completed", "Xem xong"],
  ["feedback_submitted", "Góp ý bài đọc"], ["advisor_question_completed", "Hỏi đáp xong"], ["profile_created", "Lưu hồ sơ"],
  ["daily_viewed", "Mở Hôm nay"], ["share_created", "Tạo link chia sẻ / mời"], ["share_clicked", "Bạn bè mở link"],
  ["compatibility_created", "Tạo hợp đôi"], ["referral_signup", "Đăng ký qua lời mời"], ["credit_earned", "Nhận Sao"],
  ["paywall_viewed", "Thấy phần khoá"], ["unlock_clicked", "Bấm mở khoá"], ["quota_reached", "Hết lượt hỏi miễn phí"],
  ["checkout_started", "Bắt đầu nạp"], ["payment_succeeded", "Nạp thành công"], ["unlock_succeeded", "Mở khoá thành công"],
];

// ------------------------------------------------------------------ Gate 1 / Gate 2 (docs/VIEC-CUA-ANH.md mục L)
/** Số người (trình duyệt) theo sự kiện trong 28 ngày; `co_giup` = góp ý "Có, khá trúng". */
export interface SoGate {
  landing: number; bat_dau: number; xong: number; gop_y: number; co_giup: number;
  /** profile_created kind=tai_khoan — "chủ động lưu hồ sơ" (lưu trên máy xảy ra TRƯỚC bài đọc nên không dùng). */
  ho_so: number; chia_se: number; dang_ky_moi: number;
}
export type DongGate = { ma: string; ten: string; cong: "Gate 1" | "Gate 2"; tu: number; mau: number; ti_le: number | null; nguong: number; dat: boolean | null };
/** Đủ mẫu để đọc số (dưới mức này tỉ lệ dao động quá mạnh). */
export const MAU_TOI_THIEU = 300;

/** Tỉ lệ cổng + ngưỡng ĐỀ XUẤT (anh chốt). null = chưa có mẫu số; dat null = chưa đủ mẫu để kết luận. */
export function tinhGate(s: SoGate, { taiKhoanBat = true }: { taiKhoanBat?: boolean } = {}): DongGate[] {
  const du = s.bat_dau >= MAU_TOI_THIEU;
  const d = (ma: string, ten: string, cong: DongGate["cong"], tu: number, mau: number, nguong: number, coThe = true): DongGate => {
    const ti_le = mau > 0 && coThe ? Math.min(1, tu / mau) : null;
    return { ma, ten, cong, tu, mau, ti_le, nguong, dat: ti_le === null || !du ? null : ti_le >= nguong };
  };
  return [
    d("G1", "Đọc hết / bắt đầu", "Gate 1", s.xong, s.bat_dau, 0.5),
    d("G4", "“Có giúp” / góp ý", "Gate 1", s.co_giup, s.gop_y, 0.6),
    d("LUU", "Lưu hồ sơ vào tài khoản / đọc hết", "Gate 1", s.ho_so, s.xong, 0.2, taiKhoanBat),
    d("G2", "Chia sẻ / đọc hết", "Gate 2", s.chia_se, s.xong, 0.08),
    d("G3", "K = đăng ký qua lời mời / chia sẻ", "Gate 2", s.dang_ky_moi, s.chia_se, 0.15),
  ];
}

export interface BaoCaoPosthog {
  pheu: { su_kien: string; ten: string; luot: number; nguoi: number }[];
  quayLai: { truoc: number; tro_lai: number } | null;
  gate: SoGate;
  /** Theo mảng: người bắt đầu / đọc hết / góp ý / "có giúp". */
  theoMang: { mo_dun: string; bat_dau: number; xong: number; gop_y: number; co_giup: number }[];
  /** Truy vấn Gate lỗi → bảng Gate hiện "lỗi", không kết luận sai. */
  gateLoi: string | null;
  /** HN-4: ý định hôm nay (mã) + nhóm việc chưa hỗ trợ trong câu gõ không nhận ra (mã cố định, không có câu). */
  yDinh: { top: { ma: string; n: number }[]; goTay: number; khongNhanRa: number; nhomMoi: { ma: string; n: number }[] } | null;
  /** KC-0: phiếu "Đúng với mình / Chưa đúng" trên thẻ Tử vi theo mã mẫu (90 ngày, mỗi trình duyệt tính một lần mỗi
   *  kết quả). null = truy vấn lỗi. Chỉ để người biên tập xem lại KB — không tự đổi luận giải. */
  kiemChung: DongKiemChung[] | null;
  /** CTA-1: khối "Đọc tiếp" cuối phần xem theo trang (người thấy / lượt bấm thẻ / bấm Sao / bấm ủng hộ) + biến thể câu
   *  mời (thẻ Bản đồ 5 mảng, tiêu đề khối) + trò đoán số. null = truy vấn lỗi. Chỉ mã. */
  cta: {
    theoTrang: { tu: string; thay: number; bam: number; sao: number; ung_ho: number }[];
    bienThe: { su_kien: string; bien_the: string; luot: number }[];
    doan: { dung: number; sai: number };
  } | null;
  /** NHAP-BUOC: hai cách nhập ngày giờ sinh trên điện thoại (Tử vi, Bát tự) — số trình duyệt theo nhóm + theo câu đã trả lời.
   *  Lượt soát tay (`?nhap=`) mang mã "_thu", không vào đây. null = truy vấn lỗi. */
  nhapBuoc: { buoc: SoNhom; form: SoNhom; theoCau: { muc: string; nguoi: number }[] } | null;
  /** Phễu lời mời theo loại thẻ: số thô theo mã link (lib/pheu-the.ts tinhPheuThe nối các bước). null = truy vấn lỗi. */
  pheuThe: SoPheuThe | null;
  /** CTA-2: khối thẻ cuối trang — theo khối (thấy / bấm thẻ thật / bấm thẻ bù) + theo thẻ bù (đường dẫn). null = lỗi. */
  loiDi: BaoCaoLoiDi | null;
  /** META-QC: phễu của người vào từ quảng cáo Meta (sự kiện mang qc=meta, lib/nguon-qc.ts) — số trình duyệt + theo mảng
   *  (bắt đầu đọc). null = truy vấn lỗi. */
  meta: { pheu: { su_kien: string; ten: string; nguoi: number }[]; theoMang: { mo_dun: string; nguoi: number }[] } | null;
}

/** META-QC: các bước phễu so với tiền quảng cáo Meta. */
export const PHEU_META: [string, string][] = [
  ["landing_viewed", "Vào trang"], ["reading_started", "Bắt đầu xem"], ["reading_completed", "Xem xong"],
  ["profile_created", "Lưu hồ sơ"], ["paywall_viewed", "Thấy phần khoá"], ["checkout_started", "Bắt đầu nạp"],
  ["payment_succeeded", "Nạp thành công"], ["unlock_succeeded", "Mở khoá bằng Sao"],
];

export type DongKhoiCuoi = { khoi: string; thay: number; bam_that: number; bam_lap: number };
export type DongTheBu = { den: string; thay: number; bam: number; ti_le: number | null; du_mau: boolean };
export type BaoCaoLoiDi = { khoi: DongKhoiCuoi[]; the: DongTheBu[] };

/** Gom số thô PostHog (CTA-2). `khoi` = [khoi, lap, sự kiện, số]; `the` = [den, thấy, bấm] (chỉ lap = 1).
 *  Thẻ xếp theo tỉ lệ làm mượt (đủ mẫu trước) — đúng thứ tự web dùng khi bật "Tự xếp theo lượt bấm". */
export function tinhLoiDi(khoi: [unknown, unknown, unknown, unknown][], the: [unknown, unknown, unknown][], mau = 30): BaoCaoLoiDi {
  const m = new Map<string, DongKhoiCuoi>();
  for (const [k, lap, e, n] of khoi) {
    const ma = typeof k === "string" && k ? k : "khac";
    const d = m.get(ma) ?? { khoi: ma, thay: 0, bam_that: 0, bam_lap: 0 };
    if (e === "end_cta_viewed" && Number(lap) === 0) d.thay += Number(n);
    else if (e === "end_cta_clicked") Number(lap) === 1 ? (d.bam_lap += Number(n)) : (d.bam_that += Number(n));
    m.set(ma, d);
  }
  const ds = the.filter(([d]) => typeof d === "string" && d.startsWith("/")).map(([d, t, b]) => {
    const thay = Number(t), bam = Number(b);
    return { den: d as string, thay, bam, ti_le: thay ? bam / thay : null, du_mau: thay >= mau, muot: (bam + 1) / (thay + 20) };
  }).sort((a, b) => Number(b.du_mau) - Number(a.du_mau) || b.muot - a.muot || b.thay - a.thay);
  return { khoi: [...m.values()].sort((a, b) => b.thay - a.thay), the: ds.map(({ muot: _m, ...x }) => x) };
}

export async function hogql<T>(query: string): Promise<T[]> {
  const key = process.env.POSTHOG_PERSONAL_API_KEY, du_an = process.env.POSTHOG_PROJECT_ID?.trim();
  if (!key || !du_an) throw new ChuaKetNoi("Chưa đặt POSTHOG_PERSONAL_API_KEY + POSTHOG_PROJECT_ID.");
  if (!/^\d+$/.test(du_an)) throw new ChuaKetNoi("POSTHOG_PROJECT_ID phải là số.");
  const host = (process.env.POSTHOG_API_HOST || "https://us.posthog.com").replace(/\/$/, "");
  const r = await fetch(`${host}/api/projects/${du_an}/query/`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(30_000),
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
  });
  if (r.status === 401 || r.status === 403) throw new Error("PostHog từ chối khoá (cần khoá cá nhân có quyền query:read).");
  if (!r.ok) throw new Error(`PostHog lỗi ${r.status}.`);
  return ((await r.json()) as { results?: T[] }).results ?? [];
}

async function baoCaoPosthogTho(): Promise<BaoCaoPosthog> {
  const ds = PHEU.map(([e]) => `'${e}'`).join(", ");
  const [rows, ql] = await Promise.all([
    hogql<[string, number, number]>(
      `SELECT event, count(), count(DISTINCT distinct_id) FROM events WHERE timestamp > now() - INTERVAL 28 DAY AND event IN (${ds}) GROUP BY event`),
    // Quay lại: trình duyệt có hoạt động 8–14 ngày trước, bao nhiêu cái còn quay lại trong 7 ngày gần nhất.
    // PostHog chạy "identified_only" + localStorage → distinct_id ổn định theo trình duyệt, không cần cookie.
    hogql<[number, number]>(
      `SELECT count(), countIf(distinct_id IN (SELECT DISTINCT distinct_id FROM events WHERE timestamp > now() - INTERVAL 7 DAY))
       FROM (SELECT DISTINCT distinct_id FROM events WHERE timestamp > now() - INTERVAL 14 DAY AND timestamp <= now() - INTERVAL 7 DAY)`)
      .catch(() => []),
  ]);
  const theo = new Map(rows.map(([e, l, n]) => [e, { luot: Number(l), nguoi: Number(n) }]));
  const nguoi = (e: string) => theo.get(e)?.nguoi ?? 0;
  // Gate: chỉ sự kiện định nghĩa mới (feature_version gate_v1, lib/do-luong PHIEN_BAN) — không trộn số cũ.
  // countDistinctIf → mỗi người đếm một lần dù góp ý nhiều lần / nhiều mảng.
  const DK = `timestamp > now() - INTERVAL 28 DAY AND properties.feature_version = 'gate_v1'`;
  const COT = `countDistinctIf(distinct_id, event = 'reading_started'), countDistinctIf(distinct_id, event = 'reading_completed'),
    countDistinctIf(distinct_id, event = 'feedback_submitted'), countDistinctIf(distinct_id, event = 'feedback_submitted' AND properties.huu_ich = 'co')`;
  let gateLoi: string | null = null;
  const [tong, mang] = await Promise.all([
    hogql<number[]>(`SELECT countDistinctIf(distinct_id, event = 'landing_viewed'), ${COT},
      countDistinctIf(distinct_id, event = 'profile_created' AND properties.kind = 'tai_khoan'),
      countDistinctIf(distinct_id, event = 'share_created'), countDistinctIf(distinct_id, event = 'referral_signup')
      FROM events WHERE ${DK}`),
    hogql<[string | null, number, number, number, number]>(`SELECT properties.mo_dun, ${COT} FROM events
      WHERE ${DK} AND event IN ('reading_started', 'reading_completed', 'feedback_submitted') GROUP BY properties.mo_dun`),
  ]).catch((e: unknown) => { gateLoi = e instanceof Error ? e.message : "Truy vấn Gate lỗi."; return [[], []] as [number[][], [string | null, number, number, number, number][]]; });
  const t = (tong[0] ?? []).map(Number);
  const YD = `event = 'daily_intent_set' AND timestamp > now() - INTERVAL 28 DAY`;
  const yDinh = await Promise.all([
    hogql<[string, number]>(`SELECT ma, count() AS n FROM events ARRAY JOIN splitByChar(',', toString(properties.y_dinh)) AS ma
      WHERE ${YD} AND ma != '' GROUP BY ma ORDER BY n DESC LIMIT 11`),
    hogql<[number, number]>(`SELECT countIf(properties.go_tay = 1), countIf(properties.nhan_ra = 0) FROM events WHERE ${YD}`),
    hogql<[string, number]>(`SELECT ma, count() AS n FROM events ARRAY JOIN splitByChar(',', toString(properties.nhom_chua_ho_tro)) AS ma
      WHERE ${YD} AND properties.nhan_ra = 0 AND ma != '' GROUP BY ma ORDER BY n DESC LIMIT 12`),
  ]).then(([top, dem, moi]) => ({
    top: top.map(([ma, n]) => ({ ma, n: Number(n) })), goTay: Number(dem[0]?.[0] ?? 0), khongNhanRa: Number(dem[0]?.[1] ?? 0),
    nhomMoi: moi.map(([ma, n]) => ({ ma, n: Number(n) })),
  })).catch(() => null);
  // KC-0: chỉ mã (lib/kiem-chung) — sự kiện không mang chữ, lá số hay ngày giờ. 90 ngày vì phiếu thưa hơn sự kiện xem.
  const kiemChung = await hogql<[string | null, string | null, number, number]>(
    `SELECT properties.loai, properties.mau, countDistinctIf(distinct_id, properties.ket_qua = 'dung'),
       countDistinctIf(distinct_id, properties.ket_qua = 'chua_dung')
     FROM events WHERE event = 'tuvi_kiem_chung' AND timestamp > now() - INTERVAL 90 DAY
     GROUP BY properties.loai, properties.mau LIMIT 500`)
    .then((rows) => rows.filter(([l, m]) => l && m).map(([l, m, d, c]) => ({ loai: l!, mau: m!, dung: Number(d), chua_dung: Number(c) })))
    .catch(() => null);
  const CT = `timestamp > now() - INTERVAL 28 DAY`;
  const cta = await Promise.all([
    hogql<[string | null, string | null, number, number]>(
      `SELECT event, properties.tu, count(), count(DISTINCT distinct_id) FROM events
       WHERE ${CT} AND event IN ('cross_cta_viewed', 'cross_cta_clicked', 'sao_cta_clicked', 'donate_cta_clicked')
       GROUP BY event, properties.tu LIMIT 200`),
    hogql<[string, string | null, number]>(
      `SELECT event, properties.bien_the, count() FROM events
       WHERE ${CT} AND event IN ('cross_cta_viewed', 'cross_cta_clicked', 'share_created', 'guess_played')
         AND properties.bien_the != '' GROUP BY event, properties.bien_the LIMIT 200`),
    hogql<[number, number]>(`SELECT countIf(properties.dung = 1), countIf(properties.dung = 0) FROM events
       WHERE ${CT} AND event = 'guess_played'`),
  ]).then(([tt, bt, dd]) => {
    const theo = new Map<string, { tu: string; thay: number; bam: number; sao: number; ung_ho: number }>();
    for (const [e, tu, luot, nguoi] of tt) {
      const k = tu || "khac";
      const d = theo.get(k) ?? { tu: k, thay: 0, bam: 0, sao: 0, ung_ho: 0 };
      if (e === "cross_cta_viewed") d.thay += Number(nguoi);
      else if (e === "cross_cta_clicked") d.bam += Number(luot);
      else if (e === "sao_cta_clicked") d.sao += Number(luot);
      else d.ung_ho += Number(luot);
      theo.set(k, d);
    }
    return {
      theoTrang: [...theo.values()].sort((a, b) => b.thay - a.thay),
      bienThe: bt.filter(([, b]) => b).map(([e, b, n]) => ({ su_kien: e, bien_the: b!, luot: Number(n) })),
      doan: { dung: Number(dd[0]?.[0] ?? 0), sai: Number(dd[0]?.[1] ?? 0) },
    };
  }).catch(() => null);
  const nhapBuoc = await Promise.all([
    hogql<[string, number, number, number]>(
      `SELECT toString(properties.bien_the) AS b, countDistinctIf(distinct_id, properties.kind = 'nhap_mo'),
         countDistinctIf(distinct_id, properties.kind = 'nhap_bat_dau'), countDistinctIf(distinct_id, properties.kind = 'moi_lap_gui')
       FROM events WHERE ${CT} AND event = 'chart_interacted' AND b IN ('nhap_buoc', 'nhap_form') GROUP BY b LIMIT 2`),
    hogql<[string, number]>(
      `SELECT toString(properties.muc) AS m, count(DISTINCT distinct_id) FROM events
       WHERE ${CT} AND event = 'chart_interacted' AND properties.kind = 'nhap_buoc_xong' AND properties.bien_the = 'nhap_buoc' GROUP BY m LIMIT 10`),
  ]).then(([nh, cau]) => {
    const lay = (b: string): SoNhom => { const d = nh.find((x) => x[0] === b); return { mo: Number(d?.[1] ?? 0), bat_dau: Number(d?.[2] ?? 0), xong: Number(d?.[3] ?? 0) }; };
    return { buoc: lay("nhap_buoc"), form: lay("nhap_form"), theoCau: cau.map(([muc, n]) => ({ muc, nguoi: Number(n) })) };
  }).catch(() => null);
  // Phễu lời mời theo loại thẻ — nối bằng đúng mã link (ma_moi). Chỉ mã + con số đếm.
  const chuoi = (x: unknown) => (x === null || x === undefined ? "" : String(x));
  const loiDi = await Promise.all([
    hogql<[unknown, unknown, unknown, unknown]>(
      `SELECT toString(properties.khoi), properties.lap, event, count() FROM events
       WHERE ${CT} AND event IN ('end_cta_viewed', 'end_cta_clicked') GROUP BY 1, 2, 3 LIMIT 500`),
    hogql<[unknown, unknown, unknown]>(
      `SELECT toString(properties.den) AS den, countIf(event = 'end_cta_viewed'), countIf(event = 'end_cta_clicked') FROM events
       WHERE ${CT} AND event IN ('end_cta_viewed', 'end_cta_clicked') AND properties.lap = 1 GROUP BY den LIMIT 500`),
  ]).then(([k, t]) => tinhLoiDi(k, t)).catch(() => null);
  const meta = await Promise.all([
    hogql<[string, number]>(`SELECT event, count(DISTINCT distinct_id) FROM events WHERE ${CT} AND properties.qc = 'meta'
       AND event IN (${PHEU_META.map(([e]) => `'${e}'`).join(", ")}) GROUP BY event`),
    hogql<[string | null, number]>(`SELECT toString(properties.mo_dun), count(DISTINCT distinct_id) FROM events
       WHERE ${CT} AND properties.qc = 'meta' AND event = 'reading_started' GROUP BY 1 ORDER BY 2 DESC LIMIT 20`),
  ]).then(([p, m]) => {
    const n = new Map(p.map(([e, x]) => [e, Number(x)]));
    return { pheu: PHEU_META.map(([e, ten]) => ({ su_kien: e, ten, nguoi: n.get(e) ?? 0 })),
      theoMang: m.map(([md, x]) => ({ mo_dun: md || "khac", nguoi: Number(x) })) };
  }).catch(() => null);
  const pheuThe = await Promise.all([
    hogql<[unknown, unknown, unknown, number, unknown]>(
      `SELECT toString(properties.ma_moi) AS ma, toString(properties.kind) AS k, toString(properties.co_ma) AS cm, count(), toString(min(timestamp))
       FROM events WHERE ${CT} AND event = 'share_created' GROUP BY ma, k, cm LIMIT 10000`),
    hogql<[unknown, number]>(
      `SELECT toString(properties.ma_moi) AS ma, count(DISTINCT distinct_id) FROM events
       WHERE ${CT} AND event = 'share_clicked' AND ma != '' GROUP BY ma LIMIT 10000`),
    hogql<[unknown, number, number]>(
      `SELECT ma, count(), countIf(sao = 1) FROM (
         SELECT distinct_id, argMinIf(toString(properties.ma_moi), timestamp, event = 'referral_signup') AS ma,
           maxIf(1, event = 'credit_earned' AND properties.kind = 'duoc_moi') AS sao
         FROM events WHERE ${CT} AND event IN ('referral_signup', 'credit_earned') GROUP BY distinct_id)
       WHERE ma != '' GROUP BY ma LIMIT 10000`),
    hogql<[unknown, unknown, number]>(
      `SELECT toString(properties.kind) AS k, toString(properties.co_ma) AS cm, count(DISTINCT distinct_id) FROM events
       WHERE ${CT} AND event = 'share_created' AND distinct_id IN (
         SELECT distinct_id FROM events WHERE ${CT} AND event = 'credit_earned' AND properties.kind = 'moi_ban')
       GROUP BY k, cm LIMIT 500`),
  ]).then(([cs, mo, dk, mb]): SoPheuThe => ({
    chiaSe: cs.map(([ma, k, cm, n, dau]) => ({ ma: chuoi(ma), kind: chuoi(k), co_ma: chuoi(cm), luot: Number(n), dau: chuoi(dau) })),
    mo: mo.map(([ma, n]) => ({ ma: chuoi(ma), nguoi: Number(n) })),
    dangKy: dk.map(([ma, n, sao]) => ({ ma: chuoi(ma), nguoi: Number(n), nhan_sao: Number(sao) })),
    moiBan: mb.map(([k, cm, n]) => ({ kind: chuoi(k), co_ma: chuoi(cm), nguoi: Number(n) })),
  })).catch(() => null);
  return {
    yDinh, kiemChung, cta, nhapBuoc, pheuThe, loiDi, meta,
    pheu: PHEU.map(([e, ten]) => ({ su_kien: e, ten, luot: theo.get(e)?.luot ?? 0, nguoi: nguoi(e) })),
    quayLai: ql[0] ? { truoc: Number(ql[0][0]), tro_lai: Number(ql[0][1]) } : null,
    gate: {
      landing: t[0] ?? 0, bat_dau: t[1] ?? 0, xong: t[2] ?? 0, gop_y: t[3] ?? 0, co_giup: t[4] ?? 0,
      ho_so: t[5] ?? 0, chia_se: t[6] ?? 0, dang_ky_moi: t[7] ?? 0,
    },
    theoMang: mang.map(([md, bd, x, g, c]) => ({ mo_dun: md || "khac", bat_dau: Number(bd), xong: Number(x), gop_y: Number(g), co_giup: Number(c) }))
      .sort((a, b) => b.bat_dau - a.bat_dau),
    gateLoi,
  };
}

// ------------------------------------------------------------------ cache + kết quả an toàn
export type KetQua<T> = { ok: true; du: T } | { ok: false; chuaKetNoi: boolean; loi: string };

export function anToan<T>(f: () => Promise<T>, khoa: string, giay = 3600) {
  const c = unstable_cache(f, [khoa], { revalidate: giay });
  return async (): Promise<KetQua<T>> => {
    try { return { ok: true, du: await c() }; } catch (e) {
      return { ok: false, chuaKetNoi: e instanceof ChuaKetNoi, loi: e instanceof Error ? e.message : "Lỗi không rõ." };
    }
  };
}

// unstable_cache không giữ lỗi → vừa đặt env (hoặc Google vừa cấp quyền) là lần mở sau thấy ngay.
export const baoCaoGsc = anToan(baoCaoGscTho, "qt-gsc");
export const baoCaoGa4 = anToan(baoCaoGa4Tho, "qt-ga4");
export const baoCaoPosthog = anToan(baoCaoPosthogTho, "qt-posthog");
export const gscBlog = anToan(gscBlogTho, "cms-gsc-blog");
export const chiMucBlog = anToan(chiMucBlogTho, "cms-gsc-chi-muc", 43_200);
const enCoHien = anToan(enCoHienTho, "gsc-en-co-hien", 43_200);

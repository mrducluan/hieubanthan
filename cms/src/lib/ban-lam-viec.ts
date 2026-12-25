// CMS-11 — "Bàn làm việc": từ danh sách bài + tình trạng trang, rút ra việc cần làm hôm nay (không điểm trung bình, không số để ngắm).
// Kèm bản đồ từ khoá: mỗi từ khoá chính thuộc trang nào, bài nào đang tranh nhau (SEO-1). Hàm thuần, tất định, không AI.
import { boDau } from "../kiem-dinh/kiem-dinh.ts";
import { NAM, soatNgayAm } from "../so-lieu/cap-nhat-nam.ts";
import { timSoLieu, xepSoLieu } from "../so-lieu/index.ts";
import { SO_TU_KHOA, SO_TU_KHOA_EN } from "./so-tu-khoa.ts";

export type BaiTom = {
  id: number | string; slug: string; tieu_de: string; ngon_ngu: "vi" | "en"; dang_chay: boolean;
  /** Bài đang chạy có bản sửa chưa xuất bản. */ nhap_cho: boolean;
  trang_thai_duyet?: string | null; nguon_goc?: string | null; tu_khoa_chinh?: string | null; tieu_de_seo?: string | null;
  so_nguon: number; canonical?: string | null; noindex?: boolean | null; diem?: number | null;
  /** Vì sao máy chưa tự đăng bài này (dòng BLOG-10 trong ghi chú). */ ly_do?: string | null;
  slug_cu?: string[] | null; ngay_dang?: string | null;
  mang?: string | null; /** Mã khối số liệu engine đang có trong bài (CMS-13). */ so_lieu?: string[];
  /** Chữ thân bài, chỉ nạp khi bài có khoảng ngày (soát tháng âm). */ than?: string | null; /** Sapo + Trả lời nhanh: bài đã nêu con số thì không gợi chèn lại. */ mo_dau?: string;
};

/** Tên môn trần thuộc trang trụ — bài blog không lấy làm từ khoá chính (SEO-1). */
export const TRU: Record<string, string> = {
  "tu vi": "/tu-vi", "bat tu": "/bat-tu", "tu tru": "/bat-tu", "kinh dich": "/kinh-dich", "phong thuy": "/phong-thuy", "than so hoc": "/than-so",
  "nhan tuong": "/nhan-tuong", "nhan tuong hoc": "/nhan-tuong", "xem tuong": "/nhan-tuong", "tarot": "/tarot", "chi tay": "/chi-tay", "xem chi tay": "/chi-tay",
  "ky mon don giap": "/ky-mon", "chiem tinh": "/chiem-tinh", "cung hoang dao": "/chiem-tinh/cung-hoang-dao", "hop doi": "/hop-doi", "ngay tot": "/xem-ngay-tot",
};
export const TRU_EN: Record<string, string> = {
  "zi wei dou shu": "/en/zi-wei-dou-shu", "bazi": "/en/bazi", "feng shui": "/en/feng-shui", "i ching": "/en/i-ching", "numerology": "/en/numerology",
  "tarot": "/en/tarot", "palmistry": "/en/palmistry", "face reading": "/en/face-reading", "astrology": "/en/astrology", "qi men dun jia": "/en/qi-men",
};

export const khoaTu = (s: string) => boDau(s).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export const duongBai = (b: Pick<BaiTom, "slug" | "ngon_ngu">) => `${b.ngon_ngu === "en" ? "/en" : ""}/blog/${b.slug}`;

/** Gợi ý từ khoá chính từ chính tiêu đề (phần trước ":" "?" "—"), 3–9 chữ; không có thì null. */
export function goiYTuKhoa(tieuDe: string): string | null {
  const dau = tieuDe.split(/[:?|]| [—–-] /)[0]!.replace(/[“”"()]/g, "").replace(/\s+/g, " ").trim();
  const n = dau.split(" ").length;
  if (n < 3 || n > 9 || dau.length > 80) return null;
  // Từ khoá viết thường ("Cách Xem Tử Vi" → "cách xem tử vi"), giữ chữ viết tắt toàn hoa (AI, TP.HCM).
  return dau.split(" ").map((t) => (t.length > 1 && t === t.toLocaleUpperCase("vi") ? t : t.toLocaleLowerCase("vi"))).join(" ");
}

export type DongTuKhoa = { khoa: string; tu: string; ngon_ngu: "vi" | "en"; /** trang khác đứng tên từ khoá này */ chu: string | null;
  bai: { id: BaiTom["id"]; tieu_de: string; duong: string; nhap_cho: boolean; goi_y: string | null }[]; tranh: boolean };

/** Bản đồ từ khoá của bài ĐANG CHẠY (bỏ noindex / canonical trỏ nơi khác — chúng không tranh hạng). Dòng tranh nhau lên đầu. */
export function banDoTuKhoa(ds: BaiTom[]): DongTuKhoa[] {
  const song = ds.filter((b) => b.dang_chay && !b.noindex && (!b.canonical || b.canonical.replace(/^https:\/\/(www\.)?hieuban\.com/, "") === duongBai(b)));
  const m = new Map<string, { tu: string; nn: "vi" | "en"; bai: BaiTom[] }>();
  for (const b of song) {
    const k = khoaTu(b.tu_khoa_chinh ?? "");
    if (!k) continue;
    const kk = `${b.ngon_ngu}|${k}`, d = m.get(kk) ?? { tu: b.tu_khoa_chinh!.trim(), nn: b.ngon_ngu, bai: [] };
    d.bai.push(b); m.set(kk, d);
  }
  const da = new Set(m.keys());
  const ra = [...m].map(([kk, d]): DongTuKhoa => {
    const k = kk.slice(3), en = d.nn === "en";
    const chu = (en ? { ...SO_TU_KHOA_EN, ...TRU_EN } : { ...SO_TU_KHOA, ...TRU })[k] ?? null;
    const laBai = chu && d.bai.some((b) => duongBai(b) === chu);
    return { khoa: k, tu: d.tu, ngon_ngu: d.nn, chu: laBai ? null : chu, tranh: d.bai.length > 1 || Boolean(chu && !laBai),
      bai: d.bai.map((b) => {
        const g = goiYTuKhoa(b.tieu_de), gk = g ? khoaTu(g) : "";
        const chuG = (en ? { ...SO_TU_KHOA_EN, ...TRU_EN } : { ...SO_TU_KHOA, ...TRU })[gk];
        const trong = Boolean(g) && gk !== k && !da.has(`${d.nn}|${gk}`) && (!chuG || chuG === duongBai(b));
        return { id: b.id, tieu_de: b.tieu_de, duong: duongBai(b), nhap_cho: b.nhap_cho, goi_y: trong ? g : null };
      }) };
  });
  return ra.sort((a, b) => Number(b.tranh) - Number(a.tranh) || b.bai.length - a.bai.length || a.tu.localeCompare(b.tu, "vi"));
}

/** Năm trong tiêu đề khiến bài sắp cũ. Năm là đề tài (năm sinh, khoảng năm của một vận, sự kiện xa) thì không tính. */
export function namCu(tieuDe: string, now: Date): number | null {
  const nay = now.getUTCFullYear(), sapHet = now.getUTCMonth() >= 10;   // từ tháng 11 người đọc đã tìm năm sau
  for (const x of tieuDe.matchAll(/(?<![\d–-])(20\d{2})(?![\d–-])/g)) {
    const n = Number(x[1]), truoc = khoaTu(tieuDe.slice(Math.max(0, x.index - 14), x.index));
    if (/(sinh|sinh nam|tuoi|born|born in|tu|den)$/.test(truoc)) continue;
    if (n >= nay - 2 && (n < nay || (n === nay && sapHet))) return n;
  }
  return null;
}

/** Năm sắp cũ của bài: trong tiêu đề, tiêu đề SEO, hoặc ở khối số liệu theo năm đã chèn. */
export function namCuCuaBai(b: Pick<BaiTom, "tieu_de" | "tieu_de_seo" | "so_lieu">, now: Date): number | null {
  const o = namCu(b.tieu_de, now) ?? namCu(b.tieu_de_seo ?? "", now);
  if (o) return o;
  const n = Math.min(...(b.so_lieu ?? []).map((m) => timSoLieu(m)?.nam ?? Infinity));
  return Number.isFinite(n) ? namCu(`Năm ${n}`, now) : null;
}
/** Năm người đọc đang tìm: từ tháng 11 là năm sau. */
export const namDich = (now: Date) => now.getUTCFullYear() + (now.getUTCMonth() >= 10 ? 1 : 0);

export type Viec = { ma: string; ten: string; vi_sao: string; so: number; muc: { ten: string; mo: string; phu?: string; /** nút "Soạn bản 2027" */ soan_nam?: { id: BaiTom["id"]; den: number } }[]; tat_ca?: string };
const moBai = (b: BaiTom) => `/admin/collections/bai-viet/${b.id}`;

export function viecCanLam(ds: BaiTom[], trang: { ten: string; mo: string; nhap: number }[], now = new Date()): Viec[] {
  const chay = ds.filter((b) => b.dang_chay);
  const gui = ds.filter((b) => !b.dang_chay && b.trang_thai_duyet === "cho_duyet");
  const cho = chay.filter((b) => b.nhap_cho);
  const may = chay.filter((b) => ["notfair", "rankyak"].includes(b.nguon_goc ?? "") && b.trang_thai_duyet !== "da_duyet" && !b.nhap_cho);
  const tranh = banDoTuKhoa(ds).filter((d) => d.tranh);
  const cu = chay.flatMap((b) => { const n = b.nhap_cho ? null : namCuCuaBai(b, now); return n ? [{ b, n }] : []; });
  const den = namDich(now);
  const amSai = chay.flatMap((b) => { const x = soatNgayAm(b.than ?? ""); return x.length ? [{ b, x }] : []; });
  const chen = chay.filter((b) => !b.noindex && !b.nhap_cho && !b.so_lieu?.length).flatMap((b) => {
    const t = xepSoLieu({ tieu_de: b.tieu_de, tu_khoa_chinh: b.tu_khoa_chinh, mang: b.mang, nam: now.getUTCFullYear() })[0];
    return t && t.diem >= 6 && !`${b.tieu_de} ${b.mo_dau ?? ""} ${b.than ?? ""}`.includes(t.m[b.ngon_ngu].so) ? [{ b, t }] : [];
  }).sort((x, y) => y.t.diem - x.t.diem);
  const trongTk = chay.filter((b) => !b.noindex && !khoaTu(b.tu_khoa_chinh ?? ""));
  const thieuNguon = chay.filter((b) => !b.noindex && !b.so_nguon);
  const tr = trang.filter((t) => t.nhap > 0);
  const v = (ma: string, ten: string, vi_sao: string, muc: Viec["muc"], tat_ca?: string): Viec => ({ ma, ten, vi_sao, so: muc.length, muc: muc.slice(0, 5), tat_ca });
  return [
    v("gui_duyet", "Bài gửi duyệt, chưa lên web", "Người viết đang chờ. Đọc, ghi chỗ cần sửa hoặc xuất bản.", gui.map((b) => ({ ten: b.tieu_de, mo: moBai(b), phu: b.ly_do ? `Máy chưa tự đăng: ${b.ly_do}` : b.diem != null ? `Kiểm định ${b.diem}/100` : undefined })),
      "/admin/collections/bai-viet?where[and][0][trang_thai_duyet][equals]=cho_duyet&where[and][1][_status][equals]=draft"),
    v("ngay_am", "Bài đang chạy ghi lệch ngày tháng âm", "Người đọc tra ngày theo bảng này. Mở bài, sửa theo mốc đúng (lịch Việt Nam).",
      amSai.map(({ b, x }) => ({ ten: b.tieu_de, mo: moBai(b), phu: `${x.length} mốc, ví dụ “${x[0]!.viet}” đúng là ${x[0]!.dung}` }))),
    v("ban_sua_cho", "Bài đang chạy có bản sửa chưa xuất bản", "Người đọc vẫn thấy bản cũ.", cho.map((b) => ({ ten: b.tieu_de, mo: moBai(b) }))),
    v("trang_cho", "Trang website có thay đổi chưa lên web", "Mở ra xem lại rồi xuất bản, hoặc trả về chữ gốc.", tr.map((t) => ({ ten: t.ten, mo: t.mo, phu: `${t.nhap} thay đổi` })), "/admin/collections/noi-dung-trang"),
    v("nam_cu", "Bài có năm sắp cũ trong tiêu đề", "Bấm để máy soạn bản nháp cho năm mới: đổi năm, can chi, ngày âm; đoạn nào cần người viết đọc thì đánh dấu sẵn.", cu.map(({ b, n }) => ({ ten: b.tieu_de, mo: moBai(b), phu: `Năm ${n}`, ...(NAM.has(n) && NAM.has(den) ? { soan_nam: { id: b.id, den } } : {}) }))),
    v("tranh_tu_khoa", "Từ khoá có nhiều trang tranh nhau", "Google chỉ chọn một trang cho mỗi từ khoá, các trang còn lại kéo nhau xuống.",
      tranh.map((d) => ({ ten: `“${d.tu}”`, mo: `/admin/ban-do-tu-khoa#${encodeURIComponent(d.khoa)}`, phu: `${d.bai.length} bài${d.chu ? `, trang chính là ${d.chu}` : ""}` })), "/admin/ban-do-tu-khoa"),
    v("trong_tu_khoa", "Bài chưa có từ khoá chính", "Không có từ khoá thì không biết bài đang giành người đọc nào.", trongTk.map((b) => ({ ten: b.tieu_de, mo: moBai(b), phu: goiYTuKhoa(b.tieu_de) ? `Gợi ý: ${goiYTuKhoa(b.tieu_de)}` : undefined })), "/admin/ban-do-tu-khoa#trong"),
    v("thieu_nguon", "Bài chưa ghi nguồn tham khảo", "Thêm một hai nguồn uy tín để Google và người đọc tin hơn.", thieuNguon.map((b) => ({ ten: b.tieu_de, mo: moBai(b) }))),
    v("may_dang", "Bài máy đã tự đăng, chưa ai đọc lại", "Bài đang hiện trên web. Đọc xong bấm Xuất bản để đánh dấu đã duyệt.", may.map((b) => ({ ten: b.tieu_de, mo: moBai(b) }))),
    v("nen_chen", "Bài có số liệu engine hợp mà chưa chèn", "Con số thật giúp bài khác hẳn bài viết chung chung và dễ được trích. Mở bài, bấm Chèn ở cột phải.",
      chen.map(({ b, t }) => ({ ten: b.tieu_de, mo: moBai(b), phu: `${t.m[b.ngon_ngu].so} ${t.m[b.ngon_ngu].nhan}` }))),
  ].filter((x) => x.so > 0);
}

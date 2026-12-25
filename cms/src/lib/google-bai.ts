// CMS-15 — "Google nói gì về bài này": đọc số Search Console 28 ngày của một bài, rút ra tối đa vài điều đáng sửa. Hàm thuần, tất định, không AI.
// Nguyên tắc: số ít thì nói là chưa đủ, không kết luận. Số do web đọc từ Google (web/lib/gsc-blog.ts), CMS không giữ khoá.
import { SO_TU_KHOA, SO_TU_KHOA_EN, tuNoiDung } from "./so-tu-khoa.ts";
import { duongBai, khoaTu, TRU, TRU_EN, type BaiTom, type Viec } from "./ban-lam-viec.ts";

export type So = { hien: number; bam: number; vi_tri: number };
export type CauTim = So & { tu: string; khac?: { duong: string; hien: number; vi_tri: number } };
export type TrangGoogle = So & { truoc: So | null; cau: CauTim[] };
export type BaoCaoGoogle = { tu: string; den: string; trang: Record<string, TrangGoogle> };
type Ten = Pick<BaiTom, "slug" | "ngon_ngu"> & { slug_cu?: string[] | null };
/** IDX-1: trạng thái lập chỉ mục Google trả cho một bài (web/lib/gsc-blog.ts phân loại). */
export type ChiMuc = { loai: "da_lap" | "tai_chua_lap" | "chua_tai" | "chuyen_huong" | "trung" | "chan" | "loi" | "khac"; chu: string; lan_tai: string | null; canonical_google: string | null };

/** Tỉ lệ bấm thường gặp theo vị trí (mức thấp, đã trừ hao vì Google hay trả lời sẵn). Chỉ dùng để biết bài có thấp bất thường không. */
const TI_LE = [0.2, 0.11, 0.075, 0.05, 0.038, 0.03, 0.024, 0.02, 0.017, 0.015];
export const tiLeThuong = (vt: number) => (vt < 1 ? TI_LE[0]! : vt <= 10.5 ? TI_LE[Math.min(9, Math.round(vt) - 1)]! : vt <= 20 ? 0.006 : 0.002);

const cong = (a: So, b: So): So => {
  const hien = a.hien + b.hien;
  return { hien, bam: a.bam + b.bam, vi_tri: hien ? Math.round(((a.vi_tri * a.hien + b.vi_tri * b.hien) / hien) * 10) / 10 : a.vi_tri || b.vi_tri };
};
const coDau = (s: string) => /[^\x00-\x7f]/.test(s);

/** Câu gõ có dấu, không dấu, khác hoa thường là MỘT câu; hiện dạng có dấu nếu có. */
export function gomCau(ds: CauTim[]): CauTim[] {
  const m = new Map<string, CauTim>();
  for (const c of [...ds].sort((a, b) => b.hien - a.hien)) {
    const k = khoaTu(c.tu) || c.tu, x = m.get(k);
    if (!x) { m.set(k, { ...c }); continue; }
    const khac = !x.khac || (c.khac && c.khac.hien > x.khac.hien) ? c.khac ?? x.khac : x.khac;
    m.set(k, { ...cong(x, c), tu: !coDau(x.tu) && coDau(c.tu) ? c.tu : x.tu, ...(khac ? { khac } : {}) });
  }
  return [...m.values()].sort((a, b) => b.hien - a.hien || b.bam - a.bam);
}

/** Số của bài, cộng cả các đường dẫn cũ đã chuyển hướng về bài. */
export function soCuaBai(bc: BaoCaoGoogle, b: Ten): TrangGoogle | null {
  const duong = [b.slug, ...(b.slug_cu ?? [])].filter(Boolean).map((slug) => duongBai({ slug, ngon_ngu: b.ngon_ngu }).normalize("NFC"));
  const co = [...new Set(duong)].flatMap((d) => bc.trang[d] ?? []);
  if (!co.length) return null;
  const g = co.reduce<TrangGoogle>((a, x) => ({ ...cong(a, x), truoc: a.truoc && x.truoc ? cong(a.truoc, x.truoc) : a.truoc ?? x.truoc, cau: [...a.cau, ...x.cau] }), { hien: 0, bam: 0, vi_tri: 0, truoc: null, cau: [] });
  return { ...g, cau: gomCau(g.cau.map((c) => (c.khac && duong.includes(c.khac.duong) ? { ...c, khac: undefined } : c))) };
}

/** Câu tìm đang nằm ở đâu trong bài: đầu đề (tiêu đề, tiêu đề phụ), trong lời, hay chưa có. */
export function viTriTrongBai(tu: string, bai: { dau_de: string[]; van: string }, en = false): "dau_de" | "trong_bai" | "chua" {
  const can = tuNoiDung(tu, en), k = khoaTu(tu);
  const du = (s: string) => { const co = new Set(khoaTu(s).split(" ")); return can.length > 0 && can.every((t) => co.has(t)); };
  if (bai.dau_de.some(du)) return "dau_de";
  return ` ${khoaTu(bai.van)} `.includes(` ${k} `) || bai.van.split(/\n+/).some(du) ? "trong_bai" : "chua";
}

/** Trang khác đang đứng tên từ khoá này (sổ từ khoá + trang trụ), nếu có. */
export function chuTuKhoa(tu: string, nn: "vi" | "en", duong: string): string | null {
  const chu = (nn === "en" ? { ...SO_TU_KHOA_EN, ...TRU_EN } : { ...SO_TU_KHOA, ...TRU })[khoaTu(tu)];
  return chu && chu !== duong ? chu : null;
}
const THUONG_HIEU = /hieuban|hieu ban than/;
const khop = (tu: string, khoa: string, en: boolean) => {
  const a = tuNoiDung(tu, en), b = tuNoiDung(khoa, en), A = new Set(a), B = new Set(b);
  return b.every((t) => A.has(t)) || (a.length >= 2 && a.every((t) => B.has(t)));
};

export type NhanXet = { ma: "it_bam" | "khac_tu" | "gan_trang_dau" | "tut" | "trang_khac" | "it_so" | "chua_hien" | "tai_chua_lap" | "chua_tai" | "lap_khong_hien" | "chi_muc_loi" | "on"; muc: "sua" | "biet"; chu: string; lam?: string;
  /** Câu tìm có thể đặt làm từ khoá chính. */ tu?: string; duong?: string; /** Độ đáng làm, để xếp ở bàn làm việc. */ nang: number };
export type BaiGoogle = Ten & { tu_khoa_chinh?: string | null; ngay_dang?: string | null };
const vt = (n: number) => n.toLocaleString("vi", { maximumFractionDigits: 1 });
const ngayTuoi = (iso: string | null | undefined, den: string) => (iso ? Math.floor((Date.parse(den) - Date.parse(iso)) / 86_400_000) : null);

const ngayVn = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : null);
/** IDX-1: bài không hiện lần nào + đã biết trạng thái lập chỉ mục → nói đúng lý do và đúng việc (mỗi trạng thái một cách xử lý khác nhau). */
export function nhanXetChiMuc(cm: ChiMuc, tuoi: number | null): NhanXet | null {
  const tai = ngayVn(cm.lan_tai);
  switch (cm.loai) {
    case "tai_chua_lap": return { ma: "tai_chua_lap", muc: "sua", nang: 1000 + (tuoi ?? 0), chu: `Google đã đọc bài${tai ? ` (${tai})` : ""} nhưng không đưa vào chỉ mục.`,
      lam: "Google thấy bài chưa có gì riêng so với trang đã có. Gộp vào bài trụ cùng ý, hoặc thêm thứ chỉ mình có (số liệu engine, một ví dụ tính từ đầu đến cuối, nguồn). Sửa xong mới bấm Yêu cầu lập chỉ mục." };
    case "chua_tai": return tuoi !== null && tuoi < 21 ? null : { ma: "chua_tai", muc: "sua", nang: tuoi ?? 0, chu: "Google biết link này nhưng chưa tải bài lần nào.",
      lam: "Bài đang xếp hàng vì site còn ít uy tín so với số trang. Đặt link tới bài từ trang công cụ hoặc bài đang có người đọc, và đừng đăng thêm bài cùng chủ đề trong lúc chờ." };
    case "da_lap": return { ma: "lap_khong_hien", muc: "sua", nang: tuoi ?? 0, chu: `Bài đã vào chỉ mục${tai ? ` (Google đọc lần cuối ${tai})` : ""} nhưng 28 ngày qua không hiện cho câu tìm nào.`,
      lam: "Bài chưa trả lời đúng câu người ta gõ, hoặc đang thua trang khác của chính site. Xem Bản đồ từ khoá: đổi từ khoá chính sang một câu hỏi cụ thể, hoặc gộp vào bài trụ." };
    case "chuyen_huong": case "trung": case "chan": case "loi":
      return { ma: "chi_muc_loi", muc: "sua", nang: 2000, chu: `Google báo: ${cm.chu}.${cm.canonical_google ? ` Google chọn ${cm.canonical_google.replace(/^https:\/\/(www\.)?hieuban\.com/, "")} làm trang chính.` : ""}`,
        lam: "Kiểm tra bài có đang chuyển hướng, đặt canonical sang trang khác hoặc bị noindex không. Nếu Google chọn trang khác làm trang chính thì hai trang đang trùng ý: gộp lại." };
    default: return null;
  }
}

export function nhanXet(b: BaiGoogle, s: TrangGoogle | null, den: string, cm?: ChiMuc | null): NhanXet[] {
  const nn = b.ngon_ngu, en = nn === "en", duong = duongBai(b), ra: NhanXet[] = [];
  const tuoi = ngayTuoi(b.ngay_dang, den);
  if (s?.truoc && s.truoc.hien >= 60 && s.hien <= s.truoc.hien * 0.5)
    ra.push({ ma: "tut", muc: "sua", nang: s.truoc.hien - s.hien, chu: `Lượt hiện giảm từ ${s.truoc.hien} xuống ${s.hien} so với 28 ngày trước.`, lam: "Xem lại bài vừa đổi gì, bài có còn đúng năm không, và câu tìm nào bên dưới đã mất." });
  if (!s || !s.hien) {
    if (ra.length) return ra;
    const theoCm = cm ? nhanXetChiMuc(cm, tuoi) : null;
    if (theoCm) return [theoCm];
    return [tuoi !== null && tuoi < 21
      ? { ma: "it_so", muc: "biet", nang: 0, chu: "Google chưa hiện bài này. Bài mới đăng thường cần vài tuần.", lam: "Đặt link từ một bài liên quan đang có người đọc để Google tìm ra sớm hơn." }
      : { ma: "chua_hien", muc: "sua", nang: tuoi ?? 0, chu: "28 ngày qua Google không hiện bài này lần nào.", lam: "Mở Search Console, dán link bài vào ô kiểm tra URL xem đã được lập chỉ mục chưa. Rồi đặt link tới bài từ một bài đang có người đọc." }];
  }
  // Ít bấm: chỉ nói khi vị trí ấy thường có từ 3 lượt trở lên mà bài được chưa tới 40 % — dưới mức đó có thể chỉ là ngẫu nhiên.
  const mong = s.hien * tiLeThuong(s.vi_tri);
  if (mong >= 3 && s.bam <= mong * 0.4)
    ra.push({ ma: "it_bam", muc: "sua", nang: mong - s.bam, chu: `Hiện ${s.hien} lần, có ${s.bam} người bấm. Ở vị trí trung bình ${vt(s.vi_tri)} thường được khoảng ${Math.round(mong)}.`,
      lam: "Sửa tiêu đề SEO và mô tả: nói ngay câu trả lời hoặc con số, dùng đúng chữ người ta gõ." });
  const cau = s.cau.filter((c) => c.hien > 0 && !THUONG_HIEU.test(khoaTu(c.tu))), khoa = b.tu_khoa_chinh?.trim();
  const dau = cau[0];
  if (dau && khoa && dau.hien >= 10 && !khop(dau.tu, khoa, en)) {
    const dung = cau.filter((c) => khop(c.tu, khoa, en)).reduce((n, c) => n + c.hien, 0);
    if (dau.hien >= dung * 2) {
      const chu = chuTuKhoa(dau.tu, nn, duong);
      ra.push({ ma: "khac_tu", muc: "sua", nang: dau.hien, chu: `Người ta gặp bài khi gõ “${dau.tu}” (${dau.hien} lần), không phải “${khoa}”${dung ? ` (${dung} lần)` : ""}.`,
        ...(chu ? { duong: chu, lam: `Câu đó là của ${chu}. Đặt link từ bài này về đó, đừng đổi từ khoá.` }
          : { lam: "Đổi từ khoá chính theo câu người ta gõ, rồi đưa câu đó vào tiêu đề hoặc mở bài.", ...(en || coDau(dau.tu) ? { tu: dau.tu } : {}) }) });
    }
  }
  const gan = cau.filter((c) => c.vi_tri > 7.5 && c.vi_tri <= 20 && c.hien >= 15)[0];
  if (gan) ra.push({ ma: "gan_trang_dau", muc: "sua", nang: gan.hien, chu: `“${gan.tu}” đang ở vị trí ${vt(gan.vi_tri)}, hiện ${gan.hien} lần. Gần lên đầu trang một.`,
    lam: "Thêm một mục trả lời thẳng câu này, và đặt link từ hai ba bài cùng chủ đề." });
  const kh = cau.find((c) => c.khac && c.hien >= 10 && c.khac.hien >= c.hien * 0.5);
  if (kh?.khac) ra.push({ ma: "trang_khac", muc: "sua", nang: Math.min(kh.hien, kh.khac.hien), duong: kh.khac.duong, chu: `Với “${kh.tu}”, Google lúc hiện bài này, lúc hiện ${kh.khac.duong} (${kh.khac.hien} lần, vị trí ${vt(kh.khac.vi_tri)}).`,
    lam: "Chọn một trang giữ câu này, trang kia đặt link về." });
  if (!ra.length) ra.push(s.hien < 60 ? { ma: "it_so", muc: "biet", nang: 0, chu: `Mới hiện ${s.hien} lần trong 28 ngày, còn ít để kết luận.` }
    : { ma: "on", muc: "biet", nang: 0, chu: "Lượt bấm hợp với vị trí, chưa thấy gì cần sửa." });
  return ra;
}

/** Việc từ số Google cho bàn làm việc. Mỗi bài chỉ nằm ở MỘT việc (điều đáng làm nhất), để không phải mở một bài nhiều lần. */
export function viecGoogle(ds: BaiTom[], bc: BaoCaoGoogle, chiMuc?: Record<string, ChiMuc> | null): Viec[] {
  const den = bc.den.split("-").reverse().slice(0, 2).join("/");
  const NHOM: [NhanXet["ma"], string, string][] = [
    ["it_bam", "Bài Google hiện nhiều mà ít người bấm", "Vị trí đã có, thường chỉ phải sửa tiêu đề và mô tả."],
    ["tut", "Bài đang mất lượt hiện trên Google", "Giảm từ một nửa trở lên so với 28 ngày trước."],
    ["khac_tu", "Người ta tìm bằng câu khác từ khoá chính", "Mở bài, đổi từ khoá theo câu thật người ta gõ."],
    ["gan_trang_dau", "Bài gần lên đầu trang một", "Thêm một mục trả lời thẳng câu đó và vài link từ bài cùng chủ đề."],
    ["trang_khac", "Hai trang của site cùng hiện cho một câu tìm", "Chọn một trang giữ câu đó, trang kia đặt link về."],
    ["chi_muc_loi", "Bài Google từ chối lập chỉ mục vì lỗi", "Chuyển hướng, trùng trang khác hoặc bị chặn. Sửa trước mọi việc khác."],
    ["tai_chua_lap", "Bài Google đã đọc nhưng không lập chỉ mục", "Google thấy bài chưa đáng giữ. Gộp hoặc viết thêm phần riêng; đăng thêm bài không giúp gì."],
    ["chua_tai", "Bài Google chưa tải lần nào", "Bài xếp hàng chờ. Cần link từ trang đang có người đọc, không cần sửa chữ."],
    ["lap_khong_hien", "Bài đã vào chỉ mục nhưng không hiện cho câu tìm nào", "Bài chưa nhắm đúng câu người ta gõ. Đổi từ khoá chính hoặc gộp vào bài trụ."],
    ["chua_hien", "Bài không hiện trên Google lần nào trong 28 ngày", "Kiểm tra đã lập chỉ mục chưa, rồi đặt link tới bài."],
  ];
  const cua = ds.filter((b) => b.dang_chay && !b.noindex && !b.nhap_cho && (!b.canonical || b.canonical.replace(/^https:\/\/(www\.)?hieuban\.com/, "") === duongBai(b))).flatMap((b) => {
    const nx = nhanXet(b, soCuaBai(bc, b), bc.den, chiMuc?.[duongBai(b)]), thu = NHOM.map(([m]) => nx.find((x) => x.ma === m)).find(Boolean);
    return thu ? [{ b, x: thu }] : [];
  });
  return NHOM.map(([ma, ten, vi_sao]): Viec => {
    const c = cua.filter((y) => y.x.ma === ma).sort((a, b) => b.x.nang - a.x.nang);
    return { ma: `gg_${ma}`, ten, vi_sao: `${vi_sao} Số Google 28 ngày, tới ${den}.`, so: c.length, muc: c.slice(0, 5).map(({ b, x }) => ({ ten: b.tieu_de, mo: `/admin/collections/bai-viet/${b.id}`, phu: ma === "chua_hien" || ma === "chua_tai" || ma === "lap_khong_hien" ? undefined : x.chu })) };
  }).filter((v) => v.so > 0);
}

/** IDX-1: một dòng cho đầu bàn làm việc — bao nhiêu bài blog đã vào chỉ mục Google. Không có số → null. */
export function tomChiMuc(chiMuc: Record<string, ChiMuc> | null | undefined): { tong: number; da_lap: number; tai_chua_lap: number; chua_tai: number; khac: number } | null {
  const ds = Object.values(chiMuc ?? {});
  if (!ds.length) return null;
  const dem = (l: ChiMuc["loai"]) => ds.filter((x) => x.loai === l).length, da_lap = dem("da_lap"), tai_chua_lap = dem("tai_chua_lap"), chua_tai = dem("chua_tai");
  return { tong: ds.length, da_lap, tai_chua_lap, chua_tai, khac: ds.length - da_lap - tai_chua_lap - chua_tai };
}

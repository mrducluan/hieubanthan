// BV-1 (chủ dự án giao 2026-12-11, audit blog VI NotFair + RankYak) — "sổ từ khoá": mỗi ý định tìm kiếm chỉ MỘT trang đứng tên
// (SEO-1). Dùng ở cửa nhận bài máy viết (NotFair / RankYak tự xuất bản, BLOG-10): bài mới trùng ý định với trang công cụ, bài trụ
// hay bài đã xuất bản → giữ NHÁP, ghi "nên gộp vào …" để Chủ biên quyết — không để 3 tháng sau lại phải gộp 16 bài như đợt này.
// Hàm thuần, tất định, không AI. So khớp theo "đầu tiêu đề" (phần trước dấu ":" / "?" / "—"), bỏ dấu, bỏ từ đệm — để "Cách đọc
// đại vận lá số tử vi" KHÔNG bị coi là trùng "Lá số tử vi" (chỉ chứa cụm), còn "Lá số tử vi: lập miễn phí…" thì trùng.
import { boDau } from "../kiem-dinh/kiem-dinh.ts";

/** Ý định (đầu tiêu đề, bỏ dấu) → đường dẫn đang đứng tên. Trang công cụ giữ ý định "online / miễn phí / lập"; bài trụ giữ
 *  "là gì / cách đọc". Thêm bài trụ mới → thêm dòng ở đây (test khoá: không ý định nào hai chủ). */
export const SO_TU_KHOA: Record<string, string> = {
  // trang công cụ (web/lib/so-trang.ts)
  "xem tu vi": "/tu-vi", "la so tu vi": "/tu-vi", "lap la so tu vi": "/tu-vi", "la so tu vi mien phi": "/tu-vi",
  "la so tu vi tron doi": "/tu-vi", "tu vi tron doi": "/tu-vi", "xem tu vi tron doi": "/tu-vi", "xem tu vi online": "/tu-vi", "lap la so tu vi mien phi": "/tu-vi",
  "xem bat tu": "/bat-tu", "lap la so bat tu": "/bat-tu", "la so bat tu": "/bat-tu", "lap tu tru": "/bat-tu", "la so tu tru": "/bat-tu",
  "xem than so hoc": "/than-so", "tra cuu than so hoc": "/than-so", "than so hoc online": "/than-so",
  "gieo que kinh dich": "/kinh-dich", "gieo que kinh dich online": "/kinh-dich", "xem que kinh dich": "/kinh-dich",
  "xem huong nha hop tuoi": "/phong-thuy", "huong nha hop tuoi": "/phong-thuy",
  // SEO-TP (2027-01-02): câu người ta gõ đã giao cho trang trụ (tiêu đề web/lib/so-trang.ts, web/lib/kien-thuc.ts)
  "xem menh khuyet": "/bat-tu", "menh khuyet gi": "/bat-tu", "xem chi tay qua anh": "/chi-tay", "y nghia duong chi tay": "/chi-tay",
  "xem tuong mat": "/nhan-tuong", "xem tuong mat qua anh": "/nhan-tuong", "ban do sao ca nhan": "/chiem-tinh", "lap ban do sao": "/chiem-tinh",
  "than so hoc tinh yeu": "/hop-doi", "xem hop doi": "/hop-doi", "xem ngay tot xau hom nay": "/xem-ngay-tot", "lich am hom nay": "/lich-am",
  "doi lich am duong": "/doi-lich-am-duong", "xem tarot": "/tarot", "y nghia 78 la bai tarot": "/tarot/la-bai",
  "tu vi 2027 theo ngay sinh": "/thoi-gian-toi", "xem tu vi 2027 theo ngay thang nam sinh": "/thoi-gian-toi",
  "xem sao han": "/xem-sao-han", "xem tuoi lam nha": "/xem-tuoi-lam-nha", "xem tuoi xong dat": "/tuoi-xong-dat",
  // bài trụ blog (đợt gộp BV-1)
  "tu vi la gi": "/blog/tu-vi-la-gi-cau-truc-la-so-cach-doc-va-gioi-han",
  "cau truc la so tu vi": "/blog/tu-vi-la-gi-cau-truc-la-so-cach-doc-va-gioi-han",
  "cach xem tu vi": "/blog/cach-xem-tu-vi-lap-la-so-va-doc-12-cung-tung-buoc",
  "cach doc la so tu vi": "/blog/cach-xem-tu-vi-lap-la-so-va-doc-12-cung-tung-buoc",
  "luan giai la so tu vi": "/blog/luan-giai-la-so-tu-vi-mau", "luan giai la so tu vi mau": "/blog/luan-giai-la-so-tu-vi-mau",
  "luan giai la so tu vi tron doi": "/blog/luan-giai-la-so-tu-vi-mau",
  "xem van han": "/blog/xem-van-han-cach-doc-dai-han-tu-vi-va-hieu-gioi-han-cua-loi-luan",
  "cach doc dai van la so tu vi": "/blog/xem-van-han-cach-doc-dai-han-tu-vi-va-hieu-gioi-han-cua-loi-luan",
  "khong biet gio sinh co xem tu vi duoc khong": "/blog/khong-biet-gio-sinh-co-xem-tu-vi-duoc-khong",
  "thieu gio sinh lap la so tu vi": "/blog/khong-biet-gio-sinh-co-xem-tu-vi-duoc-khong",
  "bat tu la gi": "/blog/bat-tu-la-gi-cach-doc-tu-tru", "bazi bat tu la gi": "/blog/bat-tu-la-gi-cach-doc-tu-tru",
  "tu tru la gi": "/blog/bat-tu-la-gi-cach-doc-tu-tru", "tu tru viet nam": "/blog/bat-tu-la-gi-cach-doc-tu-tru",
  "than so hoc la gi": "/blog/than-so-hoc-la-gi", "than so hoc cho nguoi moi bat dau": "/blog/than-so-hoc-la-gi",
  "cach tinh than so hoc": "/blog/cach-tinh-than-so-hoc",
  "bang chu cai than so hoc": "/blog/bang-chu-cai-than-so-hoc",
  "cach do huong nha": "/blog/cach-do-huong-nha", "cach dung la ban phong thuy": "/blog/cach-do-huong-nha",
  "la ban phong thuy": "/blog/la-ban-phong-thuy",
  "cach xem huong nha hop tuoi": "/blog/cach-xem-huong-nha-hop-tuoi",
  "tieu chi chon huong phong thuy theo tuoi": "/blog/cach-xem-huong-nha-hop-tuoi",
  "cach gieo que kinh dich bang 3 dong xu": "/blog/cach-gieo-que-kinh-dich-bang-3-dong-xu",
  "phong thuy la gi": "/blog/phong-thuy-la-gi",
  "ngu hanh la gi": "/blog/ngu-hanh-la-gi-hieu-kim-moc-thuy-hoa-tho-va-cac-moi-quan-he",
  "vong tron ngu hanh": "/blog/vong-tron-ngu-hanh-cach-doc-tuong-sinh-va-tuong-khac",
  // BLOG-HOP đợt 1: bài số liệu từ hộp dữ kiện engine
  "tet viet nam khac tet trung quoc": "/blog/nam-tet-viet-nam-khac-tet-trung-quoc",
  "tuoi mao la con meo hay con tho": "/blog/tuoi-mao-la-con-meo-hay-con-tho",
  "la so tu vi theo lich trung quoc": "/blog/phan-mem-trung-quoc-lap-la-so-tu-vi-khac",
  "sinh vao gio mua he": "/blog/sinh-gio-mua-he-lap-la-so-co-tru-1-tieng",
  // BLOG-HOP đợt 2 (trụ phương Tây): bài số liệu từ hộp dữ kiện engine
  "sinh ngay giap ranh cung hoang dao": "/blog/sinh-ngay-giap-ranh-cung-hoang-dao-thuoc-cung-nao",
  "menh vo chinh dieu": "/blog/menh-vo-chinh-dieu-la-gi",
  "vo chinh dieu la gi": "/blog/menh-vo-chinh-dieu-la-gi",
  "than vuong hay than nhuoc": "/blog/than-vuong-than-nhuoc-bat-tu",
  "than vuong than nhuoc": "/blog/than-vuong-than-nhuoc-bat-tu",
  "ky mon don giap la gi": "/blog/ky-mon-don-giap-la-gi",
  "nha huong tay": "/blog/nha-huong-tay-co-xau-khong",
  "nha huong tay co xau khong": "/blog/nha-huong-tay-co-xau-khong",
  "nhieu hao dong": "/blog/gieo-que-nhieu-hao-dong-doc-the-nao",
  "que nhieu hao dong": "/blog/gieo-que-nhieu-hao-dong-doc-the-nao",
  "so duong doi nao pho bien nhat": "/blog/so-duong-doi-nao-pho-bien-nhat", "so duong doi hiem nhat": "/blog/so-duong-doi-nao-pho-bien-nhat",
  "la tarot nguoc": "/blog/la-tarot-nguoc-co-phai-dieu-xau", "tarot nguoc nghia la gi": "/blog/la-tarot-nguoc-co-phai-dieu-xau",
  "xem tuong mat theo tuoi": "/blog/xem-tuong-mat-theo-tuoi-ban-do-luu-nien", "luu nien tren khuon mat": "/blog/xem-tuong-mat-theo-tuoi-ban-do-luu-nien",
  "xem chi tay tay nao": "/blog/xem-chi-tay-tay-nao-tay-trai-hay-tay-phai",
};

/** BLOG-HOP (2026-12-12) — cột tiếng Anh của sổ: ý định → trang `/en/...` đứng tên. Blog Anh chỉ nhận câu XUNG QUANH
 *  ("what is", "how to", "vs", "why") rồi dẫn về; công cụ và cụm kiến thức bản Anh giữ từ khoá gốc. */
export const SO_TU_KHOA_EN: Record<string, string> = {
  // trang công cụ + cụm kiến thức bản Anh (web/lib/duong-en.json)
  "bazi calculator": "/en/bazi", "bazi chart": "/en/bazi", "bazi reading": "/en/bazi", "four pillars calculator": "/en/bazi",
  "day master": "/en/bazi/day-masters", "day masters": "/en/bazi/day-masters", "ten gods": "/en/bazi/ten-gods",
  "zi wei dou shu calculator": "/en/zi-wei-dou-shu", "zi wei dou shu chart": "/en/zi-wei-dou-shu",
  "purple star astrology chart": "/en/zi-wei-dou-shu", "zi wei dou shu stars": "/en/zi-wei-dou-shu/stars",
  "zi wei dou shu palaces": "/en/zi-wei-dou-shu/palaces",
  "feng shui calculator": "/en/feng-shui", "kua number calculator": "/en/feng-shui", "kua number": "/en/feng-shui",
  "i ching reading": "/en/i-ching", "i ching online": "/en/i-ching", "i ching hexagrams": "/en/i-ching/hexagrams",
  "numerology calculator": "/en/numerology", "life path number": "/en/numerology/life-path",
  "tarot reading": "/en/tarot", "tarot cards": "/en/tarot/cards", "tarot card meanings": "/en/tarot/cards",
  "lunar calendar": "/en/lunar-calendar", "lunar date converter": "/en/lunar-converter", "lunar converter": "/en/lunar-converter",
  "auspicious dates": "/en/auspicious-dates", "first footer": "/en/vietnamese-customs/first-footer",
  "lucky first footer": "/en/vietnamese-customs/first-footer", "house building age": "/en/vietnamese-customs/house-building-age",
  "yearly star": "/en/vietnamese-customs/yearly-star", "born abroad": "/en/born-abroad",
  // bài trụ blog tiếng Anh (cms/src/bai-khoi-tao/en-dot-1, hop-dot-1-en)
  "what is bazi": "/en/blog/what-is-bazi-four-pillars",
  "zi wei dou shu for beginners": "/en/blog/zi-wei-dou-shu-12-palaces-beginners",
  "how to cast an i ching reading with three coins": "/en/blog/i-ching-three-coin-method",
  "vietnamese new year vs chinese new year": "/en/blog/vietnamese-vs-chinese-new-year-different-dates",
  "vietnamese zodiac": "/en/blog/vietnamese-zodiac-cat-instead-of-rabbit",
  "daylight saving time and bazi": "/en/blog/daylight-saving-time-bazi-hour-pillar",
  "different zi wei dou shu chart": "/en/blog/zi-wei-dou-shu-vietnamese-vs-chinese-lunar-calendar",
  "born on the cusp": "/en/blog/born-on-the-cusp-which-zodiac-sign",
  "empty life palace": "/en/blog/empty-life-palace-zi-wei-dou-shu",
  "strong or weak day master": "/en/blog/strong-or-weak-day-master-bazi",
  "what is qi men dun jia": "/en/blog/what-is-qi-men-dun-jia",
  "west-facing house": "/en/blog/west-facing-house-feng-shui",
  "west facing house feng shui": "/en/blog/west-facing-house-feng-shui",
  "multiple changing lines": "/en/blog/i-ching-multiple-changing-lines",
  "i ching changing lines": "/en/blog/i-ching-multiple-changing-lines",
  "most common life path number": "/en/blog/most-common-life-path-number", "rarest life path number": "/en/blog/most-common-life-path-number",
  "reversed tarot cards": "/en/blog/are-reversed-tarot-cards-bad", "face reading by age": "/en/blog/face-reading-by-age-100-year-map",
  "which hand to read in palmistry": "/en/blog/which-hand-to-read-in-palmistry",
};

// Từ đệm không đổi ý định ("cách", "là gì" giữ lại — chúng ĐỔI ý định).
const DEM = new Set(["va", "cua", "cho", "voi", "trong", "theo", "tu", "nhung", "cac", "mot", "nhu", "the", "nao", "nguoi",
  "tung", "buoc", "chi", "tiet", "day", "du", "nhat", "huong", "dan", "online", "mien", "phi"]);
const TU_GIU = new Set(["huong"]);
// Từ đệm tiếng Anh ("what is", "how to", "vs", "why" GIỮ — chúng đổi ý định).
const DEM_EN = new Set(["a", "an", "the", "of", "to", "in", "on", "and", "your", "my", "for", "guide", "complete", "explained",
  "simple", "simply", "plain", "english", "online", "free", "step", "by"]);   // "hướng nhà" là từ nội dung, không phải "hướng dẫn"

/** Đầu tiêu đề đã bỏ dấu: phần trước ":" / "?" / " — " / " - " (giữ "là gì" khi dấu "?" đứng ngay sau). */
export function dauTieuDe(tieuDe: string): string {
  const s = boDau(String(tieuDe ?? "")).replace(/[“”"'.,!()]/g, " ");
  const m = s.match(/^(.*?)(?:\?|:| — | – | - |$)/);
  return (m?.[1] ?? s).replace(/\s+/g, " ").trim();
}

/** Bộ từ nội dung của một cụm (bỏ từ đệm). "hướng dẫn" bị bỏ, "hướng nhà" giữ. */
export function tuNoiDung(s: string, en = false): string[] {
  const tu = boDau(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  if (en) return tu.filter((t) => !DEM_EN.has(t));
  return tu.filter((t, i) => !DEM.has(t) || (TU_GIU.has(t) && tu[i + 1] === "nha"));
}

const jaccard = (a: string[], b: string[]) => {
  const A = new Set(a), B = new Set(b);
  if (!A.size || !B.size) return 0;
  let c = 0;
  for (const x of A) if (B.has(x)) c++;
  return c / (A.size + B.size - c);
};

const so = (tu: string[]) => tu.filter((t) => /^\d+$/.test(t)).sort().join(",");

export type BaiSo = { slug: string; tieu_de?: string | null; tu_khoa_chinh?: string | null; ngon_ngu?: string | null };
export type Trung = { chu: string; ly_do: string };

/** Bài `moi` trùng ý định với ai? Trả trang đứng tên + lý do, hoặc null. `ds` = bài đã xuất bản (không gồm chính nó). */
export function trungYDinh(moi: BaiSo, ds: BaiSo[], soTk?: Record<string, string>): Trung | null {
  const en = moi.ngon_ngu === "en";
  const so_ = soTk ?? (en ? SO_TU_KHOA_EN : SO_TU_KHOA);
  const goc = en ? "/en/blog" : "/blog";
  const duongMoi = `${goc}/${moi.slug}`;
  const dau = dauTieuDe(moi.tieu_de ?? "");
  const tuNd = (x: string) => tuNoiDung(x, en);
  const tuDau = tuNd(dau);
  // 1. Sổ từ khoá: đầu tiêu đề trùng hẳn một ý định đã có chủ (so sau khi bỏ từ đệm).
  for (const [y, chu] of Object.entries(so_)) {
    if (chu === duongMoi) continue;
    const tuY = tuNd(y);
    if (tuY.length && tuY.join(" ") === tuDau.join(" ")) return { chu, ly_do: `đầu tiêu đề "${dau}" trùng ý định "${y}" của ${chu}` };
  }
  const tk = tuNd(moi.tu_khoa_chinh ?? "");
  for (const b of ds) {
    if (b.slug === moi.slug) continue;
    // 2. Cùng từ khoá chính cụ thể (≥ 4 từ nội dung — "tử vi", "thần số học" chung chung không tính).
    const tkB = tuNd(b.tu_khoa_chinh ?? "");
    if (tk.length >= (en ? 3 : 4) && tk.join(" ") === tkB.join(" ")) return { chu: `${goc}/${b.slug}`, ly_do: `cùng từ khoá chính "${moi.tu_khoa_chinh}"` };
    // 3. Đầu tiêu đề gần như trùng (≥ 75 % từ nội dung chung, ít nhất 3 từ).
    const tuB = tuNd(dauTieuDe(b.tieu_de ?? ""));
    // Con số khác nhau là chủ đề khác ("số 7" ≠ "số 9", "năm 2026" ≠ "năm 2027").
    if (so(tuDau) !== so(tuB)) continue;
    if (Math.min(tuDau.length, tuB.length) >= 3 && jaccard(tuDau, tuB) >= 0.75)
      return { chu: `${goc}/${b.slug}`, ly_do: `đầu tiêu đề gần trùng "${b.tieu_de}"` };
  }
  return null;
}

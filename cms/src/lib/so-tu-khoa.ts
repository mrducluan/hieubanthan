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
  "xem tu vi online": "/tu-vi", "lap la so tu vi mien phi": "/tu-vi",
  "xem bat tu": "/bat-tu", "lap la so bat tu": "/bat-tu", "la so bat tu": "/bat-tu", "lap tu tru": "/bat-tu", "la so tu tru": "/bat-tu",
  "xem than so hoc": "/than-so", "tra cuu than so hoc": "/than-so", "than so hoc online": "/than-so",
  "gieo que kinh dich": "/kinh-dich", "gieo que kinh dich online": "/kinh-dich", "xem que kinh dich": "/kinh-dich",
  "xem huong nha hop tuoi": "/phong-thuy", "huong nha hop tuoi": "/phong-thuy",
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
};

// Từ đệm không đổi ý định ("cách", "là gì" giữ lại — chúng ĐỔI ý định).
const DEM = new Set(["va", "cua", "cho", "voi", "trong", "theo", "tu", "nhung", "cac", "mot", "nhu", "the", "nao", "nguoi",
  "tung", "buoc", "chi", "tiet", "day", "du", "nhat", "huong", "dan", "online", "mien", "phi"]);
const TU_GIU = new Set(["huong"]);   // "hướng nhà" là từ nội dung, không phải "hướng dẫn"

/** Đầu tiêu đề đã bỏ dấu: phần trước ":" / "?" / " — " / " - " (giữ "là gì" khi dấu "?" đứng ngay sau). */
export function dauTieuDe(tieuDe: string): string {
  const s = boDau(String(tieuDe ?? "")).replace(/[“”"'.,!()]/g, " ");
  const m = s.match(/^(.*?)(?:\?|:| — | – | - |$)/);
  return (m?.[1] ?? s).replace(/\s+/g, " ").trim();
}

/** Bộ từ nội dung của một cụm (bỏ từ đệm). "hướng dẫn" bị bỏ, "hướng nhà" giữ. */
export function tuNoiDung(s: string): string[] {
  const tu = boDau(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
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

export type BaiSo = { slug: string; tieu_de?: string | null; tu_khoa_chinh?: string | null };
export type Trung = { chu: string; ly_do: string };

/** Bài `moi` trùng ý định với ai? Trả trang đứng tên + lý do, hoặc null. `ds` = bài đã xuất bản (không gồm chính nó). */
export function trungYDinh(moi: BaiSo, ds: BaiSo[], soTk: Record<string, string> = SO_TU_KHOA): Trung | null {
  const duongMoi = `/blog/${moi.slug}`;
  const dau = dauTieuDe(moi.tieu_de ?? "");
  const tuDau = tuNoiDung(dau);
  // 1. Sổ từ khoá: đầu tiêu đề trùng hẳn một ý định đã có chủ (so sau khi bỏ từ đệm).
  for (const [y, chu] of Object.entries(soTk)) {
    if (chu === duongMoi) continue;
    const tuY = tuNoiDung(y);
    if (tuY.length && tuY.join(" ") === tuDau.join(" ")) return { chu, ly_do: `đầu tiêu đề "${dau}" trùng ý định "${y}" của ${chu}` };
  }
  const tk = tuNoiDung(moi.tu_khoa_chinh ?? "");
  for (const b of ds) {
    if (b.slug === moi.slug) continue;
    // 2. Cùng từ khoá chính cụ thể (≥ 4 từ nội dung — "tử vi", "thần số học" chung chung không tính).
    const tkB = tuNoiDung(b.tu_khoa_chinh ?? "");
    if (tk.length >= 4 && tk.join(" ") === tkB.join(" ")) return { chu: `/blog/${b.slug}`, ly_do: `cùng từ khoá chính "${moi.tu_khoa_chinh}"` };
    // 3. Đầu tiêu đề gần như trùng (≥ 75 % từ nội dung chung, ít nhất 3 từ).
    const tuB = tuNoiDung(dauTieuDe(b.tieu_de ?? ""));
    // Con số khác nhau là chủ đề khác ("số 7" ≠ "số 9", "năm 2026" ≠ "năm 2027").
    if (so(tuDau) !== so(tuB)) continue;
    if (Math.min(tuDau.length, tuB.length) >= 3 && jaccard(tuDau, tuB) >= 0.75)
      return { chu: `/blog/${b.slug}`, ly_do: `đầu tiêu đề gần trùng "${b.tieu_de}"` };
  }
  return null;
}

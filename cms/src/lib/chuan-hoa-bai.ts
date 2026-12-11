// BLOG-7 — chuẩn hoá SEO bài blog nhập từ NotFair (chủ dự án 2026-10-26: "audit lại các bài NotFair chuẩn bài SEO, thiếu
// trường nào tự bổ sung; xem lại toàn bộ URL"). Hàm THUẦN, tất định, không AI, không mạng — chạy được bằng `node --test`.
// Chỉ ĐIỀN chỗ trống / sửa chỗ sai luật kiểm định, không viết lại chữ biên tập đã có:
//  · slug → không dấu (NotFair để sót "đ": "…-va-đoc-ho-so…"), ≤ 75 ký tự; slug cũ vào slug_cu → web 308 (giuSlugCu).
//  · tiêu đề SEO 30–60, mô tả SEO 70–160, sapo, "Trả lời nhanh" 40–80 chữ — lấy từ chính câu chữ của bài.
//  · từ khoá chính / phụ (từ thẻ + tiêu đề), mảng (luật từ khoá như web lib/blog-mang.ts), loại bài "Hướng dẫn".
//  · Hỏi đáp: tách từ tiêu đề mục dạng câu hỏi + đoạn trả lời ngay dưới (≤ 6).
//  · Kiểu bỏ dấu thống nhất "hoà, thuỷ" (site dùng) — trừ chữ gắn link (đối tác NotFair kiểm chữ gắn link).
//  · Liên kết nội bộ + lối tới công cụ của mảng khi bài thiếu (đoạn cuối bài, lời mời không doạ).
// Ảnh (bìa nền sáng, ảnh "Tóm tắt nhanh") do chuan-hoa-notfair.ts vẽ + tải lên; ở đây chỉ báo cần gì và chèn nút ảnh.
import { boDau, docLexical, slugViet } from "../kiem-dinh/kiem-dinh.ts";
import { htmlSangKhoi, LA_GHI_CONG, type NutLexical } from "./html-lexical.ts";

// BLOG-13: thêm bốn mảng Huyền học có công cụ riêng + Hợp đôi, Lịch & tuổi (cùng bảng với web lib/blog-mang.ts).
export type MangCms = "than_so" | "tu_vi" | "bat_tu" | "kinh_dich" | "phong_thuy" | "nhan_tuong" | "tarot" | "ky_mon" | "chiem_tinh"
  | "hop_doi" | "xem_ngay" | "chung";

export type BaiChuanHoa = {
  tieu_de?: string | null; slug?: string | null; mo_ta_ngan?: string | null; tra_loi_nhanh?: string | null;
  noi_dung?: unknown; meta?: { title?: string | null; description?: string | null; image?: unknown } | null;
  anh_bia?: unknown; hoi_dap?: { cau_hoi?: string | null; tra_loi?: string | null }[] | null;
  tu_khoa_chinh?: string | null; tu_khoa_phu?: string[] | null; the?: string[] | null; mang?: string | null; loai_bai?: string | null;
  nguon?: { ten?: string | null; url?: string | null }[] | null; notfair_lien_ket?: string[] | null;
};

export type KetQuaChuanHoa = {
  /** Trường cần ghi (chỉ trường đổi). */
  data: Record<string, unknown>;
  /** Mô tả từng thay đổi (ghi vào "Ghi chú của Chủ biên" để người duyệt đọc). */
  thay_doi: string[];
  /** Mảng sau chuẩn hoá (dùng chọn hoạ tiết ảnh). */
  mang: MangCms;
  /** Tiêu đề các mục H2 (ảnh "Tóm tắt nhanh"). */
  muc: string[];
};

// ------------------------------------------------------------------ chữ

const chuoi = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
const demTu = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** Slug chuẩn của site: không dấu, chữ thường, gạch ngang, ≤ 75 ký tự (cắt ở ranh giới từ). Giống web lib/blog-gop.ts. */
export function slugChuan(s: string): string {
  const d = slugViet(s.normalize("NFC"));
  if (d.length <= 75) return d;
  const c = d.slice(0, 76);
  return c.slice(0, c.lastIndexOf("-") > 0 ? c.lastIndexOf("-") : 75);
}

/** Tách câu (giữ dấu câu). */
export function tachCau(s: string): string[] {
  return (chuoi(s).match(/[^.!?…]+[.!?…]+["”»)]*|[^.!?…]+$/g) ?? []).map((c) => c.trim()).filter(Boolean);
}

/** Lấy các câu đầu sao cho độ dài (ký tự) trong [min, max]; câu đầu quá dài thì cắt ở ranh giới từ. */
export function catTheoCau(s: string, min: number, max: number): string {
  let kq = "";
  for (const c of tachCau(s)) {
    const moi = kq ? `${kq} ${c}` : c;
    if (moi.length > max) break;
    kq = moi;
    if (kq.length >= min) break;
  }
  if (kq.length >= Math.min(min, 40)) return kq;
  const t = chuoi(s);
  if (t.length <= max) return t;
  const cat = t.slice(0, max - 1);
  return `${cat.slice(0, cat.lastIndexOf(" ")).replace(/[,;:\-–—]+$/, "")}…`;
}

// Từ nối — cắt tiêu đề dài ở TRƯỚC các từ này để vế còn lại trọn nghĩa ("… và đọc hồ sơ | cho người mới bắt đầu").
const TU_NOI = /\s(cho|để|của|với|khi|trong|theo|từ|mà|và|hay|hoặc|giúp|dành)\s/giu;

/** Tiêu đề SEO 30–60 ký tự từ tiêu đề bài, GIỮ vế đầu (thường chứa từ khoá): giữ nguyên nếu vừa; bỏ phần trong ngoặc;
 *  lấy vế trước ":" / "—" / "|" nếu vừa; còn dài thì cắt trước từ nối gần mốc 60 nhất; cuối cùng cắt ở ranh giới từ. */
export function tieuDeSeo(t: string): string {
  const s = chuoi(t);
  if (s.length <= 60) return s;
  const a = s.replace(/\s*\([^)]*\)/g, "").replace(/\s+([:,])/g, "$1").trim();
  if (a.length <= 60 && a.length >= 30) return a;
  const dau = a.split(/\s*[:|—–]\s+|\s+-\s+/)[0] ?? "";
  if (dau.length >= 30 && dau.length <= 60) return dau;
  let cat = "";
  for (const m of a.matchAll(TU_NOI)) if (m.index! <= 60 && m.index! >= 30) cat = a.slice(0, m.index);
  if (cat) return cat.replace(/[,;:\-–—]+$/, "").trim();
  const c = a.slice(0, 61);
  return c.slice(0, c.lastIndexOf(" ")).replace(/[,;:\-–—(]+$/, "").trim();
}

// Kiểu bỏ dấu cũ → mới ở âm tiết mở oa/oe/uy (hòa→hoà, khỏe→khoẻ, thủy→thuỷ); "qu" giữ nguyên (quý chuẩn cả hai kiểu).
const DOI_DAU: Record<string, string> = {
  "òa": "oà", "óa": "oá", "ỏa": "oả", "õa": "oã", "ọa": "oạ", "òe": "oè", "óe": "oé", "ỏe": "oẻ", "õe": "oẽ", "ọe": "oẹ",
  "ùy": "uỳ", "úy": "uý", "ủy": "uỷ", "ũy": "uỹ", "ụy": "uỵ",
};
export function kieuDauMoi(s: string): string {
  return s.normalize("NFC").replace(/\p{L}+/gu, (tu) => {
    const m = tu.match(/([òóỏõọ][ae]|[ùúủũụ]y)$/iu);
    if (!m) return tu;
    if (/^[ùúủũụ]/iu.test(m[1]!) && /q$/iu.test(tu.slice(0, -2))) return tu;   // "qúy" (hiếm) giữ nguyên
    const moi = DOI_DAU[m[1]!.toLowerCase()];
    if (!moi) return tu;
    const viet = [...moi].map((c, i) => (m[1]![i] !== m[1]![i]!.toLowerCase() ? c.toUpperCase() : c)).join("");
    return tu.slice(0, -2) + viet;
  });
}

// ------------------------------------------------------------------ mảng (luật từ khoá — cùng bảng với web lib/blog-mang.ts)

const TU_KHOA: Record<Exclude<MangCms, "chung">, [string, number][]> = {
  than_so: [["than so hoc", 3], ["than so", 3], ["numerology", 3], ["so chu dao", 3], ["duong doi", 2], ["so linh hon", 2], ["so su menh", 2],
    ["pitago", 2], ["pythagoras", 2], ["chaldea", 2], ["con so", 1], ["bieu do ngay sinh", 2], ["nam ca nhan", 2], ["no nghiep", 2]],
  tu_vi: [["tu vi dau so", 3], ["tu vi", 3], ["la so", 2], ["chinh tinh", 2], ["tu hoa", 2], ["dai han", 2], ["cung menh", 2], ["luu nien", 1]],
  bat_tu: [["bat tu", 3], ["tu tru", 3], ["bazi", 3], ["nhat chu", 2], ["thap than", 2], ["dung than", 2], ["dai van", 1], ["can chi", 1], ["menh gi", 1]],
  kinh_dich: [["kinh dich", 3], ["i ching", 3], ["gieo que", 3], ["mai hoa", 2], ["luc hao", 2], ["64 que", 2], ["que dich", 2], ["hao dong", 2]],
  phong_thuy: [["phong thuy", 3], ["feng shui", 3], ["bat trach", 2], ["huyen khong", 2], ["phi tinh", 2], ["huong nha", 2], ["huong ban", 1],
    ["la ban", 1], ["cung phi", 2], ["ban tho", 1], ["phong ngu", 1], ["phong bep", 1], ["nha o", 1]],
  nhan_tuong: [["nhan tuong", 3], ["xem tuong", 3], ["tuong mat", 3], ["chi tay", 3], ["van tay", 2], ["duong chi", 2], ["not ruoi", 2],
    ["ngu quan", 2], ["an duong", 2], ["face reading", 3], ["palmistry", 3], ["tuong so", 2]],
  tarot: [["tarot", 3], ["la bai", 2], ["trai bai", 3], ["rider waite", 3], ["major arcana", 3]],
  ky_mon: [["ky mon", 3], ["don giap", 3], ["qimen", 3], ["bat mon", 2], ["cua sinh", 1], ["cua khai", 1]],
  chiem_tinh: [["chiem tinh", 3], ["astrology", 3], ["cung hoang dao", 3], ["horoscope", 3], ["ban do sao", 2], ["cung moc", 2],
    ["zodiac", 3], ["natal chart", 3], ["sao thuy nghich hanh", 3]],
  hop_doi: [["hop doi", 3], ["hop nhau", 2], ["cap doi", 2], ["tuong hop", 2], ["doi lua", 2], ["tinh yeu", 1], ["nguoi ay", 1], ["hon nhan", 1]],
  xem_ngay: [["ngay tot", 3], ["xem ngay", 3], ["hoang dao", 2], ["ngay lanh", 2], ["cuoi hoi", 1], ["khai truong", 1], ["dong tho", 1], ["xuat hanh", 1],
    ["lich am", 1], ["tam tai", 3], ["kim lau", 3], ["hoang oc", 3], ["xong dat", 3], ["muon tuoi", 2], ["tuoi lam nha", 3], ["sao han", 3],
    ["la hau", 2], ["ke do", 2], ["nam tuoi", 1]],
};

export function doanMang(van: string): MangCms {
  const v = ` ${boDau(van).replace(/[^a-z0-9]+/g, " ")} `;
  let tot: MangCms = "chung", diemTot = 0;
  for (const [m, ds] of Object.entries(TU_KHOA) as [MangCms, [string, number][]][]) {
    const diem = ds.reduce((s, [tu, w]) => s + (v.split(` ${tu} `).length - 1) * w, 0);
    if (diem > diemTot) { tot = m; diemTot = diem; }
  }
  return tot;
}

/** Công cụ + trang kiến thức của từng mảng (đường dẫn silo QH-URL). */
// SEO-N: chữ liên kết về trang công cụ = đúng cụm người ta tìm ("lá số tử vi trọn đời", "tra cứu thần số học"…).
export const LOI_MANG: Record<MangCms, { cong_cu: string; ten_cong_cu: string; kien_thuc: string; ten_kien_thuc: string }> = {
  than_so: { cong_cu: "/than-so", ten_cong_cu: "tra cứu thần số học của bạn", kien_thuc: "/than-so/y-nghia-so", ten_kien_thuc: "ý nghĩa từng con số" },
  tu_vi: { cong_cu: "/tu-vi", ten_cong_cu: "lập lá số Tử vi trọn đời của bạn", kien_thuc: "/tu-vi/chinh-tinh", ten_kien_thuc: "14 chính tinh" },
  bat_tu: { cong_cu: "/bat-tu", ten_cong_cu: "xem Bát tự (Tứ trụ) của bạn", kien_thuc: "/bat-tu/nhat-chu", ten_kien_thuc: "10 nhật chủ" },
  kinh_dich: { cong_cu: "/kinh-dich", ten_cong_cu: "gieo quẻ Kinh Dịch cho việc đang băn khoăn", kien_thuc: "/kinh-dich/que", ten_kien_thuc: "64 quẻ Kinh Dịch" },
  phong_thuy: { cong_cu: "/phong-thuy", ten_cong_cu: "xem hướng nhà hợp tuổi bạn", kien_thuc: "/phong-thuy/huong-hop-tuoi", ten_kien_thuc: "hướng hợp từng tuổi" },
  nhan_tuong: { cong_cu: "/nhan-tuong", ten_cong_cu: "xem tướng mặt của bạn", kien_thuc: "/nhan-tuong/bo-vi", ten_kien_thuc: "bộ vị trên gương mặt" },
  tarot: { cong_cu: "/tarot", ten_cong_cu: "rút bài Tarot cho câu hỏi của bạn", kien_thuc: "/tarot/la-bai", ten_kien_thuc: "ý nghĩa 78 lá bài Tarot" },
  ky_mon: { cong_cu: "/ky-mon", ten_cong_cu: "xem giờ và hướng thuận theo Kỳ Môn", kien_thuc: "/xem-ngay-tot", ten_kien_thuc: "xem ngày tốt" },
  chiem_tinh: { cong_cu: "/chiem-tinh", ten_cong_cu: "xem bản đồ sao của bạn", kien_thuc: "/chiem-tinh/cung-hoang-dao", ten_kien_thuc: "12 cung hoàng đạo" },
  hop_doi: { cong_cu: "/hop-doi", ten_cong_cu: "xem hợp đôi hai người", kien_thuc: "/hop-doi/cap-so", ten_kien_thuc: "cặp số chủ đạo hợp nhau" },
  xem_ngay: { cong_cu: "/xem-ngay-tot", ten_cong_cu: "xem ngày tốt cho việc của bạn", kien_thuc: "/xem-tuoi-lam-nha", ten_kien_thuc: "xem tuổi làm nhà" },
  chung: { cong_cu: "/than-so", ten_cong_cu: "tra cứu thần số học của bạn", kien_thuc: "/kien-thuc", ten_kien_thuc: "thư viện kiến thức" },
};

const CONG_CU = /^(https?:\/\/(www\.)?hieuban\.com)?\/(than-so|tu-vi|bat-tu|kinh-dich|phong-thuy|hop-doi|hom-nay|nhan-tuong|chi-tay|tarot|ky-mon|chiem-tinh|xem-ngay-tot)(\/|$|\?)/;
const CAU_HOI = /\?\s*$/;
const LA_HUONG_DAN = /^(cách|hướng dẫn|làm sao|làm thế nào)\b|\b(cách (tính|xem|đọc|gieo|lập|chọn|đặt|bố trí)|từng bước)\b/iu;

// ------------------------------------------------------------------ Lexical

type Nut = NutLexical & { children?: Nut[]; text?: string; tag?: string };

/** Trang tham khảo uy tín (bách khoa, đại học, kho sách cổ / phạm vi công cộng). Chỉ link tới các trang này trong thân
 *  bài mới được đưa vào "Nguồn tham khảo" — không lấy link đối tác trao đổi, link quảng cáo hay link nội bộ. */
const NGUON_UY_TIN = /(^|\.)(britannica\.com|wikipedia\.org|wikisource\.org|ctext\.org|gutenberg\.org|archive\.org|sacred-texts\.com|jstor\.org|stanford\.edu|[a-z0-9-]+\.edu|[a-z0-9-]+\.gov|[a-z0-9-]+\.gov\.vn|[a-z0-9-]+\.edu\.vn)$/;
const TEN_NGUON: [RegExp, string][] = [
  [/plato\.stanford\.edu$/, "Stanford Encyclopedia of Philosophy"], [/britannica\.com$/, "Encyclopaedia Britannica"],
  [/ctext\.org$/, "Chinese Text Project (ctext.org)"], [/wikipedia\.org$/, "Wikipedia"], [/wikisource\.org$/, "Wikisource"],
  [/gutenberg\.org$/, "Project Gutenberg"], [/archive\.org$/, "Internet Archive"],
];

/** BLOG-10: nguồn tham khảo từ link tới trang uy tín CÓ SẴN trong thân bài (không bịa nguồn). Tên = chữ gắn link khi đủ
 *  nghĩa, kèm tên trang; ≤ 6 nguồn, không trùng link. */
export function nguonTuThanBai(khoi: Nut[], boQua: string[] = []): { ten: string; url: string }[] {
  const bo = new Set(boQua.map((u) => u.replace(/\/+$/, "")));
  const kq: { ten: string; url: string }[] = [];
  const duyet = (n: Nut) => {
    const url = (n as { fields?: { url?: unknown } }).fields?.url;
    if ((n.type === "link" || n.type === "autolink") && typeof url === "string" && /^https:\/\//.test(url)) {
      let host = "";
      try { host = new URL(url).hostname.replace(/^www\./, ""); } catch { /* bỏ */ }
      const sach = url.replace(/\/+$/, "");
      if (host && NGUON_UY_TIN.test(host) && !bo.has(sach) && !kq.some((k) => k.url.replace(/\/+$/, "") === sach)) {
        const trang = TEN_NGUON.find(([r]) => r.test(host))?.[1] ?? host;
        const chu = chuoi(chuNut(n));
        // Chữ gắn link chỉ là tên trang / tên miền ("Britannica", "ctext.org") → chỉ ghi tên trang.
        const trung = boDau(trang).includes(boDau(chu)) || boDau(chu).includes(boDau(host));
        const ten = chu.length >= 4 && !/^https?:/i.test(chu) && !trung ? `${chu} — ${trang}` : trang;
        kq.push({ ten: ten.slice(0, 200), url });
      }
    }
    (n.children ?? []).forEach(duyet);
  };
  khoi.forEach(duyet);
  return kq.slice(0, 6);
}

const chuNut = (n: Nut): string =>
  n.type === "text" ? String(n.text ?? "") : n.type === "linebreak" ? " " : (n.children ?? []).map(chuNut).join("");

/** Đổi kiểu dấu trong mọi nút chữ, TRỪ chữ nằm trong link (đối tác trao đổi kiểm chữ gắn link). */
function doiDauCay(n: Nut, trongLink = false): { nut: Nut; doi: number } {
  if (n.type === "text" && typeof n.text === "string" && !trongLink) {
    const moi = kieuDauMoi(n.text);
    return { nut: moi === n.text ? n : { ...n, text: moi }, doi: moi === n.text ? 0 : 1 };
  }
  if (!Array.isArray(n.children)) return { nut: n, doi: 0 };
  let doi = 0;
  const link = trongLink || n.type === "link" || n.type === "autolink";
  const children = n.children.map((c) => { const r = doiDauCay(c, link); doi += r.doi; return r.nut; });
  return { nut: doi ? { ...n, children } : n, doi };
}

/** Hỏi đáp từ thân bài: tiêu đề mục kết thúc "?" + các đoạn ngay dưới (tới tiêu đề kế), trả lời ≤ 1200 ký tự. */
export function hoiDapTuThanBai(khoi: Nut[]): { cau_hoi: string; tra_loi: string }[] {
  const kq: { cau_hoi: string; tra_loi: string }[] = [];
  for (let i = 0; i < khoi.length; i++) {
    const k = khoi[i]!;
    if (k.type !== "heading") continue;
    const hoi = chuoi(chuNut(k));
    if (!CAU_HOI.test(hoi) || hoi.length > 200) continue;
    const doan: string[] = [];
    for (let j = i + 1; j < khoi.length && khoi[j]!.type !== "heading"; j++) {
      const t = chuoi(chuNut(khoi[j]!));
      if (t && (khoi[j]!.type === "paragraph" || khoi[j]!.type === "list" || khoi[j]!.type === "quote")) doan.push(t);
    }
    const traLoi = catTheoCau(doan.join(" "), 160, 1200);
    if (traLoi.length >= 40) kq.push({ cau_hoi: hoi, tra_loi: traLoi });
  }
  return kq;
}

/** RY-3: bài không có tiêu đề dạng câu hỏi → rút hỏi đáp từ các mục (H2/H3) có đủ chữ: câu hỏi = "{tên mục} là gì?" (không đổi
 *  nghĩa tên mục), trả lời = đoạn đầu của chính mục đó. Không thêm ý mới. Bỏ mục tiêu đề quá ngắn / quá dài / đã là câu hỏi. */
/** Số chữ thật của từng mục H2 (đoạn từ H2 tới H2 kế) — số liệu cho ảnh biểu đồ "độ dài các phần". Mục < 20 chữ bỏ (mục lục, lời kết ngắn). */
export function soChuTungMuc(khoi: Nut[]): { ten: string; so_chu: number }[] {
  const kq: { ten: string; so_chu: number }[] = [];
  let hien: { ten: string; so_chu: number } | null = null;
  for (const k of khoi) {
    if (k.type === "heading" && k.tag === "h2") {
      hien = { ten: chuoi(chuNut(k)), so_chu: 0 };
      if (hien.ten) kq.push(hien);
    } else if (hien) hien.so_chu += demTu(chuoi(chuNut(k)));
  }
  return kq.filter((m) => m.so_chu >= 20);
}

// BLOG-EN 4.3 — câu hỏi từ tên mục: KHÔNG ghép máy móc "{tên mục} là gì?" (ra "Vì sao nên hiểu số 7 là gì?", "Con số 7 đại
// diện cho điều gì là gì?" — câu vô nghĩa vào schema FAQPage). Luật GIỐNG HỆT web/lib/faq-sua.ts `cauHoiTuTen`.
const TU_HOI_DAU = /^(vì sao|tại sao|làm sao|làm thế nào|khi nào|bao giờ|ở đâu|có nên|có phải|có cần|nên hay không|ai )/i;
const CO_TU_HOI = /(^|\s)(điều gì|cái gì|gì|nào|bao nhiêu|ra sao|thế nào|như thế nào|hay không)(\s|$|[,.:;])/i;
const CACH_LAM = /^(cách|các bước|những bước|hướng dẫn|quy trình)\s/i;
/** Tên mục là trạng ngữ / lời mời — thêm "là gì?" ra câu vô nghĩa → bỏ câu. Có RANH GIỚI TỪ, và động từ chỉ tính là lời mời
 *  khi câu nói với người đọc ("…của bạn", "…của mình"): "Lập xuân", "Thử thách số 3", "Tính cách số 7", "Xem ngày tốt",
 *  "Chọn ngày", "Đọc lá số" là thuật ngữ / tên việc, giữ "là gì?" (soát PR #505). */
const KHONG_HOI = /^(bắt đầu|hãy|đừng|từ|khi|nếu|để|với|trong|sau|trước|tóm lại|kết luận|lời kết)(\s|$)/i;
const DONG_TU_MOI = /^(đọc|xem|tính|lập|chọn|dùng|tránh|tìm|kiểm tra|ghi nhớ|lưu ý|áp dụng|so sánh|nhận biết|xác định|thử)\s/i;
const GOI_NGUOI_DOC = /(^|\s)(bạn|của mình)(\s|$|[,.:;])/i;
const loiMoi = (t: string) => KHONG_HOI.test(t) || (DONG_TU_MOI.test(t) && GOI_NGUOI_DOC.test(t));

/** Câu hỏi dựng từ tên mục, hoặc null khi tên mục không thành câu hỏi tự nhiên (lời mời, trạng ngữ, câu khẳng định "X là Y"). */
export function cauHoiTuMuc(ten: string): string | null {
  const t = ten.replace(/\s+/g, " ").trim().replace(/[\s:,.;?-]+$/, "");
  if (!t) return null;
  if (TU_HOI_DAU.test(t) || CO_TU_HOI.test(t)) return `${t}?`;
  if (CACH_LAM.test(t)) return `${t} như thế nào?`;
  if (loiMoi(t) || /\slà\s/i.test(t)) return null;
  return `${t} là gì?`;
}

export function hoiDapTuMuc(khoi: Nut[], daCo: Set<string> = new Set()): { cau_hoi: string; tra_loi: string }[] {
  const kq: { cau_hoi: string; tra_loi: string }[] = [];
  for (let i = 0; i < khoi.length; i++) {
    const k = khoi[i]!;
    if (k.type !== "heading" || (k.tag !== "h2" && k.tag !== "h3")) continue;
    const ten = chuoi(chuNut(k)).replace(/[:.\s]+$/, "");
    if (CAU_HOI.test(ten) || ten.length < 8 || ten.length > 90 || /^(nguồn|tài liệu|kết luận|lời kết|tóm lại)/i.test(ten)) continue;
    const doan: string[] = [];
    for (let j = i + 1; j < khoi.length && khoi[j]!.type !== "heading"; j++) {
      const t = chuoi(chuNut(khoi[j]!));
      if (t && (khoi[j]!.type === "paragraph" || khoi[j]!.type === "list" || khoi[j]!.type === "quote")) doan.push(t);
    }
    const traLoi = catTheoCau(doan.join(" "), 160, 900);
    const cauHoi = cauHoiTuMuc(ten);
    if (cauHoi && traLoi.length >= 80 && !daCo.has(boDau(cauHoi))) kq.push({ cau_hoi: cauHoi, tra_loi: traLoi });
  }
  return kq;
}

const nutAnh = (id: number | string): Nut => ({
  type: "upload", relationTo: "media", value: id, fields: null, format: "", version: 3,
  id: `bl7${String(id)}`.replace(/[^a-z0-9]/gi, "").padEnd(12, "0").slice(0, 24),
});

// ------------------------------------------------------------------ chuẩn hoá

export type TuyChon = {
  /** id ảnh "Tóm tắt nhanh" đã tải lên → chèn sau đoạn mở đầu (null = không chèn). */
  anhTomTat?: number | string | null;
  /** [id ảnh "Lộ trình bài viết", id ảnh "Câu hỏi thường gặp"] → chèn trước H2 giữa bài và trước H2 cuối (mỗi phần tử có thể thiếu). */
  anhPhu?: (number | string | null | undefined)[];
  /** id ảnh bìa mới (nền sáng) → anh_bia + meta.image. */
  anhBia?: number | string | null;
  /** slug đã có ở bài khác → thêm hậu tố. */
  slugDaDung?: (slug: string) => boolean;
};

export function chuanHoaBai(bai: BaiChuanHoa, tc: TuyChon = {}): KetQuaChuanHoa {
  const data: Record<string, unknown> = {};
  const thay: string[] = [];
  const tieuDe = chuoi(bai.tieu_de);
  const goc = (bai.noi_dung && typeof bai.noi_dung === "object" ? (bai.noi_dung as { root?: Nut }).root : null) ?? null;
  let khoi: Nut[] = Array.isArray(goc?.children) ? [...goc!.children] : [];
  let doiThan = false;

  // ---- BLOG-9: bỏ dòng ghi công "Authored with NotFair SEO" (bài nhập trước khi có luật này)
  const soKhoiTruoc = khoi.length;
  khoi = khoi.filter((k) => !(k.type === "paragraph" && LA_GHI_CONG.test(chuoi(chuNut(k)))));
  if (khoi.length < soKhoiTruoc) { doiThan = true; thay.push(`Bỏ dòng ghi công "Authored with NotFair SEO" cuối bài.`); }

  // ---- kiểu bỏ dấu trong thân bài (trước khi đọc đoạn văn để sapo/trả lời nhanh dùng chữ đã thống nhất)
  let soNutDoi = 0;
  khoi = khoi.map((k) => { const r = doiDauCay(k); soNutDoi += r.doi; return r.nut; });
  if (soNutDoi) { doiThan = true; thay.push(`Thống nhất kiểu bỏ dấu "hoà, thuỷ" ở ${soNutDoi} đoạn chữ (chữ gắn link giữ nguyên).`); }

  const doc = docLexical({ root: { ...goc, children: khoi } });
  const doanDau = khoi.filter((k) => k.type === "paragraph").map((k) => chuoi(chuNut(k))).filter((t) => t.length >= 40);
  const moDau = doanDau.slice(0, 2).join(" ");
  const muc = doc.tieuDe.filter((h) => h.tag === "h2").map((h) => h.text).filter(Boolean);

  // ---- slug
  const slug = chuoi(bai.slug);
  let slugMoi = slug && (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 75) ? slugChuan(slug) : slug;
  if (!slugMoi && tieuDe) slugMoi = slugChuan(tieuDe);
  if (slugMoi && slugMoi !== slug) {
    let s = slugMoi, n = 2;
    while (tc.slugDaDung?.(s)) s = `${slugMoi.slice(0, 72)}-${n++}`;
    data.slug = s;
    thay.push(`Đường dẫn /blog/${slug || "(trống)"} → /blog/${s} (không dấu, chuẩn SEO; đường dẫn cũ tự chuyển 308 khi xuất bản).`);
  }

  // ---- tiêu đề + mô tả SEO
  const meta = { ...(bai.meta ?? {}) } as Record<string, unknown>;
  let doiMeta = false;
  const mt = chuoi(meta.title);
  if (tieuDe && (!mt || mt.length > 60 || mt.length < 30)) {
    const moi = tieuDeSeo(mt.length > 60 ? mt : tieuDe);
    if (moi && moi !== mt && moi.length >= 20) { meta.title = moi; doiMeta = true; thay.push(`Tiêu đề SEO: "${moi}" (${moi.length} ký tự).`); }
  }
  const md = chuoi(meta.description);
  const sapo = chuoi(bai.mo_ta_ngan);
  if (!md || md.length < 70 || md.length > 160) {
    const nguon = [md, sapo, moDau].find((s) => s.length >= 70) ?? moDau;
    const moi = nguon ? catTheoCau(kieuDauMoi(nguon), 110, 158) : "";
    if (moi && moi !== md && moi.length >= 50) { meta.description = moi; doiMeta = true; thay.push(`Mô tả SEO (${moi.length} ký tự) lấy từ câu mở đầu của bài.`); }
  }
  if (tc.anhBia != null) { meta.image = tc.anhBia; doiMeta = true; }
  else if (!meta.image && bai.anh_bia) { meta.image = bai.anh_bia; doiMeta = true; thay.push("Ảnh chia sẻ mạng xã hội = ảnh bìa."); }
  if (doiMeta) data.meta = meta;

  if (tc.anhBia != null) { data.anh_bia = tc.anhBia; thay.push("Ảnh bìa mới nền sáng (nổi trên nền tối của site), kèm tiêu đề bài."); }

  if (!sapo) {
    const moi = catTheoCau(kieuDauMoi(moDau || chuoi(meta.description)), 120, 280);
    if (moi) { data.mo_ta_ngan = moi; thay.push("Sapo (mô tả ngắn) lấy từ đoạn mở đầu."); }
  }

  // ---- Trả lời nhanh 40–80 chữ (AI hay trích)
  const tln = chuoi(bai.tra_loi_nhanh);
  if (!tln || demTu(tln) < 25 || demTu(tln) > 90) {
    let moi = "";
    for (const c of tachCau(moDau)) {
      const thu = moi ? `${moi} ${c}` : c;
      if (demTu(thu) > 85) break;
      moi = thu;
      if (demTu(moi) >= 40) break;
    }
    if (demTu(moi) >= 25 && moi !== tln) { data.tra_loi_nhanh = moi.slice(0, 700); thay.push(`"Trả lời nhanh" ${demTu(moi)} chữ từ đoạn mở đầu.`); }
  }

  // ---- từ khoá
  const the = (bai.the ?? []).map(chuoi).filter(Boolean);
  const tk = chuoi(bai.tu_khoa_chinh);
  if (!tk) {
    const trongTieuDe = the.find((t) => boDau(tieuDe).includes(boDau(t)) && demTu(t) <= 6);
    const veDau = tieuDe.split(/\s*[:|—–(]\s*|\s+-\s+/)[0] ?? "";
    const moi = (trongTieuDe ?? (demTu(veDau) <= 6 && veDau.length >= 6 ? veDau : the[0] ?? "")).toLowerCase().slice(0, 80);
    if (moi) { data.tu_khoa_chinh = moi; thay.push(`Từ khoá chính: "${moi}".`); }
  }
  if (!(bai.tu_khoa_phu ?? []).length && the.length) {
    const chinh = boDau(String(data.tu_khoa_chinh ?? tk));
    const phu = the.filter((t) => boDau(t) !== chinh).slice(0, 10);
    if (phu.length) { data.tu_khoa_phu = phu; thay.push(`Từ khoá phụ: ${phu.join(", ")}.`); }
  }

  // ---- mảng + loại bài
  const mangCu = (bai.mang ?? "chung") as MangCms;
  let mang = mangCu;
  if (mangCu === "chung") {
    const doan = doanMang([tieuDe, tieuDe, slug.replace(/-/g, " "), ...the, chuoi(meta.description)].join(" "));
    if (doan !== "chung") { mang = doan; data.mang = doan; thay.push(`Mảng: ${doan} (theo từ khoá tiêu đề, thẻ).`); }
  }
  if ((bai.loai_bai ?? "bai_viet") === "bai_viet" && LA_HUONG_DAN.test(tieuDe)) {
    data.loai_bai = "huong_dan"; thay.push("Loại bài: Hướng dẫn (schema Article).");
  }

  // ---- Hỏi đáp
  const coSan = (bai.hoi_dap ?? []).filter((h) => chuoi(h?.cau_hoi) && chuoi(h?.tra_loi));
  if (coSan.length < 3) {
    const daCo = new Set(coSan.map((h) => boDau(chuoi(h.cau_hoi))));
    let them = hoiDapTuThanBai(khoi).filter((h) => !daCo.has(boDau(h.cau_hoi))).slice(0, 6 - coSan.length);
    // RY-3: vẫn chưa đủ 3 câu → bổ sung từ các mục khác trong bài (câu hỏi "{tên mục} là gì?", trả lời = đoạn đầu mục).
    if (coSan.length + them.length < 3) {
      const roi = new Set([...daCo, ...them.map((h) => boDau(h.cau_hoi))]);
      them = [...them, ...hoiDapTuMuc(khoi, roi)].slice(0, 4);
    }
    if (them.length) {
      data.hoi_dap = [...coSan.map((h) => ({ cau_hoi: chuoi(h.cau_hoi), tra_loi: chuoi(h.tra_loi) })), ...them];
      thay.push(`Hỏi đáp: thêm ${them.length} câu từ các mục trong bài (FAQPage).`);
    }
  }

  // ---- BLOG-10: nguồn tham khảo (GEO) — chỉ khi trống, lấy từ link tới trang uy tín có sẵn trong bài
  if (!(bai.nguon ?? []).some((n) => chuoi(n?.ten))) {
    const ng = nguonTuThanBai(khoi, bai.notfair_lien_ket ?? []);
    if (ng.length) { data.nguon = ng; thay.push(`Nguồn tham khảo: ${ng.length} nguồn từ link tài liệu đã dẫn trong bài.`); }
  }

  // ---- ảnh "Tóm tắt nhanh" sau đoạn mở đầu
  if (tc.anhTomTat != null) {
    const viTri = khoi.findIndex((k) => k.type === "paragraph" && chuoi(chuNut(k)).length >= 40);
    khoi.splice(viTri >= 0 ? viTri + 1 : 0, 0, nutAnh(tc.anhTomTat));
    doiThan = true;
    thay.push(`Chèn ảnh "Tóm tắt nhanh" (${Math.min(5, muc.length)} ý, nền sáng) sau đoạn mở đầu.`);
  }

  // ---- ảnh "Lộ trình" (giữa bài) + ảnh "Câu hỏi thường gặp" (trước mục cuối) → đủ 4 ảnh/bài với bìa + tóm tắt
  const [anhLoTrinh, anhHoiDap] = tc.anhPhu ?? [];
  const chiSoH2 = () => khoi.map((k, i) => (k.type === "heading" && k.tag === "h2" ? i : -1)).filter((i) => i >= 0);
  if (anhHoiDap != null) {
    const h2 = chiSoH2();
    const vt = h2.length >= 2 ? h2[h2.length - 1]! : khoi.length;
    khoi.splice(vt, 0, nutAnh(anhHoiDap));
    doiThan = true;
    thay.push('Chèn ảnh "Câu hỏi thường gặp" (nền sáng) trước mục cuối bài.');
  }
  if (anhLoTrinh != null) {
    const h2 = chiSoH2();
    const vt = h2.length >= 3 ? h2[Math.floor(h2.length / 2)]! : Math.min(khoi.length, 2);
    khoi.splice(vt, 0, nutAnh(anhLoTrinh));
    doiThan = true;
    thay.push('Chèn ảnh "Lộ trình bài viết" (các phần chính, nền sáng) vào giữa bài.');
  }

  // ---- liên kết nội bộ + lối tới công cụ
  const coCongCu = doc.lienKetTrong.some((u) => CONG_CU.test(u));
  if (!coCongCu || doc.lienKetTrong.length < 2) {
    const l = LOI_MANG[mang];
    const html = `<p>Muốn áp vào chính mình? Bạn có thể <a href="${l.cong_cu}">${l.ten_cong_cu}</a> miễn phí trên Hiểu Bản Thân, `
      + `hoặc đọc thêm <a href="${l.kien_thuc}">${l.ten_kien_thuc}</a> để hiểu kỹ từng phần.</p>`;
    khoi.push(...(htmlSangKhoi(html) as Nut[]));
    doiThan = true;
    thay.push(`Thêm đoạn cuối bài có 2 liên kết nội bộ: ${l.cong_cu}, ${l.kien_thuc}.`);
  }

  if (doiThan) data.noi_dung = { root: { type: "root", direction: "ltr", format: "", indent: 0, version: 1, ...(goc ?? {}), children: khoi } };
  return { data, thay_doi: thay, mang, muc };
}

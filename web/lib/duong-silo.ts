// QH-URL — tra đường dẫn theo bảng chuyển hướng (lib/chuyen-huong.json), dùng được cả ở trình duyệt.
// duongMoi: link do engine dựng (lien_ket_ngoai, trang_menh, quẻ ngày) đi qua đây → engine/cache dữ liệu còn bản cũ
// (Render và Vercel deploy lệch nhau, cache 6 giờ) thì người đọc và Googlebot vẫn nhận URL mới, không phải đi qua 308.
// laTrangKienThuc: nhóm trang cho đo lường (landing_viewed) — sau silo, trang kiến thức nằm dưới đoạn đầu của mảng.
import CHUYEN from "@/lib/chuyen-huong.json";

const CU_MOI: [string, string][] = [
  ...Object.entries(CHUYEN.chu_de).map(([k, moi]) => [`/kien-thuc/${k}`, moi] as [string, string]),
  ...(CHUYEN.trang as [string, string][]),
];
// SEO-K: trang tuổi một giới tính (cả trước QH-URL) → trang gộp nam + nữ.
// AUD-Q2: trang năm (gộp hay một giới tính) → dòng năm trên mục lục; .md → mục lục .md.
const TUOI_CU = /^\/phong-thuy\/(?:huong-hop-tuoi\/)?(tuoi-\d{4})(?:-(?:nam|nu))?(\.md)?$/;

/** URL cũ (trước QH-URL) → URL mới; URL khác giữ nguyên. Giữ query/hash. */
export function duongMoi(duong: string): string {
  const m = duong.match(/^([^?#]*)(.*)$/)!;
  const p = m[1]!, duoi = m[2]!;
  const t = p.match(TUOI_CU);
  if (t) return t[2] ? `${CHUYEN.tuoi_huong}.md` : `${CHUYEN.tuoi_huong}${duoi.split("#")[0]}#${t[1]}`;
  for (const [cu, moi] of CU_MOI) {
    if (p === cu || p === `${cu}.md`) return `${moi}${p.slice(cu.length)}${duoi}`;
    if (p.startsWith(`${cu}/`)) return `${moi}${p.slice(cu.length)}${duoi}`;
  }
  return duong;
}

// Hướng xấu năm là công cụ (chỉ dời vào /phong-thuy) → không tính là trang kiến thức; lá số mẫu là kiến thức.
const GOC_KIEN_THUC = [...Object.values(CHUYEN.chu_de), "/tu-vi/la-so-mau", CHUYEN.tuoi_huong];

/** Trang kiến thức (thư viện, cụm, trang con) — để tách "vào từ trang kiến thức" khỏi "vào từ công cụ" khi đo. */
export function laTrangKienThuc(duong: string): boolean {
  return duong === "/kien-thuc" || duong.startsWith("/kien-thuc/") || duong === "/tu-dien" ||
    GOC_KIEN_THUC.some((g) => duong === g || duong.startsWith(`${g}/`));
}

/** Loại trang kiến thức (engine) → khoá cụm trong chuyen-huong.json. Một nguồn: lib/kien-thuc.ts dùng lại bảng này. */
export const CHU_DE_THEO_LOAI = {
  so: "than-so", que: "kinh-dich", sao: "tu-vi", cung: "cung-tu-vi", thap_than: "thap-than", nhat_chu: "nhat-chu",
  cap_so: "hop-so", nghe: "nghe-nghiep", tinh_yeu: "tinh-yeu", nam_ca_nhan: "nam-ca-nhan", no_nghiep: "no-nghiep", so_kep: "so-kep",
  sao_cung: "sao-cung", hoa_cung: "tu-hoa", menh_nam: "menh-tuoi", dau_hieu: "dau-hieu", co_thu: "co-thu", bo_vi: "bo-vi", la_bai: "la-bai", cung_hd: "cung-hoang-dao",
} as const;

/** Đường dẫn trang kiến thức theo (loại, slug) — dùng được ở trình duyệt (khối hình trong hỏi đáp trỏ sang trang). */
export function duongTrangKb(loai: string, slug: string): string | null {
  const k = (CHU_DE_THEO_LOAI as Record<string, string>)[loai];
  const goc = k ? (CHUYEN.chu_de as Record<string, string>)[k] : undefined;
  return goc && /^[a-z0-9-]+$/.test(slug) ? `${goc}/${slug}` : null;
}

/** SEO-SR3: đường tới trang sở hữu một thuật ngữ từ điển (trang riêng hoặc mục lục cụm); lạ → null. */
export function duongTuDien(t: { loai?: string; slug?: string; cum?: string } | undefined): string | null {
  if (!t) return null;
  if (t.loai && t.slug) return duongTrangKb(t.loai, t.slug);
  return t.cum ? ((CHUYEN.chu_de as Record<string, string>)[t.cum] ?? null) : null;
}

/** Trang công cụ = trang trụ (pillar) của silo; tên hiện ở breadcrumb và khối "Kiến thức {mảng}". Dùng được ở trình duyệt. */
export const TEN_MANG_SILO: Record<string, string> = {
  "/than-so": "Thần số học", "/hop-doi": "Hợp đôi", "/tu-vi": "Tử vi", "/bat-tu": "Bát tự", "/kinh-dich": "Kinh Dịch", "/phong-thuy": "Phong thuỷ",
  "/nhan-tuong": "Nhân tướng học", "/tarot": "Tarot", "/chiem-tinh": "Chiêm tinh",
};

// EEAT-1 — hồ sơ chuyên gia + nhãn "ai viết / ai thẩm định" (chủ dự án yêu cầu 2026-10-09).
// Engine chỉ trả mã chuyên gia (chu_bien / tac_gia / tham_dinh.nguoi); web tra hồ sơ hiển thị ở đây.
// NGUYÊN TẮC: chỉ ghi điều chuyên gia đã tự công bố. Không bịa thầy, sách, giải thưởng, số khách. Thêm chi tiết →
// chủ dự án cung cấp rồi mới điền (docs/VIEC-CUA-ANH.md mục M).
import { siteUrl, urlDayDu } from "@/lib/seo";

export interface ChuyenGia {
  slug: string;
  ten: string;
  vaiTro: string;
  /** Một câu ngắn hiện dưới tên (byline, thẻ). */
  tomTat: string;
  /** GN-1: thâm niên hiển thị ở chữ ký "Góc nhìn chuyên gia", ví dụ "hơn 15 năm". */
  thamNien: string;
  linhVuc: string[];
  gioiThieu: string[];
  /** Hồ sơ mạng xã hội / trang cá nhân do chuyên gia cung cấp (schema sameAs). */
  sameAs: string[];
  /** ENT-1: cách viết tên khác (không dấu…) để Google gom các nơi nhắc tới cùng một người. */
  tenKhac?: string[];
}

export const CHUYEN_GIA: Record<string, ChuyenGia> = {
  "duc-luan": {
    slug: "duc-luan",
    ten: "Đức Luân",
    vaiTro: "Người sáng lập · Chủ biên nội dung",
    tomTat: "Hơn 15 năm nghiên cứu thần số học, Tử vi, Bát tự, Phong thuỷ và Kinh Dịch.",
    thamNien: "hơn 15 năm",
    linhVuc: ["Thần số học", "Tử vi", "Bát tự", "Phong thuỷ", "Kinh Dịch"],
    gioiThieu: [
      "Đức Luân là người sáng lập Hiểu Bản Thân, với hơn 15 năm nghiên cứu thần số học, Tử vi, Bát tự, Phong thuỷ và Kinh Dịch.",
      "Anh tự biên soạn phần ý nghĩa 12 con số thần số học Pythagoras bản tiếng Việt — nền của mọi bài đọc thần số trên trang — và chịu trách nhiệm biên tập toàn bộ kho tri thức: chọn trường phái mặc định (âm lịch Việt Nam, độ sáng sao Nam phái, Hoả Linh lối Việt…), đặt ranh giới nội dung, và thẩm định từng bài trước khi gỡ nhãn chờ duyệt.",
      "Quan điểm của anh: các hệ thống này là di sản văn hoá để tự soi, không phải lời phán định mệnh. Vì vậy mọi bài đều nêu cả mặt sáng lẫn mặt tối, ghi nguồn và trường phái, và không bàn chuyện bệnh tật, sống chết hay \"giải hạn\".",
    ],
    // Chủ dự án gửi 2026-11-17 (trang Facebook cá nhân công khai của Đức Luân) + 2026-12-05 (LinkedIn — ENT-1).
    sameAs: ["https://www.facebook.com/ducluan.hieuban/", "https://www.linkedin.com/in/duc-luan-hieuban-co-ltd-7a0544454/"],
    tenKhac: ["Duc Luan"],
  },
};

/** Ảnh chân dung công khai (chủ dự án gửi 2026-11-17; 512×512, cắt quanh mặt). `jpg` cho schema, `webp` cho trang. */
const CHUYEN_GIA_ANH: Record<string, { jpg: string; webp: string } | undefined> = {
  "duc-luan": { jpg: "/thuong-hieu/duc-luan.jpg", webp: "/thuong-hieu/duc-luan.webp" },
};
export const anhChuyenGia = (slug: string) => CHUYEN_GIA_ANH[slug];

export const duongChuyenGia = (slug: string) => `/tac-gia/${slug}`;
export const idChuyenGia = (slug: string) => `${siteUrl()}${duongChuyenGia(slug)}#nguoi`;

/** sameAs = hồ sơ trong code + env máy chủ `CHUYEN_GIA_SAME_AS_<SLUG>` (link https cách nhau dấu phẩy, ví dụ
 *  CHUYEN_GIA_SAME_AS_DUC_LUAN) — chủ dự án tự đặt link hồ sơ thật, không cần sửa code (VIEC-CUA-ANH mục M3). */
export function sameAsChuyenGia(cg: ChuyenGia): string[] {
  const env = typeof process !== "undefined" ? process.env[`CHUYEN_GIA_SAME_AS_${cg.slug.toUpperCase().replace(/-/g, "_")}`] ?? "" : "";
  return [...new Set([...cg.sameAs, ...env.split(",").map((x) => x.trim()).filter((x) => /^https:\/\/[^\s]+$/.test(x))])];
}

/** Tên hiển thị của một link hồ sơ (cho nút trên trang tác giả). */
export function tenHoSo(url: string): string {
  const h = new URL(url).hostname.replace(/^www\./, "");
  return ({ "facebook.com": "Facebook", "youtube.com": "YouTube", "tiktok.com": "TikTok", "x.com": "X", "linkedin.com": "LinkedIn",
    "instagram.com": "Instagram", "threads.net": "Threads", "zalo.me": "Zalo" } as Record<string, string>)[h] ?? h;
}

export function ldNguoi(cg: ChuyenGia) {
  return {
    "@type": "Person",
    "@id": idChuyenGia(cg.slug),
    name: cg.ten,
    ...(cg.tenKhac?.length ? { alternateName: cg.tenKhac } : {}),
    url: urlDayDu(duongChuyenGia(cg.slug)),
    // ENT-1: trang hồ sơ là "nhà" của thực thể người.
    mainEntityOfPage: urlDayDu(duongChuyenGia(cg.slug)),
    jobTitle: cg.vaiTro,
    description: cg.tomTat,
    knowsAbout: cg.linhVuc,
    ...(CHUYEN_GIA_ANH[cg.slug] ? { image: { "@type": "ImageObject", url: urlDayDu(CHUYEN_GIA_ANH[cg.slug]!.jpg), width: 512, height: 512 } } : {}),
    worksFor: { "@id": `${siteUrl()}/#to-chuc` },
    ...(sameAsChuyenGia(cg).length ? { sameAs: sameAsChuyenGia(cg) } : {}),
  };
}

export const ngayVN = (iso: string) => iso.split("-").reverse().join("/");

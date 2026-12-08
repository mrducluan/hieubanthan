// HH-1 — dữ liệu dùng chung của hub /huyen-hoc: trang HTML (app/huyen-hoc/page.tsx) và bản Markdown cho bot AI
// (/huyen-hoc.md → lib/markdown.ts mdHuyenHoc). Một nguồn → hai bản không lệch nhau. Chữ ở CHU_HUYEN_HOC (CMS sửa được).
import type { KieuMang } from "@/components/minh-hoa/TrangTri";
import type { MangAnh } from "@/lib/seo";

export type KhoaMangHH = "than_so" | "tu_vi" | "bat_tu" | "phong_thuy" | "kinh_dich" | "nhan_tuong" | "tarot" | "ky_mon" | "chiem_tinh";
export type MangHH = { khoa: KhoaMangHH; href: string; kieu: KieuMang; mang: MangAnh; han: string; lop: string };

// Thứ tự = thứ tự đọc: thần số (cửa vào) → hai lá số → nhà → một việc → gương mặt. Lưới 6 cột: ba thẻ một hàng.
export const MANG_HH: MangHH[] = [
  { khoa: "than_so", href: "/than-so", kieu: "than-so", mang: "than-so", han: "數", lop: "lg:col-span-2" },
  { khoa: "tu_vi", href: "/tu-vi", kieu: "tu-vi", mang: "tu-vi", han: "紫微", lop: "lg:col-span-2" },
  { khoa: "bat_tu", href: "/bat-tu", kieu: "bat-tu", mang: "bat-tu", han: "八字", lop: "lg:col-span-2" },
  { khoa: "phong_thuy", href: "/phong-thuy", kieu: "phong-thuy", mang: "phong-thuy", han: "風水", lop: "lg:col-span-2" },
  { khoa: "kinh_dich", href: "/kinh-dich", kieu: "kinh-dich", mang: "kinh-dich", han: "易經", lop: "lg:col-span-2" },
  // NT-1 (2026-11-06): mảng thứ sáu — tự quan sát gương mặt; lưới 6 cột: 2+2+2 / 2+2+2 (sáu thẻ đều nhau).
  { khoa: "nhan_tuong", href: "/nhan-tuong", kieu: "nhan-tuong", mang: "nhan-tuong", han: "相", lop: "lg:col-span-2" },
  // TR-1 (2026-11-07): mảng thứ bảy — Tarot phương Tây. KM-3 (2026-11-18): mảng thứ tám — Kỳ Môn Độn Giáp (giờ và hướng).
  { khoa: "tarot", href: "/tarot", kieu: "tarot", mang: "tarot", han: "牌", lop: "lg:col-span-2" },
  { khoa: "ky_mon", href: "/ky-mon", kieu: "ky-mon", mang: "ky-mon", han: "奇門", lop: "lg:col-span-2" },
  // CHANG-4 (2026-11-27): mảng thứ chín — Chiêm tinh phương Tây (bản đồ sao ngày sinh). Lưới 6 cột: 3 + 3 + 3 đủ ba hàng.
  { khoa: "chiem_tinh", href: "/chiem-tinh", kieu: "chiem-tinh", mang: "chiem-tinh", han: "星", lop: "lg:col-span-2" },
];

/** Đích của 6 câu "Bạn đang băn khoăn điều gì?" (chữ: hoi.cau_n / hoi.den_n). */
export const HOI_HH = ["/than-so", "/hop-doi", "/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/xem-ngay-tot"] as const;

/** Năm dương lịch hiện tại theo giờ Việt Nam (chỉ để dựng link /lich-am/{năm}). */
export const namNayVn = () => Number(new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));

/** Đích của 12 công cụ lịch & tuổi (chữ: lich.ten_n / lich.mo_n). NAM-1/2 thêm 3 ô cuối. */
export const lichHH = (nam: number) => ["/hom-nay", "/xem-ngay-tot", "/xem-tuoi-lam-nha", "/tuoi-xong-dat", "/xem-sao-han",
  "/phong-thuy/huong-xau-nam", "/phong-thuy/huong-hop-tuoi", `/lich-am/${nam}`, "/doi-lich-am-duong",
  "/thoi-gian-toi", "/nam", `/nam/${nam}/cuoi-hoi`];

export const SO_CACH_HH = 3;

/** Lối tra cứu thêm cho mảng ít cụm kiến thức (chân thẻ không trơ một chip). Chỉ trang có thật trong site. */
export const TRA_CUU_THEM: Partial<Record<KhoaMangHH, { duong: string; ten: string; en: string; khoa: null }[]>> = {
  tu_vi: [{ duong: "/sinh-o-nuoc-ngoai", ten: "Sinh ở nước ngoài", en: "Born abroad", khoa: null }],
  bat_tu: [{ duong: "/sinh-o-nuoc-ngoai", ten: "Sinh ở nước ngoài", en: "Born abroad", khoa: null }],
  kinh_dich: [{ duong: "/hom-nay", ten: "Quẻ đầu ngày", en: "Daily hexagram", khoa: null }, { duong: "/tu-dien", ten: "Từ điển thuật ngữ", en: "Glossary", khoa: null }],
  nhan_tuong: [{ duong: "/tu-dien", ten: "Từ điển thuật ngữ", en: "Glossary", khoa: null }],
  tarot: [{ duong: "/kinh-dich", ten: "Gieo quẻ Kinh Dịch", en: "Cast an I Ching hexagram", khoa: null }],
  ky_mon: [{ duong: "/xem-ngay-tot", ten: "Xem ngày tốt", en: "Auspicious dates", khoa: null }, { duong: "/phong-thuy/huong-hop-tuoi", ten: "Hướng hợp tuổi", en: "Best directions", khoa: null }],
  chiem_tinh: [{ duong: "/sinh-o-nuoc-ngoai", ten: "Sinh ở nước ngoài", en: "Born abroad", khoa: null }, { duong: "/bat-tu", ten: "Đặt cạnh Bát tự", en: "Compare with BaZi", khoa: null }],
};

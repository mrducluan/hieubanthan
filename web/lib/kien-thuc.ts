// Trang kiến thức (SEO-B): nội dung từ KB của engine, render phía server để máy tìm kiếm và AI đọc được.
// Chỉ dùng ở Server Component / route handler. Web chỉ hiển thị — không tự viết nghĩa. Lỗi engine → trả null/[] (trang vẫn render, cache tự làm mới).
import type { CauSachXua } from "@/components/huyen-hoc/SachXuaNoi";

import { duongTheoLuot, ganNgonNgu } from "@/lib/engine-ngon-ngu";
import type { TenHien } from "@/lib/ten-hien";
import { duoiLichViet } from "@/lib/duoi-lich";
import { banAnhRewrite, banViet, banVietCuaTrang, tachDuong } from "@/lib/duong-en";
import { unstable_noStore as noStore } from "next/cache";
import type { MinhHoaDuLieu } from "@/components/minh-hoa/MinhHoa";
import type { KieuMang } from "@/components/minh-hoa/TrangTri";
import CHUYEN from "@/lib/chuyen-huong.json";
import { CHU_DE_THEO_LOAI as CHU_DE_THEO_LOAI_GOC } from "@/lib/duong-silo";

export type LoaiTrang = "so" | "que" | "sao" | "cung" | "thap_than" | "nhat_chu"
  | "cap_so" | "nghe" | "tinh_yeu" | "nam_ca_nhan" | "no_nghiep" | "sao_cung" | "hoa_cung" | "menh_nam" | "so_kep" | "dau_hieu" | "co_thu" | "bo_vi" | "la_bai" | "cung_hd";

/** `h1`: SEO-P — tiêu đề trang + H1 theo đúng câu người ta tìm (Search Console: "thập thần trong bát tự", "tứ hoá ở 12 cung"…);
 *  `ten` ngắn giữ cho breadcrumb, menu, thẻ. Không có `h1` → dùng `ten`. */
/** SEO-TP: `seo` = chữ cho kết quả tìm kiếm (<title>, mô tả) khi khác H1 / lời dẫn; `{nam}` = năm người ta đang tìm (`namTimKiem`). */
type ChuDe = { loai: LoaiTrang; ten: string; mo_ta: string; mang: string; h1?: string; seo?: { tieu_de: string; mo_ta: string } };
/** Khoá = mã chủ đề (giữ nguyên làm mã nội bộ: CMS, hình, llms); `duong` = URL cụm theo silo mảng (lib/chuyen-huong.json). */
const CHU_DE_GOC: Record<string, ChuDe> = {
  "than-so": { loai: "so", ten: "Ý nghĩa các con số", h1: "Ý nghĩa các con số trong thần số học", mang: "/than-so",
    mo_ta: "12 con số của thần số học Pythagoras (1–9 và số cái 11, 22, 33): từ khoá, mặt tối, năm cá nhân, đỉnh cao, thử thách.",
    seo: { tieu_de: "Ý nghĩa các con số chủ đạo trong thần số học",
      mo_ta: "Ý nghĩa số chủ đạo 1 đến 9 và 11, 22, 33 trong thần số học: tính cách, điểm mạnh, mặt tối, đỉnh cao và thử thách của từng con số." } },
  // SEO-G: cụm thần số theo câu người Việt hay tìm
  "hop-so": { loai: "cap_so", ten: "Số chủ đạo nào hợp nhau", h1: "Số chủ đạo nào hợp nhau? 45 cặp số thần số học", mang: "/hop-doi",
    mo_ta: "45 cặp số chủ đạo 1–9: hai người dễ hoà ở đâu, dễ va ở đâu, cùng làm gì để êm. Không chấm điểm hợp – khắc.",
    seo: { tieu_de: "Số chủ đạo nào hợp nhau? 45 cặp số thần số học",
      mo_ta: "Số chủ đạo nào hợp nhau trong tình yêu, bạn bè, công việc? Xem 45 cặp số từ 1 đến 9: dễ hoà ở đâu, dễ va ở đâu, cùng làm gì cho êm." } },
  "nghe-nghiep": { loai: "nghe", ten: "Số chủ đạo hợp nghề gì", mang: "/than-so",
    mo_ta: "12 số chủ đạo và sự nghiệp: nghề thường hợp, thế mạnh, môi trường, cái bẫy nghề nghiệp và chuyện tiền bạc.",
    seo: { tieu_de: "Số chủ đạo hợp nghề gì? Nghề nghiệp của 12 con số",
      mo_ta: "Số chủ đạo của bạn hợp nghề gì? Nghề phù hợp, thế mạnh, môi trường làm việc và chuyện tiền bạc của số 1 đến 9, 11, 22, 33." } },
  "tinh-yeu": { loai: "tinh_yeu", ten: "Số chủ đạo trong tình yêu", mang: "/hop-doi",
    mo_ta: "12 số chủ đạo trong tình yêu: cách yêu, cần được gì, điểm mù, hợp kiểu người nào, dấu hiệu lệch nhịp.",
    seo: { tieu_de: "Số chủ đạo trong tình yêu: 12 con số yêu thế nào?",
      mo_ta: "Số chủ đạo trong tình yêu: mỗi con số yêu thế nào, cần gì ở người kia, hợp kiểu người nào, dễ lệch nhịp ở đâu. Đủ số 1–9, 11, 22, 33." } },
  "nam-ca-nhan": { loai: "nam_ca_nhan", ten: "Năm cá nhân 1–9", h1: "Năm cá nhân số 1 đến 9: cách tính và ý nghĩa", mang: "/than-so",
    mo_ta: "Năm cá nhân số 1 đến 9: chủ đề của năm, nên làm, nên tránh, chuyện hay gặp và cách tự tính năm cá nhân.",
    seo: { tieu_de: "Năm cá nhân {nam}: cách tính, ý nghĩa số 1 đến 9",
      mo_ta: "Cách tính năm cá nhân {nam} theo ngày sinh và ý nghĩa năm cá nhân số 1 đến 9: nên làm gì, nên tránh gì, chuyện hay gặp trong năm." } },
  "no-nghiep": { loai: "no_nghiep", ten: "Nợ nghiệp 13, 14, 16, 19", h1: "Nợ nghiệp trong thần số học: 13, 14, 16, 19", mang: "/than-so",
    mo_ta: "Bốn số nợ nghiệp trong thần số học: ý nghĩa, khi nào được xem là có, và cách hiểu như bài học cần luyện.",
    seo: { tieu_de: "Nợ nghiệp thần số học: 13/4, 14/5, 16/7, 19/1",
      mo_ta: "Nợ nghiệp 13/4, 14/5, 16/7, 19/1 trong thần số học là gì, khi nào được xem là có, và cách hiểu như bài học cần luyện." } },
  "so-kep": { loai: "so_kep", ten: "Số kép Chaldea 10–52", mang: "/than-so",
    mo_ta: "43 số kép trong thần số học phái Chaldea: hình ảnh biểu tượng, xu hướng, mặt tối, rút gọn về số gốc nào.",
    seo: { tieu_de: "Ý nghĩa số kép 10–52 trong thần số học Chaldea",
      mo_ta: "Ý nghĩa 43 số kép từ 10 đến 52 trong thần số học Chaldea: hình ảnh biểu tượng, xu hướng, mặt tối và số gốc của từng số." } },
  "kinh-dich": { loai: "que", ten: "64 quẻ Kinh Dịch", h1: "64 quẻ Kinh Dịch: ý nghĩa từng quẻ", mang: "/kinh-dich",
    mo_ta: "Ý nghĩa 64 quẻ Kinh Dịch theo Nghĩa Lý: lời khuyên, mặt tối, theo từng lĩnh vực, trích Chu Dịch.",
    seo: { tieu_de: "64 quẻ Kinh Dịch: ý nghĩa, luận giải từng quẻ",
      mo_ta: "Ý nghĩa 64 quẻ Kinh Dịch, luận giải từng quẻ theo công việc, tình cảm, tiền bạc, kèm lời quẻ và lời hào trong Chu Dịch." } },
  "tu-vi": { loai: "sao", ten: "14 chính tinh Tử vi", h1: "14 chính tinh Tử vi: ý nghĩa từng sao", mang: "/tu-vi",
    mo_ta: "14 chính tinh trong Tử vi Đẩu Số: ngũ hành, tính chất, điểm mạnh, mặt tối, ý nghĩa ở 12 cung.",
    seo: { tieu_de: "14 chính tinh trong Tử vi: ý nghĩa từng sao",
      mo_ta: "14 chính tinh trong Tử vi là những sao nào? Ý nghĩa, ngũ hành, điểm mạnh, mặt tối của từng sao và khi sao đứng ở 12 cung." } },
  "cung-tu-vi": { loai: "cung", ten: "12 cung Tử vi", h1: "12 cung Tử vi: mỗi cung nói về điều gì", mang: "/tu-vi",
    mo_ta: "12 cung trong lá số Tử vi: mỗi cung nói về điều gì, không trả lời được gì, 14 chính tinh và tứ hoá ở từng cung.",
    seo: { tieu_de: "12 cung trong lá số Tử vi: ý nghĩa từng cung",
      mo_ta: "Ý nghĩa 12 cung trong lá số Tử vi: Mệnh, Phu Thê, Tài Bạch, Quan Lộc… mỗi cung nói về điều gì, có sao nào thì đọc ra sao." } },
  // SEO-H: "sao X ở cung Y" — 14 chính tinh × 12 cung
  "sao-cung": { loai: "sao_cung", ten: "Chính tinh ở từng cung Tử vi", h1: "Chính tinh ở 12 cung Tử vi: ý nghĩa 168 vị trí", mang: "/tu-vi",
    mo_ta: "168 trường hợp 14 chính tinh đứng ở 12 cung: ý nghĩa, sáng hay hãm theo từng chi, sao đồng cung, xung chiếu, tam hợp và tứ hoá." },
  // SEO-I: "Hoá X ở cung Y" — 4 tứ hoá × 12 cung
  "tu-hoa": { loai: "hoa_cung", ten: "Tứ hoá ở 12 cung Tử vi", h1: "Tứ hoá ở 12 cung Tử vi: Hoá Lộc, Quyền, Khoa, Kỵ", mang: "/tu-vi",
    mo_ta: "48 trường hợp Hoá Lộc, Quyền, Khoa, Kỵ rơi vào 12 cung: ý nghĩa, năm sinh nào có, sao nào mang hoá, tam phương tứ chính.",
    seo: { tieu_de: "Tứ hoá trong Tử vi: Hoá Lộc, Quyền, Khoa, Kỵ",
      mo_ta: "Tứ hoá trong Tử vi: ý nghĩa Hoá Lộc, Hoá Quyền, Hoá Khoa, Hoá Kỵ ở từng cung trong 12 cung và năm sinh nào mang hoá nào." } },
  // SEO-J: "sinh năm X mệnh gì" — 1950–2027
  "menh-tuoi": { loai: "menh_nam", ten: "Sinh năm nào mệnh gì", h1: "Sinh năm nào mệnh gì? Bảng tra mệnh 1950–2027", mang: "/bat-tu",
    mo_ta: "Tra mệnh theo năm sinh 1950–2027: tuổi can chi, mệnh nạp âm và ý nghĩa, màu hợp theo ngũ hành, tuổi hợp – xung, cung phi nam nữ, mốc Tết và Lập xuân." },
  "thap-than": { loai: "thap_than", ten: "10 thập thần Bát tự", h1: "Thập thần trong Bát tự là gì? Ý nghĩa 10 thập thần", mang: "/bat-tu",
    mo_ta: "10 thập thần trong Bát tự (Tỷ Kiên đến Chính Ấn): ý nghĩa, tính cách, khi quá nhiều, khi thiếu, với nam và nữ." },
  "nhat-chu": { loai: "nhat_chu", ten: "10 nhật chủ Bát tự", h1: "Nhật chủ là gì? Ý nghĩa 10 nhật chủ trong Bát tự", mang: "/bat-tu",
    mo_ta: "10 nhật chủ (can ngày sinh) trong Bát tự: hình tượng, tính chất, điểm mạnh, mặt tối và ảnh hưởng của mùa sinh." },
  // Y5: dấu hiệu nhà ở — một trang cho mỗi dấu hiệu của form Khảo sát nhà (engine kb/trang_phongthuy.py)
  "dau-hieu": { loai: "dau_hieu", ten: "Dấu hiệu nhà ở", h1: "Dấu hiệu nhà ở trong phong thuỷ: 23 điều nên biết", mang: "/phong-thuy",
    mo_ta: "23 dấu hiệu nhà ở hay gặp (gương đối giường, xà ngang, nhà vệ sinh giữa nhà…): sách xưa nói gì, nhìn theo đời sống hiện đại, việc nên làm từ 0 đồng.",
    seo: { tieu_de: "Dấu hiệu nhà có phong thuỷ xấu: 23 điều nên xem",
      mo_ta: "23 dấu hiệu phong thuỷ hay gặp trong nhà: gương đối giường, xà ngang, nhà vệ sinh giữa nhà… nên hiểu thế nào và cách xử lý từ 0 đồng." } },
  // TV-CTP: cổ thư Tử vi — nguyên văn chữ Hán, phiên âm, nghĩa đời thường (engine kb/trang_co_thu.py)
  // NT-1: bộ vị gương mặt — một trang cho mỗi vùng của khảo sát tự quan sát (engine kb/trang_nhan_tuong.py)
  "bo-vi": { loai: "bo_vi", ten: "Bộ vị gương mặt", h1: "Bộ vị trên khuôn mặt", mang: "/nhan-tuong",
    mo_ta: "25 vùng trên gương mặt theo tướng pháp xưa (Ấn Đường, Sơn Căn, Pháp Lệnh, Địa Các…): nói về gì, các nét hay gặp, tuổi lưu niên, cách tự quan sát trong gương.",
    seo: { tieu_de: "Các bộ vị trên khuôn mặt: ý nghĩa 25 vùng",
      mo_ta: "Các bộ vị trên khuôn mặt trong nhân tướng học: Ấn Đường, Sơn Căn, Pháp Lệnh, Địa Các… nằm ở đâu, nói về điều gì, ứng với tuổi nào." } },
  // TR-1: 78 lá bài Tarot — một trang mỗi lá (engine kb/trang_tarot.py)
  "la-bai": { loai: "la_bai", ten: "Ý nghĩa 78 lá bài Tarot", mang: "/tarot",
    mo_ta: "78 lá Tarot: 22 ẩn chính và 56 ẩn phụ (Gậy, Cốc, Kiếm, Tiền) — ý nghĩa xuôi, ngược, theo tình cảm, công việc, tiền bạc; bốn trường phái Waite, Golden Dawn, Marseille, B.O.T.A.; decan và nhịp thời gian.",
    seo: { tieu_de: "Ý nghĩa 78 lá bài Tarot: xuôi, ngược, tình yêu",
      mo_ta: "Ý nghĩa 78 lá bài Tarot xuôi và ngược trong tình yêu, công việc, tiền bạc: 22 lá Ẩn Chính và 56 lá Ẩn Phụ Gậy, Cốc, Kiếm, Tiền." } },
  // CHT-1: 12 cung hoàng đạo — một trang mỗi cung, giờ Mặt Trời vào cung từng năm do engine tính (kb/trang_chiem_tinh.py)
  "cung-hoang-dao": { loai: "cung_hd", ten: "12 cung hoàng đạo", h1: "12 cung hoàng đạo: sinh ngày nào thuộc cung gì?", mang: "/chiem-tinh",
    mo_ta: "12 cung hoàng đạo theo ngày sinh: ngày bắt đầu và kết thúc từng cung, giờ Mặt Trời đổi cung mỗi năm, sinh ngày giáp ranh là cung gì; tính cách, tình yêu, công việc của từng cung.",
    seo: { tieu_de: "12 cung hoàng đạo: sinh ngày nào thuộc cung gì?",
      mo_ta: "Tra cung hoàng đạo theo ngày sinh: bảng ngày của 12 cung, sinh ngày giáp ranh là cung gì, tính cách, tình yêu, công việc từng cung." } },
  "co-thu": { loai: "co_thu", ten: "Cổ thư Tử vi", mang: "/tu-vi",
    mo_ta: "Phú Tử vi trong Tử Vi Đẩu Số Toàn Thư đọc từng câu: nguyên văn chữ Hán, phiên âm Hán Việt, nghĩa đời thường và câu nào ứng với lá số khi nào.",
    seo: { tieu_de: "Cổ thư Tử vi: phú Tử vi giải nghĩa từng câu",
      mo_ta: "Phú Tử vi trong Tử Vi Đẩu Số Toàn Thư đọc từng câu: chữ Hán, phiên âm Hán Việt, nghĩa dễ hiểu và câu nào ứng với lá số nào." } },
};
// QH-URL (phương án B): cụm kiến thức nằm dưới trang công cụ của mảng — /{mảng}/{cụm}/{trang}. URL cũ /kien-thuc/{khoá}/…
// chuyển 308 (next.config.mjs đọc cùng lib/chuyen-huong.json).
export const CHU_DE: Record<string, ChuDe & { duong: string }> = Object.fromEntries(Object.entries(CHU_DE_GOC).map(([k, v]) => {
  const duong = (CHUYEN.chu_de as Record<string, string>)[k];
  if (!duong) throw new Error(`Chủ đề ${k} chưa có đường dẫn trong lib/chuyen-huong.json`);
  return [k, { ...v, duong }];
}));
/** Trang công cụ = trang trụ (pillar) của silo; tên hiện ở breadcrumb và khối "Kiến thức {mảng}". */
export { TEN_MANG_SILO } from "@/lib/duong-silo";
/** Trang trụ của một đường dẫn cụm/trang: "/tu-vi/sao-o-cung/x" → "/tu-vi". */
export const truCua = (duong: string) => `/${duong.split("/")[1] ?? ""}`;
/** Khoá chủ đề theo URL cụm ("/tu-vi/sao-o-cung" → "sao-cung"); không phải cụm → null. */
export const khoaTheoDuong = (duong: string): string | null =>
  Object.entries(CHU_DE).find(([, c]) => c.duong === duong)?.[0] ?? null;
/** Các cụm kiến thức thuộc một trang trụ (theo thứ tự khai báo). */
export const cumCuaTru = (tru: string) => Object.entries(CHU_DE).filter(([, c]) => truCua(c.duong) === tru);
/** Thứ tự silo trên thư viện + khối "Kiến thức {mảng}" ở trang công cụ. */
export const THU_TU_TRU = ["/than-so", "/hop-doi", "/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/chiem-tinh"] as const;
export type CumHienThi = { duong: string; ten: string; mo_ta: string; khoa: string | null; hinh: KieuMang };
/** Cụm không dựng từ CHU_DE (lá số mẫu, trang tuổi phong thuỷ) nhưng thuộc silo của mảng. */
const CUM_PHU: Record<string, CumHienThi[]> = {
  "/tu-vi": [{ duong: "/tu-vi/la-so-mau", ten: "Lá số mẫu đọc từng bước", khoa: null, hinh: "tu-vi",
    mo_ta: "6 lá số minh hoạ đọc theo đúng thứ tự: Mệnh–Thân, chính tinh, độ sáng, tam phương tứ chính, tứ hoá, đại hạn." }],
  "/phong-thuy": [
    { duong: "/phong-thuy/huong-hop-tuoi", ten: "Tuổi nào hợp hướng nào", khoa: null, hinh: "phong-thuy",
      mo_ta: "Nam, nữ sinh 1960–2005: mệnh quái Bát trạch, 4 hướng tốt, 4 hướng nên tránh, bố trí cửa, bếp, giường." },
    { duong: "/phong-thuy/huong-xau-nam", ten: "Hướng xấu theo năm", khoa: null, hinh: "phong-thuy",
      mo_ta: "Thái Tuế, Tuế Phá, Tam Sát, Ngũ Hoàng, Nhị Hắc của từng năm — phía nên giữ yên, không động thổ." },
  ],
};
/** Mọi cụm của một trang trụ (cụm KB trước, cụm phụ sau). */
export function dsCumTru(tru: string): CumHienThi[] {
  return [
    ...cumCuaTru(tru).map(([k, c]) => ({ duong: c.duong, ten: c.ten, mo_ta: c.mo_ta, khoa: k, hinh: HINH_CHU_DE[k] ?? "than-so" })),
    ...(CUM_PHU[tru] ?? []),
  ];
}

/** MH-1: hình trang trí cho từng chủ đề. */
export const HINH_CHU_DE: Record<string, KieuMang> = {
  "than-so": "than-so", "kinh-dich": "kinh-dich", "tu-vi": "tu-vi", "cung-tu-vi": "tu-vi", "thap-than": "bat-tu", "nhat-chu": "bat-tu",
  "hop-so": "than-so", "nghe-nghiep": "than-so", "tinh-yeu": "than-so", "nam-ca-nhan": "than-so", "no-nghiep": "than-so", "so-kep": "than-so",
  "sao-cung": "tu-vi", "tu-hoa": "tu-vi", "menh-tuoi": "bat-tu", "dau-hieu": "phong-thuy", "co-thu": "tu-vi", "bo-vi": "nhan-tuong", "la-bai": "tarot", "cung-hoang-dao": "chiem-tinh",
};
export const CHU_DE_THEO_LOAI: Record<LoaiTrang, string> = CHU_DE_THEO_LOAI_GOC;

/** SEO-K: `xem_them` = link sang trang gốc thay cho chép lại khối dùng chung (engine dựng, tiêu đề điền sẵn). */
/** SEO-M: trích dẫn sách (nguyên văn ≤ 2 câu, có phiên âm + nghĩa) — KB bo_sung_<loai>.json. */
export interface TrichDan {
  sach: string; chuong?: string; nguyen_van?: string; phien_am?: string; nghia?: string;
  /** TV-CTP: điều kiện trên lá số bằng lời thường ("Câu này nói về lá số khi …"), chú thích chữ, neo #cau-n. */
  khi?: string; chu_thich?: string; neo?: string;
  /** TK-2: ngôn ngữ của nguyên văn (sách thần số tiếng Anh); thiếu = chữ Hán phồn thể. */
  ngon_ngu?: string;
}
export interface MucTrang {
  tieu_de: string; doan?: string; danh_sach?: string[]; xem_them?: { loai: LoaiTrang; slug: string; tieu_de: string; slug_en?: string }[];
  /** SEO-M: bảng thật · trích dẫn · phần do ban biên tập bổ sung trên trang chuyên gia tự viết (EEAT-1). */
  bang?: { cot: string[]; dong: string[][] }; trich_dan?: TrichDan[]; bien_tap?: boolean;
  /** TV-YBS: mục phụ hiện gập sẵn (vd "Góc nhìn khác (tham khảo)") — chữ vẫn trong HTML máy chủ. */
  gap?: boolean;
}
export interface TrangKienThuc {
  loai: LoaiTrang; slug: string; tieu_de: string; mo_ta: string; tra_loi_nhanh: string;
  muc: MucTrang[]; hoi_dap: { hoi: string; dap: string; bien_tap?: boolean }[]; nguon: string[];
  /** SEO-M: 3–5 ý chính cho ảnh infographic (/og/y-chinh). */
  y_chinh?: string[];
  trang_thai: string; index: boolean; cap_nhat: string;
  /** SEO-L4: ngày đăng thật (sổ băm nội dung engine); `cap_nhat` = ngày sửa nội dung gần nhất. */
  ngay_dang?: string;
  /** QTE: đường dẫn bản tiếng Anh tương đương (hreflang), engine trả cho lá bài Tarot + ý nghĩa số. */
  ban_en?: string;
  /** EN-ALL GĐ 2: chỉ bản Anh — slug tiếng Anh của trang (URL /en/…) + tên hiển thị của trường mã (lib/ten-hien.ts). */
  slug_en?: string; ten_hien?: TenHien;
  /** EEAT-1: mã chuyên gia (tra hồ sơ ở lib/chuyen-gia.ts). tac_gia chỉ có khi chuyên gia tự viết; tham_dinh chỉ khi đã duyệt. */
  chu_bien: string; tac_gia: string | null; tham_dinh: { nguoi: string; ngay: string } | null;
  /** GN-1: lời chính chuyên gia viết (2–4 câu kinh nghiệm), chỉ có trên trang người đó đã thẩm định / tự viết. */
  goc_nhin: { noi_dung: string; nguoi: string; ngay: string } | null;
  /** DX-1: chủ biên duyệt cho xuất bản toàn kho (quyết định biên tập, không phải thẩm định từng bài). */
  duyet_xuat_ban: { nguoi: string; ngay: string } | null;
  bien_soan: "chuyen_gia" | "ai_ho_tro";
  /** MH-1: dữ liệu hình minh hoạ do engine trả (web chỉ vẽ). */
  minh_hoa?: MinhHoaDuLieu;
  lien_quan: { loai: LoaiTrang; slug: string; tieu_de: string; slug_en?: string }[];
  /** SEO-H: trang sao / trang cung trỏ tới 12 hoặc 14 trang "sao ở cung" (engine dựng danh sách). */
  trang_con?: { tieu_de: string; ds: { loai: LoaiTrang; slug: string; tieu_de: string; slug_en?: string }[] };
  /** SEO-I: trang cung trỏ tới 4 trang "Hoá X ở cung này". */
  trang_con_hoa?: { tieu_de: string; ds: { loai: LoaiTrang; slug: string; tieu_de: string; slug_en?: string }[] };
  /** SEO-J: link sang trang ngoài thư viện kiến thức (vd /phong-thuy/huong-hop-tuoi/tuoi-1990). Engine dựng đường dẫn. */
  lien_ket_ngoai?: { duong: string; ten: string }[];
}
export type MucLuc = Pick<TrangKienThuc, "loai" | "slug" | "tieu_de" | "mo_ta" | "trang_thai" | "index" | "cap_nhat" | "ngay_dang"
  | "chu_bien" | "tac_gia" | "tham_dinh" | "bien_soan" | "slug_en">;

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;
const LAM_MOI = 60 * 60 * 6;   // 6 giờ

async function lay<T>(duong: string, ngonNgu?: string): Promise<T | null> {
  try {
    const nn = ngonNgu ? ganNgonNgu(duong, ngonNgu) : await duongTheoLuot(duong);
    const r = await fetch(`${ENGINE_URL}${nn.duong}`, {
      headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
      next: { revalidate: LAM_MOI },
      signal: AbortSignal.timeout(20_000),
    });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** SEO-L3 — trang MỘT mục: engine trả 404/422 = không có trang (→ notFound 404); engine lỗi / không kết nối được → NÉM
 *  lỗi (→ error.tsx, HTTP 5xx) để Google giữ chỉ mục và thử lại, thay vì thấy ~600 trang 404 mỗi lần engine khởi động lại.
 *  Phản hồi lỗi không vào bộ nhớ đệm (Next chỉ cache 200). */
export class LoiEngine extends Error {}
async function layTrangMot<T>(duong: string): Promise<T | null> {
  let r: Response;
  try {
    const nn = await duongTheoLuot(duong);
    r = await fetch(`${ENGINE_URL}${nn.duong}`, {
      headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
      next: { revalidate: LAM_MOI },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new LoiEngine(`engine không kết nối được: ${duong}`);
  }
  if (r.ok) return (await r.json()) as T;
  if (r.status === 404 || r.status === 422) return null;
  throw new LoiEngine(`engine lỗi ${r.status}: ${duong}`);
}

// Khoá đệm của mục lục đổi theo bản deploy: bộ đệm dữ liệu Vercel sống qua các lần deploy, nên nếu không đổi khoá thì
// cụm kiến thức MỚI (engine đã có, deploy trước web) vẫn thấy mục lục cũ tới 6 giờ → trang cụm 5xx, sitemap thiếu.
// Engine bỏ qua tham số lạ. Không có biến (máy cá nhân) → khoá như cũ.
const BAN_DEPLOY = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 12);

export async function mucLuc(): Promise<MucLuc[]> {
  const ds = (await lay<{ trang: MucLuc[] }>(BAN_DEPLOY ? `/v1/kb/trang?b=${BAN_DEPLOY}` : "/v1/kb/trang"))?.trang;
  // Engine chưa sẵn sàng (vd lúc build, Render đang ngủ): KHÔNG cache bản rỗng 6 giờ —
  // chuyển trang sang render động; dữ liệu engine vẫn được cache ở tầng fetch khi lấy được.
  if (!ds) noStore();
  return ds ?? [];
}

/** EN-ALL GĐ 3d — mục lục BẢN ANH (dù lượt tải là bản Việt): cặp slug Việt ↔ slug Anh để trang Việt khai hreflang tới trang
 *  Anh cùng mục, và để trang Việt nhận nhầm slug Anh thì chuyển về slug Việt. Lỗi engine → null (không khai hreflang). */
async function mucLucEn(): Promise<MucLuc[] | null> {
  return (await lay<{ trang: MucLuc[] }>(BAN_DEPLOY ? `/v1/kb/trang?b=${BAN_DEPLOY}` : "/v1/kb/trang", "en"))?.trang ?? null;
}
export async function slugEnCua(loai: LoaiTrang, slug: string): Promise<string | null> {
  return (await mucLucEn())?.find((t) => t.loai === loai && t.slug === slug)?.slug_en ?? null;
}
export async function slugViCua(loai: LoaiTrang, slugEn: string): Promise<string | null> {
  return (await mucLucEn())?.find((t) => t.loai === loai && t.slug_en === slugEn)?.slug ?? null;
}

/** Trang Việt tương đương của một URL Anh cho NÚT ĐỔI NGÔN NGỮ dựng ở máy chủ (header + chân trang): như `banVietCuaTrang`,
 *  riêng trang con của cụm kiến thức mở bản Anh qua rewrite thì đổi slug Anh → slug Việt (mục lục bản Anh của engine) để link
 *  không đi qua 308. Trang khác: không gọi engine. */
export async function banVietTrangEn(duongEn: string): Promise<string> {
  const lich = /^\/en\/auspicious-dates\/([^/?#]+)$/.exec(duongEn);
  if (lich) { const d = duoiLichViet(lich[1]!); return d ? `/xem-ngay-tot/${d}` : "/xem-ngay-tot"; }
  const vi = banVietCuaTrang(duongEn);
  const rawVi = banViet(duongEn) ?? vi;
  const [p] = tachDuong(rawVi);
  const cd = Object.values(CHU_DE).find((c) => p.startsWith(`${c.duong}/`) && banAnhRewrite(c.duong));
  const slugEn = cd ? p.slice(cd.duong.length + 1) : "";
  if (!cd || !slugEn || slugEn.includes("/")) return vi;
  const s = await slugViCua(cd.loai, slugEn);
  return s ? `${cd.duong}/${s}` : vi;
}

export function trang(loai: LoaiTrang, slug: string): Promise<TrangKienThuc | null> {
  return layTrangMot<TrangKienThuc>(`/v1/kb/trang/${loai}/${encodeURIComponent(slug)}`);
}

export const duongTrang = (loai: LoaiTrang, slug: string) => `${CHU_DE[CHU_DE_THEO_LOAI[loai]]!.duong}/${slug}`;

// GN — từ điển thuật ngữ dễ hiểu (engine GET /v1/tu-dien).
export interface MucTuDien { ma: string; ten: string; bien_the: string[]; han: string | null; mo_dun: string;
  nhom: string | null; de_hieu: string; vi_du: string | null }
/** SEO-SR3: thuật ngữ → trang kiến thức sở hữu ({loai, slug} trang riêng, {cum} mục lục cụm) — engine `tu_dien.trang_kien_thuc`. */
export type TrangTuDien = { loai?: string; slug?: string; cum?: string };
export async function tuDien(): Promise<{ muc: MucTuDien[]; nguon: string; trang_thai: string; trang?: Record<string, TrangTuDien> } | null> {
  // SEO-SR3: khoá đệm theo bản deploy (như mục lục kiến thức) — đệm fetch sống qua deploy, không đổi khoá thì trường mới
  // (`trang`) tới 6 giờ sau mới hiện.
  const d = await lay<{ muc: MucTuDien[]; nguon: string; trang_thai: string; trang?: Record<string, TrangTuDien> }>(
    BAN_DEPLOY ? `/v1/tu-dien?b=${BAN_DEPLOY}` : "/v1/tu-dien");
  if (!d) noStore();
  return d;
}

// MAU6 — lá số minh hoạ đọc từng bước (engine GET /v1/tuvi/la-so-mau[/slug]); nhân vật hư cấu.
export interface MucLaSoMau { slug: string; ten: string; tieu_de: string; mo_ta: string; hu_cau: boolean }
export interface BuocDoc { ma: string; tieu_de: string; cach_doc: string; doan: string[]; thuat_ngu: ThuatNguKb[] }
export interface ThuatNguKb { ma: string; ten: string; han: string | null; mo_dun: string; de_hieu: string; vi_du: string | null; khop: string[] }
export interface LaSoMau extends MucLaSoMau {
  gioi_tinh: "nam" | "nu"; ngay: string; gio: string; noi_sinh: string; ngay_xem: string; trang_thai: string;
  ngay_dang?: string; cap_nhat?: string;
  la_so: unknown; buoc: BuocDoc[];
}
export async function dsLaSoMau(): Promise<MucLaSoMau[]> {
  const d = await lay<{ ds: MucLaSoMau[] }>("/v1/tuvi/la-so-mau");
  if (!d) noStore();
  return d?.ds ?? [];
}
export function laSoMau(slug: string): Promise<LaSoMau | null> {
  return layTrangMot<LaSoMau>(`/v1/tuvi/la-so-mau/${encodeURIComponent(slug)}`);
}

export interface HuongDuNien { huong: string; du_nien: string; y_nghia: string; dung_cho: string }
export interface TuoiTheoGioi {
  gioi_tinh: "nam" | "nu";
  menh_quai: { quai: string; nhom: string; so: number; ngu_hanh?: string; tinh_chat?: string };
  huong_tot: HuongDuNien[]; huong_xau: HuongDuNien[]; bang_huong: Record<string, string>;
  goi_y: { ma: string; tieu_de: string; noi_dung: string; nguon: string; huong: string[]; du_nien: string[] }[];
  tra_loi_nhanh: string; sinh_truoc_moc: { nam_tinh: number; quai: string; nhom: string };
}
/** "huong-hop-tuoi" = trang mục lục; "tuoi-1990" = DÒNG năm trên mục lục (AUD-Q2: trang năm đã gộp theo cung phi);
 *  "cung-kham-bac"… = trang cung phi dưới mục lục. */
export const duongTuoi = (slug: string) => (slug === "huong-hop-tuoi" ? CHUYEN.tuoi_huong
  : /^tuoi-\d{4}$/.test(slug) ? `${CHUYEN.tuoi_huong}#${slug}` : `${CHUYEN.tuoi_huong}/${slug}`);
export const SLUG_TUOI = /^tuoi-\d{4}$/;
/** Slug cũ trước SEO-K (một giới tính) → slug gộp; null nếu không phải dạng cũ. */
export const slugTuoiGop = (slug: string) => /^tuoi-\d{4}-(nam|nu)$/.test(slug) ? slug.slice(0, 9) : null;
// AUD-Q2 (chủ dự án duyệt 2026-11-03): 8 trang theo CUNG PHI + bảng năm sinh. Engine GET /v1/phongthuy/cung-phi[/slug].
export interface MucCungPhi { slug: string; quai: string; so: number; nhom: string; tieu_de: string; phuong?: string }
export interface GioiCung { quai: string; nhom: string; slug: string; tot: string[] }
export interface DongTuoiCung { nam: number; slug: string; can_chi: string; lap_xuan: string; nam_gioi: GioiCung; nu_gioi: GioiCung; huong_chung: string[] }
export interface CungPhi {
  slug: string; quai: string; so: number; nhom: string; tieu_de: string; mo_ta: string; ngay_dang: string; cap_nhat: string;
  thong_tin: { ngu_hanh?: string; phuong?: string; nguoi?: string; tinh_chat?: string };
  huong_tot: HuongDuNien[]; huong_xau: HuongDuNien[]; bang_huong: Record<string, string>; goi_y: TuoiTheoGioi["goi_y"];
  nam_sinh: { nam: number; gioi_tinh: "nam" | "nu"; can_chi: string; lap_xuan: string }[];
  cung_cung_nhom: { slug: string; quai: string }[]; cung_khac_nhom: { slug: string; quai: string }[];
  tra_loi_nhanh: string; hoi_dap: { hoi: string; dap: string }[]; nguon: string; luu_y: string[]; trang_thai: string;
  /** WS-3: câu Dương Trạch Thập Thư về cung này (engine cũ chưa có → khối tự ẩn). */
  sach_xua?: CauSachXua[];
  /** UI-HHT: lớp tri thức thêm (chỉ bản Việt; engine cũ / bản Anh → không có, trang dùng bố cục cũ). */
  bo_sung_cung?: BoSungCung | null;
}
export interface HuongChiTiet {
  huong: string; du_nien: string; cat: boolean; hang: number | null; mot_cau: string; dung: string;
  sach: { han: string; trich?: string; y: string } | null; son: string[]; do: { tu: number; den: number };
}
export interface BoSungCung {
  huong: HuongChiTiet[];
  cung_menh: import("@/components/huyen-hoc/SachXuaGhi").KhoiSachGhi | null;
  nam_nu: { so_5: string; vi_du: { nam: number; nam_gioi: string; nu_gioi: string }[] };
  vo_chong: { han: string; am?: string; y: string; cach_lam: string };
  phong_khac: { ma: string; tieu_de: string; huong: string[]; du_nien: string[]; noi_dung: string; thuc_te: string; nguon: string }[];
  nam_nay: { nam: number; lap_xuan?: string; ngu_hoang: string; thai_tue: string; tue_pha: string; tam_sat: string;
    trung: { huong: string; du_nien: string; sao: string[] }[]; loi: string };
  quy_tac: { ma: string; tieu_de: string; noi_dung: string }[];
}
export const SLUG_CUNG = /^cung-[a-z-]+$/;
export async function dsCungPhi(): Promise<{ cung: MucCungPhi[]; tuoi: DongTuoiCung[] }> {
  const d = await lay<{ cung: MucCungPhi[]; tuoi: DongTuoiCung[] }>("/v1/phongthuy/cung-phi");
  if (!d) noStore();
  return { cung: d?.cung ?? [], tuoi: d?.tuoi ?? [] };
}
/** `namXem` = năm phong thuỷ của khối "hướng kiêng của năm" (UI-HHT; trang truyền năm menu `namTuoiSeo`). */
export function cungPhi(slug: string, namXem?: number): Promise<CungPhi | null> {
  return SLUG_CUNG.test(slug)
    ? layTrangMot<CungPhi>(`/v1/phongthuy/cung-phi/${slug}${namXem ? `?nam_xem=${namXem}` : ""}`) : Promise.resolve(null);
}

// ---- EEAT-1: số trang theo chuyên gia (engine đếm từ sổ thẩm định) ----------------
export interface SoTrangChuyenGia {
  slug: string;
  so_trang: { chu_bien: number; tac_gia: number; tham_dinh: number; cho_tham_dinh: number };
  tac_gia: { loai: LoaiTrang; slug: string; tieu_de: string }[];
  tham_dinh_gan_day: { loai: LoaiTrang; slug: string; tieu_de: string; tham_dinh: { nguoi: string; ngay: string } }[];
}

export function soTrangChuyenGia(slug: string): Promise<SoTrangChuyenGia | null> {
  return lay<SoTrangChuyenGia>(`/v1/kb/chuyen-gia/${encodeURIComponent(slug)}`);
}

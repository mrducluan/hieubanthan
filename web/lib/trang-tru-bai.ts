// BLOG-EN audit 3.1 (SEO-1, chống ăn thịt từ khoá): bài blog và trang kiến thức cùng nhắm một từ khoá ("thần số học số 7",
// "Bát tự là gì"…) thì cả hai yếu. Trang kiến thức / trang trụ là trang SỞ HỮU từ khoá; bài blog là góc kể chuyện, ví dụ.
// Hàm thuần, tất định: từ tiêu đề + slug bài → trang sở hữu từ khoá (nếu có) để bài trỏ về bằng đúng chữ từ khoá, ngay đầu bài,
// và JSON-LD khai `about` thực thể của môn. Không đoán khi mơ hồ (tiêu đề có HAI số → bài so cặp, không trỏ trang một số).
import type { MangBlog } from "@/lib/blog-mang";
import type { MangAnh } from "@/lib/seo";

const boDau = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase();

/** Các con số có trang "Ý nghĩa số" riêng (engine `kb/trang.py` _SO). */
const SO_CO_TRANG = new Set(["1", "2", "3", "4", "5", "6", "7", "8", "9", "11", "22", "33"]);

export type TrangTru = { duong: string; /** chữ link = từ khoá trang đích sở hữu */ chu: string; loi: string };

/** Câu "X là gì" → trang trụ của môn. Cụm dài đặt trước ("than so hoc" trước "tu vi"…). */
const LA_GI: [string, TrangTru][] = [
  ["than so hoc", { duong: "/than-so", chu: "Xem thần số học theo ngày sinh của bạn", loi: "Trang chính về thần số học: tự tính bốn con số cốt lõi của bạn." }],
  ["tu vi", { duong: "/tu-vi", chu: "Xem Tử vi: lập lá số Tử vi của bạn", loi: "Trang chính về Tử vi: lập lá số và đọc 12 cung của chính bạn." }],
  ["bat tu", { duong: "/bat-tu", chu: "Xem Bát tự: lập lá số tứ trụ của bạn", loi: "Trang chính về Bát tự: tám chữ, ngũ hành thừa thiếu của chính bạn." }],
  ["tu tru", { duong: "/bat-tu", chu: "Xem Bát tự: lập lá số tứ trụ của bạn", loi: "Trang chính về Bát tự: tám chữ, ngũ hành thừa thiếu của chính bạn." }],
  ["phong thuy", { duong: "/phong-thuy", chu: "Xem phong thuỷ nhà ở theo tuổi của bạn", loi: "Trang chính về phong thuỷ: hướng hợp, đo hướng nhà, bố trí từng phòng." }],
  ["kinh dich", { duong: "/kinh-dich", chu: "Gieo quẻ Kinh Dịch", loi: "Trang chính về Kinh Dịch: gieo quẻ và đọc lời quẻ cho câu hỏi của bạn." }],
  ["tarot", { duong: "/tarot", chu: "Xem Tarot: rút bài cho câu hỏi của bạn", loi: "Trang chính về Tarot: rút bài, đọc từng vị trí." }],
];

/** Trang sở hữu từ khoá của bài (null = không trùng trang nào / mơ hồ). */
export function trangTruCuaBai(b: { tieuDe: string; slug?: string | null; mang: MangBlog }): TrangTru | null {
  const t = ` ${boDau(b.tieuDe).replace(/[^a-z0-9]+/g, " ")} `;
  const s = ` ${(b.slug ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;

  // 1) Thần số: "số 7" / "con số 7" trong tiêu đề (hoặc slug), đúng MỘT con số có trang riêng.
  // Bài về chỉ số KHÁC (năm / tháng / ngày cá nhân, thử thách, đỉnh cao, nợ nghiệp…) nhắc "số N" nhưng không nói về số chủ
  // đạo N → không trỏ trang "Ý nghĩa số N" (soát PR #505: "Năm cá nhân số 7 nên làm gì" từng trỏ sai sang /so-7).
  const chiSoKhac = / (nam|thang|ngay) ca nhan | thu thach | dinh cao | no nghiep | bai hoc nghiep /.test(t);
  if (!chiSoKhac && (b.mang === "than_so" || / than so /.test(t))) {
    const so = new Set([...t.matchAll(/ (?:con )?so (\d{1,2}) /g), ...s.matchAll(/ so (\d{1,2}) /g)].map((m) => m[1]!));
    // Tiêu đề nhắc nhiều số (bài so cặp, "số 5 và số 7") → không trỏ (sẽ sai trang).
    const soTieuDe = new Set([...t.matchAll(/ (\d{1,2}) /g)].map((m) => m[1]!).filter((x) => SO_CO_TRANG.has(x)));
    if (so.size === 1 && soTieuDe.size <= 1) {
      const n = [...so][0]!;
      if (SO_CO_TRANG.has(n)) {
        return {
          duong: `/than-so/y-nghia-so/so-${n}`, chu: `Ý nghĩa số ${n} trong thần số học`,
          loi: `Trang tra cứu chính về số ${n}: điểm mạnh, điểm mù, nghề hợp, tình yêu và câu tự soi.`,
        };
      }
    }
  }

  // 2) "X là gì?" → trang trụ của môn, CHỈ khi phần trước "là gì" đúng bằng tên môn ("Bát tự là gì?"). "Cung Mệnh trong
  // Tử vi là gì?" nói về trang con (/tu-vi/cung/…), không phải trang trụ → không trỏ.
  if (/ la gi /.test(t)) {
    const truoc = t.split(" la gi ")[0]!.trim();
    for (const [tu, tr] of LA_GI) if (truoc === tu) return tr;
  }
  return null;
}

/** Mảng blog → khoá thực thể (lib/seo THUC_THE) cho `about` của bài. */
export const MANG_THUC_THE: Partial<Record<MangBlog, MangAnh>> = {
  than_so: "than-so", tu_vi: "tu-vi", bat_tu: "bat-tu", kinh_dich: "kinh-dich", phong_thuy: "phong-thuy",
  nhan_tuong: "nhan-tuong", tarot: "tarot", ky_mon: "ky-mon", chiem_tinh: "chiem-tinh", xem_ngay: "lich",
};

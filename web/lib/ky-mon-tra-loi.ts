// KM-TZ — câu "Trả lời nhanh" của trang Kỳ Môn, MỘT hàm dùng cho cả máy chủ (HTML đầu, giờ Việt Nam) và trình duyệt (khi
// máy người xem ở múi giờ khác, engine lập lại bàn theo giờ nơi ấy). Chỉ ghép chữ từ bàn engine đã trả; không tính gì.
import type { BanKM } from "@/lib/ky-mon";
import type { DocTen } from "@/lib/ten-hien";
import type { ChuKm } from "@/lib/chu/ky-mon";
import { dinhNgay } from "@/lib/dinh-dang";

/** `nhanGio`: phần trong ngoặc sau ngày — "giờ Việt Nam" / "Vietnam time" hoặc "giờ nơi bạn ở, UTC+5" … `ma`: mã ngôn ngữ trang. */
export function cauTraLoiKM(ban: BanKM, c: ChuKm, ma: string, ten: DocTen, nhanGio: string): string {
  const d = ban.doc;
  const [y, m, ng] = ban.thoi_diem.slice(0, 10).split("-");
  return c.tl_cau({
    luc: ban.thoi_diem.slice(11, 16), ngay: ma === "vi" ? `${Number(ng)}/${Number(m)}/${y}` : dinhNgay(ban.thoi_diem, ma, "dai"), mg: nhanGio,
    chi: ten("chi", d.gio.chi), khung: d.gio.khung, tom: d.tom_tat, luu_y: d.luu_y_gio[0] ?? "",
  }).replace(/\s+/g, " ").trim();
}

/** Nhãn trong ngoặc theo múi giờ của bàn; `utcNha` = giờ của bàn máy chủ dựng (Việt Nam, hoặc nơi người đọc bản Hàn / Hoa sống). */
export const nhanGioKM = (c: ChuKm, utc: number, nhanMg: string, utcNha = 7): string => (utc === utcNha ? c.mg_vn_ten : c.tl_gio_may(nhanMg));

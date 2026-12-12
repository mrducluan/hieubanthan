// KM-TZ — câu "Trả lời nhanh" của trang Kỳ Môn, MỘT hàm dùng cho cả máy chủ (HTML đầu, giờ Việt Nam) và trình duyệt (khi
// máy người xem ở múi giờ khác, engine lập lại bàn theo giờ nơi ấy). Chỉ ghép chữ từ bàn engine đã trả; không tính gì.
import type { BanKM } from "@/lib/ky-mon";
import type { DocTen } from "@/lib/ten-hien";
import { dinhNgay } from "@/lib/dinh-dang";

/** `nhanGio`: phần trong ngoặc sau ngày — "giờ Việt Nam" / "Vietnam time" hoặc "giờ nơi bạn ở, UTC+5" … */
export function cauTraLoiKM(ban: BanKM, en: boolean, ten: DocTen, nhanGio: string): string {
  const d = ban.doc;
  const [y, m, ng] = ban.thoi_diem.slice(0, 10).split("-");
  const luc = ban.thoi_diem.slice(11, 16);
  return (en
    ? `At ${luc} on ${dinhNgay(ban.thoi_diem, "en", "dai")} (${nhanGio}) it is the ${ten("chi", d.gio.chi)} hour, ${d.gio.khung}. ${d.tom_tat} ${d.luu_y_gio[0] ?? ""}
    Qi Men Dun Jia is an old method for choosing time and direction: each two-hour slot has a chart of eight directions, one gate per direction.
    The Open, Rest and Life gates count as favorable. The chart changes every two hours.`
    : `Lúc ${luc} ngày ${Number(ng)}/${Number(m)}/${y} (${nhanGio}) là giờ ${d.gio.chi}, ${d.gio.khung}. ${d.tom_tat} ${d.luu_y_gio[0] ?? ""}
    Kỳ Môn Độn Giáp là phép chọn giờ và hướng của người xưa: mỗi canh giờ có một bàn tám hướng, mỗi hướng một cửa.
    Ba cửa Khai, Hưu, Sinh được coi là thuận. Bàn đổi sau mỗi hai tiếng.`).replace(/\s+/g, " ").trim();
}

/** Nhãn trong ngoặc theo múi giờ của bàn. */
export function nhanGioKM(en: boolean, utc: number, nhanMg: string): string {
  if (utc === 7) return en ? "Vietnam time" : "giờ Việt Nam";
  return en ? `your local time, ${nhanMg}` : `giờ nơi bạn ở, ${nhanMg}`;
}

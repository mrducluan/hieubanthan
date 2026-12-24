// HN-GOP (2026-12-23) — /hom-nay gộp /ban-than: MỘT trang, ba nhịp "Hôm nay · Tuần & tháng · Về tôi".
// Tệp này chỉ là luật HIỂN THỊ thuần (neo → nhịp, phút trong ngày → buổi, số nào được chấm trên mặt số) — không tính
// thần số, không đọc DOM; test ở lib/nhip-trang.test.mjs.
export type Nhip = "hom_nay" | "tuan" | "toi";
export const DS_NHIP: Nhip[] = ["hom_nay", "tuan", "toi"];
/** Neo trên URL của từng nhịp (/hom-nay#ve-toi là đích của /ban-than cũ). */
export const NEO_NHIP: Record<Nhip, string> = { hom_nay: "hom-nay", tuan: "tuan-thang", toi: "ve-toi" };

/** Neo của KHỐI nằm trong từng nhịp — link "/hom-nay#tuan-nay", thông báo đẩy, "/ban-than#huy-hieu" cũ… mở đúng nhịp. */
const NEO_KHOI: Record<Nhip, string[]> = {
  hom_nay: ["hom-nay", "the-hom-nay", "ba-la", "y-dinh", "nen-lam", "hom-qua", "hoi-sau-30", "nhac-hom-nay", "que-ngay", "gio-hoang-dao", "doc-them", "tong-ket-thang"],
  tuan: ["tuan-thang", "tuan-nay", "tuan-bang", "thang-nam", "nhip-ca-nhan", "thang-nay-nha", "viec-tuan", "tro-luc-nam"],
  toi: ["ve-toi", "muc-chao", "muc-cach-nhin", "muc-dang-do", "muc-xac-nhan", "muc-ban-do", "huy-hieu", "muc-huy-hieu", "muc-nhiem-vu"],
};

/** "#tuan-nay" → "tuan". Neo lạ / rỗng → null (giữ nhịp đang xem — không tự nhảy nhịp vì một neo không biết). */
export function nhipTuNeo(hash: string | null | undefined): Nhip | null {
  const id = (hash ?? "").replace(/^#/, "");
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return null;
  for (const n of DS_NHIP) if (NEO_KHOI[n].includes(id)) return n;
  return null;
}

export type Buoi = "sang" | "trua" | "toi";
/** Buổi theo đồng hồ máy (phút trong ngày): trước 11:00 sáng · 11:00–17:59 trưa · từ 18:00 tối (cùng mốc 18 giờ mà
 *  "Hôm nay thế nào?" bắt đầu hỏi — lib/hom-qua.nenHoi). Chưa biết giờ (trang mở qua nửa đêm) → null: không đổi thứ tự. */
export function buoiCuaPhut(phut: number | null | undefined): Buoi | null {
  if (phut == null || !Number.isFinite(phut) || phut < 0 || phut >= 1440) return null;
  return phut < 660 ? "sang" : phut < 1080 ? "trua" : "toi";
}

/** Số được CHẤM trên mặt số 1–9: chỉ khi engine trả đúng một số 1–9. Số kép (11, 22, 33…) KHÔNG rút gọn ở web
 *  (rút gọn là phép tính — chỉ engine được tính; soát #469) → không chấm, vẫn ghi ở dòng chú thích. */
export function soTrenMat(giaTri: unknown): number | null {
  return typeof giaTri === "number" && Number.isInteger(giaTri) && giaTri >= 1 && giaTri <= 9 ? giaTri : null;
}

/** Góc (độ, 0° = đỉnh, theo chiều kim đồng hồ) của số n trên mặt số: 9 ở đỉnh, 1 ở 40°, … 8 ở 320°. */
export function gocCuaSo(n: number): number { return (n % 9) * 40; }

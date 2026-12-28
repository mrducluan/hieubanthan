// Mã đơn ↔ mã Pay2S — hàm thuần, dùng được cả ở trình duyệt (không node:crypto).
// orderId = orderInfo (nội dung chuyển khoản) = "HBT" + mã đơn đủ 7 chữ số: Pay2S đòi orderInfo 10–32 ký tự, chỉ chữ +
// số, không trùng giữa các đơn → dùng chính mã đơn (duy nhất, sinh từ sequence 100001…).
export const maPay2s = (maDon: number) => `HBT${String(maDon).padStart(7, "0")}`;

/** "HBT0100001" → 100001. Chuỗi khác dạng → null. */
export function maDonTuPay2s(s: unknown): number | null {
  const m = typeof s === "string" ? /^HBT(\d{7,15})$/.exec(s) : null;
  const n = m ? Number(m[1]) : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Mã đơn trên trang quay về. Pay2S nối tham số kết quả vào redirectUrl bằng "?…" kể cả khi URL đã có "?ma=", nên
 *  ?ma= có thể thành "100001?partnerCode=…" → lấy dãy số đầu; không có thì đọc orderId (HBT…) Pay2S gửi kèm. */
export function maDonQuayVe(ma: string | null, orderId: string | null): string {
  const so = /^\d{1,15}/.exec(ma ?? "")?.[0];
  if (so) return so;
  const n = maDonTuPay2s(orderId);
  return n ? String(n) : "";
}

/** Mã đơn trong nội dung chuyển khoản ngân hàng báo về (vd "MBVCB.123.HBT0100001.CT tu …", "QR - hbt0100001 GD 7509").
 *  Ký tự lạ ngân hàng chèn (. - _ /) coi như dấu cách; sau mã phải là hết chuỗi hoặc không phải chữ số, để
 *  "HBT0100001 123456" không đọc nhầm thành mã dài hơn. Không có → null.
 *  Khách gõ tay hay viết chữ O thay số 0 ("HBTO100028", đơn 100028 ngày 26/12/2026 kẹt "Chờ" vì vậy): chỉ khi không có
 *  mã viết đúng mới đọc lại, đúng 7 ký tự số / chữ O, O → 0. Đủ 7 ký tự thì dừng nên chữ O của tên ngân hàng dính liền
 *  ("HBT0100028OCB") không thành số. Số tiền vẫn do SQL nap_sao_tu_cong so với đơn. */
export function maDonTrongNoiDung(s: unknown): number | null {
  if (typeof s !== "string") return null;
  const sach = s.toUpperCase().replace(/[^0-9A-Z]+/g, " ");
  const so = /HBT ?(\d{7,15})(?![0-9])/.exec(sach)?.[1] ?? /HBT ?([0-9O]{7})(?![0-9])/.exec(sach)?.[1]?.replaceAll("O", "0");
  const n = so ? Number(so) : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

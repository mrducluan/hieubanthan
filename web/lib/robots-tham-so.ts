// SEO-SR (đợt 3): link nội bộ có tham số chỉ để ĐIỀN SẴN trạng thái cho người bấm (câu hỏi, cách gieo, cung đang xem, năm…)
// → mỗi giá trị thành một URL trùng nội dung trang gốc (canonical về trang gốc). Semrush / bot đi theo từng URL ấy: báo lỗi
// trùng, tốn suất thu thập (Q-I1). Một danh sách duy nhất, robots.ts chặn theo (trang, tham số) — KHÔNG chặn "mọi URL có ?":
//   · /og?… là ảnh chia sẻ + ảnh tóm tắt trong Google Hình ảnh (SEO-O) — phải mở;
//   · ?tu= là mã lời mời / thẻ chia sẻ — Twitterbot tôn trọng robots.txt, chặn thì mất ảnh xem trước (khâu MỜI); canonical đủ.
// Hàm thuần, không import (test node: lib/robots-tham-so.test.mjs quét mã nguồn — link mới có tham số mà chưa phân loại → đỏ).

/** [trang, tham số] chỉ là trạng thái giao diện → chặn. */
export const THAM_SO_CHAN: readonly (readonly [string, string])[] = [
  ["/co-van", "cau"],            // câu hỏi điền sẵn (CV-4)
  ["/kinh-dich", "cach"],        // cách gieo (mai_hoa, mai_hoa_so…)
  ["/kinh-dich", "so"],          // hai số Mai Hoa điền sẵn (P8)
  ["/tu-vi", "cung"],            // cung chọn sẵn trên lá số (TL-2)
  ["/tu-vi", "nguoi"],           // lá số người thân (chỉ trên máy)
  ["/thoi-gian-toi", "nam"],     // năm đang xem
  ["/than-so", "moi"],           // vừa nhập hồ sơ ở trang chủ
  ["/li-xi-tet-2027", "mau"],    // mẫu bao lì xì
  ["/hoi-chuyen-gia", "mang"],   // mảng chọn sẵn
];

/** Tham số nào ở trang nào cũng chỉ dành cho quảng cáo (QC-G) — AdsBot không theo nhóm "*" nên không ảnh hưởng quảng cáo. */
export const THAM_SO_CHAN_MOI_TRANG: readonly string[] = ["kw", "gclid", "fbclid"];

/** Tham số giữ mở có lý do (test chấp nhận); trang đã chặn cả đường dẫn (robots CHAN) không cần liệt kê. */
export const THAM_SO_GIU: Readonly<Record<string, string>> = {
  tu: "mã lời mời / thẻ chia sẻ — giữ để ảnh xem trước trên mạng xã hội không mất",
};

/** Dòng Disallow cho robots.txt (khớp tham số ở đầu và ở giữa chuỗi truy vấn). */
export function dongChanThamSo(): string[] {
  const ra: string[] = [];
  for (const [trang, ts] of THAM_SO_CHAN) ra.push(`${trang}?${ts}=`, `${trang}?*&${ts}=`);
  for (const ts of THAM_SO_CHAN_MOI_TRANG) ra.push(`/*?${ts}=`, `/*&${ts}=`);
  return ra;
}

// Bản ngoài tiếng Việt chưa có cổng thanh toán quốc tế → báo cáo miễn phí, nhưng CHỈ ở môn engine đã có lời bằng đúng ngôn ngữ ấy.
// Header ngôn ngữ do trình duyệt gửi, giả được: miễn phí rộng hơn danh sách này thì người dùng bản Việt chỉ cần gửi header là đọc
// hết chương đang thu Sao (lỗi soát PR 590: mã `ko` từng mở khoá cả Bản đồ con số tiếng Việt). Mở thêm môn = thêm mã vào đây,
// SAU khi engine đã mở route của môn cho ngôn ngữ đó (`duong_mo` trong engine/app/ngon_ngu.json).
type Loai = "luan_giai" | "hoi";
/** EN-ALL GĐ 8: bản Anh. */
export const MO_DUN_MIEN_PHI_EN: Record<Loai, ReadonlySet<string>> = {
  luan_giai: new Set(["battu", "tuvi", "thanso", "chan_dung", "thoi_gian"]),
  hoi: new Set(["battu", "kinhdich", "phongthuy", "thanso", "tuvi"]),
};
/** UI-6, BA-3: ba bản 繁體 · 简体 · 한국어 có Bát tự, Tử vi, Thời gian tới (và khối hai lá số đọc bản xem trước Chân dung). */
export const MO_DUN_MIEN_PHI_BAN: Record<Loai, ReadonlySet<string>> = {
  luan_giai: new Set(["battu", "tuvi", "chan_dung", "thoi_gian"]),
  hoi: new Set(["battu", "tuvi"]),
};
/** `nn` = mã ngôn ngữ ĐÃ kiểm của lượt gọi ("" = bản Việt). */
export function mienPhiTheoMa(nn: string, loai: Loai, moDun: string): boolean {
  if (!nn) return false;
  return (nn.startsWith("en") ? MO_DUN_MIEN_PHI_EN : MO_DUN_MIEN_PHI_BAN)[loai].has(moDun);
}

// Hàm thuần (test node đọc thẳng tệp này).
/** Họ Việt hay gặp, không dấu — trùng `_HO_VIET` của engine (`calc/thanso_chi_so_ten.py`). */
const HO_VIET = new Set(("nguyen tran le pham huynh hoang phan vu vo dang bui do ho ngo duong ly dinh truong trinh doan " +
  "luong dao luu trieu quach ta thai diep chau tang cao lam mai to ha").split(" "));
/** Tên viết lối Việt (họ trước, tên gọi cuối)? Cùng luật với engine `ho_dung_truoc`: xét cách viết tên, không theo ngôn ngữ trang. */
export function hoDungTruoc(hoTen: string): boolean {
  const s = hoTen.toLowerCase().normalize("NFD");
  if (/[đ\u0309\u0323\u0306\u031b]/.test(s)) return true;
  return HO_VIET.has((s.trim().split(/\s+/)[0] ?? "").replace(/[\u0300-\u036f]/g, ""));
}
/** Tên người ta gọi hằng ngày: tiếng cuối của tên Việt ("Nguyễn Văn An" → An), tiếng đầu của tên phương Tây ("Emily Carter" → Emily). */
export function tenGoiTu(hoTen: string): string {
  const phan = hoTen.trim().split(/\s+/);
  return (hoDungTruoc(hoTen) ? phan[phan.length - 1] : phan[0]) || hoTen;
}
/** RIÊNG-2: tên để CHÀO trong câu ("Minh Anh, theo ngày sinh…"). Tiếng cuối trùng một từ xưng hô (Anh, Em, Chị, Bà…) thì gọi
 *  hai tiếng cuối — "Anh, theo ngày sinh, bạn…" đọc thành gọi người nữ là "anh". Chỉ để hiển thị; `tenGoi` (gửi engine) không đổi. */
const TU_XUNG_HO = new Set(["anh", "em", "chị", "ông", "bà", "cô", "chú", "bác", "con", "cháu", "bạn", "dì", "cậu", "mợ", "thím"]);
export function tenChao(h: { ho_ten: string }): string {
  const phan = h.ho_ten.trim().split(/\s+/);
  const goi = tenGoiTu(h.ho_ten);
  return phan.length >= 2 && goi === phan[phan.length - 1] && TU_XUNG_HO.has(goi.toLowerCase()) ? `${phan[phan.length - 2]} ${goi}` : goi;
}

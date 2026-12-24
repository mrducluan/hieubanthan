// Hàm thuần (test node đọc thẳng tệp này).
/** RIÊNG-2: tên để CHÀO trong câu ("Minh Anh, theo ngày sinh…"). Tiếng cuối trùng một từ xưng hô (Anh, Em, Chị, Bà…) thì gọi
 *  hai tiếng cuối — "Anh, theo ngày sinh, bạn…" đọc thành gọi người nữ là "anh". Chỉ để hiển thị; `tenGoi` (gửi engine) không đổi. */
const TU_XUNG_HO = new Set(["anh", "em", "chị", "ông", "bà", "cô", "chú", "bác", "con", "cháu", "bạn", "dì", "cậu", "mợ", "thím"]);
export function tenChao(h: { ho_ten: string }): string {
  const phan = h.ho_ten.trim().split(/\s+/);
  const cuoi = phan[phan.length - 1] ?? h.ho_ten;
  return phan.length >= 2 && TU_XUNG_HO.has(cuoi.toLowerCase()) ? `${phan[phan.length - 2]} ${cuoi}` : cuoi;
}

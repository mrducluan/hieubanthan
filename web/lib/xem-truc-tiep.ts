// CMS-10 — phần thuần của "xem trực tiếp": trang web chạy trong khung cạnh màn hình sửa của CMS. Không đọc DOM ở đây để test được.
// Luồng: CMS nhúng web ở chế độ nháp → bấm một câu trong khung → gửi chữ của câu đó về CMS (postMessage, chỉ tới đúng origin CMS)
// → CMS tìm ô chứa câu ấy. Chiều ngược lại: đang gõ ở ô nào thì khung sáng đúng câu đó.

/** Tham số gắn vào URL khi mở nháp: URL có query không bao giờ lấy bản cache công khai ở CDN (vung-cache-cong-khai.ts),
 *  nên người sửa luôn thấy bản nháp mới, không phải bản đã xuất bản CDN còn giữ. */
export const THAM_SO_NHAP = "xem-nhap";

export const TOI_DA_CAU = 400;
/** Chuẩn hoá để so hai câu: bỏ dấu nhấn *…*, gộp khoảng trắng, chữ thường, NFC. */
export const chuanCau = (s: string): string => s.normalize("NFC").replace(/\*/g, "").replace(/[\s\u00a0]+/g, " ").trim().toLowerCase();

/** Chữ gửi về CMS khi bấm: từ phần tử được bấm đi ra ngoài, bỏ đoạn trống / quá dài / trùng, tối đa 5 mức. */
export function cacCau(chu: string[]): string[] {
  const ra: string[] = [];
  for (const c of chu) {
    const s = c.replace(/[\s\u00a0]+/g, " ").trim();
    if (!s || s.length > TOI_DA_CAU) continue;
    if (!ra.includes(s)) ra.push(s);
    if (ra.length === 5) break;
  }
  return ra;
}

/** Phần tử nào chứa câu `can` khít nhất? Nhận chữ từng phần tử, trả chỉ số (chữ ngắn nhất còn chứa câu; -1 nếu không có). */
export function khitNhat(chu: string[], can: string): number {
  const c = chuanCau(can);
  if (c.length < 2) return -1;
  let tot = -1, dai = Infinity;
  chu.forEach((x, i) => {
    const s = chuanCau(x);
    if (s.length < dai && (s === c || (c.length >= 6 && s.includes(c)))) { tot = i; dai = s.length; }
  });
  return tot;
}

// Phân biệt "CMS không có bài" với "CMS không trả lời được". Sự cố 10/12/2026: CMS sập (500) mà web coi như không có bài
// → /blog/<slug> trả 404 và Google có thể bỏ URL. Hàm thuần (không import alias) để node --test chạy thẳng.

/** CMS không trả lời được (khác với "không có bài"). Trang bài blog để nó nổi lên → 5xx tạm thời, không phải 404. */
export class LoiCms extends Error {
  duong: string;
  ma?: number;
  constructor(duong: string, ma?: number) {
    super(`CMS lỗi${ma ? ` ${ma}` : ""}: ${duong.split("?")[0]}`);
    this.name = "LoiCms"; this.duong = duong; this.ma = ma;
  }
}

/** Phản hồi không dùng được (status ≠ 2xx) hoặc lỗi mạng / quá hạn (status = undefined).
 *  404 = thật sự không có → null. Còn lại: null nếu gọi theo kiểu cũ (khối phụ không được làm vỡ trang), ném LoiCms nếu `nem`. */
export function xuLyLoiCms(duong: string, nem: boolean, status?: number): null {
  if (nem && status !== 404) throw new LoiCms(duong, status);
  return null;
}

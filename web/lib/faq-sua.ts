// BLOG-EN 4.3 — sửa câu hỏi FAQ máy ghép lỗi "… là gì?" (bộ chuẩn hoá CMS RY-3 cũ ghép "{tên mục} là gì?" với MỌI tên mục:
// "Vì sao nên hiểu số 7 là gì?", "Con số 7 đại diện cho điều gì là gì?"). Câu sai đi thẳng vào schema FAQPage → AI / Google
// đọc câu hỏi vô nghĩa. Web sửa lúc hiển thị (thân trang + schema cùng một chuỗi) cho bài ĐÃ xuất bản; CMS sinh câu mới
// bằng cùng luật (cms/src/lib/chuan-hoa-bai.ts `cauHoiTuMuc` — GIỐNG HỆT luật dưới đây). Thuần hàm, không import alias.

const TU_HOI_DAU = /^(vì sao|tại sao|làm sao|làm thế nào|khi nào|bao giờ|ở đâu|có nên|có phải|có cần|nên hay không|ai )/i;
const CO_TU_HOI = /(^|\s)(điều gì|cái gì|gì|nào|bao nhiêu|ra sao|thế nào|như thế nào|hay không)(\s|$|[,.:;])/i;
const CACH = /^(cách|các bước|những bước|hướng dẫn|quy trình)\s/i;
/** Tên mục là một lời mời / mệnh lệnh / trạng ngữ — thêm "là gì?" ra câu vô nghĩa, không cứu được → bỏ câu. */
const KHONG_HOI = /^(bắt đầu|đọc|xem|tính|lập|chọn|dùng|tránh|tìm|kiểm tra|ghi nhớ|lưu ý|áp dụng|so sánh|nhận biết|xác định|thử|hãy|đừng|từ |khi |nếu |để |với |trong |sau |trước |tóm lại|kết luận|lời kết)/i;

/** Câu hỏi đã sửa, hoặc `null` = câu không cứu được (bỏ khỏi FAQ). Câu không kết thúc bằng " là gì?" → giữ nguyên. */
export function suaCauHoiFaq(q: string): string | null {
  const s = q.replace(/\s+/g, " ").trim();
  if (!/\slà gì\?$/i.test(s)) return s;
  const goc = s.replace(/\s+là gì\?$/i, "").replace(/[\s:,.;-]+$/, "");
  return cauHoiTuTen(goc, s);
}

/** Câu hỏi dựng từ TÊN MỤC (H2/H3) — luật dùng chung web ↔ CMS. `macDinh` = câu trả về khi tên mục là cụm danh từ thường. */
export function cauHoiTuTen(ten: string, macDinh = `${ten} là gì?`): string | null {
  const t = ten.replace(/\s+/g, " ").trim().replace(/[\s:,.;?-]+$/, "");
  if (!t) return null;
  if (TU_HOI_DAU.test(t) || CO_TU_HOI.test(t)) return `${t}?`;
  if (CACH.test(t)) return `${t} như thế nào?`;
  if (KHONG_HOI.test(t)) return null;
  // Tên mục đã là một câu khẳng định "X là Y" → thêm "là gì?" thành "X là Y là gì?" — bỏ.
  if (/\slà\s/i.test(t)) return null;
  return macDinh.replace(/\s+/g, " ").trim();
}

/** Lọc + sửa danh sách hỏi đáp: câu sửa được thì sửa, câu không cứu được thì bỏ, trùng (sau khi sửa) thì giữ câu đầu. */
export function suaHoiDap<T extends { cau_hoi: string; tra_loi: string }>(ds: T[]): T[] {
  const da = new Set<string>();
  const ra: T[] = [];
  for (const h of ds) {
    const q = suaCauHoiFaq(h.cau_hoi);
    if (!q || !h.tra_loi?.trim()) continue;
    const k = q.toLowerCase();
    if (da.has(k)) continue;
    da.add(k);
    ra.push({ ...h, cau_hoi: q });
  }
  return ra;
}

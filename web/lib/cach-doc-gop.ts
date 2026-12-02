// CD-C · tải thẻ khi mở: gộp thẻ đầy đủ vào bản lưu bài luận (bài lưu không có lá số để tải lại sau) — hàm thuần.
type Chuong = { ma?: string; khoa?: boolean; cach_doc?: { tai?: boolean; the?: unknown } } & Record<string, unknown>;

/** Chương mở đang mang phần tóm (`tai: true`, chưa có `the`) mà phản hồi `/cach-doc` không trả về (lỗi mạng hoặc
 *  qua 0 giờ VN hết quyền mở hôm nay → rơi vào `khoa[]`). Dùng để cảnh báo người dùng thay vì lưu mất thẻ im lặng. */
export function conThieuThe<T extends { chuong?: unknown }>(bai: T, the: Record<string, unknown> | null): boolean {
  if (!Array.isArray(bai.chuong)) return false;
  const canThe = (bai.chuong as Chuong[])
    .filter((c) => !c?.khoa && Boolean(c?.cach_doc?.tai) && !c?.cach_doc?.the && typeof c.ma === "string")
    .map((c) => c.ma as string);
  if (!canThe.length) return false;
  if (!the) return true;
  return canThe.some((ma) => !the[ma]);
}

export function gopTheVaoBai<T extends { chuong?: unknown }>(bai: T, the: Record<string, unknown>): T {
  if (!Array.isArray(bai.chuong)) return bai;
  // Giữ phần tóm (cung_chieu, chieu, phai, nhan… — dòng đầu bài và chip hướng của bài đã lưu đọc từ đây), chỉ bỏ cờ `tai`
  // (bài lưu không tải lại được) rồi chồng thẻ đầy đủ lên. Trước RS-5 thay hẳn bằng thẻ → bài lưu mất dòng "N cách đọc cùng chiều".
  const chuong = (bai.chuong as Chuong[]).map((c) => {
    if (!(c?.cach_doc?.tai && !c.cach_doc.the && typeof c.ma === "string" && the[c.ma])) return c;
    const { tai: _tai, ...tom } = c.cach_doc;
    return { ...c, cach_doc: { ...tom, ...(the[c.ma] as object) } };
  });
  return { ...bai, chuong };
}

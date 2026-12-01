// CD-C · tải thẻ khi mở: gộp thẻ đầy đủ vào bản lưu bài luận (bài lưu không có lá số để tải lại sau) — hàm thuần.
type Chuong = { ma?: string; cach_doc?: { tai?: boolean; the?: unknown } } & Record<string, unknown>;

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

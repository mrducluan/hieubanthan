// CD-C · tải thẻ khi mở: gộp thẻ đầy đủ vào bản lưu bài luận (bài lưu không có lá số để tải lại sau) — hàm thuần.
type Chuong = { ma?: string; cach_doc?: { tai?: boolean; the?: unknown } } & Record<string, unknown>;

export function gopTheVaoBai<T extends { chuong?: unknown }>(bai: T, the: Record<string, unknown>): T {
  if (!Array.isArray(bai.chuong)) return bai;
  const chuong = (bai.chuong as Chuong[]).map((c) =>
    c?.cach_doc?.tai && !c.cach_doc.the && typeof c.ma === "string" && the[c.ma] ? { ...c, cach_doc: the[c.ma] } : c);
  return { ...bai, chuong };
}

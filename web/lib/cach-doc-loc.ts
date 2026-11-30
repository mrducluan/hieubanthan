// CD-C · tải thẻ khi mở: lọc chương theo quyền đọc (SAO-2) — hàm thuần, không phụ thuộc máy chủ để test được bằng node.
export type ChuongThe = { ma: string; cach_doc: unknown };

/** Giữ chương người xem có quyền đọc: mở toàn bộ → đủ; chưa → chỉ chương trong `chuongMo` (thiếu tập = không chương nào). */
export function locChuongThe(ds: ChuongThe[], quyen: { daMoToanBo: boolean; chuongMo?: ReadonlySet<string> }): ChuongThe[] {
  return quyen.daMoToanBo ? ds : ds.filter((c) => quyen.chuongMo?.has(c.ma));
}

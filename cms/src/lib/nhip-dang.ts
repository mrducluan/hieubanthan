// IDX-1 — "cửa nhịp đăng": máy chỉ tự xuất bản bài MỚI khi Google đã giữ đủ phần bài cũ, và không quá vài bài mỗi tuần.
// Đăng thêm lúc Google chưa tải xong bài cũ làm mọi bài chờ lâu hơn (docs/AUDIT-INDEX-BLOG-2026-12.md mục 3.2).
// Hàm thuần, tất định. Bài bị cửa này giữ KHÔNG phải bài kém: máy tự đăng lại khi đủ điều kiện (dangLaiTheoNhip).
export const NHIP = "nhịp đăng";
export const laGiuTheoNhip = (ghiChu: string | null | undefined) => String(ghiChu ?? "").includes(`${NHIP}:`);

export type SoChiMuc = { tong: number; da_lap: number } | null;
const so = (v: string | undefined, macDinh: number, toiDa: number) => {
  const n = Number(v);
  return v?.trim() && Number.isFinite(n) ? Math.min(toiDa, Math.max(0, Math.round(n))) : macDinh;
};
/** Ngưỡng % bài đã vào chỉ mục (env `NHIP_DANG_CHI_MUC`, mặc định 60; 0 = bỏ điều kiện này) và số bài mới tối đa trong 7 ngày
 *  (env `NHIP_DANG_BAI_TUAN`, mặc định 3; 0 = không giới hạn). */
export const cauHinhNhip = (env: Record<string, string | undefined> = process.env) =>
  ({ nguong: so(env.NHIP_DANG_CHI_MUC, 60, 100), tuan: so(env.NHIP_DANG_BAI_TUAN, 3, 50) });

/** Dưới 20 bài có số thì chưa đủ để nói tỉ lệ → chỉ xét giới hạn tuần. Không có số Google (chưa nối, web chưa trả lời) cũng vậy. */
export function cuaNhipDang(chiMuc: SoChiMuc, baiTuan: number, cau = cauHinhNhip()): { cho: true } | { cho: false; ly_do: string } {
  if (cau.nguong > 0 && chiMuc && chiMuc.tong >= 20) {
    const pt = Math.round((chiMuc.da_lap / chiMuc.tong) * 100);
    if (pt < cau.nguong) return { cho: false, ly_do: `${NHIP}: Google mới giữ ${chiMuc.da_lap} / ${chiMuc.tong} bài trong chỉ mục (${pt} %, cần ${cau.nguong} %)` };
  }
  if (cau.tuan > 0 && baiTuan >= cau.tuan) return { cho: false, ly_do: `${NHIP}: 7 ngày qua đã đăng ${baiTuan} bài mới (tối đa ${cau.tuan})` };
  return { cho: true };
}
/** Phần đuôi của dòng ghi chú "chưa tự xuất bản". */
export const duoiLyDo = (lyDo: string) => (lyDo.startsWith(`${NHIP}:`) ? " — bài đạt, máy tự đăng khi đủ điều kiện; cần gấp thì bấm Xuất bản tay." : " — sửa rồi bấm Xuất bản tay.");

// Vị trí hộp nổi (tooltip thuật ngữ) — hàm thuần, có test. Hộp đặt dưới thuật ngữ, căn mép trái theo thuật ngữ, nhưng
// luôn nằm trọn trong màn hình với lề `le` px: thuật ngữ sát mép phải thì hộp dời sang trái vừa đủ (không lật cả hộp như
// PR #449 — lật theo nửa màn hình vẫn tràn ở thuật ngữ khoảng giữa dòng). Màn hình hẹp hơn hộp + 2 lề thì bám lề trái.

/** Trả độ dời ngang (px) so với mép trái thuật ngữ. `trai`: mép trái thuật ngữ trong khung nhìn; `rong`: bề rộng hộp;
 *  `khung`: bề rộng khung nhìn. */
export function leTooltip(trai: number, rong: number, khung: number, le = 16): number {
  const toiDa = Math.max(le, khung - le - rong);
  const dich = Math.min(Math.max(trai, le), toiDa);
  return Math.round(dich - trai);
}

export interface ViTri { left: number; top: number; len: boolean }

/** Vị trí `fixed` của hộp nổi theo khung chữ của thuật ngữ (đo bằng getClientRects): ngang dùng `leTooltip`; dọc đặt dưới
 *  dòng chữ cách 6px, nếu tràn quá `day` (đáy vùng nhìn thấy, trừ thanh tab dưới) mà phía trên đủ chỗ thì lật lên trên (chỉ khi lật lên không chui dưới thanh đầu trang `dinh`). */
export function viTriNoi(chu: { trai: number; tren: number; duoi: number }, hop: { rong: number; cao: number },
                         man: { khung: number; day: number; dinh?: number }, le = 16): ViTri {
  const left = chu.trai + leTooltip(chu.trai, hop.rong, man.khung, le);
  const duoi = chu.duoi + 6;
  const len = duoi + hop.cao > man.day - 8 && chu.tren - 6 - hop.cao >= (man.dinh ?? 0) + 8;
  return { left: Math.round(left), top: Math.round(len ? chu.tren - 6 - hop.cao : duoi), len };
}

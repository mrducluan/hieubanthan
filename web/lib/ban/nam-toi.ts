// BA-3 — chữ trang vận năm của bản: "{nam}" thay bằng năm engine chọn (năm tới khi gần Tết), như menu "Năm {nam}" của bản Việt.
import { namThoiGianToi } from "@/lib/nam";
import type { ChuCongCu, TuDien } from "@/lib/ban/kieu";

export async function chuNamToi(td: TuDien): Promise<{ cc: ChuCongCu; nam: { cac_nam: number[]; mac_dinh: number | null } }> {
  const nam = await namThoiGianToi(), n = String(nam.mac_dinh ?? nam.cac_nam[0]);
  const c = td.namToi, d = (s: string) => s.replaceAll("{nam}", n);
  return { nam, cc: { ...c, tieuDe: d(c.tieuDe), moTa: d(c.moTa), h1: d(c.h1) } };
}

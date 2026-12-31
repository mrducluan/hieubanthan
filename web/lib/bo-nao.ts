// BN-1 — sổ tín hiệu theo tuần của "bộ não tự cải tiến" (docs/BO-NAO-TU-CAI-TIEN.md, migration 0046). Hàm thuần: gom các
// dòng (tuần, nguồn, khoá) → số theo tuần và theo mảng để /quan-tri/hoc vẽ xu hướng. Chỉ có con số tổng — không mã hộp,
// không câu hỏi. Không import gì (chạy được bằng node --test); hàm đổi nhóm mã → mảng do nơi gọi đưa vào (một nguồn với
// `mangCuaMa` của lib/kiem-chung).

export interface DongTinHieu { tuan: string; nguon: string; khoa: string; so: number; dat: number; them: number }

export interface TuanTinHieu {
  tuan: string;                 // thứ Hai của tuần (yyyy-mm-dd, giờ Việt Nam)
  phieu: number; phieu_dung: number;
  phieu_sau: number; sau_tot_hon: number; sau_da_lam: number;
  hoi: number; hoi_du: number; hoi_khong_huu_ich: number;
  gop_y: number; gop_y_dung: number;
}
export interface MangTinHieu { mang: string; phieu: number; phieu_dung: number; hoi: number; hoi_du: number }

const LOAI_PHIEU = new Set(["phi_hoa", "nhip_3_thang", "hai_nguoi"]);
const so = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Nhóm trong khoá phiếu ("bt|vi", "phi_hoa|en", "su_nghiep") → (loại, mã mẫu) để hỏi `mangCuaMa`. */
export function nhomThanhMa(khoa: string): { loai: string; mau: string } {
  const nhom = khoa.split("|")[0] ?? "";
  return LOAI_PHIEU.has(nhom) ? { loai: nhom, mau: "" } : { loai: "doi_song", mau: `ds.${nhom}.x` };
}

const trong = (tuan: string): TuanTinHieu => ({
  tuan, phieu: 0, phieu_dung: 0, phieu_sau: 0, sau_tot_hon: 0, sau_da_lam: 0, hoi: 0, hoi_du: 0, hoi_khong_huu_ich: 0, gop_y: 0, gop_y_dung: 0,
});

/** Mỗi tuần một dòng, tuần MỚI NHẤT trước. Tuần đã chụp mà không có tín hiệu nào (chỉ có dòng `he_thong`) vẫn hiện, toàn số 0. */
export function gomTheoTuan(dong: readonly DongTinHieu[]): TuanTinHieu[] {
  const m = new Map<string, TuanTinHieu>();
  for (const d of dong) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.tuan)) continue;
    const t = m.get(d.tuan) ?? trong(d.tuan);
    m.set(d.tuan, t);
    if (d.nguon === "phieu") { t.phieu += so(d.so); t.phieu_dung += so(d.dat); }
    else if (d.nguon === "phieu_sau") { t.phieu_sau += so(d.so); t.sau_tot_hon += so(d.dat); t.sau_da_lam += so(d.them); }
    else if (d.nguon === "hoi") { t.hoi += so(d.so); t.hoi_du += so(d.dat); t.hoi_khong_huu_ich += so(d.them); }
    else if (d.nguon === "gop_y_thanso") { t.gop_y += so(d.so); t.gop_y_dung += so(d.dat); }
  }
  return [...m.values()].sort((a, b) => (a.tuan < b.tuan ? 1 : -1));
}

/** Gộp `soTuan` tuần gần nhất theo mảng (nhiều tín hiệu nhất trước). Góp ý thần số tính vào phiếu của mảng Thần số. */
export function gomTheoMang(dong: readonly DongTinHieu[], mangCua: (loai: string, mau: string) => string, soTuan = 4): MangTinHieu[] {
  const tuan = new Set(gomTheoTuan(dong).slice(0, soTuan).map((t) => t.tuan));
  const m = new Map<string, MangTinHieu>();
  const lay = (mang: string) => { const x = m.get(mang) ?? { mang, phieu: 0, phieu_dung: 0, hoi: 0, hoi_du: 0 }; m.set(mang, x); return x; };
  for (const d of dong) {
    if (!tuan.has(d.tuan)) continue;
    if (d.nguon === "phieu") { const k = nhomThanhMa(d.khoa); const x = lay(mangCua(k.loai, k.mau)); x.phieu += so(d.so); x.phieu_dung += so(d.dat); }
    else if (d.nguon === "gop_y_thanso") { const x = lay("thanso"); x.phieu += so(d.so); x.phieu_dung += so(d.dat); }
    else if (d.nguon === "hoi") { const x = lay(d.khoa); x.hoi += so(d.so); x.hoi_du += so(d.dat); }
  }
  return [...m.values()].filter((x) => x.phieu + x.hoi > 0).sort((a, b) => b.phieu + b.hoi - (a.phieu + a.hoi) || (a.mang < b.mang ? -1 : 1));
}

/** Tổng `soTuan` tuần gần nhất so với `soTuan` tuần liền trước (để nói "đang tăng hay giảm"); thiếu tuần thì tính trên phần có. */
export function soSanhKy(tuan: readonly TuanTinHieu[], soTuan = 4): { nay: TuanTinHieu; truoc: TuanTinHieu; du_ky_truoc: boolean } {
  const cong = (ds: readonly TuanTinHieu[]) => ds.reduce((a, t) => {
    for (const k of Object.keys(a) as (keyof TuanTinHieu)[]) if (k !== "tuan") (a[k] as number) += t[k] as number;
    return a;
  }, trong(ds[0]?.tuan ?? ""));
  return { nay: cong(tuan.slice(0, soTuan)), truoc: cong(tuan.slice(soTuan, soTuan * 2)), du_ky_truoc: tuan.length >= soTuan * 2 };
}

export const phanTram = (a: number, b: number): string => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");

// BN-4: lọc dòng sổ kết quả đến hạn trước khi gửi engine — chỉ số nguyên không âm, tối đa 200 dòng.
export interface DongDenHan { id: number; truoc_nguoi: number; truoc_kd: number; sau_nguoi: number; sau_kd: number }
export function locDongDenHan(x: unknown): DongDenHan[] {
  if (!Array.isArray(x)) return [];
  const so = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
  const ra: DongDenHan[] = [];
  for (const d of x as Record<string, unknown>[]) {
    const [id, a, b, c, e] = [so(d?.id), so(d?.truoc_nguoi), so(d?.truoc_kd), so(d?.sau_nguoi), so(d?.sau_kd)];
    if (id && a !== null && b !== null && c !== null && e !== null) ra.push({ id, truoc_nguoi: a, truoc_kd: b, sau_nguoi: c, sau_kd: e });
  }
  return ra.slice(0, 200);
}

// UX-TD — "Tóm tắt lá số" đầu trang /tu-vi và /bat-tu: gom các dữ kiện ENGINE ĐÃ TRẢ MIỄN PHÍ thành một khối trả lời
// ngay câu người xem mang tới. Hàm thuần (không I/O, có test): chỉ ĐỌC và CHỌN trường đã có — không chấm mức, không suy
// hành, không đếm ra con số nào engine chưa trả. Hai nguồn:
//   · bản xem trước Luận giải toàn bộ (đã qua bộ cắt SAO-2): mức 7 mảng hay hỏi (`luu_y_mang`), câu trả lời mẫu miễn phí
//     (`cau_mau`), câu hỏi mà chương khoá trả lời (`moi_xem.cau_tra_loi`), mảng mạnh nhất / cần để tâm (`tuong_phan`);
//   · bản đồ lá số (/api/<mảng>/ban-do): năm nay (mức + lời + nên tránh / nên làm), chín năm tới chỉ có mức (`khoa`),
//     giai đoạn mười năm đang đi.
export type Muc = "thuan" | "can_bang" | "can_chu_dong";
const LA_MUC = new Set(["thuan", "can_bang", "can_chu_dong"]);
const muc = (x: unknown): Muc | undefined => (typeof x === "string" && LA_MUC.has(x) ? (x as Muc) : undefined);
const chu = (x: unknown): string => (typeof x === "string" ? x.trim() : "");
const dt = (x: unknown): Record<string, unknown> => (x && typeof x === "object" ? (x as Record<string, unknown>) : {});
const ds = (x: unknown): Record<string, unknown>[] => (Array.isArray(x) ? x.map(dt) : []);

export interface MangTom { ma: string; ten: string; muc?: Muc; nhan_muc: string; chuong: string; khoa: boolean }
export interface CauHoiTom { ma: string; cau: string; chuong: string; ten_chuong: string }
export interface CauMauTom { ma: string; cau: string; tra_loi: string; chuong: string; ten_chuong: string; con: number }
export interface TuongPhanTom { nhan: string; ten: string; muc?: Muc; nhan_muc: string; diem: string; chuong: string }
export interface TomBaoCao {
  so_chuong: number; so_khoa: number; sao: number;
  mang: MangTom[]; cau_hoi: CauHoiTom[]; cau_mau: CauMauTom | null; tuong_phan: TuongPhanTom[];
}

/** Rút phần tóm từ bản xem trước báo cáo (đã cắt SAO-2 ở máy chủ). Trường thiếu → phần đó rỗng (khối tự ẩn). */
export function tomTuBaoCao(bcVao: unknown): TomBaoCao {
  const bc = dt(bcVao);
  const chuong = ds(bc.chuong);
  const khoaMa = new Set(chuong.filter((c) => c.khoa === true).map((c) => chu(c.ma)));
  const tenChuong = new Map(chuong.map((c) => [chu(c.ma), chu(c.tieu_de)]));
  const mang = ds(bc.luu_y_mang).filter((r) => chu(r.ma) && chu(r.ten)).map((r): MangTom => ({
    ma: chu(r.ma), ten: chu(r.ten), muc: muc(r.muc), nhan_muc: chu(r.nhan_muc), chuong: chu(r.tu_chuong),
    khoa: r.khoa === true || khoaMa.has(chu(r.tu_chuong)),
  }));
  const cauHoi = chuong.filter((c) => c.khoa === true).flatMap((c) =>
    ds(dt(c.moi_xem).cau_tra_loi).filter((q) => chu(q.cau)).map((q): CauHoiTom => ({
      ma: chu(q.ma), cau: chu(q.cau), chuong: chu(c.ma), ten_chuong: chu(c.tieu_de),
    })));
  const c0 = chuong[0] ?? {};
  const cm = dt(c0.cau_mau);
  const cauMau: CauMauTom | null = chu(cm.cau) && chu(cm.tra_loi) ? {
    ma: chu(cm.ma), cau: chu(cm.cau), tra_loi: chu(cm.tra_loi), chuong: chu(cm.tu_chuong), ten_chuong: chu(cm.ten_chuong) || tenChuong.get(chu(cm.tu_chuong)) || "",
    con: typeof cm.con === "number" && cm.con > 0 ? Math.floor(cm.con) : 0,
  } : null;
  const tp = dt(c0.tuong_phan);
  const tuongPhan = ([["manh", "nhan_manh"], ["can_tam", "nhan_tam"]] as const).flatMap(([k, n]): TuongPhanTom[] => {
    const x = dt(tp[k]);
    return chu(x.ten) && chu(tp[n]) ? [{ nhan: chu(tp[n]), ten: chu(x.ten), muc: muc(x.muc), nhan_muc: chu(x.nhan_muc), diem: chu(x.diem), chuong: chu(x.ma) }] : [];
  });
  const phi = dt(bc.phi);
  return {
    so_chuong: chuong.length, so_khoa: khoaMa.size, sao: typeof phi.sao === "number" && phi.sao > 0 ? phi.sao : 0,
    mang, cau_hoi: cauHoi, cau_mau: cauMau, tuong_phan: tuongPhan,
  };
}

/** Chọn tối đa `n` câu hỏi để mời: mỗi chương một câu trước (xoay vòng), giữ thứ tự chương của báo cáo — người xem thấy đủ
 *  các mảng (việc · tiền · tình cảm · gia đình · bên ngoài) thay vì sáu câu cùng một chương. Tất định. */
export function chonCauHoi(dsCau: CauHoiTom[], n: number, boQua?: { ma: string; chuong: string } | null): CauHoiTom[] {
  const theo = new Map<string, CauHoiTom[]>();
  // Câu đã được trả lời miễn phí ngay phía trên (câu mẫu) không mời lại như câu còn khoá.
  for (const c of dsCau.filter((x) => !(boQua && x.ma === boQua.ma && x.chuong === boQua.chuong))) theo.set(c.chuong, [...(theo.get(c.chuong) ?? []), c]);
  const ra: CauHoiTom[] = [];
  for (let vong = 0; ra.length < n; vong++) {
    let them = false;
    for (const nhom of theo.values()) {
      if (ra.length >= n) break;
      const c = nhom[vong];
      if (c) { ra.push(c); them = true; }
    }
    if (!them) break;
  }
  return ra;
}

export interface NamTom { nam: number; muc?: Muc; nhan_muc: string; hien_tai: boolean; khoa: boolean; mang: string }
export interface TomBanDo {
  nam_xem: number | null;
  /** Năm nay: lời + nên tránh / nên làm (engine chỉ gửi cho năm đang xem). */
  nam_nay: { nam: number; muc?: Muc; nhan_muc: string; y: string; nen_tranh: string; nen_lam: string } | null;
  /** Năm nay + các năm tới engine đã gắn mức (năm sau chỉ có mức). */
  nam: NamTom[];
  /** Giai đoạn mười năm đang đi (câu engine dựng; Tử vi kèm mức). */
  giai_doan: { cau: string; muc?: Muc } | null;
  nguoi_lon: boolean;
}

/** Rút phần thời gian từ bản đồ lá số (Tử vi hoặc Bát tự — cùng hình dạng `thoi_gian`). */
export function tomTuBanDo(bdVao: unknown): TomBanDo {
  const bd = dt(bdVao), tg = dt(bd.thoi_gian);
  const namXem = typeof tg.nam_xem === "number" ? tg.nam_xem : null;
  const nam = ds(tg.nam).filter((x) => typeof x.nam === "number" && namXem !== null && (x.nam as number) >= namXem && muc(x.muc))
    .map((x): NamTom => ({
      nam: x.nam as number, muc: muc(x.muc), nhan_muc: chu(x.nhan_muc), hien_tai: x.nam === namXem, khoa: x.khoa === true, mang: chu(x.mang),
    }));
  const n0 = ds(tg.nam).find((x) => x.nam === namXem && chu(x.y));
  const gd = ds(tg.dai_van).find((x) => x.hien_tai === true && chu(x.cau));
  return {
    nam_xem: namXem,
    nam_nay: n0 ? { nam: n0.nam as number, muc: muc(n0.muc), nhan_muc: chu(n0.nhan_muc), y: chu(n0.y), nen_tranh: chu(n0.nen_tranh), nen_lam: chu(n0.nen_lam) } : null,
    nam, giai_doan: gd ? { cau: chu(gd.cau), muc: muc(gd.muc) } : null,
    nguoi_lon: bd.nguoi_lon !== false,
  };
}

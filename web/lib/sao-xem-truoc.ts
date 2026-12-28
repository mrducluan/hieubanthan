// SAO-2 — cắt báo cáo "Luận giải toàn bộ" thành bản xem trước (thuần, không I/O — dùng ở máy chủ, có test).
// N chương đầu giữ trọn; chương sau CHỈ còn tiêu đề + lời mời xem tiếp (điểm nhấn đã tính + câu hỏi mở) do engine
// soạn — đoạn văn bị bỏ hẳn khỏi phản hồi (không lộ qua tab Network), không phải làm mờ bằng CSS.

export type MoiXem = { diem_nhan: string; cau_hoi: string; so_doan: number; phut_doc: number;
  /** LH-1: các CÂU HỎI chương trả lời (chỉ câu hỏi — không có câu trả lời) + số người có chân dung trong chương. */
  cau_tra_loi?: { ma: string; cau: string }[]; so_nguoi?: number };
export type ChuongDay = { ma: string; tieu_de: string; doan: string[]; van_ai?: string; moi_xem?: MoiXem; [k: string]: unknown };
export type ChuongKhoa = { ma: string; tieu_de: string; khoa: true; moi_xem: MoiXem };
export type BaoCaoDay = { chuong: ChuongDay[]; [k: string]: unknown };

/** SAO-2 v2.0 (Default-Deny Allowlist): danh sách DUY NHẤT các khoá cấp gốc được phép đi nguyên vẹn xuống trình duyệt khi
 *  báo cáo đang khoá (`so_khoa > 0`) trên cả 5 mô-đun đi qua `luanGiaiCoSao` (`tuvi`, `battu`, `thanso`, `chan_dung`, `thoi_gian`).
 *  Mọi khoá cấp gốc mới chưa khai báo tại đây hoặc tại `KHOA_CAT_RIENG_SAO2` sẽ TỰ ĐỘNG BỊ CẮT BỎ (Default-Deny). */
export const KHOA_CONG_KHAI_SAO2 = new Set<string>([
  "mo_dun", "phien_ban", "ten", "phai", "trang_thai", "ket", "dien_dat",
  "engine_version", "school_id", "source_id", "ngay_xem", "tuoi_mu",
  "co_canh_bao", "gio_tam", "vai_doc", "loi_vai_doc", "phi", "so_khoa",
  "nguon", "thieu", "quy_uoc_duong_doi", "tom_tat_do_tin",
  // CD-3: câu chân dung + bản đồ nét chỉ tóm ba chương đầu (miễn phí) — không mang lời chương khoá
  "chan_dung_net", "ma_tran", "so_mang_cung", "so_mang_khac", "nam", "cac_nam", "nam_toi",
]);

/** Các khoá cấp gốc có chứa dữ liệu chương sau — bắt buộc đi qua bộ lọc cắt theo tập chương mở `mo`, không bao giờ chép nguyên. */
export const KHOA_CAT_RIENG_SAO2 = new Set<string>([
  "chuong", "cot_loi", "thoi_gian_bieu", "luu_y_mang", "nguoi_quanh", "ung_dung_co_dien",
  "nam_cua_ban",     // UI-D2: khối "Năm … của bạn" — mảng thuộc chương khoá chỉ còn tên (mức + lời + việc bỏ hẳn)
  "thuat_ngu_bai",   // RS-5 PR 3: từ điển thuật ngữ của bài — chỉ giữ mục chương MỞ dùng tới (lib/thuat-ngu-bai.ts)
]);

/** Bảng DUY NHẤT `mã khung ung_dung_co_dien → chương nguồn phải mở thì khung mới mở trọn` (Bát tự đọc từ `ngu_hanh`, Tử vi từ
 *  `su_nghiep`). Thêm khung mới = thêm một dòng ở đây; thiếu dòng thì khung luôn khoá khi báo cáo còn chương khoá. */
export const CHUONG_NGUON_UNG_DUNG: Readonly<Record<string, string>> = {
  battu_co_dien: "ngu_hanh",
  tuvi_co_dien: "su_nghiep",
};

/** Khoá cấp gốc CHƯA phân loại (không ở `KHOA_CONG_KHAI_SAO2` lẫn `KHOA_CAT_RIENG_SAO2`) — `catXemTruoc` sẽ cắt chúng im lặng
 *  khi báo cáo đang khoá; nơi gọi dùng danh sách này để báo (Sentry) cho người phát triển phân loại. */
export function khoaLaBiCat(bc: Record<string, unknown>): string[] {
  return Object.keys(bc).filter((k) => !KHOA_CONG_KHAI_SAO2.has(k) && !KHOA_CAT_RIENG_SAO2.has(k));
}

/** RS-5 PR 3 (SAO-2): từ điển thuật ngữ của bài (`thuat_ngu_bai` {mã: mục}) — chỉ giữ mục mà các chương MỞ dùng tới, để tên
 *  thuật ngữ của chương khoá không xuống trình duyệt. Chương mang danh sách mã (xem lib/thuat-ngu-bai.ts). */
export function catThuatNguBai(bai: unknown, chuongMo: Record<string, unknown>[]): Record<string, unknown> | undefined {
  if (!bai || typeof bai !== "object") return undefined;
  const can = new Set(chuongMo.flatMap((c) => (Array.isArray(c.thuat_ngu) ? c.thuat_ngu.filter((x): x is string => typeof x === "string") : [])));
  return Object.fromEntries(Object.entries(bai as Record<string, unknown>).filter(([ma]) => can.has(ma)));
}

/** MP-3c: mùa Tết (1/12 năm trước → mùng 10 Tết, cùng cửa sổ "Kệ theo mùa") khối "Năm … của bạn" mở trọn cho mọi người —
 *  nơi gọi truyền `moNamCuaBan` (hàm thuần, không tự đọc đồng hồ). */
export interface TuyChonXemTruoc { moNamCuaBan?: boolean }

export function catXemTruoc<T extends BaoCaoDay>(bc: T, mienPhi: number, tuyChon: TuyChonXemTruoc = {}): Omit<T, "chuong"> & { chuong: (ChuongDay | ChuongKhoa)[]; so_khoa: number } {
  const n = Math.max(0, Math.min(mienPhi, bc.chuong.length));
  const khoa = bc.chuong.slice(n).map((c): ChuongKhoa => ({
    ma: c.ma, tieu_de: c.tieu_de, khoa: true,
    moi_xem: c.moi_xem ?? { diem_nhan: "", cau_hoi: "Chương này nói gì về chính bạn?", so_doan: c.doan.length, phut_doc: 1 },
  }));
  if (!khoa.length) {
    return { ...bc, chuong: [...bc.chuong], so_khoa: 0 };
  }

  // SAO-2 v2.0: dựng phản hồi xem trước từ object rỗng theo Allowlist (tuyệt đối không `{ ...bc }`).
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(bc)) {
    if (KHOA_CONG_KHAI_SAO2.has(k)) o[k] = v;
  }
  o.chuong = [...bc.chuong.slice(0, n), ...khoa];
  o.so_khoa = khoa.length;

  const mo = new Set(bc.chuong.slice(0, n).map((c) => c.ma));
  if ("thuat_ngu_bai" in bc) o.thuat_ngu_bai = catThuatNguBai(bc.thuat_ngu_bai, bc.chuong.slice(0, n));
  if (Array.isArray(bc.cot_loi)) {
    o.cot_loi = (bc.cot_loi as { tu_chuong?: unknown }[]).filter((h) => typeof h.tu_chuong === "string" && mo.has(h.tu_chuong));
  }
  if ("thoi_gian_bieu" in bc && mo.has("cuoc_doi")) {
    o.thoi_gian_bieu = bc.thoi_gian_bieu;
  }
  // MT-ĐS B6: khung "Cần lưu ý ở từng mảng" — dòng của chương khoá chỉ giữ tên + mức (lời và việc nên làm bỏ hẳn).
  if (Array.isArray(bc.luu_y_mang)) {
    o.luu_y_mang = (bc.luu_y_mang as Record<string, unknown>[]).map((r) =>
      typeof r.tu_chuong === "string" && mo.has(r.tu_chuong) ? r
        : { ma: r.ma, ten: r.ten, muc: r.muc, nhan_muc: r.nhan_muc, tu_chuong: r.tu_chuong, khoa: true });
  }
  // LH-1: bản đồ "Người quanh bạn" — người thuộc chương khoá chỉ giữ tên + mức (chân dung, tác động bỏ hẳn).
  if (Array.isArray(bc.nguoi_quanh)) {
    o.nguoi_quanh = (bc.nguoi_quanh as Record<string, unknown>[]).map((r) =>
      typeof r.tu_chuong === "string" && mo.has(r.tu_chuong) ? r
        : { ma: r.ma, ten: r.ten, muc: r.muc, nhan_muc: r.nhan_muc, tu_chuong: r.tu_chuong, khoa: true });
  }
  // UI-D2: khối "Năm … của bạn" — mức của NĂM là điều đã miễn phí (bản đồ lá số, BD-1b); mức + lời từng mảng thuộc chương
  // của mảng ấy (dòng mười năm LH-1) → chương còn khoá thì chỉ giữ tên mảng.
  if (bc.nam_cua_ban && typeof bc.nam_cua_ban === "object") {
    const nb = bc.nam_cua_ban as Record<string, unknown>;
    o.nam_cua_ban = {
      nam: nb.nam, sap_toi: nb.sap_toi, con_ngay: nb.con_ngay, muc: nb.muc, nhan_muc: nb.nhan_muc,
      mang: (Array.isArray(nb.mang) ? (nb.mang as Record<string, unknown>[]) : []).map((r) =>
        tuyChon.moNamCuaBan
          // mùa Tết: giữ mức + lời + việc của mảng; chương của mảng vẫn khoá → gắn cờ để nút "đọc chương" dẫn tới phần mở khoá
          ? (typeof r.chuong === "string" && mo.has(r.chuong) ? r
            : { chuong: r.chuong, ten: r.ten, muc: r.muc, nhan_muc: r.nhan_muc, y: r.y, viec: r.viec, chuong_khoa: true })
          : typeof r.chuong === "string" && mo.has(r.chuong) ? r : { chuong: r.chuong, ten: r.ten, khoa: true }),
      ...(tuyChon.moNamCuaBan ? { mua_tet: true } : {}),
    };
  }
  // Chặng 1: khung "Ứng dụng Ngũ hành cổ điển": chỉ mở trọn khi chương nguồn của ĐÚNG mã khung đã mở. Mã chưa có trong
  // `CHUONG_NGUON_UNG_DUNG` (kể cả mã mới thêm sau này) MẶC ĐỊNH KHOÁ — chỉ giữ tiêu đề + nguyên tắc ưu tiên.
  if (bc.ung_dung_co_dien && typeof bc.ung_dung_co_dien === "object") {
    const u = bc.ung_dung_co_dien as Record<string, unknown>;
    const canMo = typeof u.ma === "string" ? CHUONG_NGUON_UNG_DUNG[u.ma] : undefined;
    o.ung_dung_co_dien = canMo && mo.has(canMo)
      ? bc.ung_dung_co_dien
      : { khoa: true, ma: u.ma, tieu_de: u.tieu_de, nguyen_tac_uu_tien: u.nguyen_tac_uu_tien };
  }

  return o as Omit<T, "chuong"> & { chuong: (ChuongDay | ChuongKhoa)[]; so_khoa: number };
}

import { createHmac } from "node:crypto";

/** D1 (LH-3): câu trả lời mẫu duy nhất được mở miễn phí ở chương 1 ngay cả khi đang thu Sao. */
export const CAU_MAU_MIEN_PHI = { chuong: "su_nghiep", ma: "nghe_hop" } as const;
/** Thứ tự chương cố định của Tử vi & Bát tự để suy tập chương mở theo `luan_giai.chuong_mien_phi + chuongDuocTang`. */
export const THU_TU_CHUONG_HOI: Record<"tuvi" | "battu", readonly string[]> = {
  tuvi: ["tong_quan", "cuoc_doi", "su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "suc_khoe", "quan_he", "nha_cua", "duong_bay", "nam_nay", "van_han", "loi_khuyen"],
  battu: ["tong_quan", "ngu_hanh", "cuoc_doi", "su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "hoc_tap", "suc_khoe", "quan_he", "nam_nay", "van_han", "loi_khuyen"],
};

export function tapChuongMoHoi(moDun: "tuvi" | "battu", soChuongMo = 1): Set<string> {
  const ds = THU_TU_CHUONG_HOI[moDun];
  const n = Math.max(0, Math.min(soChuongMo, ds.length));
  return new Set(ds.slice(0, n));
}

export interface QuyenDocHoi {
  daMoToanBo: boolean;
  chuongMo?: ReadonlySet<string>;
}

/** Luật quyết định quyền đọc `luan_hoi` / `doi_song_lien_ket` trong hỏi đáp (thuần, test được mọi nhánh). */
export function xetQuyenDocHoi(p: {
  coLaSo: boolean;
  mienPhiAnh: boolean;
  thuSaoBat: boolean;
  coPhien: boolean;
  chuSoHuu: boolean;
  hoiVien: boolean;
  coBiMat: boolean;
  daMoHomNay: boolean;
  moDun: "tuvi" | "battu";
  soChuongMo: number;
}): QuyenDocHoi {
  if (!p.coLaSo || p.mienPhiAnh || !p.thuSaoBat) return { daMoToanBo: true };
  if (!p.coPhien) return { daMoToanBo: false, chuongMo: tapChuongMoHoi(p.moDun, p.soChuongMo) };
  if (p.chuSoHuu || p.hoiVien) return { daMoToanBo: true };
  if (!p.coBiMat) return { daMoToanBo: false, chuongMo: tapChuongMoHoi(p.moDun, p.soChuongMo) };
  if (p.daMoHomNay) return { daMoToanBo: true };
  return { daMoToanBo: false, chuongMo: tapChuongMoHoi(p.moDun, p.soChuongMo) };
}

/** Bỏ `tinh_trang` khỏi `la_so` để khoá giao dịch "đã mở hôm nay" giữa `/luan-giai` và `/hoi` khớp từng byte. */
export function boTinhTrangKhoa(d: Record<string, unknown>): Record<string, unknown> {
  const ls = d.la_so;
  if (!ls || typeof ls !== "object") return d;
  // HC-2: con cái + công việc tự khai cũng không vào khoá (đổi điều khai trong ngày không bị coi là báo cáo mới, không trừ Sao lại).
  const { tinh_trang: _a, con_cai: _b, cong_viec: _c, ...con } = ls as Record<string, unknown>;
  if (Object.keys(con).length === Object.keys(ls).length) return d;
  return { ...d, la_so: con };
}

/** MV-1 (chủ dự án duyệt 2026-12-07): đã trả Sao thì MỞ VĨNH VIỄN báo cáo của đúng NGƯỜI đó trong mảng đó — khoá theo dữ kiện
 *  sinh (ngày, giờ, giới tính), KHÔNG theo ngày xem, KHÔNG theo lựa chọn trường phái / lịch / nơi sinh / điều tự khai: đổi
 *  cách xem hay sửa tỉnh sinh sau khi trả không bị thu lại, còn đổi sang ngày / giờ / giới tính khác (người khác) thì là báo
 *  cáo khác. "Không biết giờ" là một giờ riêng ("?"). Thời gian tới: theo ngày sinh + NĂM được xem (mỗi năm một báo cáo);
 *  thiếu năm (engine tự chọn) → giữ khoá theo ngày như trước để không mở nhầm năm khác. */
export function khoaNguoiMacDinh(d: Record<string, unknown>, ngayVn: string): unknown {
  const ls = d.la_so && typeof d.la_so === "object" ? d.la_so as Record<string, unknown> : null;
  if (typeof d.ngay_sinh === "string") return { s: d.ngay_sinh, nam: typeof d.nam === "number" ? d.nam : `ngay:${ngayVn}` };
  if (ls) return { s: ls.birth_date, g: ls.do_tin_gio === "unknown" ? "?" : ls.birth_time, t: ls.gender };
  return boTinhTrangKhoa(d);
}

/** Khoá sổ Sao của lần mở vĩnh viễn — tiền tố `lg:` giữ nguyên (0025 tìm 'dung:<uid>:lg:%' cho quà tặng chương). */
export function taoKhoaVinhVien(biMatMay: string, moDun: string, nguoi: unknown): string {
  return `lg:v:${createHmac("sha256", biMatMay).update(`vv|${moDun}|${JSON.stringify(nguoi)}`).digest("hex").slice(0, 40)}`;
}

/** Ngày giờ VN (YYYY-MM-DD) lùi `lui` ngày từ `goc` — để nhận cả các lần trả theo khoá NGÀY cũ (trước MV-1). */
export function ngayVnLui(goc: Date, lui: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(goc.getTime() - lui * 86_400_000));
}

export function taoKhoaGiaoDichLuanGiai(biMatMay: string, moDun: string, duLieuDaBoTinhTrang: unknown, ngayVn: string): string {
  return `lg:${createHmac("sha256", biMatMay).update(`${moDun}|${JSON.stringify(duLieuDaBoTinhTrang)}|${ngayVn}`).digest("hex").slice(0, 40)}`;
}

/** D2 + SAO-2: khi báo cáo của mảng đang khoá với người xem, cả `luan_hoi` (trừ câu mẫu miễn phí D1 hoặc chương nằm trong `chuongMo`)
 *  lẫn `doi_song_lien_ket` (trừ chương nằm trong `chuongMo`) đều bị cắt sạch `tra_loi`, `giai_thich`, `nhan`, `ma_mau`, `tieu_de_hop`
 *  ở máy chủ — không lộ qua tab Network và không hiện nút KiemChung cho nội dung người dùng chưa mở. */
export function catLuanHoiChat<T extends Record<string, unknown>>(
  body: T,
  quyen: boolean | QuyenDocHoi,
): T {
  const daMoToanBo = typeof quyen === "boolean" ? quyen : quyen.daMoToanBo;
  if (daMoToanBo || !body || typeof body !== "object") {
    return body;
  }
  const mo = typeof quyen === "boolean" ? new Set(["tong_quan"]) : (quyen.chuongMo ?? new Set(["tong_quan"]));
  let out: T = body;
  if (out.luan_hoi && typeof out.luan_hoi === "object") {
    const lh = out.luan_hoi as Record<string, unknown>;
    const ch = typeof lh.chuong === "string" ? lh.chuong : "";
    const laCauMau = ch === CAU_MAU_MIEN_PHI.chuong && lh.ma === CAU_MAU_MIEN_PHI.ma;
    if (!laCauMau && !mo.has(ch)) {
      out = {
        ...out,
        luan_hoi: {
          khoa: true,
          ma: lh.ma,
          cau: lh.cau,
          sac: lh.sac,
          chuong: lh.chuong,
          ten_chuong: lh.ten_chuong,
        },
      };
    }
  }
  if (out.doi_song_lien_ket && typeof out.doi_song_lien_ket === "object") {
    const lk = out.doi_song_lien_ket as Record<string, unknown>;
    const ch = typeof lk.chuong === "string" ? lk.chuong : "";
    if (!mo.has(ch)) {
      out = {
        ...out,
        doi_song_lien_ket: {
          khoa: true,
          chuong: lk.chuong,
          ten_chuong: lk.ten_chuong,
        },
      };
    }
  }
  // Khối "Gỡ nút đời sống": phần KB chung (góc nhìn hai mặt, việc thực tế) miễn phí; phần mượn CHƯƠNG báo cáo
  // (`du_kien_la_so`, `viec_la_so` — engine ghi `tu_chuong`) bị cắt khi chương đó còn khoá.
  if (out.go_nut_doi_song && typeof out.go_nut_doi_song === "object") {
    const gn = out.go_nut_doi_song as Record<string, unknown>;
    const ch = typeof gn.tu_chuong === "string" ? gn.tu_chuong : "";
    if (ch && !mo.has(ch)) {
      const { du_kien_la_so: _d, viec_la_so: _v, ...con } = gn;
      out = { ...out, go_nut_doi_song: { ...con, khoa: true } };
    }
  }
  return out;
}


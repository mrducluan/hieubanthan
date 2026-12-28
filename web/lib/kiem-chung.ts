// KC-0 (docs/PHAN-TICH-MIGRATION-V2-2.md, GĐ0) — vòng "kiểm chứng" thay RLHF: người dùng bấm 1 chạm "Đúng với mình /
// Chưa đúng" trên thẻ Tử vi; chỉ MÃ đi lên PostHog (sự kiện `tuvi_kiem_chung`), không chữ, không lá số, không ngày giờ.
// Mã dựng từ dữ kiện ĐÃ TÍNH của engine (loại + cung nguồn + hoá + cung đích; mức + mã lý do) — tất định, cùng lá số
// ra cùng mã, không phụ thuộc câu chữ KB. Số đếm chỉ để người biên tập XEM LẠI KB, không tự đổi luận giải.
// Dùng chung trình duyệt (thẻ) + máy chủ (/quan-tri/tang-truong) — không import gì phía máy chủ ở đây.

export type LoaiKiemChung = "phi_hoa" | "nhip_3_thang" | "doi_song" | "hai_nguoi";
export type KetQuaKiemChung = "dung" | "chua_dung";

/** Chuỗi ASCII thường, gạch dưới: "Quan Lộc" → "quan_loc", "Điền Trạch" → "dien_trach". */
export function maChu(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

/** Mã mẫu một đường bay nổi bật: `{loai}.{cung nguồn}.{hoá}.{cung đích | tu}` (vd `mau.quan_loc.ky.menh`).
 *  ≤ 40 ký tự với mọi tên cung (dài nhất: `loc_nhap.dien_trach.quyen.dien_trach` = 36). */
export function maPhiHoa(n: { loai: string; duong: { tu_cung: string; hoa: string; den_cung: string | null; tu_hoa: boolean } }): string {
  const den = n.duong.tu_hoa ? "tu" : maChu(n.duong.den_cung ?? "khong");
  return [maChu(n.loai), maChu(n.duong.tu_cung), maChu(n.duong.hoa), den].join(".");
}

/** Mã lý do nhịp — viết tắt cố định để mã đủ ngắn (giới hạn 40 ký tự của lib/do-luong). */
export const LY_DO_NGAN: Record<string, string> = {
  chong_ky: "ck", ky_xung_cung_chinh: "kx", khoa_giai: "kg", loc_nhap_cung_chinh: "ln", song_loc: "sl",
  ky_nhap_cung_chinh: "kn",   // NHIP-3 (2026-10-22): Kỵ tháng rơi thẳng vào Mệnh / Tài / Quan
};
export const TEN_LY_DO: Record<string, string> = {
  ck: "chồng Kỵ", kx: "Kỵ xung cung chính", kn: "Kỵ vào cung chính", kg: "Khoa giải", ln: "Lộc nhập cung chính", sl: "song Lộc",
};
const TEN_MUC: Record<string, string> = { thuan: "Thuận", binh: "Bình", can_than: "Cần thận trọng" };

/** Mã một tháng nhịp: `{mức}.{lý do viết tắt, xếp theo chữ cái, nối +}` hoặc `{mức}.-` khi không có lý do. */
export function maNhip(t: { muc: string; ly_do: { ma: string }[] }): string {
  const ly = [...new Set(t.ly_do.map((l) => LY_DO_NGAN[l.ma] ?? "x"))].sort();
  return `${maChu(t.muc)}.${ly.length ? ly.join("+") : "-"}`;
}

/** Ngôn ngữ của trang người bấm: bản Việt, bản Anh (kèm biến thể "en-us") và ba bản 繁體 · 简体 · 한국어. */
export const MA_NGON_NGU_PHIEU = /^(vi|en(-[a-z]{2})?|ko|zh-han[ts])$/;

/** LG-ĐS: mã hộp luận giải đời sống do engine dựng — `ds.{chương}.{…}` (vd `ds.su_nghiep.thien_co.sang.manh`),
 *  ≤ 60 ký tự, chữ thường/số/`_.+-`. Web không tự dựng mã này, chỉ chuyển nguyên văn. BT-ĐS: Bát tự dùng `ds.bt.{chương}.{…}`
 *  (cùng loại `doi_song`, đi qua ràng buộc của migration 0017 — không cần migration mới). */
export const MA_DOI_SONG = /^ds\.[a-z0-9_]+(\.[a-z0-9_+-]+)+$/;
/** HN-2N (migration 0021): mã hộp "Xem lá số 2 người" do engine dựng — `hn.{tiêu chí}.{loại}.{quan hệ}`
 *  (vd `hn.chi.tam_hop.nguoi_yeu`): chỉ tiêu chí · kiểu quan hệ giữa hai năm sinh · quan hệ người dùng chọn — không tên,
 *  ngày sinh, can chi. Danh mục chặt nằm ở SQL `kiem_chung_ma_hop_le` (test engine `tests/test_kiem_chung_ma.py`); ở đây
 *  chỉ chặn dạng. Phái = phiên bản luật chấm điểm (`diem.phien_ban`, vd `hai_nguoi_1`). */
export const MA_HAI_NGUOI = /^hn\.(menh|can|chi|cung_phi|tu_vi)\.[a-z_]{2,20}\.[a-z_]{2,20}$/;
export const PHAI_HAI_NGUOI = /^hai_nguoi_[0-9]{1,3}$/;
const TEN_TIEU_CHI_HN: Record<string, string> = {
  menh: "Bản mệnh năm sinh", can: "Cách nghĩ (can năm)", chi: "Con giáp", cung_phi: "Cung phi", tu_vi: "Lá số chạm nhau",
};
const TEN_QUAN_HE_HN: Record<string, string> = {
  nguoi_yeu: "người yêu", vo_chong: "vợ chồng", ban_be: "bạn bè", dong_nghiep: "đồng nghiệp", doi_tac: "đối tác",
  sep: "cấp trên", cha_me_con: "cha mẹ – con", gia_dinh: "gia đình",
};
/** Tên khối hiển thị ở /quan-tri theo loại phiếu. */
export const TEN_LOAI_KIEM_CHUNG: Record<string, string> = {
  phi_hoa: "Đường bay", nhip_3_thang: "3 tháng tới", doi_song: "Luận giải đời sống", hai_nguoi: "Xem lá số 2 người",
};
/** Phái ghi kèm phiếu kiểm chứng theo mô-đun của báo cáo đời sống. */
export const PHAI_DOI_SONG: Record<string, string> = { tuvi: "nam_phai_viet", battu: "tu_binh", phongthuy: "bat_trach_huyen_khong", thanso: "pitago", nhantuong: "nhan_tuong_tong_hop", chan_dung: "tuvi_battu_nhantuong", tarot: "tarot_tong_hop", tam_tai: "tam_tai" };
/** HỌC-ĐS: chương của báo cáo "Nhà của bạn" (ds.phongthuy.*). */
export const TEN_CHUONG_PT: Record<string, string> = {
  ban_hop_huong: "Bạn hợp hướng nào", ngoi_nha_voi_ban: "Ngôi nhà này với bạn", tung_phong: "Từng phòng",
  nam_nay: "Năm nay & 3 tháng tới", viec_nen_lam: "Việc nên làm",
};
/** Mảng của một mã kiểm chứng (để /quan-tri/hoc gom theo mảng): ds.bt → battu, ds.phongthuy / ds.kinhdich / ds.thanso, còn lại Tử vi. */
export function mangCuaMa(loai: string, mau: string): string {
  if (loai !== "doi_song") return "tuvi";
  const m = mau.split(".")[1] ?? "";
  if (m === "bt") return "battu";
  return ["phongthuy", "kinhdich", "thanso", "nhantuong", "chan_dung", "tarot", "giao_thoa", "tgt", "tam_tai", "chiem_tinh"].includes(m) ? m : "tuvi";
}
export const TEN_MANG: Record<string, string> = { tuvi: "Tử vi", battu: "Bát tự", phongthuy: "Phong thuỷ", kinhdich: "Kinh Dịch", thanso: "Thần số", nhantuong: "Nhân tướng", chan_dung: "Chân dung tổng hợp", tarot: "Tarot", giao_thoa: "Điểm giao thoa (HTT-1)", tgt: "Thời gian tới", tam_tai: "Cố vấn Tam Tài", chiem_tinh: "Chiêm tinh" };
export const TEN_CHUONG_BT: Record<string, string> = {
  tong_quan: "Con người bạn", ngu_hanh: "Năng lượng (ngũ hành)", cuoc_doi: "Các giai đoạn cuộc đời", su_nghiep: "Công việc",
  tien_bac: "Tiền bạc", tinh_cam: "Tình yêu & hôn nhân", gia_dinh: "Gia đình", hoc_tap: "Học & nghĩ",
  suc_khoe: "Sức khoẻ", quan_he: "Bạn bè & bên ngoài", an_nhan: "Nghỉ ngơi & hưởng thụ (từ 60 tuổi)", nam_nay: "Năm nay & tháng tới", van_han: "Mười năm tới & điều nên tránh (vận hạn)",
  loi_khuyen: "Lời khuyên",
};
export const TEN_CHUONG_DS: Record<string, string> = {
  tong_quan: "Con người bạn", cuoc_doi: "Các giai đoạn cuộc đời", su_nghiep: "Công việc", tien_bac: "Tiền bạc",
  tinh_cam: "Tình yêu & hôn nhân", gia_dinh: "Gia đình", suc_khoe: "Sức khoẻ", quan_he: "Bạn bè & bên ngoài",
  nha_cua: "Nhà cửa", an_nhan: "Nghỉ ngơi & hưởng thụ (từ 60 tuổi)", duong_bay: "Đường bay tứ hoá", nam_nay: "Năm nay & 3 tháng tới", van_han: "Mười năm tới & điều nên tránh (vận hạn)",
  loi_khuyen: "Lời khuyên",
  cot_loi: "Điều quan trọng nhất",
  hai: "Xem lá số 2 người · cách đọc thêm",
  tro_luc: "Trợ lực cung (cặp sao đôi, sao lưu ghép mảnh)",
};
const TEN_PHAN_DS: Record<string, string> = {
  sang: "sáng", ham: "hãm", manh: "điểm mạnh", de_vap: "dễ vấp", loi_khuyen: "lời khuyên", luu_y: "lưu ý",
  diem_manh: "điểm mạnh", thoi_diem: "thời điểm", thuan: "thuận lợi", can_bang: "cân bằng", can_chu_dong: "cần lưu ý",
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ky: "Kỵ", cat: "cát tinh", sat: "sát tinh", dao_hoa: "đào hoa",
  // BT-ĐS (ds.bt.*)
  vap: "dễ vấp", khuyen: "lời khuyên", nc: "nhật chủ", noi_bat: "thập thần nổi nhất", cach: "cách cục", ts: "thần sát",
  yeu: "thân yếu", cach1: "cách 1 (cân sức)", cach2: "cách 2 (tháng sinh)", hai_cach: "hai cách trùng", thua: "thừa",
  thieu: "thiếu", van: "đại vận", nam: "năm nay", hien_tai: "đang đi", tiep: "kế tiếp", phoi: "cung phối ngẫu",
  // VH-1 (ds.van_han.* / ds.bt.van_han.*)
  ky_nhap: "Kỵ năm nhập", ky_chieu: "Kỵ năm chiếu", loc_nhap: "Lộc năm nhập", song_loc: "song Lộc", tre: "tuổi trẻ",
  lon: "từ 35 tuổi", nho: "dưới 16 tuổi", can: "năm cần lưu ý", giu_nhip: "năm nên giữ nhịp", don_suc: "năm đáng dồn sức",
  thang: "12 tháng tới", cham: "có tháng nên chậm",
  // TV-YBS đợt 4 (ds.hai.<ý>.<ai>.<quan hệ>)
  ban: "lá của bạn", kia: "lá người ấy", nguoi_yeu: "người yêu", vo_chong: "vợ chồng",
  kck: "Kỵ chuyển Kỵ", lck: "Lộc chuyển Kỵ",
};

/** Nhãn đọc được cho người biên tập ở /quan-tri (giải mã ngược, không cần engine). */
export function nhanMau(loai: string, mau: string): string {
  const p = mau.split(".");
  if (loai === "hai_nguoi") {
    const [, tc, kieu, qh] = p;
    return ["2 người", TEN_TIEU_CHI_HN[tc ?? ""] ?? tc, (kieu ?? "").replace(/_/g, " "), TEN_QUAN_HE_HN[qh ?? ""] ?? qh].join(" · ");
  }
  if (loai === "doi_song" && p[1] === "giao_thoa") {
    // HTT-1: ds.giao_thoa.<mảng|môn>.<mon|mang|lech>.<mức>.<n>
    const [, , a, kieu, muc, n] = p;
    const TEN_GT: Record<string, string> = { mon: "nhiều môn cùng nói", mang: "nhiều mảng cùng mức", lech: "chỗ chưa khớp", hon_hop: "mỗi cách một mặt", khong_ro: "chưa rõ mức" };
    return ["Điểm giao thoa", (a ?? "").replace(/_/g, " "), TEN_GT[kieu ?? ""] ?? kieu, ...(muc ? [TEN_PHAN_DS[muc] ?? TEN_GT[muc] ?? muc] : []), ...(n ? [`${n} ${kieu === "mon" ? "môn" : "mảng"}`] : [])].join(" · ");
  }
  if (loai === "doi_song" && p[1] === "thanso") {
    const [, , ...con] = p;
    return ["Thần số", ...con.map((x) => TEN_PHAN_DS[x] ?? x.replace(/_/g, " "))].join(" · ");
  }
  if (loai === "doi_song" && p[1] === "bt") {
    const [, , chuong, ...con] = p;
    return ["Bát tự", TEN_CHUONG_BT[chuong ?? ""] ?? chuong, ...con.map((x) => TEN_PHAN_DS[x] ?? x.replace(/_/g, " "))].join(" · ");
  }
  if (loai === "doi_song" && p[1] === "phongthuy") {
    const [, , chuong, ...con] = p;
    return ["Phong thuỷ", TEN_CHUONG_PT[chuong ?? ""] ?? chuong, ...con.map((x) => TEN_PHAN_DS[x] ?? x.replace(/_/g, " "))].join(" · ");
  }
  if (loai === "doi_song" && p[1] === "kinhdich") {
    const [, , chuDe, ...con] = p;
    return ["Kinh Dịch", (chuDe ?? "").replace(/_/g, " "), ...con.map((x) => TEN_PHAN_DS[x] ?? (x.startsWith("q") ? `quẻ ${x.slice(1)}` : x.replace(/_/g, " ")))].join(" · ");
  }
  if (loai === "doi_song") {
    const [, chuong, ...con] = p;
    return [TEN_CHUONG_DS[chuong ?? ""] ?? chuong, ...con.map((x) => TEN_PHAN_DS[x] ?? x.replace(/_/g, " "))].join(" · ");
  }
  if (loai === "nhip_3_thang") {
    const ly = p[1] && p[1] !== "-" ? p[1].split("+").map((x) => TEN_LY_DO[x] ?? x).join(", ") : "không có lý do riêng";
    return `${TEN_MUC[p[0] ?? ""] ?? p[0]} · ${ly}`;
  }
  const [loaiNb, tu, hoa, den] = p;
  const nguon = loaiNb === "mau" ? "mẫu KB" : loaiNb === "ky_xung" ? "Kỵ xung" : loaiNb === "loc_nhap" ? "Lộc nhập" : loaiNb === "tu_hoa" ? "tự hoá" : loaiNb;
  return `${nguon}: ${tu} → hoá ${hoa} → ${den === "tu" ? "tự hoá" : den}`;
}

/** Ngưỡng đủ mẫu (đúng + chưa đúng) để hiện tỉ lệ một mã. */
export const MAU_KIEM_CHUNG = 30;

export interface DongKiemChung { loai: string; mau: string; dung: number; chua_dung: number }
export interface KetQuaBangKiemChung { du: (DongKiemChung & { tong: number; ti_le_dung: number; nhan: string })[]; chuaDu: number; tongPhieu: number }

export const TEN_PHAI_CACH_DOC: Record<string, string> = {
  sx: "Sách xưa (Toàn Thư)",
  tc: "Tổ hợp sao (Trung Châu)",
  pt: "Đường bay (Phi tinh Lương)",
  cs: "Cân sức (Trích Thiên Tuỷ)",
  ts: "Theo tháng sinh (Tử Bình Chân Thuyên)",
  tm: "Theo mùa sinh (Cùng Thông Bảo Giám)",
};

/** Mã kiểm chứng khối "Các cách đọc" (`ds.<chương>.cd.<sx|tc|pt>.*` hoặc `ds.bt.ngu_hanh.cd.<cs|ts|tm>.*`) → mã phái ngắn. */
export function phaiCuaMaCachDoc(mau: string): string | null {
  const m = mau.match(/\.cd\.(sx|tc|pt|cs|ts|tm)\./);
  return m ? m[1]! : null;
}

export interface DongTheoPhaiCachDoc { ma: string; ten: string; dung: number; chua_dung: number; tong: number; ti_le_dung: number }

/** Gom tỉ lệ "Đúng với mình" theo từng trường phái của khối Các cách đọc (để chọn phái đứng đầu bằng số thật). */
export function tinhTheoPhaiCachDoc(ds: DongKiemChung[]): DongTheoPhaiCachDoc[] {
  const gop: Record<string, { dung: number; chua_dung: number }> = {};
  for (const d of ds) {
    if (d.loai !== "doi_song") continue;
    const p = phaiCuaMaCachDoc(d.mau);
    if (!p) continue;
    const o = (gop[p] ??= { dung: 0, chua_dung: 0 });
    o.dung += d.dung;
    o.chua_dung += d.chua_dung;
  }
  return Object.entries(gop)
    .map(([ma, v]) => {
      const tong = v.dung + v.chua_dung;
      return { ma, ten: TEN_PHAI_CACH_DOC[ma] ?? ma, dung: v.dung, chua_dung: v.chua_dung, tong, ti_le_dung: tong ? v.dung / tong : 0 };
    })
    .sort((a, b) => b.ti_le_dung - a.ti_le_dung || b.tong - a.tong);
}

/** Lọc + xếp: chỉ mã đủ mẫu mới có tỉ lệ; xếp tỉ lệ "đúng" thấp lên đầu (KB cần xem lại trước). */
export function tinhKiemChung(ds: DongKiemChung[], nguong = MAU_KIEM_CHUNG): KetQuaBangKiemChung {
  const du = ds.map((d) => ({ ...d, tong: d.dung + d.chua_dung }))
    .filter((d) => d.tong >= nguong)
    .map((d) => ({ ...d, ti_le_dung: d.dung / d.tong, nhan: nhanMau(d.loai, d.mau) }))
    .sort((a, b) => a.ti_le_dung - b.ti_le_dung || b.tong - a.tong);
  return { du, chuaDu: ds.filter((d) => d.dung + d.chua_dung < nguong).length, tongPhieu: ds.reduce((s, d) => s + d.dung + d.chua_dung, 0) };
}

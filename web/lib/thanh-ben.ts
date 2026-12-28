// UI-V2 — thanh bên trái (máy tính): bố cục THEO VIỆC người dùng định làm, khác menu đầu trang (chủ dự án duyệt
// 2026-12-08: "Hằng ngày · Các bộ môn · Quyết định & Hợp đôi").
//
// Cách anh tự chỉnh (không cần migration):
// • CHỮ từng mục và tên nhóm: CMS → Giao diện website → "Chữ dùng chung" → nhóm "Thanh bên trái" (khoá `tb.*`, sinh từ bảng
//   này). Gõ đúng một dấu gạch "-" vào ô tên một mục = ẩn mục đó. Tên nhóm có thể dùng {n} = số mục đang hiện của nhóm.
// • THỨ TỰ, thêm / bớt mục, đổi đường dẫn, biểu tượng, nhãn "Mới": sửa mảng THANH_BEN dưới đây (một PR nhỏ).
//   `moi_den: "YYYY-MM-DD"` → nhãn "Mới" tự hiện tới hết ngày đó (giờ Việt Nam), không bao giờ quên gỡ.
// Thanh bên chỉ dựng ở trình duyệt khi màn hình ≥ 1024px → không thêm link vào HTML máy chủ (không ảnh hưởng SEO).
export type TenIcon =
  | "mat_troi" | "lich" | "lich_nam" | "nha" | "quy_dao" | "lop" | "so" | "la_ban" | "lua" | "lap_lanh" | "sao"
  | "mat" | "tay" | "bai" | "can" | "cap" | "tim" | "nguoi" | "chan_dung";

export interface MucBen {
  ma: string;           // mã cố định (khoá CMS `tb.<ma>`, đo lường) — không đổi khi đổi chữ
  duong: string;
  ten: string;
  en: string;
  icon: TenIcon;
  moi_den?: string;     // YYYY-MM-DD
}
export interface NhomBen { ma: string; ten: string; en: string; muc: MucBen[] }

export const THANH_BEN: NhomBen[] = [
  {
    ma: "hang_ngay", ten: "Hằng ngày", en: "Daily",
    muc: [
      { ma: "hom_nay", duong: "/hom-nay", ten: "Hôm nay của bạn", en: "Your day", icon: "mat_troi" },
      { ma: "ngay_tot", duong: "/xem-ngay-tot", ten: "Xem ngày tốt", en: "Auspicious days", icon: "lich" },
      { ma: "thoi_gian", duong: "/thoi-gian-toi", ten: "Thời gian tới", en: "The year ahead", icon: "lich_nam" },
      { ma: "nha_toi", duong: "/gia-dinh", ten: "Nhà Tôi", en: "My family", icon: "nha" },
    ],
  },
  {
    ma: "bo_mon", ten: "{n} bộ môn Huyền học", en: "{n} systems",
    muc: [
      { ma: "tu_vi", duong: "/tu-vi", ten: "Tử vi Đẩu số", en: "Zi Wei Dou Shu", icon: "quy_dao" },
      { ma: "bat_tu", duong: "/bat-tu", ten: "Bát tự Tứ trụ", en: "BaZi", icon: "lop" },
      { ma: "than_so", duong: "/than-so", ten: "Thần số học", en: "Numerology", icon: "so" },
      { ma: "phong_thuy", duong: "/phong-thuy", ten: "Phong thuỷ · La kinh", en: "Feng Shui", icon: "la_ban" },
      { ma: "kinh_dich", duong: "/kinh-dich", ten: "Kinh Dịch", en: "I Ching", icon: "lua" },
      { ma: "ky_mon", duong: "/ky-mon", ten: "Kỳ Môn Độn Giáp", en: "Qi Men Dun Jia", icon: "lap_lanh" },
      { ma: "chiem_tinh", duong: "/chiem-tinh", ten: "Chiêm tinh", en: "Astrology", icon: "sao" },
      { ma: "nhan_tuong", duong: "/nhan-tuong", ten: "Nhân tướng · Chỉ tay", en: "Face reading", icon: "mat" },
      { ma: "tarot", duong: "/tarot", ten: "Xem Tarot", en: "Tarot", icon: "bai" },
    ],
  },
  {
    ma: "quyet_dinh", ten: "Quyết định & Hợp đôi", en: "Decisions & bonds",
    muc: [
      { ma: "co_van", duong: "/co-van", ten: "Hỏi quyết định", en: "Ask a decision", icon: "can" },
      { ma: "co_van_kd", duong: "/co-van-kinh-doanh", ten: "Cố vấn kinh doanh", en: "Business advisor", icon: "cap" },
      { ma: "hop_doi", duong: "/hop-doi", ten: "Xem hợp đôi", en: "Compatibility", icon: "tim" },
      { ma: "nhan_su", duong: "/quan-ly-nhan-su", ten: "Quản lý nhân sự", en: "Team map", icon: "nguoi" },
      { ma: "chan_dung", duong: "/chan-dung", ten: "Chân dung tổng hợp", en: "Full portrait", icon: "chan_dung" },
    ],
  },
];

/** Gõ "-" vào ô tên ở CMS = ẩn mục. */
export const AN = "-";

/** Mục đang mở: trùng đường dẫn hoặc trang con của nó (vd /tu-vi/sao-o-cung/... → Tử vi). */
export function dangMo(path: string, duong: string): boolean {
  return path === duong || path.startsWith(duong + "/");
}

/** Mục nào (theo mã) đang mở — mục có đường dẫn dài nhất thắng (/co-van-kinh-doanh không bị /co-van nuốt). */
export function maDangMo(path: string, ds: NhomBen[] = THANH_BEN): string | null {
  let tot: MucBen | null = null;
  for (const n of ds) for (const m of n.muc) if (dangMo(path, m.duong) && (!tot || m.duong.length > tot.duong.length)) tot = m;
  return tot?.ma ?? null;
}

/** Nhãn "Mới" còn hiện hôm nay không (hôm nay = YYYY-MM-DD theo giờ Việt Nam do nơi gọi truyền vào). */
export function conMoi(m: Pick<MucBen, "moi_den">, homNay: string): boolean {
  return Boolean(m.moi_den && /^\d{4}-\d{2}-\d{2}$/.test(m.moi_den) && homNay <= m.moi_den);
}

export const KHOA_GAN_DAY = "hbt.thanh_ben.gan_day";
export const KHOA_DONG = "hbt.thanh_ben.dong";
export const SO_GAN_DAY = 3;

/** "Vừa xem": mã mục mới nhất đứng đầu, không trùng, tối đa SO_GAN_DAY. Mã lạ (mục đã bỏ khỏi bảng) bị lọc. */
export function ghiGanDay(cu: unknown, ma: string, ds: NhomBen[] = THANH_BEN): string[] {
  const co = new Set(ds.flatMap((n) => n.muc.map((m) => m.ma)));
  const ds0 = Array.isArray(cu) ? cu.filter((x): x is string => typeof x === "string" && co.has(x)) : [];
  if (!co.has(ma)) return ds0.slice(0, SO_GAN_DAY);
  return [ma, ...ds0.filter((x) => x !== ma)].slice(0, SO_GAN_DAY);
}

/** Giờ Việt Nam → "YYYY-MM-DD". */
export function homNayVn(d: Date = new Date()): string {
  return new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

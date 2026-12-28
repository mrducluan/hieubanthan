// CHANG-5b (thay script `tong_hop_vong_tu_hoc.py` của PR #383): từ MÃ hộp kiểm chứng suy ra tệp KB nên mở để sửa.
// Mảng của mã do nơi gọi tính bằng `mangCuaMa` (lib/kiem-chung — một nguồn với trang học); tệp này chỉ tra bảng (hàm thuần,
// không import gì để chạy được bằng node --test). Chỉ là chỗ mở gợi ý — người duyệt vẫn đọc và sửa qua PR.

const KB_THEO_MANG: Readonly<Record<string, string>> = {
  tuvi: "tuvi_doi_song_kb.json",
  battu: "battu_doi_song_kb.json",
  phongthuy: "phongthuy_doi_song.json",
  kinhdich: "kinhdich_doi_song.json",
  thanso: "thanso_ban_do.json",
  nhantuong: "nhan_tuong_kb.json",
  chan_dung: "chan_dung_net_kb.json",
  tarot: "tarot_kb.json",
  giao_thoa: "giao_thoa_kb.json",
  tgt: "thoi_gian_lop_kb.json",
  tam_tai: "co_van_tam_tai_kb.json",
};
const KB_THEO_LOAI: Readonly<Record<string, string>> = {
  phi_hoa: "tuvi_phi_hoa_kb.json",
  nhip_3_thang: "tuvi_phi_hoa_kb.json",
  hai_nguoi: "tuvi_hai_nguoi_kb.json",
};

/** Tệp KB gợi ý cho một mã (`mang` = `mangCuaMa(loai, mau)`); không suy được thì `null` (không đoán). */
export function tepKbCuaMa(loai: string, mau: string, mang: string): string | null {
  if (loai !== "doi_song") return KB_THEO_LOAI[loai] ?? null;
  if (!mau.startsWith("ds.")) return null;
  if (mau.startsWith("ds.tro_luc.")) return "tuvi_tro_luc_kb.json";   // TL-2: trợ lực cung Tử vi
  if (mau.startsWith("ds.chiem_tinh.nha.")) return "chiem_tinh_hanh_tinh_nha_kb.json";          // CT-NB đợt 4
  if (mau.startsWith("ds.chiem_tinh.noi_bat.goc_sat.")) return "chiem_tinh_cap_goc_kb.json";
  if (mau.startsWith("ds.chiem_tinh.")) return "chiem_tinh_noi_bat_kb.json";
  return KB_THEO_MANG[mang] ?? null;
}

export const duongSuaKb = (tep: string) => `/quan-tri/tri-thuc/${tep.replace(/\.json$/, "")}`;

export interface DongBaoCao { mau: string; loai: string; mang: string; tong: number; ti_le_dung: number | null; ly_do: string }

/** Báo cáo tuần dạng Markdown từ các dòng ĐÃ có trên trang (chỉ mã + con số, không chữ người dùng). */
export function baoCaoTuanMd(dong: DongBaoCao[], ngay: string): string {
  const ra = [`# Hộp cần xem lại — ${ngay}`, "", "Chỉ mã hộp và số phiếu gộp (ngưỡng theo luật đang chạy ở /quan-tri/hoc). Sửa KB qua Kho tri thức → PR.", ""];
  if (!dong.length) return [...ra, "Tuần này chưa có hộp nào chạm ngưỡng.", ""].join("\n");
  for (const d of dong) {
    const tep = tepKbCuaMa(d.loai, d.mau, d.mang);
    const tl = d.ti_le_dung == null ? "—" : `${Math.round(d.ti_le_dung * 100)}%`;
    ra.push(`- \`${d.mau}\` — ${d.ly_do} · ${d.tong} phiếu · ${tl} đúng${tep ? ` · sửa ở \`${duongSuaKb(tep)}\`` : ""}`);
  }
  return [...ra, ""].join("\n");
}

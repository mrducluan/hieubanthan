// Ký hiệu 12 cung hoàng đạo vẽ bằng nét SVG (khung 20×20). Không dùng ký tự ♈…♓: nhiều máy hiện chúng thành
// emoji ô tím (Emoji_Presentation), lệch màu và lệch cỡ. Nét tự vẽ giản lược, tô theo màu nguyên tố của cung.

export const DUONG_CUNG: Record<string, string> = {
  bach_duong: "M3.5 8.5C3.5 3.5 9.5 3 10 9.5M16.5 8.5C16.5 3.5 10.5 3 10 9.5V17",
  kim_nguu: "M3.5 3.5C5 8 15 8 16.5 3.5M14.5 12.5a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0",
  song_tu: "M4 3.5C8 5.3 12 5.3 16 3.5M4 16.5C8 14.7 12 14.7 16 16.5M7.6 4.6V15.4M12.4 4.6V15.4",
  cu_giai: "M3.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M6 5.5C10 3 15 4 17 7.5M11.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M14 14.5C10 17 5 16 3 12.5",
  su_tu: "M3.5 12.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0M8.8 11.2C6.8 6 10 2.5 13 4.4C16 6.3 12 11 13 14.5C13.6 16.6 15.6 17 17 15.6",
  xu_nu: "M3 5.5V15M3 7.5C3 4.5 6.8 4.5 6.8 7.5V15M6.8 7.5C6.8 4.5 10.6 4.5 10.6 7.5V14C10.6 16.8 14.8 16.6 14.8 13.2C14.8 10.6 12 10.8 10.6 12.8M10.6 14L16.5 17.5",
  thien_binh: "M3 16H17M3 12.5H7C5.5 6.5 14.5 6.5 13 12.5H17",
  bo_cap: "M3 5.5V15M3 7.5C3 4.5 6.8 4.5 6.8 7.5V15M6.8 7.5C6.8 4.5 10.6 4.5 10.6 7.5V14C10.6 16 12.6 16.6 15.4 15.6M13.6 13.6L15.6 15.6L13.4 17",
  nhan_ma: "M4 16L16 4M10.5 4H16V9.5M6.2 9.2L10.8 13.8",
  ma_ket: "M3 5L6 15L9 5.5C10 3.6 12.2 4.2 12.2 7.6V14C12.2 16.8 16.8 16.8 16.8 13.6C16.8 10.6 13.4 10.6 12.2 13",
  bao_binh: "M3 8.2L6 5.8L9 8.2L12 5.8L15 8.2L17 6.6M3 14.2L6 11.8L9 14.2L12 11.8L15 14.2L17 12.6",
  song_ngu: "M5.5 3C9.5 7 9.5 13 5.5 17M14.5 3C10.5 7 10.5 13 14.5 17M4 10H16",
};

export const NGUYEN_TO_CUNG: Record<string, "lua" | "dat" | "khi" | "nuoc"> = {
  bach_duong: "lua", su_tu: "lua", nhan_ma: "lua",
  kim_nguu: "dat", xu_nu: "dat", ma_ket: "dat",
  song_tu: "khi", thien_binh: "khi", bao_binh: "khi",
  cu_giai: "nuoc", bo_cap: "nuoc", song_ngu: "nuoc",
};

/** Màu nguyên tố (token chủ đề, không đỏ): Lửa vàng · Đất nâu trung tính · Khí lam iris · Nước ngọc. */
export const MAU_NGUYEN_TO: Record<"lua" | "dat" | "khi" | "nuoc", string> = {
  lua: "rgb(var(--gold))",
  dat: "rgb(var(--fg-muted))",
  khi: "rgb(var(--moon))",
  nuoc: "rgb(var(--jade))",
};

export function KyHieuCung({ ma, x, y, co = 20, mau }: { ma: string; x: number; y: number; co?: number; mau: string }) {
  const d = DUONG_CUNG[ma];
  if (!d) return null;
  const k = co / 20;
  return (
    <path
      d={d}
      transform={`translate(${x - co / 2} ${y - co / 2}) scale(${k})`}
      fill="none"
      stroke={mau}
      strokeWidth={1.7 / k}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    />
  );
}

/** Ký tự hành tinh ép dạng chữ (VS-15) để không thành emoji (♀ ♂ có dạng emoji trên nhiều máy). */
export const kyChu = (ky: string) => (/^[☀-⛿]$/.test(ky) ? `${ky}︎` : ky);

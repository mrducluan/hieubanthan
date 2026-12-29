// Múi giờ ở form nơi sinh: web chỉ hiển thị và gửi lại MÃ (nơi hoặc vùng IANA); múi giờ chuẩn / giờ mùa hè do engine suy từ tzdata.

export interface KetQuaMuiGio { zone: string; utc_chuan: number; gio_mua_he: boolean; lech: number; lam_tron: boolean; gio_mo_ho: boolean }

/** Mã vùng IANA của trình duyệt (để chọn sẵn "Khác: múi giờ" khi thành phố không có trong danh sách). */
export function vungMay(): string | null {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null; } catch { return null; }
}

/** Mọi mã vùng IANA trình duyệt biết (fallback cho thành phố không có trong danh sách); trình duyệt cũ → []. */
export function cacVungIana(): string[] {
  try {
    const f = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    return f ? f.call(Intl, "timeZone").filter((z) => z.includes("/")) : [];
  } catch { return []; }
}

/** "UTC−8" / "UTC+5:30" từ số giờ lệch. */
export function nhanUtc(gio: number): string {
  const dau = gio < 0 ? "−" : "+";
  const a = Math.abs(gio), h = Math.floor(a), m = Math.round((a - h) * 60);
  return `UTC${dau}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

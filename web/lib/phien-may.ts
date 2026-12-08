// PERF-2: biết trình duyệt CÓ phiên Supabase hay không mà KHÔNG nạp supabase-js (68 KB) — chỉ đọc cookie / khoá
// `sb-*-auth-token`. Khách chưa từng đăng nhập → false → nơi gọi không tải thư viện, không gọi máy chủ Supabase.
// Dùng chung cho ThuongVe và thanh bên trái (UI-V2). Hàm thuần nhận chuỗi để test được không cần trình duyệt.
export function coPhienTrongChuoi(cookie: string, khoaLuu: readonly string[]): boolean {
  return /(?:^|;\s*)sb-[^=]*-auth-token/.test(cookie) || khoaLuu.some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
}

/** Có phiên đăng nhập trên máy này không. Storage bị chặn → coi như CÓ (để người đã đăng nhập không mất ví / thưởng). */
export function coPhienDangNhap(): boolean {
  if (typeof document === "undefined") return false;
  try {
    return coPhienTrongChuoi(document.cookie, Object.keys(localStorage));
  } catch {
    return true;
  }
}

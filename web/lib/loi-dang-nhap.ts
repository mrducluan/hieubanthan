// DN-6 — phân loại lỗi đăng nhập OAuth (Facebook / Google qua Supabase) thành MÃ ngắn cố định để trang đăng nhập nói đúng
// lý do và chủ dự án / hỗ trợ biết lỗi ở bước nào. Trước đây /auth/callback bỏ hết `error_description` Supabase gửi về nên
// mọi lỗi đều thành "Đăng nhập chưa thành công" — không chẩn đoán được. Hàm thuần, không giữ chữ gốc (có thể chứa email).

export type MaLoiDangNhap = "tu_choi" | "thieu_email" | "mat_cookie" | "nha_cung_cap" | "doi_ma" | "thieu_ma";

/** Supabase chuyển lỗi của nhà cung cấp về redirect_to dạng `?error=…&error_code=…&error_description=…`. */
export function maLoiNhaCungCap(error: string | null, errorCode: string | null, moTa: string | null): MaLoiDangNhap {
  const m = `${errorCode ?? ""} ${moTa ?? ""}`.toLowerCase();
  if (error === "access_denied" || /user_denied|permissions error|cancel/.test(m)) return "tu_choi";
  if (/email/.test(m)) return "thieu_email";      // "Error getting user email from external provider"
  return "nha_cung_cap";
}

/** Lỗi khi đổi `code` lấy phiên ở máy chủ web (PKCE). Mất code_verifier = trang quay về mở ở trình duyệt khác. */
export function maLoiDoiMa(code: string | undefined, message: string | undefined): MaLoiDangNhap {
  const m = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (/flow_state|code verifier|code_verifier|bad_code_verifier|auth session missing|both auth code and code verifier/.test(m)) return "mat_cookie";
  return "doi_ma";
}

const LOI: Record<MaLoiDangNhap, string> = {
  tu_choi: "Bạn chưa cho phép đăng nhập. Bấm lại nếu muốn thử tiếp.",
  thieu_email: "Tài khoản Facebook của bạn chưa có email (hoặc chưa cho phép chia sẻ email) nên chưa tạo được tài khoản. Hãy thêm email vào Facebook rồi thử lại, hoặc đăng nhập bằng Google.",
  mat_cookie: "Đăng nhập chưa xong vì trang quay về mở ở trình duyệt khác. Hãy mở hieuban.com bằng Chrome / Safari rồi bấm lại.",
  nha_cung_cap: "Đăng nhập chưa thành công, thử lại.",
  doi_ma: "Đăng nhập chưa thành công, thử lại.",
  thieu_ma: "Đăng nhập chưa thành công, thử lại.",
};

/** Lời cho người dùng từ mã `b` trên URL; mã lạ → lời chung. Lỗi không rõ kèm mã để báo hỗ trợ. */
export function loiDangNhap(b: string | null): string {
  const ma = (b ?? "") as MaLoiDangNhap;
  if (ma in LOI) {
    const loi = LOI[ma];
    return ma === "tu_choi" || ma === "thieu_email" || ma === "mat_cookie" ? loi : `${loi} (Mã: ${ma})`;
  }
  return "Đăng nhập chưa thành công, thử lại.";
}

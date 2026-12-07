import { test } from "node:test";
import assert from "node:assert/strict";
import { loiDangNhap, maLoiDoiMa, maLoiNhaCungCap } from "./loi-dang-nhap.ts";

// Mẫu lấy từ chính Supabase dự án (2026-12-07): /auth/v1/callback chuyển lỗi về redirect_to dạng query.
test("lỗi nhà cung cấp → mã đúng lý do", () => {
  assert.equal(maLoiNhaCungCap("access_denied", null, "Permissions error"), "tu_choi");
  assert.equal(maLoiNhaCungCap("server_error", "unexpected_failure", "Error getting user email from external provider"), "thieu_email");
  assert.equal(maLoiNhaCungCap("server_error", "unexpected_failure", "Unable to exchange external code: x"), "nha_cung_cap");
});

test("lỗi đổi mã PKCE → mất cookie khi quay về trình duyệt khác", () => {
  assert.equal(maLoiDoiMa("flow_state_not_found", "invalid flow state, no valid flow state found"), "mat_cookie");
  assert.equal(maLoiDoiMa(undefined, "invalid request: both auth code and code verifier should be non-empty"), "mat_cookie");
  assert.equal(maLoiDoiMa("bad_code_verifier", "code challenge does not match previously saved code verifier"), "mat_cookie");
  assert.equal(maLoiDoiMa("unexpected_failure", "boom"), "doi_ma");
});

test("lời cho người dùng: không lộ chữ gốc, mã lạ → lời chung", () => {
  assert.match(loiDangNhap("thieu_email"), /chưa có email/);
  assert.match(loiDangNhap("doi_ma"), /\(Mã: doi_ma\)/);
  assert.equal(loiDangNhap("<script>"), "Đăng nhập chưa thành công, thử lại.");
  assert.equal(loiDangNhap(null), "Đăng nhập chưa thành công, thử lại.");
});

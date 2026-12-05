-- 0044: khóa quyền gọi trực tiếp hàm nội bộ `sao_ngay_vn()` từ `public`, `anon`, `authenticated`
-- (đồng bộ chuẩn bảo mật với `0028`–`0042`; `sao_so_du_cua` là SECURITY DEFINER vẫn gọi bình thường).
-- Rollback: 0044_sao_ngay_vn_quyen.down.sql

revoke all on function public.sao_ngay_vn() from public, anon, authenticated;

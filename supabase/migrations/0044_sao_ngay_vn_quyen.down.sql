-- Rollback 0044_sao_ngay_vn_quyen.sql: khôi phục quyền mặc định của `sao_ngay_vn()`.
grant execute on function public.sao_ngay_vn() to public;

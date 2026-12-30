-- BN-2 (0047) — gộp phiếu "Đúng với mình" theo NHÓM mã và đếm theo NGƯỜI, cho trọng tài của "bộ não tự cải tiến"
-- (docs/BO-NAO-TU-CAI-TIEN.md mục 3.3; engine luangiai/bo_nao.py).
--   * Vì sao: luật LG-ĐS cần ≥ 30 phiếu cho MỘT mã; phiếu rải trên hàng trăm mã nên không mã nào chạm ngưỡng. Hàm này
--     gộp mã theo tiền tố 2, 3, 4 đoạn và theo trọn mã (`ds.bt.van_han.ty_kien.x` → `ds.bt` · `ds.bt.van_han` ·
--     `ds.bt.van_han.ty_kien` · trọn mã) rồi đếm NGƯỜI: một người bấm nhiều hộp trong cùng nhóm chỉ tính một lần, và
--     được tính là "không đồng ý" khi số phiếu «chưa đúng» của họ trong nhóm ≥ số phiếu «đúng» (và có ít nhất một phiếu
--     «chưa đúng»).
--   * Trả về CHỈ con số tổng theo nhóm: loại phiếu, nhóm mã, độ sâu, số phiếu, số phiếu chưa đúng, số người, số người
--     không đồng ý. KHÔNG trả khoá người dùng. Nhóm dưới p_toi_thieu người (mặc định 3, sàn 3) không trả ra.
--   * CHỈ service role (web máy chủ đọc rồi gửi số vào engine — engine không chạm DB). Không bảng mới, không đổi bảng /
--     hàm nào đang có. Luật hạ hộp (≥ 100 phiếu & < 40 %) và con số công khai (≥ 30 phiếu) của LG-ĐS KHÔNG đổi.
--   * Chạy lại được. Chạy SAU 0034. Rollback: 0047_bn_phieu_theo_nhom.down.sql.

create or replace function bn_phieu_theo_nhom(p_toi_thieu integer default 3)
    returns table (loai text, nhom text, do_sau integer, phieu integer, phieu_cd integer, nguoi integer,
                   nguoi_khong_dong integer)
    language sql stable security definer set search_path = '' as $$
    with p as (
        select k.khoa, k.loai, k.mau, k.ket_qua, string_to_array(k.mau, '.') as doan
        from public.kiem_chung_phieu k
        where k.het_han > now()
    ), g as (
        -- tiền tố 2..4 đoạn (chỉ khi mã DÀI hơn tiền tố) + trọn mã
        select p.khoa, p.loai, p.ket_qua, d as do_sau, array_to_string(p.doan[1:d], '.') as nhom
        from p, generate_series(2, 4) d
        where array_length(p.doan, 1) > d
        union all
        select p.khoa, p.loai, p.ket_qua, array_length(p.doan, 1), p.mau from p
    ), n as (
        select g.loai, g.nhom, g.do_sau, g.khoa,
               count(*) as phieu, count(*) filter (where g.ket_qua = 'chua_dung') as cd
        from g group by g.loai, g.nhom, g.do_sau, g.khoa
    )
    select n.loai, n.nhom, n.do_sau, sum(n.phieu)::int, sum(n.cd)::int, count(*)::int,
           (count(*) filter (where n.cd > 0 and n.cd * 2 >= n.phieu))::int
    from n
    group by n.loai, n.nhom, n.do_sau
    having count(*) >= greatest(coalesce(p_toi_thieu, 3), 3)
    order by 7 desc, 6 desc, n.nhom
    limit 5000
$$;
revoke all on function bn_phieu_theo_nhom(integer) from public, anon, authenticated;
grant execute on function bn_phieu_theo_nhom(integer) to service_role;

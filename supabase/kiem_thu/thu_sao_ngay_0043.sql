-- 0043 SAO-NGAY: hạn lô Sao xét theo ngày giờ Việt Nam, không theo múi giờ phiên. Chạy cùng một ca dưới hai múi giờ phiên
-- UTC−12 và UTC+14: ở MỌI thời điểm ít nhất một trong hai có `current_date` khác ngày Việt Nam (UTC−12 trùng ngày VN chỉ
-- khi VN ≥ 19:00; UTC+14 trùng chỉ khi VN < 17:00) — bản 0025 dùng current_date luôn trượt ít nhất một ca.
\set ON_ERROR_STOP 1
create or replace function pg_temp.kt(p_ten text, p_co anyelement, p_can anyelement) returns text language plpgsql as $$
begin
    if p_co is distinct from p_can then raise exception 'SAI % — có %, cần %', p_ten, p_co, p_can; end if;
    return 'ok ' || p_ten;
end $$;

insert into auth.users (id, email) values ('d0000000-0000-0000-0000-0000000004a1', 'ngay-vn@x') on conflict do nothing;
delete from so_cai_sao where user_id = 'd0000000-0000-0000-0000-0000000004a1';
select pg_temp.kt('sao_ngay_vn = ngày giờ Việt Nam', sao_ngay_vn(), (now() at time zone 'Asia/Ho_Chi_Minh')::date);
select pg_temp.kt('thân hàm số dư không còn current_date',
    pg_get_functiondef('sao_so_du_cua(uuid)'::regprocedure) ~ 'current_date', false);

-- Lô A hết hạn HÔM QUA theo giờ VN (không tính), lô B hết hạn HÔM NAY theo giờ VN (còn tính).
insert into so_cai_sao (user_id, so_luong, loai, khoa, het_han, tao_luc) values
    ('d0000000-0000-0000-0000-0000000004a1', 15, 'dieu_chinh', 'ngay_vn:a', sao_ngay_vn() - 1, now() - interval '40 days'),
    ('d0000000-0000-0000-0000-0000000004a1', 7,  'dieu_chinh', 'ngay_vn:b', sao_ngay_vn(),     now() - interval '40 days');

set timezone = 'Etc/GMT+12';
select pg_temp.kt('UTC−12: chỉ lô còn hạn theo ngày VN', qt_so_du('d0000000-0000-0000-0000-0000000004a1'), 7);
set timezone = 'Etc/GMT-14';
select pg_temp.kt('UTC+14: chỉ lô còn hạn theo ngày VN', qt_so_du('d0000000-0000-0000-0000-0000000004a1'), 7);

-- Khoản tiêu ghi lúc 00:30 sáng nay giờ VN không được trừ vào lô đã hết hạn hôm qua: lô B (7) trừ 5 → còn 2.
insert into so_cai_sao (user_id, so_luong, loai, khoa, tao_luc) values
    ('d0000000-0000-0000-0000-0000000004a1', -5, 'dung', 'ngay_vn:tieu',
     (sao_ngay_vn()::timestamp + interval '30 minutes') at time zone 'Asia/Ho_Chi_Minh');
set timezone = 'Etc/GMT+12';
select pg_temp.kt('tiêu đầu ngày VN trừ vào lô còn hạn (UTC−12)', qt_so_du('d0000000-0000-0000-0000-0000000004a1'), 2);
set timezone = 'Etc/GMT-14';
select pg_temp.kt('tiêu đầu ngày VN trừ vào lô còn hạn (UTC+14)', qt_so_du('d0000000-0000-0000-0000-0000000004a1'), 2);
reset timezone;
delete from so_cai_sao where user_id = 'd0000000-0000-0000-0000-0000000004a1';

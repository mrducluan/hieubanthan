-- EN-ALL GĐ 9 (EN-1C) — Web Push theo ngôn ngữ: mỗi THIẾT BỊ nhớ ngôn ngữ giao diện lúc bật nhắc ('vi' | 'en', mặc định
-- 'vi') để cron sáng soạn thông báo đúng ngôn ngữ khi người dùng không mở trang.
--   * Chỉ MỘT cột mới: push_dang_ky.ngon_ngu. Không đổi push_tuy_chon, không đổi RLS, không thêm policy / quyền bảng:
--     ngôn ngữ chỉ ghi được qua dang_ky_push() (security definer) — gọi lại trên cùng thiết bị là đổi ngôn ngữ.
--   * dang_ky_push(endpoint, p256dh, auth, ngon_ngu default 'vi'): THÂN HÀM CHÉP TỪ BẢN MỚI NHẤT (0023, SEC-2) — giữ
--     mệnh đề chống chiếm đăng ký (chỉ chuyển chủ khi cùng tài khoản hoặc cùng cặp khoá trình duyệt). Lời gọi 3 tham số
--     cũ vẫn chạy (web cũ / lúc deploy lệch) và ghi 'vi'.
--   * Ngôn ngữ lạ → 'vi' (không ném lỗi: bật nhắc không được hỏng vì một mã ngôn ngữ).
--   * Chạy lại được. Chạy SAU 0043. Rollback: 0044_push_ngon_ngu.down.sql (trả hàm về đúng bản 0023).

alter table push_dang_ky add column if not exists ngon_ngu text not null default 'vi';
alter table push_dang_ky drop constraint if exists push_dang_ky_ngon_ngu_check;
alter table push_dang_ky add constraint push_dang_ky_ngon_ngu_check check (ngon_ngu in ('vi', 'en'));
comment on column push_dang_ky.ngon_ngu is 'Ngôn ngữ giao diện lúc bật Web Push trên thiết bị này (vi / en) — cron soạn thông báo theo cột này.';

-- Bỏ bản 3 tham số để lời gọi 3 tham số không mơ hồ (bản 4 tham số có mặc định nhận luôn lời gọi cũ).
drop function if exists dang_ky_push(text, text, text);
create or replace function dang_ky_push(p_endpoint text, p_p256dh text, p_auth text, p_ngon_ngu text default 'vi')
returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
        nn  text := case when p_ngon_ngu = 'en' then 'en' else 'vi' end;
begin
    if uid is null then raise exception 'push: can dang nhap' using errcode = 'insufficient_privilege'; end if;
    insert into public.push_dang_ky (user_id, endpoint, p256dh, auth, ngon_ngu, tao_luc)
    values (uid, p_endpoint, p_p256dh, p_auth, nn, clock_timestamp())
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        ngon_ngu = excluded.ngon_ngu, tao_luc = excluded.tao_luc, so_lan_loi = 0
        -- SEC-2 (0023): biết endpoint của người khác không chiếm được đăng ký.
        where public.push_dang_ky.user_id = excluded.user_id
           or (public.push_dang_ky.p256dh = excluded.p256dh and public.push_dang_ky.auth = excluded.auth);
    -- ≤ 5 thiết bị: bỏ đăng ký cũ nhất.
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;
revoke all on function dang_ky_push(text, text, text, text) from public, anon;
grant execute on function dang_ky_push(text, text, text, text) to authenticated;

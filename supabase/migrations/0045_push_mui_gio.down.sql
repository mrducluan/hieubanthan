-- Rollback cho 0045_push_mui_gio.sql: trả dang_ky_push về ĐÚNG bản 4 tham số của 0044 (giữ mệnh đề chống chiếm đăng ký của
-- 0023 — SEC-2), rồi bỏ cột utc.
drop function if exists dang_ky_push(text, text, text, text, numeric);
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
        where public.push_dang_ky.user_id = excluded.user_id
           or (public.push_dang_ky.p256dh = excluded.p256dh and public.push_dang_ky.auth = excluded.auth);
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;
revoke all on function dang_ky_push(text, text, text, text) from public, anon;
grant execute on function dang_ky_push(text, text, text, text) to authenticated;

alter table push_dang_ky drop constraint if exists push_dang_ky_utc_check;
alter table push_dang_ky drop column if exists utc;

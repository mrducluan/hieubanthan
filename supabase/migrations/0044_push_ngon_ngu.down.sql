-- Rollback cho 0044_push_ngon_ngu.sql: trả dang_ky_push về ĐÚNG bản 3 tham số của 0023 (SEC-2 — có mệnh đề chống chiếm
-- đăng ký), rồi bỏ cột ngon_ngu.
drop function if exists dang_ky_push(text, text, text, text);
create or replace function dang_ky_push(p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
    if uid is null then raise exception 'push: can dang nhap' using errcode = 'insufficient_privilege'; end if;
    insert into public.push_dang_ky (user_id, endpoint, p256dh, auth, tao_luc)
    values (uid, p_endpoint, p_p256dh, p_auth, clock_timestamp())
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        tao_luc = excluded.tao_luc, so_lan_loi = 0
        where public.push_dang_ky.user_id = excluded.user_id
           or (public.push_dang_ky.p256dh = excluded.p256dh and public.push_dang_ky.auth = excluded.auth);
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;
revoke all on function dang_ky_push(text, text, text) from public, anon;
grant execute on function dang_ky_push(text, text, text) to authenticated;

alter table push_dang_ky drop constraint if exists push_dang_ky_ngon_ngu_check;
alter table push_dang_ky drop column if exists ngon_ngu;

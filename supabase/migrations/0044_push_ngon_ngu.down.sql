-- Rollback cho 0044_push_ngon_ngu.sql: khôi phục dang_ky_push 3 tham số (0019) và bỏ cột ngon_ngu ở push_tuy_chon, push_dang_ky.

drop function if exists dang_ky_push(text, text, text, text);
create or replace function dang_ky_push(p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
    if uid is null then raise exception 'push: can dang nhap' using errcode = 'insufficient_privilege'; end if;
    insert into public.push_dang_ky (user_id, endpoint, p256dh, auth, tao_luc)
    values (uid, p_endpoint, p_p256dh, p_auth, clock_timestamp())
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        tao_luc = excluded.tao_luc, so_lan_loi = 0;
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;

revoke all on function dang_ky_push(text, text, text) from public, anon, authenticated;
grant execute on function dang_ky_push(text, text, text) to authenticated;

drop policy if exists "push_sua_cua_minh" on public.push_dang_ky;
revoke update (ngon_ngu) on public.push_dang_ky from authenticated;

alter table push_tuy_chon drop column if exists ngon_ngu;
alter table push_dang_ky drop column if exists ngon_ngu;

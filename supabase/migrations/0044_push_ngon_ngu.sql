-- EN-ALL Phase 9/10 (PROMPT-EN-TOAN-BO.md §3.3) — Web Push theo ngôn ngữ: thêm cột `ngon_ngu` ('vi' | 'en', mặc định 'vi')
-- vào `push_dang_ky` (thiết bị) và `push_tuy_chon` (tuỳ chọn tài khoản) để máy chủ cron tự soạn thông báo đúng ngôn ngữ
-- khi người dùng không mở trang.
--   * Idempotent: chạy lặp nhiều lần an toàn (`ADD COLUMN IF NOT EXISTS` + drop/add constraint).
--   * `dang_ky_push` nhận thêm tham số tuỳ chọn `p_ngon_ngu text default 'vi'` (gọi 3 tham số cũ vẫn chạy, mặc định 'vi';
--     ngôn ngữ ngoài ('vi', 'en') bị ràng buộc CHECK chặn).
--   * Không đổi RLS / quyền bảng hiện có. Chạy SAU 0020 (và 0043 theo thứ tự số).
-- Rollback: 0044_push_ngon_ngu.down.sql

alter table push_dang_ky add column if not exists ngon_ngu text not null default 'vi';
alter table push_dang_ky drop constraint if exists push_dang_ky_ngon_ngu_check;
alter table push_dang_ky add constraint push_dang_ky_ngon_ngu_check check (ngon_ngu in ('vi', 'en'));
comment on column push_dang_ky.ngon_ngu is 'Ngôn ngữ giao diện khi bật Web Push trên thiết bị này (vi / en).';

alter table push_tuy_chon add column if not exists ngon_ngu text not null default 'vi';
alter table push_tuy_chon drop constraint if exists push_tuy_chon_ngon_ngu_check;
alter table push_tuy_chon add constraint push_tuy_chon_ngon_ngu_check check (ngon_ngu in ('vi', 'en'));
comment on column push_tuy_chon.ngon_ngu is 'Ngôn ngữ ưa thích cho thông báo Web Push của tài khoản (vi / en).';

-- Bỏ bản 3 tham số để lời gọi 3 tham số không mơ hồ; giữ nguyên logic + RLS của 0019 và ghi thêm ngon_ngu.
drop function if exists dang_ky_push(text, text, text);
create or replace function dang_ky_push(
    p_endpoint text,
    p_p256dh text,
    p_auth text,
    p_ngon_ngu text default 'vi'
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
    if uid is null then raise exception 'push: can dang nhap' using errcode = 'insufficient_privilege'; end if;
    insert into public.push_dang_ky (user_id, endpoint, p256dh, auth, ngon_ngu, tao_luc)
    values (uid, p_endpoint, p_p256dh, p_auth, coalesce(p_ngon_ngu, 'vi'), clock_timestamp())
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        ngon_ngu = excluded.ngon_ngu, tao_luc = excluded.tao_luc, so_lan_loi = 0;
    -- ≤ 5 thiết bị: bỏ đăng ký cũ nhất.
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;

revoke all on function dang_ky_push(text, text, text, text) from public, anon, authenticated;
grant execute on function dang_ky_push(text, text, text, text) to authenticated;

-- Cho phép chủ sở hữu cập nhật riêng cột ngon_ngu trên push_dang_ky (đồng bộ ngôn ngữ thiết bị qua /api/push/dang-ky).
grant update (ngon_ngu) on public.push_dang_ky to authenticated;
drop policy if exists "push_sua_cua_minh" on public.push_dang_ky;
create policy "push_sua_cua_minh" on public.push_dang_ky
    for update to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

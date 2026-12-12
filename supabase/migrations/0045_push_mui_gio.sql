-- KM-TZ (0045) — Web Push theo múi giờ của thiết bị: mỗi THIẾT BỊ nhớ độ lệch so với UTC (giờ, bước 15 phút, −12…+14) lúc
-- bật nhắc, để cron soạn dòng "giờ thuận Kỳ Môn" theo đồng hồ nơi người dùng ở (trước luôn theo giờ Việt Nam).
--   * Chỉ MỘT cột mới: push_dang_ky.utc (numeric(4,2), null = chưa biết → giờ Việt Nam như cũ). Chỉ là một con số, không tên
--     múi giờ, không vị trí. Không đổi push_tuy_chon, không đổi RLS, không thêm policy / quyền bảng: cột chỉ ghi được qua
--     dang_ky_push() (security definer).
--   * dang_ky_push(endpoint, p256dh, auth, ngon_ngu default 'vi', utc default null): THÂN HÀM CHÉP TỪ 0044 (giữ mệnh đề chống
--     chiếm đăng ký của 0023 — SEC-2). Lời gọi 3 / 4 tham số cũ vẫn chạy (web cũ / lúc deploy lệch) và ghi utc = null.
--   * Độ lệch lạ (ngoài −12…+14 hoặc không chia hết 15 phút) → null (không ném lỗi: bật nhắc không được hỏng vì một con số).
--   * Chạy lại được. Chạy SAU 0044. Rollback: 0045_push_mui_gio.down.sql (trả hàm về đúng bản 0044).

alter table push_dang_ky add column if not exists utc numeric(4,2);
alter table push_dang_ky drop constraint if exists push_dang_ky_utc_check;
alter table push_dang_ky add constraint push_dang_ky_utc_check check (utc is null or (utc between -12 and 14 and utc * 4 = trunc(utc * 4)));
comment on column push_dang_ky.utc is 'Độ lệch múi giờ (giờ so với UTC) của thiết bị lúc bật nhắc — cron đọc giờ thuận Kỳ Môn theo đồng hồ này; null = giờ Việt Nam.';

-- Bỏ bản 4 tham số để lời gọi 3 / 4 tham số không mơ hồ (bản 5 tham số có mặc định nhận luôn lời gọi cũ).
drop function if exists dang_ky_push(text, text, text, text);
create or replace function dang_ky_push(p_endpoint text, p_p256dh text, p_auth text, p_ngon_ngu text default 'vi',
                                        p_utc numeric default null)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
        nn  text := case when p_ngon_ngu = 'en' then 'en' else 'vi' end;
        u   numeric(4,2) := case when p_utc between -12 and 14 and p_utc * 4 = trunc(p_utc * 4) then p_utc else null end;
begin
    if uid is null then raise exception 'push: can dang nhap' using errcode = 'insufficient_privilege'; end if;
    insert into public.push_dang_ky (user_id, endpoint, p256dh, auth, ngon_ngu, utc, tao_luc)
    values (uid, p_endpoint, p_p256dh, p_auth, nn, u, clock_timestamp())
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        ngon_ngu = excluded.ngon_ngu, utc = excluded.utc, tao_luc = excluded.tao_luc, so_lan_loi = 0
        -- SEC-2 (0023): biết endpoint của người khác không chiếm được đăng ký.
        where public.push_dang_ky.user_id = excluded.user_id
           or (public.push_dang_ky.p256dh = excluded.p256dh and public.push_dang_ky.auth = excluded.auth);
    -- ≤ 5 thiết bị: bỏ đăng ký cũ nhất.
    delete from public.push_dang_ky where id in (
        select id from public.push_dang_ky where user_id = uid order by tao_luc desc offset 5);
    return true;
end; $$;
revoke all on function dang_ky_push(text, text, text, text, numeric) from public, anon;
grant execute on function dang_ky_push(text, text, text, text, numeric) to authenticated;

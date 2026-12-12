-- KM-TZ (migration 0045): Web Push theo múi giờ thiết bị. Chạy SAU thu_push_0044.sql. Mọi bước là ASSERT (sai → raise → đỏ).
\set K '''BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4'''
\set S '''BTBZMqHH6r4Tts7J_aSIgg'''
\set S2 '''ZZZZMqHH6r4Tts7J_aSIgg'''
\set E '''https://fcm.googleapis.com/fcm/send/kmtz'''
delete from push_dang_ky where endpoint = :E;

-- 1) A bật nhắc ở UTC+5 → thiết bị ghi utc = 5 (cùng ngôn ngữ).
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
set role authenticated;
select dang_ky_push(:E, :K, :S, 'vi', 5) \gset a_
reset role;
do $$ begin
    if (select utc from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz') is distinct from 5.00
    then raise exception '0045: thiết bị ở UTC+5 phải ghi utc = 5'; end if;
end $$;

-- 2) SEC-2 còn nguyên: B biết endpoint của A, khoá khác → không chiếm được, utc của A không đổi.
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
set role authenticated;
select dang_ky_push(:E, :K, :S2, 'vi', -8) \gset b_
reset role;
do $$ declare r record; begin
    select user_id::text u, utc into r from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz';
    if r.u <> '11111111-1111-1111-1111-111111111111' or r.utc <> 5.00
    then raise exception '0045: MẤT bản vá SEC-2 — B chiếm được đăng ký của A (%, %)', r.u, r.utc; end if;
end $$;

-- 3) Lời gọi 4 / 3 tham số (web cũ) vẫn chạy và ghi utc = null; số lẻ / ngoài khoảng → null; 5,75 (Nepal) nhận.
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
set role authenticated;
select dang_ky_push(:E, :K, :S, 'vi') \gset c_
reset role;
do $$ begin
    if (select utc from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz') is not null
    then raise exception '0045: lời gọi 4 tham số phải ghi utc null'; end if;
end $$;
set role authenticated;
select dang_ky_push(:E, :K, :S, 'vi', 5.1) \gset d_
reset role;
do $$ begin
    if (select utc from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz') is not null
    then raise exception '0045: độ lệch không chia hết 15 phút phải về null'; end if;
end $$;
set role authenticated;
select dang_ky_push(:E, :K, :S, 'vi', 99) \gset e_
select dang_ky_push(:E, :K, :S) \gset f_
select dang_ky_push(:E, :K, :S, 'en', 5.75) \gset g_
reset role;
do $$ declare r record; begin
    select utc, ngon_ngu n into r from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz';
    if r.utc <> 5.75 or r.n <> 'en' then raise exception '0045: UTC+5:45 + en phải ghi đúng (%, %)', r.utc, r.n; end if;
end $$;

-- 4) Không mở thêm đường ghi: authenticated không tự UPDATE được cột utc, anon không gọi được hàm, không còn bản 4 tham số.
set role authenticated;
update push_dang_ky set utc = 3 where endpoint = :E;
reset role;
do $$ begin
    if (select utc from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz') <> 5.75
    then raise exception '0045: authenticated tự UPDATE được utc (phải chỉ qua dang_ky_push)'; end if;
    if has_function_privilege('anon', 'public.dang_ky_push(text, text, text, text, numeric)', 'execute')
    then raise exception '0045: anon gọi được dang_ky_push'; end if;
    if exists (select 1 from pg_proc where proname = 'dang_ky_push' and pronargs <> 5)
    then raise exception '0045: còn bản dang_ky_push khác 5 tham số (lời gọi sẽ mơ hồ)'; end if;
end $$;
-- CHECK chặn ghi thẳng giá trị lạ (service role).
\set ON_ERROR_STOP 0
update push_dang_ky set utc = 5.1 where endpoint = :E;
\set ON_ERROR_STOP 1
do $$ begin
    if (select utc from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/kmtz') <> 5.75
    then raise exception '0045: CHECK không chặn độ lệch lạ'; end if;
end $$;
delete from push_dang_ky where endpoint = :E;
select 'push múi giờ (0045): OK' t;

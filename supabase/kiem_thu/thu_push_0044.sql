-- EN-1C (migration 0044): Web Push theo ngôn ngữ. Chạy SAU thu_sec2_0023.sql. Mọi bước là ASSERT (sai → raise → đỏ).
\set K '''BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4'''
\set S '''BTBZMqHH6r4Tts7J_aSIgg'''
\set S2 '''ZZZZMqHH6r4Tts7J_aSIgg'''
\set E '''https://fcm.googleapis.com/fcm/send/en1c'''
delete from push_dang_ky where endpoint = :E;

-- 1) A bật nhắc ở bản Anh → thiết bị ghi 'en'.
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
set role authenticated;
select dang_ky_push(:E, :K, :S, 'en') \gset a_
reset role;
do $$ begin
    if (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c') is distinct from 'en'
    then raise exception '0044: thiết bị bật ở bản Anh phải ghi en'; end if;
end $$;

-- 2) SEC-2 còn nguyên: B biết endpoint của A, khoá khác → KHÔNG chiếm được, ngôn ngữ của A không đổi.
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
set role authenticated;
select dang_ky_push(:E, :K, :S2, 'vi') \gset b_
reset role;
do $$ declare r record; begin
    select user_id::text u, auth a, ngon_ngu n into r from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c';
    if r.u <> '11111111-1111-1111-1111-111111111111' or r.a <> 'BTBZMqHH6r4Tts7J_aSIgg' or r.n <> 'en'
    then raise exception '0044: MẤT bản vá SEC-2 — B chiếm được đăng ký của A (%, %, %)', r.u, r.a, r.n; end if;
end $$;

-- 3) A gọi lại trên cùng thiết bị = đổi ngôn ngữ; lời gọi 3 tham số (web cũ) vẫn chạy và ghi 'vi'; mã lạ → 'vi'.
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
set role authenticated;
select dang_ky_push(:E, :K, :S) \gset c_
reset role;
do $$ begin
    if (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c') <> 'vi'
    then raise exception '0044: lời gọi 3 tham số phải ghi vi'; end if;
end $$;
set role authenticated;
select dang_ky_push(:E, :K, :S, 'en') \gset d_
select dang_ky_push(:E, :K, :S, 'zz; drop table x') \gset e_
reset role;
do $$ begin
    if (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c') <> 'vi'
    then raise exception '0044: mã ngôn ngữ lạ phải về vi'; end if;
end $$;

-- 4) Không mở thêm đường ghi: người dùng không tự UPDATE được cột ngon_ngu (chỉ qua hàm), anon không gọi được hàm.
set role authenticated;
update push_dang_ky set ngon_ngu = 'en' where endpoint = :E;
reset role;
do $$ begin
    if (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c') <> 'vi'
    then raise exception '0044: authenticated tự UPDATE được ngon_ngu (phải chỉ qua dang_ky_push)'; end if;
    -- Xét mọi bản dang_ky_push (0045 thêm tham số múi giờ, bỏ bản 4 tham số).
    if exists (select 1 from pg_proc p where p.proname = 'dang_ky_push' and has_function_privilege('anon', p.oid, 'execute'))
    then raise exception '0044: anon gọi được dang_ky_push'; end if;
    if exists (select 1 from pg_proc where proname = 'dang_ky_push' and pronargs = 3)
    then raise exception '0044: còn bản dang_ky_push 3 tham số (lời gọi sẽ mơ hồ)'; end if;
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'push_tuy_chon' and column_name = 'ngon_ngu')
    then raise exception '0044: push_tuy_chon không được thêm cột'; end if;
end $$;
-- Ràng buộc CHECK chặn ghi thẳng giá trị lạ (service role).
\set ON_ERROR_STOP 0
update push_dang_ky set ngon_ngu = 'fr' where endpoint = :E;
\set ON_ERROR_STOP 1
do $$ begin
    if (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/en1c') <> 'vi'
    then raise exception '0044: CHECK không chặn ngôn ngữ lạ'; end if;
end $$;
delete from push_dang_ky where endpoint = :E;
select 'push ngôn ngữ (0044): OK' t;

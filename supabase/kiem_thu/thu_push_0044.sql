-- Kiểm thử 0044: cột ngon_ngu trên push_dang_ky và push_tuy_chon mặc định 'vi', nhận 'en', chặn 'fr', giữ nguyên RLS.
-- Chạy SAU thu_push_0020.sql / thu_push_0036.sql (B đã có thiết bị b2 và dòng push_tuy_chon).
\set A '''11111111-1111-1111-1111-111111111111'''
\set B '''22222222-2222-2222-2222-222222222222'''
\set K '''BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4'''
\set S '''BTBZMqHH6r4Tts7J_aSIgg'''

-- 1. Kiểm tra cột mặc định 'vi' và chỉ có 1 bản hàm dang_ky_push (không mơ hồ khi gọi 3 tham số)
do $$
begin
    assert (select column_default from information_schema.columns
            where table_schema = 'public' and table_name = 'push_dang_ky' and column_name = 'ngon_ngu') like '%vi%',
        'push_dang_ky.ngon_ngu phai mac dinh vi';
    assert (select column_default from information_schema.columns
            where table_schema = 'public' and table_name = 'push_tuy_chon' and column_name = 'ngon_ngu') like '%vi%',
        'push_tuy_chon.ngon_ngu phai mac dinh vi';
    assert (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname = 'dang_ky_push') = 1,
        'con hai ban dang_ky_push (mo ho)';
end $$;

set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);

-- 2. Mặc định 'vi' trên cả hai bảng
select '0044: push_dang_ky mặc định vi' t,
    (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/b2') = 'vi';
select '0044: push_tuy_chon mặc định vi' t,
    (select ngon_ngu from push_tuy_chon where user_id = :B) = 'vi';

-- 3. Nhận 'en' trên cả hai bảng (push_dang_ky qua dang_ky_push 4 tham số; push_tuy_chon qua UPDATE)
select '0044: dang_ky_push nhận en' t,
    dang_ky_push('https://fcm.googleapis.com/fcm/send/b2', :K, :S, 'en')
    and (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/b2') = 'en';

update push_tuy_chon set ngon_ngu = 'en' where user_id = :B;
select '0044: push_tuy_chon nhận en' t,
    (select ngon_ngu from push_tuy_chon where user_id = :B) = 'en';

-- 4. Chặn ngôn ngữ lạ 'fr' trên cả hai bảng + giữ nguyên RLS
do $$
declare
    k text := 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4';
    s text := 'BTBZMqHH6r4Tts7J_aSIgg';
    da_chan boolean;
begin
    da_chan := false;
    begin
        perform public.dang_ky_push('https://fcm.googleapis.com/fcm/send/b2', k, s, 'fr');
    exception when check_violation then
        da_chan := true;
    end;
    assert da_chan, 'push_dang_ky phai chan ngon_ngu = fr';

    da_chan := false;
    begin
        update public.push_tuy_chon set ngon_ngu = 'fr' where user_id = '22222222-2222-2222-2222-222222222222';
    exception when check_violation then
        da_chan := true;
    end;
    assert da_chan, 'push_tuy_chon phai chan ngon_ngu = fr';

    -- RLS & quyền: authenticated chỉ UPDATE được cột ngon_ngu trên dòng của chính mình
    update public.push_dang_ky set ngon_ngu = 'vi'
        where endpoint = 'https://fcm.googleapis.com/fcm/send/b2';
    assert (select ngon_ngu from public.push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/b2') = 'vi',
        'authenticated phai UPDATE duoc ngon_ngu tren dong cua minh';

    da_chan := false;
    begin
        update public.push_dang_ky set ngon_ngu = 'fr'
            where endpoint = 'https://fcm.googleapis.com/fcm/send/b2';
    exception when check_violation then
        da_chan := true;
    end;
    assert da_chan, 'push_dang_ky UPDATE phai chan ngon_ngu = fr';

    da_chan := false;
    begin
        update public.push_dang_ky set endpoint = 'https://fcm.googleapis.com/fcm/send/hack';
    exception when insufficient_privilege then
        da_chan := true;
    end;
    assert da_chan, 'authenticated khong duoc UPDATE cot khac ngoai ngon_ngu tren push_dang_ky';

    -- RLS: B UPDATE trên A không chạm được dòng của A
    update public.push_dang_ky set ngon_ngu = 'en'
        where user_id = '11111111-1111-1111-1111-111111111111';

    -- RLS: B không đọc được dòng của A
    assert (select count(*) from public.push_dang_ky where user_id = '11111111-1111-1111-1111-111111111111') = 0,
        'RLS push_dang_ky: B thay dong cua A';

    -- RLS: B không ghi được push_tuy_chon cho A
    da_chan := false;
    begin
        insert into public.push_tuy_chon (user_id, ngon_ngu) values ('11111111-1111-1111-1111-111111111111', 'en');
    exception when insufficient_privilege then
        da_chan := true;
    end;
    assert da_chan, 'RLS push_tuy_chon: B ghi duoc cho A';
end $$;

-- Trả B về 'vi' bằng gọi 3 tham số cũ (kiểm tương thích ngược)
select '0044: gọi 3 tham số cũ trả về vi' t,
    dang_ky_push('https://fcm.googleapis.com/fcm/send/b2', :K, :S)
    and (select ngon_ngu from push_dang_ky where endpoint = 'https://fcm.googleapis.com/fcm/send/b2') = 'vi';
update push_tuy_chon set ngon_ngu = 'vi' where user_id = :B;
reset role;

-- 5. anon vẫn bị chặn hoàn toàn
set role anon;
do $$
declare da_chan boolean := false;
begin
    begin
        perform count(*) from public.push_dang_ky;
    exception when insufficient_privilege then
        da_chan := true;
    end;
    assert da_chan, 'anon doc duoc push_dang_ky';

    da_chan := false;
    begin
        perform count(*) from public.push_tuy_chon;
    exception when insufficient_privilege then
        da_chan := true;
    end;
    assert da_chan, 'anon doc duoc push_tuy_chon';
end $$;
reset role;

select '0044: push_ngon_ngu đạt' t, true;

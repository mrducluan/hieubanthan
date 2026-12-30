-- BN-1 sổ tín hiệu theo tuần (migration 0046). Mọi kiểm tra là ASSERT: sai là lỗi → job đỏ. Chạy sau các test tầng HỌC (dùng bảng 0004,
-- 0005, 0016, 0017, 0022, 0034). Dòng thử mang nhóm / ngôn ngữ riêng ("bnthu", "ko") để không lẫn dòng của test khác.
create temp table bn_moc as
select date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date as nay,
       (((date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date - 5)::timestamp + interval '12 hours')
            at time zone 'Asia/Ho_Chi_Minh') as tuan_truoc;   -- trưa thứ Tư tuần trước, giờ Việt Nam
grant select on bn_moc to service_role, authenticated;

-- Tuần trước: 3 phiếu (2 đúng), 1 phiếu sau, 2 câu hỏi Tử vi (1 phủ đủ, 1 bị bấm không hữu ích), 2 góp ý thần số (1 đúng).
insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, ngon_ngu, tao_luc)
select repeat(c, 32), 'doi_song', 'ds.bnthu.x.y', 'thu_1', kq, 'ko', (select tuan_truoc from bn_moc)
from (values ('a', 'dung'), ('b', 'dung'), ('c', 'chua_dung')) v(c, kq);
-- Tuần NÀY: không được tính vào tuần trước.
insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, ngon_ngu) values (repeat('d', 32), 'doi_song', 'ds.bnthu.x.y', 'thu_1', 'dung', 'ko');
insert into kiem_chung_sau (khoa, loai, mau, phai, da_lam, thay_khac, sau_ngay, tao_luc)
values (repeat('a', 32), 'doi_song', 'ds.bnthu.x.y', 'thu_1', 'mot_phan', 'tot_hon', 35, (select tuan_truoc from bn_moc));
create temp table bn_truoc as
select (select count(*) from huyenhoc_hoi_nhat_ky h, bn_moc m where mo_dun = 'tuvi'
          and (h.created_at at time zone 'Asia/Ho_Chi_Minh')::date >= m.nay - 7
          and (h.created_at at time zone 'Asia/Ho_Chi_Minh')::date < m.nay) as hoi,
       (select count(*) from thanso_phan_hoi p, bn_moc m where phai = 'pitago'
          and (p.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date >= m.nay - 7
          and (p.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date < m.nay) as gop_y;
insert into huyenhoc_hoi_nhat_ky (created_at, mo_dun, cau_hoi_da_loc, loai, xu_ly, do_phu, engine_version, huu_ich)
select (select tuan_truoc from bn_moc), 'tuvi', 'câu thử bn', 'la_so', 'tra_loi', dp, 'thu', hi
from (values ('day_du', null::boolean), ('khong', false)) v(dp, hi);
insert into thanso_phan_hoi (tao_luc, phai, nguon, chu_ky, dung)
select (select tuan_truoc from bn_moc), 'pitago', 'bai_doc', '{}'::jsonb, d from (values (true), (false)) v(d);

set role service_role;
do $$
declare a jsonb;
begin
    a := public.bn_chup_tin_hieu();
    assert (a ->> 'so_tuan')::int = 26, 'lần đầu (sổ trống) phải chụp 26 tuần, đang ' || (a ->> 'so_tuan');
    a := public.bn_chup_tin_hieu();
    assert (a ->> 'so_tuan')::int = 2, 'lần sau phải chụp 2 tuần, đang ' || (a ->> 'so_tuan');
    a := public.bn_chup_tin_hieu(999);
    assert (a ->> 'so_tuan')::int = 26, 'số tuần phải kẹp ở 26';
end $$;
reset role;
do $$
declare m record; t record; r record;
begin
    select * into m from bn_moc; select * into t from bn_truoc;
    select * into r from public.bn_tin_hieu_tuan where tuan = m.nay - 7 and nguon = 'phieu' and khoa = 'bnthu|ko';
    assert r.so = 3 and r.dat = 2, 'phiếu tuần trước phải 3 / 2 đúng, đang ' || coalesce(r.so::text, 'null') || ' / ' || coalesce(r.dat::text, 'null');
    select * into r from public.bn_tin_hieu_tuan where tuan = m.nay - 7 and nguon = 'phieu_sau' and khoa = 'bnthu';
    assert r.so = 1 and r.dat = 1 and r.them = 1, 'phiếu sau 30 ngày sai';
    select * into r from public.bn_tin_hieu_tuan where tuan = m.nay - 7 and nguon = 'hoi' and khoa = 'tuvi';
    assert r.so = t.hoi + 2 and r.them >= 1 and r.dat >= 1, 'câu hỏi Tử vi sai';
    select * into r from public.bn_tin_hieu_tuan where tuan = m.nay - 7 and nguon = 'gop_y_thanso' and khoa = 'pitago';
    assert r.so = t.gop_y + 2 and r.dat >= 1, 'góp ý thần số sai';
    assert not exists (select 1 from public.bn_tin_hieu_tuan where tuan >= m.nay), 'chụp cả tuần chưa kết thúc';
    assert (select count(*) from public.bn_tin_hieu_tuan where nguon = 'he_thong' and khoa = 'chup') = 26, 'thiếu dòng đánh dấu đã chụp';
    assert (select count(*) from public.bn_tin_hieu_tuan where tuan = m.nay - 7 and nguon = 'phieu' and khoa = 'bnthu|ko') = 1, 'chạy lại bị trùng dòng';
    -- Sổ chỉ có con số: không cột nào chứa khoá người dùng / mã hộp / chữ.
    assert (select array_agg(column_name::text order by ordinal_position) from information_schema.columns
            where table_schema = 'public' and table_name = 'bn_tin_hieu_tuan')
           = array['tuan', 'nguon', 'khoa', 'so', 'dat', 'them', 'chup_luc'], 'sổ tín hiệu có cột lạ';
    assert not exists (select 1 from information_schema.routine_privileges
                       where routine_schema = 'public' and routine_name = 'bn_chup_tin_hieu'
                         and grantee in ('anon', 'authenticated', 'PUBLIC')), 'người dùng gọi được hàm chụp';
    -- Bảng: RLS bật, không policy nào (các test trước cấp quyền bảng cho authenticated nên không xét quyền bảng ở đây —
    -- xét bằng hành vi ở cuối tệp: đăng nhập thường đọc ra 0 dòng).
    assert (select relrowsecurity from pg_class where oid = 'public.bn_tin_hieu_tuan'::regclass), 'sổ chưa bật RLS';
    assert not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'bn_tin_hieu_tuan'), 'sổ có policy';
    assert not exists (select 1 from information_schema.routine_privileges
                       where routine_schema = 'public' and routine_name = 'bn_tin_hieu' and grantee in ('anon', 'PUBLIC')), 'khách gọi được hàm đọc';
    begin
        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so) values (m.nay - 6, 'phieu', 'x', 1);
        raise exception 'nhận tuần không bắt đầu thứ Hai';
    exception when check_violation then null;
    end;
    begin
        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so) values (m.nay - 7, 'phieu', 'Tôi hỏi gì đó', 1);
        raise exception 'khoá nhận chữ tự do';
    exception when check_violation then null;
    end;
end $$;

-- Đọc: tài khoản thường bị từ chối; chủ sở hữu đã qua MFA đọc được.
insert into auth.users (id, email) values ('44444444-4444-4444-4444-444444444444', 'bn@vd.vn') on conflict do nothing;
insert into auth.users (id, email) values ('55555555-5555-5555-5555-555555555555', 'bn2@vd.vn') on conflict do nothing;
insert into vai_tro_quan_tri (user_id, vai_tro) values ('44444444-4444-4444-4444-444444444444', 'chu_so_huu') on conflict do nothing;
set role authenticated;
select set_config('request.jwt.claim.aal', 'aal2', false);
select set_config('request.jwt.claim.sub', '55555555-5555-5555-5555-555555555555', false);
do $$
begin
    begin
        perform public.bn_tin_hieu(12);
        raise exception 'tài khoản thường đọc được sổ';
    exception when others then
        if sqlerrm not like '%khong_co_quyen%' then raise; end if;
    end;
end $$;
do $$
declare n int := -1;
begin
    begin
        select count(*) into n from public.bn_tin_hieu_tuan;
    exception when insufficient_privilege then n := 0;   -- không có quyền bảng cũng là không đọc được
    end;
    assert n = 0, 'tài khoản thường đọc thẳng bảng sổ ra ' || n || ' dòng';
end $$;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
do $$
begin
    assert exists (select 1 from jsonb_array_elements(public.bn_tin_hieu(12)) x
                   where x ->> 'nguon' = 'phieu' and x ->> 'khoa' = 'bnthu|ko' and (x ->> 'so')::int = 3), 'hàm đọc thiếu dòng phiếu';
end $$;
reset role;
select set_config('request.jwt.claim.sub', '', false);
select set_config('request.jwt.claim.aal', '', false);

delete from vai_tro_quan_tri where user_id = '44444444-4444-4444-4444-444444444444';
delete from auth.users where id in ('44444444-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555');
delete from kiem_chung_phieu where mau = 'ds.bnthu.x.y';
delete from kiem_chung_sau where mau = 'ds.bnthu.x.y';
delete from huyenhoc_hoi_nhat_ky where cau_hoi_da_loc = 'câu thử bn';
delete from thanso_phan_hoi where chu_ky = '{}'::jsonb and nguon = 'bai_doc' and tao_luc = (select tuan_truoc from bn_moc);
delete from bn_tin_hieu_tuan;

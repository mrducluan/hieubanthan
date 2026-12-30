-- BN-2 gộp phiếu theo nhóm mã, đếm theo người (migration 0047). Mọi kiểm tra là ASSERT: sai là lỗi → job đỏ.
-- Dòng thử mang nhóm riêng "bnhai" để không lẫn dòng của test khác. Sáu người a..f:
--   a: 3 phiếu ở chương x (2 chưa đúng, 1 đúng)  → không đồng ý (2·2 ≥ 3)
--   b: 2 phiếu ở chương x (1 chưa đúng, 1 đúng)  → không đồng ý (hoà, có phiếu chưa đúng)
--   c, d: 1 phiếu đúng ở chương x                → đồng ý
--   e: 1 phiếu chưa đúng ở chương y              → chỉ tính ở nhóm mảng (chương y mới 2 người, dưới sàn 3)
--   f: 1 phiếu đúng ở chương y
insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua)
select repeat(c, 32), 'doi_song', m, 'thu_2', kq from (values
    ('a', 'ds.bnhai.x.hop1.m1', 'chua_dung'), ('a', 'ds.bnhai.x.hop1.m2', 'chua_dung'), ('a', 'ds.bnhai.x.hop2.m1', 'dung'),
    ('b', 'ds.bnhai.x.hop1.m1', 'chua_dung'), ('b', 'ds.bnhai.x.hop2.m1', 'dung'),
    ('c', 'ds.bnhai.x.hop1.m1', 'dung'), ('d', 'ds.bnhai.x.hop2.m1', 'dung'),
    ('e', 'ds.bnhai.y.hop1.m1', 'chua_dung'), ('f', 'ds.bnhai.y.hop1.m1', 'dung')) v(c, m, kq);
-- Phiếu đã hết hạn không được tính.
insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, het_han)
values (repeat('9', 32), 'doi_song', 'ds.bnhai.x.hop1.m1', 'thu_2', 'chua_dung', now() - interval '1 day');

set role service_role;
do $$
declare r record;
begin
    -- cả mảng: 6 người, 9 phiếu (4 chưa đúng), 3 người không đồng ý (a, b, e)
    select * into r from public.bn_phieu_theo_nhom(3) where nhom = 'ds.bnhai';
    assert r.do_sau = 2 and r.nguoi = 6 and r.phieu = 9 and r.phieu_cd = 4 and r.nguoi_khong_dong = 3,
        'nhóm mảng sai: ' || coalesce(r.nguoi::text, 'null') || ' người, ' || coalesce(r.nguoi_khong_dong::text, 'null') || ' không đồng ý';
    -- chương x: 4 người (a, b, c, d), 7 phiếu, 3 chưa đúng, 2 người không đồng ý
    select * into r from public.bn_phieu_theo_nhom(3) where nhom = 'ds.bnhai.x';
    assert r.do_sau = 3 and r.nguoi = 4 and r.phieu = 7 and r.phieu_cd = 3 and r.nguoi_khong_dong = 2, 'chương x sai';
    -- hộp hop1 của chương x: a (2 chưa đúng), b (1 chưa đúng), c (đúng) → 3 người, 2 không đồng ý
    select * into r from public.bn_phieu_theo_nhom(3) where nhom = 'ds.bnhai.x.hop1';
    assert r.do_sau = 4 and r.nguoi = 3 and r.nguoi_khong_dong = 2, 'hộp hop1 sai';
    -- trọn mã m1 của hop1: a, b chưa đúng, c đúng (phiếu hết hạn của người 9 không tính)
    select * into r from public.bn_phieu_theo_nhom(3) where nhom = 'ds.bnhai.x.hop1.m1';
    assert r.do_sau = 5 and r.nguoi = 3 and r.phieu = 3 and r.nguoi_khong_dong = 2, 'trọn mã sai hoặc tính cả phiếu hết hạn';
    -- dưới sàn 3 người thì không trả ra, kể cả khi người gọi xin sàn thấp hơn
    assert not exists (select 1 from public.bn_phieu_theo_nhom(1) where nhom = 'ds.bnhai.y'), 'trả nhóm dưới 3 người';
    assert not exists (select 1 from public.bn_phieu_theo_nhom(5) where nhom = 'ds.bnhai.x'), 'không tôn trọng sàn người gọi đặt';
    -- một mã không sinh hai dòng cho cùng (nhóm, độ sâu)
    assert not exists (select 1 from public.bn_phieu_theo_nhom(3) group by loai, nhom, do_sau having count(*) > 1), 'trùng dòng nhóm';
end $$;
reset role;
do $$
begin
    -- Đầu ra chỉ có con số tổng: không cột nào là khoá người dùng.
    assert (select array_agg(p.parameter_name::text order by p.ordinal_position)
            from information_schema.parameters p join information_schema.routines r using (specific_schema, specific_name)
            where r.routine_schema = 'public' and r.routine_name = 'bn_phieu_theo_nhom' and p.parameter_mode = 'OUT')
           = array['loai', 'nhom', 'do_sau', 'phieu', 'phieu_cd', 'nguoi', 'nguoi_khong_dong'], 'hàm trả cột lạ';
    assert not exists (select 1 from information_schema.routine_privileges
                       where routine_schema = 'public' and routine_name = 'bn_phieu_theo_nhom'
                         and grantee in ('anon', 'authenticated', 'PUBLIC')), 'người dùng gọi được hàm gộp phiếu';
end $$;
delete from kiem_chung_phieu where mau like 'ds.bnhai.%';

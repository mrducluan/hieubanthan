-- BN-4 sổ kết quả (migration 0048). Mọi kiểm tra là ASSERT: sai là lỗi → job đỏ. Dòng thử mang nhóm riêng "bnbon".
-- Ngày áp dụng = hôm nay (giờ VN) − 28 → ngày kiểm = hôm nay (đến hạn ngay).
--   TRƯỚC (10 ngày trước ngày áp dụng): a chưa đúng, b chưa đúng, c đúng            → 3 người, 2 không đồng ý
--   SAU   (5 ngày sau ngày áp dụng):   d đúng, e đúng                               → 2 người, 0 không đồng ý
--   Bẫy: mã "ds.bnbon.xy.h" (tiền tố giống chữ nhưng khác đoạn) và phiếu loại khác không được tính vào nhóm "ds.bnbon.x".
do $$
declare ap date := (now() at time zone 'Asia/Ho_Chi_Minh')::date - 28; moc timestamptz;
begin
    moc := ap::timestamp at time zone 'Asia/Ho_Chi_Minh';
    insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, tao_luc, cap_nhat)
    select repeat(c, 32), 'doi_song', m, 'thu_4', kq, moc + (ng || ' days')::interval, moc + (ng || ' days')::interval from (values
        ('a', 'ds.bnbon.x.h1', 'chua_dung', -10), ('b', 'ds.bnbon.x.h1', 'chua_dung', -10), ('c', 'ds.bnbon.x.h2', 'dung', -10),
        ('d', 'ds.bnbon.x.h1', 'dung', 5), ('e', 'ds.bnbon.x', 'dung', 5),
        ('f', 'ds.bnbon.xy.h', 'chua_dung', 5), ('7', 'ds.bnbon.x.cu', 'chua_dung', -70)) v(c, m, kq, ng);
    -- người 8 bấm TRƯỚC ngày áp dụng rồi đổi ý SAU (cap_nhat mới): chỉ tính vào số SAU của nhóm hộp h3
    insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, tao_luc, cap_nhat)
    values (repeat('8', 32), 'doi_song', 'ds.bnbon.z.h3', 'thu_4', 'dung', moc - interval '10 days', moc + interval '5 days');
    -- phiếu đã hết hạn không tính
    insert into kiem_chung_phieu (khoa, loai, mau, phai, ket_qua, tao_luc, cap_nhat, het_han)
    values (repeat('9', 32), 'doi_song', 'ds.bnbon.x.h1', 'thu_4', 'chua_dung', moc + interval '5 days', moc + interval '5 days', now() - interval '1 day');
end $$;

set role service_role;
do $$
declare ap date := (now() at time zone 'Asia/Ho_Chi_Minh')::date - 28; i1 bigint; i2 bigint; r record; t text; loi boolean := false;
begin
    i1 := public.bn_ghi_ket_qua('thu_bon', 'ds.bnbon.x', ap);
    select * into r from public.bn_ket_qua where id = i1;
    assert r.truoc_nguoi = 3 and r.truoc_kd = 2, 'mốc trước sai: ' || r.truoc_nguoi || ' người, ' || r.truoc_kd || ' không đồng ý';
    assert r.ngay_kiem = ap + 28 and r.ket_luan = 'cho' and r.lan_lui = 0, 'dòng mới sai ngày kiểm / trạng thái';
    -- ghi lại cùng (mã, nhóm): giữ nguyên dòng cũ
    assert public.bn_ghi_ket_qua('thu_bon', 'ds.bnbon.x', ap - 5) = i1, 'ghi lại tạo dòng mới';
    assert (select ngay_ap from public.bn_ket_qua where id = i1) = ap, 'ghi lại làm đổi mốc';
    -- đến hạn: số SAU = d, e (không tính f ở nhóm "xy", không tính phiếu trước ngày áp dụng)
    select * into r from public.bn_ket_qua_den_han() where id = i1;
    assert r.sau_nguoi = 2 and r.sau_kd = 0 and r.truoc_nguoi = 3, 'số sau sai: ' || coalesce(r.sau_nguoi::text, 'null');
    -- chưa đủ mẫu: lùi 28 ngày, tối đa hai lần, lần ba là kết luận cuối
    assert public.bn_ghi_cham(i1, 'chua_du_mau', 2, 0) = 'lui', 'lần lùi 1';
    select * into r from public.bn_ket_qua where id = i1;
    assert r.lan_lui = 1 and r.ngay_kiem = ap + 56 and r.ket_luan = 'cho', 'lùi không đúng';
    assert not exists (select 1 from public.bn_ket_qua_den_han() where id = i1), 'dòng đã lùi vẫn đến hạn';
    assert public.bn_ghi_cham(i1, 'chua_du_mau', 2, 0) = 'lui', 'lần lùi 2';
    assert public.bn_ghi_cham(i1, 'chua_du_mau', 2, 0) = 'chua_du_mau', 'lần ba phải là kết luận cuối';
    assert (select ket_luan from public.bn_ket_qua where id = i1) = 'chua_du_mau', 'kết luận cuối không ghi';
    assert public.bn_ghi_cham(i1, 'dat', 9, 0) = 'bo_qua', 'dòng đã kết luận bị chấm lại';
    -- dòng thứ hai: kết luận thẳng
    i2 := public.bn_ghi_ket_qua('thu_bon', 'ds.bnbon.x.h1', ap);
    assert i2 <> i1 and (select truoc_nguoi from public.bn_ket_qua where id = i2) = 2, 'nhóm hộp h1 sai mốc trước';
    assert public.bn_ghi_cham(i2, 'dat', 1, 0) = 'dat', 'ghi kết luận đạt';
    select * into r from public.bn_ket_qua where id = i2;
    assert r.ket_luan = 'dat' and r.sau_nguoi = 1 and r.cham_luc is not null, 'kết luận đạt không ghi đủ';
    begin
        t := public.bn_ghi_cham(i2, 'tuyet_voi', 1, 0);
    exception when others then loi := true;
    end;
    assert loi, 'nhận kết luận lạ';
    -- đổi ý sau thay đổi: mốc trước 0 người, số sau 1 người
    assert (select nguoi from public.bn_dem_nhom('ds.bnbon.z', 'doi_song', (ap - 56)::timestamp at time zone 'Asia/Ho_Chi_Minh', ap::timestamp at time zone 'Asia/Ho_Chi_Minh')) = 0, 'phiếu đổi ý lọt vào mốc trước';
    assert (select nguoi from public.bn_dem_nhom('ds.bnbon.z', 'doi_song', ap::timestamp at time zone 'Asia/Ho_Chi_Minh', now())) = 1, 'phiếu đổi ý không vào số sau';
end $$;
reset role;
do $$
begin
    assert (select relrowsecurity from pg_class where oid = 'public.bn_ket_qua'::regclass), 'bảng sổ kết quả chưa bật RLS';
    assert not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'bn_ket_qua'), 'bảng sổ kết quả có policy';
    assert not exists (select 1 from information_schema.routine_privileges
                       where routine_schema = 'public' and grantee in ('anon', 'authenticated', 'PUBLIC')
                         and routine_name in ('bn_dem_nhom', 'bn_ghi_ket_qua', 'bn_ket_qua_den_han', 'bn_ghi_cham')), 'người dùng gọi được hàm ghi sổ';
    assert not exists (select 1 from information_schema.routine_privileges
                       where routine_schema = 'public' and routine_name = 'bn_ket_qua_xem' and grantee in ('anon', 'PUBLIC')), 'khách gọi được hàm xem sổ';
end $$;
-- tài khoản thường (không vai trò quản trị) không đọc được bảng
set role authenticated;
do $$
declare n integer := -1;
begin
    begin
        select count(*) into n from public.bn_ket_qua;
    exception when insufficient_privilege then n := 0;
    end;
    assert n = 0, 'tài khoản thường đọc được sổ kết quả';
end $$;
-- tài khoản đăng nhập KHÔNG có vai trò quản trị gọi hàm xem sổ → bị từ chối
do $$
declare loi boolean := false;
begin
    begin
        perform * from public.bn_ket_qua_xem();
    exception when others then loi := true;
    end;
    assert loi, 'tài khoản thường gọi được bn_ket_qua_xem';
end $$;
reset role;
delete from bn_ket_qua where ma = 'thu_bon';
delete from kiem_chung_phieu where mau like 'ds.bnbon.%';

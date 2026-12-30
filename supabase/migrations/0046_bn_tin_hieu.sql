-- BN-1 (0046) — Sổ tín hiệu theo tuần của "bộ não tự cải tiến" (docs/BO-NAO-TU-CAI-TIEN.md).
-- Mỗi tuần (thứ Hai → Chủ nhật, giờ Việt Nam) chụp CON SỐ TỔNG từ các bảng tầng HỌC đã có, để trang quản trị vẽ được xu
-- hướng và các đợt sau (trọng tài, sổ kết quả) có mốc so. Trước 0046 mỗi nguồn chỉ có số "hiện tại", không có lịch sử.
--   * Bảng bn_tin_hieu_tuan: (tuần, nguồn, khoá) → so / dat / them. KHÔNG user_id, không khoá HMAC, không mã hộp, không câu
--     hỏi, không chữ người dùng — khoá chỉ là tên mảng / nhóm mã / ngôn ngữ / phái (danh mục cố định, regex chặn chữ lạ).
--   * Nguồn:  phieu        khoá "<nhóm>|<ngôn ngữ>"  so = phiếu mới trong tuần, dat = phiếu "đúng"
--             phieu_sau    khoá "<nhóm>"             so = phiếu sau 30 ngày, dat = "tốt hơn", them = đã làm (cả / một phần)
--             hoi          khoá "<mảng>"             so = câu hỏi, dat = phủ đầy đủ, them = người hỏi bấm "không hữu ích"
--             gop_y_thanso khoá "<phái>"             so = góp ý, dat = "đúng"
--             he_thong     khoá "chup"               so = số dòng tín hiệu của tuần (0 = tuần không có tín hiệu nào)
--     <nhóm> = loại phiếu (phi_hoa, nhip_3_thang, hai_nguoi) hoặc đoạn thứ hai của mã `ds.<nhóm>.…` (bt, phongthuy, tarot,
--     su_nghiep…) — web đổi nhóm → mảng bằng đúng hàm `mangCuaMa` của trang Học (một nguồn).
--   * bn_chup_tin_hieu(p_so_tuan): CHỈ service role (cron ngày). Chụp lại p_so_tuan tuần ĐÃ KẾT THÚC gần nhất (mặc định 2;
--     sổ còn trống → 26 tuần, để có xu hướng ngay từ dữ liệu đang giữ). Chạy lại không trùng: xoá dòng của tuần rồi ghi lại.
--     Dòng quá 104 tuần tự xoá.
--   * bn_tin_hieu(p_tuan): vai trò quản trị (đã qua MFA) đọc p_tuan tuần gần nhất.
--   * Không đổi bảng / hàm nào đã có. Chạy lại được. Chạy SAU 0034. Rollback: 0046_bn_tin_hieu.down.sql.

create table if not exists bn_tin_hieu_tuan (
    tuan     date not null check (extract(isodow from tuan) = 1),
    nguon    text not null check (nguon in ('phieu', 'phieu_sau', 'hoi', 'gop_y_thanso', 'he_thong')),
    khoa     text not null check (khoa ~ '^[a-z0-9_]{1,40}(\|[a-z]{2}(-[a-z]{2,4})?)?$'),
    so       integer not null check (so >= 0),
    dat      integer not null default 0 check (dat >= 0),
    them     integer not null default 0 check (them >= 0),
    chup_luc timestamptz not null default now(),
    primary key (tuan, nguon, khoa)
);
alter table bn_tin_hieu_tuan enable row level security;   -- không policy: chỉ hàm SECURITY DEFINER / service role
revoke all on bn_tin_hieu_tuan from public, anon, authenticated;
grant all on bn_tin_hieu_tuan to service_role;

create or replace function bn_chup_tin_hieu(p_so_tuan integer default 2) returns jsonb
    language plpgsql security definer set search_path = '' as $$
declare
    v_nay   date := date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date;   -- thứ Hai của tuần đang chạy
    v_n     int  := least(greatest(coalesce(p_so_tuan, 2), 1), 26);
    v_tuan  date;
    v_dong  int;
    v_tong  int := 0;
begin
    if not exists (select 1 from public.bn_tin_hieu_tuan) then v_n := 26; end if;
    for i in 1..v_n loop
        v_tuan := v_nay - 7 * i;
        delete from public.bn_tin_hieu_tuan where tuan = v_tuan;

        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so, dat)
        select v_tuan, 'phieu', x.nhom || '|' || x.nn, count(*), count(*) filter (where x.ket_qua = 'dung')
        from (select case when k.loai <> 'doi_song' then k.loai
                          when split_part(k.mau, '.', 2) ~ '^[a-z0-9_]{1,40}$' then split_part(k.mau, '.', 2)
                          else 'khac' end as nhom,
                     case when k.ngon_ngu ~ '^[a-z]{2}(-[a-z]{2,4})?$' then k.ngon_ngu else 'vi' end as nn, k.ket_qua
              from public.kiem_chung_phieu k
              where (k.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date >= v_tuan
                and (k.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date < v_tuan + 7) x
        group by x.nhom, x.nn;

        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so, dat, them)
        select v_tuan, 'phieu_sau', x.nhom, count(*), count(*) filter (where x.thay_khac = 'tot_hon'),
               count(*) filter (where x.da_lam in ('da_lam', 'mot_phan'))
        from (select case when s.loai <> 'doi_song' then s.loai
                          when split_part(s.mau, '.', 2) ~ '^[a-z0-9_]{1,40}$' then split_part(s.mau, '.', 2)
                          else 'khac' end as nhom, s.thay_khac, s.da_lam
              from public.kiem_chung_sau s
              where (s.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date >= v_tuan
                and (s.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date < v_tuan + 7) x
        group by x.nhom;

        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so, dat, them)
        select v_tuan, 'hoi', x.mo_dun, count(*), count(*) filter (where x.do_phu = 'day_du'),
               count(*) filter (where x.huu_ich = false)
        from (select 'thanso'::text as mo_dun, do_phu, huu_ich, created_at from public.thanso_hoi_nhat_ky
              union all
              select case when mo_dun ~ '^[a-z0-9_]{1,40}$' then mo_dun else 'khac' end, do_phu, huu_ich, created_at
              from public.huyenhoc_hoi_nhat_ky) x
        where (x.created_at at time zone 'Asia/Ho_Chi_Minh')::date >= v_tuan
          and (x.created_at at time zone 'Asia/Ho_Chi_Minh')::date < v_tuan + 7
        group by x.mo_dun;

        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so, dat)
        select v_tuan, 'gop_y_thanso', p.phai, count(*), count(*) filter (where p.dung)
        from public.thanso_phan_hoi p
        where (p.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date >= v_tuan
          and (p.tao_luc at time zone 'Asia/Ho_Chi_Minh')::date < v_tuan + 7
        group by p.phai;

        select count(*) into v_dong from public.bn_tin_hieu_tuan where tuan = v_tuan;
        insert into public.bn_tin_hieu_tuan (tuan, nguon, khoa, so) values (v_tuan, 'he_thong', 'chup', v_dong);
        v_tong := v_tong + v_dong;
    end loop;
    delete from public.bn_tin_hieu_tuan where tuan < v_nay - 7 * 104;
    return jsonb_build_object('so_tuan', v_n, 'tuan_moi_nhat', v_nay - 7, 'so_dong', v_tong);
end
$$;
revoke all on function bn_chup_tin_hieu(integer) from public, anon, authenticated;
grant execute on function bn_chup_tin_hieu(integer) to service_role;

create or replace function bn_tin_hieu(p_tuan integer default 12) returns jsonb
    language plpgsql stable security definer set search_path = '' as $$
declare v_tu date := date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date
                     - 7 * least(greatest(coalesce(p_tuan, 12), 1), 104);
begin
    perform public.qt_can_vai_tro(array['chu_so_huu', 'bien_tap', 'tham_dinh', 'ho_tro', 'xem']);
    return coalesce((
        select jsonb_agg(jsonb_build_object('tuan', t.tuan, 'nguon', t.nguon, 'khoa', t.khoa, 'so', t.so, 'dat', t.dat,
                                            'them', t.them) order by t.tuan, t.nguon, t.khoa)
        from public.bn_tin_hieu_tuan t where t.tuan >= v_tu), '[]'::jsonb);
end
$$;
revoke all on function bn_tin_hieu(integer) from public, anon;
grant execute on function bn_tin_hieu(integer) to authenticated;

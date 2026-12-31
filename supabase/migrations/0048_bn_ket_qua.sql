-- BN-4 (0048) — SỔ KẾT QUẢ của "bộ não tự cải tiến" (docs/BO-NAO-TU-CAI-TIEN.md mục 3.5): khép vòng học.
--   * Vì sao: mỗi thay đổi lời / luật ghi "đo bằng tỉ lệ Đúng với mình", nhưng chưa ai quay lại đo. Sổ này ghi cho mỗi
--     thay đổi: mã quyết định, NHÓM MÃ phiếu sẽ đo, ngày áp dụng, ngày kiểm (mặc định +28 ngày), và hai con số TRƯỚC
--     (56 ngày trước ngày áp dụng): số người đã bấm trong nhóm, số người không đồng ý — cùng cách đếm với 0047.
--   * Tới ngày kiểm, cron ngày đọc dòng đến hạn kèm số SAU (`bn_ket_qua_den_han`), gửi SỐ vào engine để kết luận
--     (luangiai/bo_nao.cham_ket_qua — luật tất định, có test), rồi ghi kết luận (`bn_ghi_cham`). Chưa đủ mẫu thì lùi
--     ngày kiểm 28 ngày, tối đa hai lần.
--   * Chỉ con số tổng: không khoá người dùng, không chữ người dùng. Bảng chỉ service role; người có vai trò quản trị
--     đọc qua `bn_ket_qua_xem()`. Không đổi bảng / hàm nào đang có; luật LG-ĐS không đổi.
--   * Chạy lại được. Chạy SAU 0047. Rollback: 0048_bn_ket_qua.down.sql.

create table if not exists bn_ket_qua (
    id          bigserial primary key,
    ma          text not null check (ma ~ '^[a-z0-9_]{2,40}$'),                          -- mã quyết định (vd bn_t1)
    nhom        text not null check (nhom ~ '^[a-z0-9_]+(\.[a-z0-9_+-]+){1,8}$'),        -- nhóm mã phiếu được đo
    loai        text not null default 'doi_song',
    ngay_ap     date not null,
    ngay_kiem   date not null,
    lan_lui     integer not null default 0 check (lan_lui between 0 and 2),
    truoc_nguoi integer not null default 0, truoc_kd integer not null default 0,
    sau_nguoi   integer, sau_kd integer,
    ket_luan    text not null default 'cho'
                check (ket_luan in ('cho', 'dat', 'khong_doi', 'xau_di', 'chua_du_mau')),
    cham_luc    timestamptz,
    tao_luc     timestamptz not null default now(),
    unique (ma, nhom)
);
alter table bn_ket_qua enable row level security;
revoke all on table bn_ket_qua from public, anon, authenticated;
revoke all on sequence bn_ket_qua_id_seq from public, anon, authenticated;

-- Số NGƯỜI đã bấm phiếu trong một nhóm mã và số người không đồng ý (luật "không đồng ý" như 0047), xét phiếu còn hạn có
-- LẦN BẤM GẦN NHẤT (`cap_nhat`) trong [p_tu, p_den): người bấm trước thay đổi rồi ĐỔI Ý sau thay đổi được tính vào số
-- SAU. Vì vậy phải ghi sổ (`bn_ghi_ket_qua`) NGAY khi thay đổi lên — ghi muộn thì phiếu đã đổi ý rời khỏi mốc TRƯỚC.
create or replace function bn_dem_nhom(p_nhom text, p_loai text, p_tu timestamptz, p_den timestamptz)
    returns table (nguoi integer, khong_dong integer)
    language sql stable security definer set search_path = '' as $$
    with n as (
        select k.khoa, count(*) as phieu, count(*) filter (where k.ket_qua = 'chua_dung') as cd
        from public.kiem_chung_phieu k
        where k.loai = p_loai and k.het_han > now() and k.cap_nhat >= p_tu and k.cap_nhat < p_den
          and (k.mau = p_nhom or left(k.mau, length(p_nhom) + 1) = p_nhom || '.')
        group by k.khoa
    )
    select count(*)::int, (count(*) filter (where n.cd > 0 and n.cd * 2 >= n.phieu))::int from n
$$;
revoke all on function bn_dem_nhom(text, text, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function bn_dem_nhom(text, text, timestamptz, timestamptz) to service_role;

-- Ghi một dòng sổ (đã có thì giữ nguyên — mốc TRƯỚC không bị tính lại). Ngày theo giờ Việt Nam.
create or replace function bn_ghi_ket_qua(p_ma text, p_nhom text, p_ngay_ap date, p_loai text default 'doi_song')
    returns bigint
    language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_tu timestamptz; d record;
begin
    v_tu := (p_ngay_ap::timestamp at time zone 'Asia/Ho_Chi_Minh');
    select * into d from public.bn_dem_nhom(p_nhom, p_loai, v_tu - interval '56 days', v_tu);
    insert into public.bn_ket_qua (ma, nhom, loai, ngay_ap, ngay_kiem, truoc_nguoi, truoc_kd)
    values (p_ma, p_nhom, p_loai, p_ngay_ap, p_ngay_ap + 28, d.nguoi, d.khong_dong)
    on conflict (ma, nhom) do nothing
    returning id into v_id;
    if v_id is null then
        select id into v_id from public.bn_ket_qua where ma = p_ma and nhom = p_nhom;
    end if;
    return v_id;
end $$;
revoke all on function bn_ghi_ket_qua(text, text, date, text) from public, anon, authenticated;
grant execute on function bn_ghi_ket_qua(text, text, date, text) to service_role;

-- Dòng đến hạn kiểm (chưa có kết luận cuối) kèm số SAU: phiếu tạo từ ngày áp dụng tới hết ngày kiểm.
create or replace function bn_ket_qua_den_han()
    returns table (id bigint, ma text, nhom text, lan_lui integer, truoc_nguoi integer, truoc_kd integer,
                   sau_nguoi integer, sau_kd integer)
    language sql stable security definer set search_path = '' as $$
    select k.id, k.ma, k.nhom, k.lan_lui, k.truoc_nguoi, k.truoc_kd, d.nguoi, d.khong_dong
    from public.bn_ket_qua k
    cross join lateral public.bn_dem_nhom(k.nhom, k.loai, k.ngay_ap::timestamp at time zone 'Asia/Ho_Chi_Minh',
                                          (k.ngay_kiem + 1)::timestamp at time zone 'Asia/Ho_Chi_Minh') d
    where k.ket_luan = 'cho' and k.ngay_kiem <= (now() at time zone 'Asia/Ho_Chi_Minh')::date
    order by k.ngay_kiem, k.id
    limit 200
$$;
revoke all on function bn_ket_qua_den_han() from public, anon, authenticated;
grant execute on function bn_ket_qua_den_han() to service_role;

-- Ghi kết luận engine trả. 'chua_du_mau' mà còn lượt lùi → lùi ngày kiểm 28 ngày, dòng vẫn 'cho'.
create or replace function bn_ghi_cham(p_id bigint, p_ket_luan text, p_sau_nguoi integer, p_sau_kd integer)
    returns text
    language plpgsql security definer set search_path = '' as $$
declare k public.bn_ket_qua%rowtype;
begin
    if p_ket_luan not in ('dat', 'khong_doi', 'xau_di', 'chua_du_mau') then
        raise exception 'ket_luan không hợp lệ';
    end if;
    select * into k from public.bn_ket_qua where id = p_id and ket_luan = 'cho' for update;
    if not found then
        return 'bo_qua';
    end if;
    if p_ket_luan = 'chua_du_mau' and k.lan_lui < 2 then
        update public.bn_ket_qua set lan_lui = lan_lui + 1, ngay_kiem = ngay_kiem + 28,
               sau_nguoi = p_sau_nguoi, sau_kd = p_sau_kd, cham_luc = now() where id = p_id;
        return 'lui';
    end if;
    update public.bn_ket_qua set ket_luan = p_ket_luan, sau_nguoi = p_sau_nguoi, sau_kd = p_sau_kd, cham_luc = now()
    where id = p_id;
    return p_ket_luan;
end $$;
revoke all on function bn_ghi_cham(bigint, text, integer, integer) from public, anon, authenticated;
grant execute on function bn_ghi_cham(bigint, text, integer, integer) to service_role;

-- Người có vai trò quản trị xem sổ (chỉ con số tổng).
create or replace function bn_ket_qua_xem()
    returns table (ma text, nhom text, ngay_ap date, ngay_kiem date, lan_lui integer, truoc_nguoi integer,
                   truoc_kd integer, sau_nguoi integer, sau_kd integer, ket_luan text)
    language plpgsql stable security definer set search_path = '' as $$
begin
    perform public.qt_can_vai_tro(array['chu_so_huu', 'bien_tap', 'tham_dinh', 'ho_tro', 'xem']);
    return query select k.ma, k.nhom, k.ngay_ap, k.ngay_kiem, k.lan_lui, k.truoc_nguoi, k.truoc_kd, k.sau_nguoi, k.sau_kd,
                        k.ket_luan
                 from public.bn_ket_qua k order by k.ngay_ap desc, k.ma, k.nhom limit 300;
end $$;
revoke all on function bn_ket_qua_xem() from public, anon;
grant execute on function bn_ket_qua_xem() to authenticated;

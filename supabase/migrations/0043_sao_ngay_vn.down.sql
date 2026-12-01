-- Rollback 0043_sao_ngay_vn.sql: trả thân sao_so_du_cua về bản 0025 (ngày theo múi giờ phiên), gỡ sao_ngay_vn().

create or replace function sao_so_du_cua(p_uid uuid) returns integer
    language plpgsql stable security definer set search_path = '' as $$
declare
    r record;
    v_khoa text[] := '{}';
    v_con integer[] := '{}';
    v_han date[] := '{}';
    v_n integer := 0;
    v_can integer;
    v_ngay date;
    v_dich text;
    v_i integer;
    v_chon integer;
    v_lay integer;
    v_no integer := 0;
    v_tong integer := 0;
begin
    if p_uid is null then return 0; end if;
    for r in select so_luong, khoa, het_han, tao_luc from public.so_cai_sao where user_id = p_uid order by tao_luc, id loop
        if r.so_luong > 0 then
            v_n := v_n + 1;
            v_khoa[v_n] := r.khoa; v_con[v_n] := r.so_luong; v_han[v_n] := r.het_han;
            continue;
        end if;
        v_can := -r.so_luong;
        v_ngay := r.tao_luc::date;
        v_dich := case when r.khoa ~ '^hoan:[0-9]+$' then 'mua:' || substr(r.khoa, 6)
                       when r.khoa like 'thu_hoi:%' then substr(r.khoa, 9) end;
        if v_dich is not null then
            for v_i in 1 .. v_n loop
                if v_khoa[v_i] = v_dich and v_con[v_i] > 0 then
                    v_lay := least(v_can, v_con[v_i]);
                    v_con[v_i] := v_con[v_i] - v_lay; v_can := v_can - v_lay;
                end if;
            end loop;
        end if;
        -- Phần còn lại: lô còn hạn vào ngày tiêu, hạn sớm nhất trước, lô không hạn (Sao mua) sau cùng.
        while v_can > 0 loop
            v_chon := null;
            for v_i in 1 .. v_n loop
                if v_con[v_i] > 0 and (v_han[v_i] is null or v_han[v_i] >= v_ngay) and (v_chon is null
                    or (v_han[v_i] is not null and (v_han[v_chon] is null or v_han[v_i] < v_han[v_chon]))) then
                    v_chon := v_i;
                end if;
            end loop;
            exit when v_chon is null;
            v_lay := least(v_can, v_con[v_chon]);
            v_con[v_chon] := v_con[v_chon] - v_lay; v_can := v_can - v_lay;
        end loop;
        v_no := v_no + v_can;   -- tiêu / thu hồi vượt số đang có (vd hoàn tiền sau khi đã tiêu) → số dư âm
    end loop;
    for v_i in 1 .. v_n loop
        if v_han[v_i] is null or v_han[v_i] >= current_date then v_tong := v_tong + v_con[v_i]; end if;
    end loop;
    return v_tong - v_no;
end
$$;


drop function if exists sao_ngay_vn();

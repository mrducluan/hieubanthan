-- Rollback cho 0048_bn_ket_qua.sql: bỏ sổ kết quả của bộ não (mất các dòng sổ; không đụng phiếu).
drop function if exists bn_ket_qua_xem();
drop function if exists bn_ghi_cham(bigint, text, integer, integer);
drop function if exists bn_ket_qua_den_han();
drop function if exists bn_ghi_ket_qua(text, text, date, text);
drop function if exists bn_dem_nhom(text, text, timestamptz, timestamptz);
drop table if exists bn_ket_qua;

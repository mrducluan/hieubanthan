-- Rollback cho 0046_bn_tin_hieu.sql: bỏ hai hàm và bảng sổ tín hiệu (chỉ là số tổng chụp lại — dữ liệu gốc không mất).
drop function if exists bn_tin_hieu(integer);
drop function if exists bn_chup_tin_hieu(integer);
drop table if exists bn_tin_hieu_tuan;

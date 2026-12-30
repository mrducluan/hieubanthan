-- Rollback cho 0047_bn_phieu_theo_nhom.sql: bỏ hàm gộp phiếu theo nhóm (không có bảng, không mất dữ liệu).
drop function if exists bn_phieu_theo_nhom(integer);

#!/usr/bin/env bash
# Kiểm thử migration trên Postgres thật (giả lập schema auth + vai trò anon/authenticated của Supabase):
#   1) chạy mọi migration 3 vòng liên tiếp (phải chạy lại được),  2) chạy *.down.sql ngược rồi lên lại,
#   3) gọi thử các hàm Sao (thu_sao.sql), quản trị QT-2 (thu_quan_tri.sql)… như người dùng thật.
# 0017 cần extension pgvector trên Postgres thử (Ubuntu: apt-get install postgresql-16-pgvector).
# Cần: psql + một Postgres ≥ 13 (tạo/xoá một database tạm). Kết nối theo biến libpq chuẩn:
#   PGHOST=localhost PGPORT=5432 PGUSER=postgres ./supabase/kiem_thu/chay.sh
set -euo pipefail
export PGOPTIONS="${PGOPTIONS:-} -c client_min_messages=warning"
cd "$(dirname "$0")/.."
DB="kiem_thu_migration_$$"
psql -d postgres -q -c "create database $DB"
trap 'psql -d postgres -q -c "drop database if exists $DB with (force)"' EXIT
P=(psql -d "$DB" -q -v ON_ERROR_STOP=1)
"${P[@]}" -f kiem_thu/gia_lap_supabase.sql
UP=$(ls migrations/*.sql | grep -v '\.down\.sql$' | sort)
for vong in 1 2 3; do for f in $UP; do "${P[@]}" -1 -f "$f" >/dev/null; done; echo "vòng $vong: OK"; done
for f in $(ls migrations/*.down.sql | sort -r); do "${P[@]}" -1 -f "$f" >/dev/null; done; echo "down: OK"
for f in $UP; do "${P[@]}" -1 -f "$f" >/dev/null; done; echo "lên lại: OK"
psql -d "$DB" -q -At -F ' | ' -f kiem_thu/thu_sao.sql
psql -d "$DB" -q -At -F ' | ' -f kiem_thu/thu_quan_tri.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_thanh_toan.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_sao_2.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_nhiem_vu.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_ho_so_0015.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_thanso_hoc.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_tuvi_hoc_0017.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_push_0019.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_push_0020.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_push_0035.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_push_0036.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_kiem_chung_0021.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_kiem_chung_sau_0022.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_sec2_0023.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_sec2_0024.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_sao_viral_0025.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_chong_gian_lan_0026.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_nap_dau_0027.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_hoi_vien_0028.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_chuyen_gia_0029.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_chuoi_huy_hieu_0030.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_nhat_ky_0031.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_nhat_ky_ghe_0032.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_ho_so_0033.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_kiem_chung_0034.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_cong_pay2s_0037.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_meta_0038.sql
psql -d "$DB" -q -At -F " | " -f kiem_thu/thu_gia_dinh_0039.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_goi_lan_dau_0040.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_google_0041.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_li_xi_tet_0042.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_sao_ngay_0043.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_push_0044.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_push_0045.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_bo_nao_0046.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_bo_nao_0047.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_bo_nao_0048.sql
psql -d "$DB" -q -At -F " | " -v ON_ERROR_STOP=1 -f kiem_thu/thu_bang_gia_2026_11.sql

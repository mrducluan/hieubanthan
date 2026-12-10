-- 0044 CHIEM-TINH-TRANSIT-DOC-SAU: Tầng 2 lưu bài đọc sâu Transit Chiêm tinh bản quyền (song ngữ VI–EN).
-- Kiến trúc 2 tầng:
--   • Tầng 1 (repo JSON `chiem_tinh_transit_kb.json` + `en/`): tóm tắt 2 dòng + điểm sáng + lưu ý + việc ứng dụng (0ms, công khai).
--   • Tầng 2 (bảng riêng tư này): bài đọc sâu đầy đủ có bản quyền (chỉ nạp từ kho cục bộ ngoài git qua `seed_chiem_tinh_transit_db.py`).
-- Bảo mật bản quyền: bật RLS, thu hồi toàn bộ quyền `public`/`anon`/`authenticated`; chỉ `service_role` (Engine/Backend) được đọc/ghi.
-- Rollback: 0044_chiem_tinh_transit_doc_sau.down.sql

create table if not exists public.chiem_tinh_transit_doc_sau (
    khoa text primary key,
    loai text not null check (loai in ('tong_quan', 'nha', 'goc_chieu')),
    hanh_tinh text not null,
    muc_tieu text,
    goc text check (goc is null or goc in ('trung_hop', 'luc_hop', 'vuong_goc', 'tam_hop', 'doi_xung')),
    tieu_de_vi text not null,
    tieu_de_en text not null,
    noi_dung_vi text not null,
    noi_dung_en text not null,
    nguon text not null default 'robert_hand_1976',
    trang_pdf integer,
    cap_nhat_luc timestamptz not null default now()
);

create index if not exists idx_ct_transit_doc_sau_ht
    on public.chiem_tinh_transit_doc_sau (hanh_tinh, loai);

alter table public.chiem_tinh_transit_doc_sau enable row level security;
revoke all on table public.chiem_tinh_transit_doc_sau from public, anon, authenticated;
grant select, insert, update, delete on table public.chiem_tinh_transit_doc_sau to service_role;

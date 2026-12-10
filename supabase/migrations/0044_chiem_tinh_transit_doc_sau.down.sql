-- Rollback 0044_chiem_tinh_transit_doc_sau.sql
drop index if exists public.idx_ct_transit_doc_sau_ht;
drop table if exists public.chiem_tinh_transit_doc_sau;

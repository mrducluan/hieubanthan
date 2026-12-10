# -*- coding: utf-8 -*-
"""Nạp dữ liệu Tầng 2 (bài đọc sâu Transit Chiêm tinh bản quyền) vào bảng riêng tư `chiem_tinh_transit_doc_sau` trên Supabase.

Tệp dữ liệu đầu vào (`--input`) LUÔN nằm ngoài git (VD `tmp/seed_saturn_doc_sau.json`) để không bao giờ đẩy nguyên văn sách lên repo public.
Chạy kiểm tra không ghi DB:
    python scripts/seed_chiem_tinh_transit_db.py --input /path/to/seed_saturn_doc_sau.json --dry-run
Chạy nạp thật (yêu cầu SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY):
    python scripts/seed_chiem_tinh_transit_db.py --input /path/to/seed_saturn_doc_sau.json
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

TRUONG_BAT_BUOC = ("khoa", "loai", "hanh_tinh", "tieu_de_vi", "tieu_de_en", "noi_dung_vi", "noi_dung_en")
LOAI_HOP_LE = {"tong_quan", "nha", "goc_chieu"}
GOC_HOP_LE = {None, "trung_hop", "luc_hop", "vuong_goc", "tam_hop", "doi_xung"}


def kiem_ban_ghi(ds: list[dict]) -> list[str]:
    loi: list[str] = []
    khoa_da_thay: set[str] = set()
    for i, r in enumerate(ds):
        if not isinstance(r, dict):
            loi.append(f"dòng {i}: không phải dict")
            continue
        for k in TRUONG_BAT_BUOC:
            if not isinstance(r.get(k), str) or not r[k].strip():
                loi.append(f"dòng {i} ({r.get('khoa')}): thiếu trường `{k}`")
        if r.get("loai") not in LOAI_HOP_LE:
            loi.append(f"dòng {i}: loai không hợp lệ `{r.get('loai')}`")
        if r.get("goc") not in GOC_HOP_LE:
            loi.append(f"dòng {i}: goc không hợp lệ `{r.get('goc')}`")
        kh = r.get("khoa", "")
        if kh in khoa_da_thay:
            loi.append(f"trùng khóa `{kh}`")
        khoa_da_thay.add(kh)
    return loi


def nap_len_supabase(ds: list[dict], *, url: str, service_key: str, kich_lo: int = 25) -> int:
    endpoint = f"{url.rstrip('/')}/rest/v1/chiem_tinh_transit_doc_sau?on_conflict=khoa"
    tong = 0
    for i in range(0, len(ds), kich_lo):
        lo = ds[i : i + kich_lo]
        body = json.dumps(lo, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            endpoint,
            data=body,
            method="POST",
            headers={
                "apikey": service_key,
                "Authorization": f"Bearer {service_key}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=minimal",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            if resp.status not in (200, 201, 204):
                raise RuntimeError(f"Supabase trả HTTP {resp.status} ở lô {i}")
        tong += len(lo)
    return tong


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Seed Tầng 2 bài đọc sâu Transit vào Supabase")
    ap.add_argument("--input", required=True, help="Đường dẫn file JSON ngoài git")
    ap.add_argument("--dry-run", action="store_true", help="Chỉ kiểm schema, không gọi Supabase")
    args = ap.parse_args(argv)

    p = Path(args.input)
    if not p.exists():
        print(f"Không tìm thấy tệp đầu vào: {p}", file=sys.stderr)
        return 2
    ds = json.loads(p.read_text(encoding="utf-8"))
    if not isinstance(ds, list) or not ds:
        print("Tệp đầu vào phải là mảng JSON không rỗng.", file=sys.stderr)
        return 2
    loi = kiem_ban_ghi(ds)
    if loi:
        print(f"Lỗi kiểm định ({len(loi)}):", file=sys.stderr)
        for x in loi[:20]:
            print("  -", x, file=sys.stderr)
        return 1
    if args.dry_run:
        print(f"✓ Dry-run ĐẠT: {len(ds)} bản ghi hợp lệ (sẵn sàng nạp vào `chiem_tinh_transit_doc_sau`).")
        return 0

    url = os.environ.get("SUPABASE_URL", "").strip()
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not key:
        print("Thiếu biến môi trường SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.", file=sys.stderr)
        return 2
    try:
        n = nap_len_supabase(ds, url=url, service_key=key)
    except urllib.error.HTTPError as e:
        print(f"Lỗi HTTP Supabase {e.code}: {e.read().decode('utf-8', 'ignore')[:400]}", file=sys.stderr)
        return 1
    print(f"✓ Đã upsert {n} bản ghi vào `chiem_tinh_transit_doc_sau`.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

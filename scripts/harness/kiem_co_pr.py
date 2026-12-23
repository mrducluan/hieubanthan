#!/usr/bin/env python3
"""Ý 6 (2026-12-23) — cửa CỠ PR LỜI: một PR kho tri thức phải nhỏ tới mức có người đọc hết được.

Bài học 13 đợt soát KB: PR đổi vài trăm câu cùng lúc với mã làm golden đổi hàng chục nghìn dòng, ghi "có chủ đích" là xong —
không ai kiểm lại được, lưới golden mất tác dụng. Cửa này đếm trên diff:
  1. câu lời tiếng Việt MỚI hoặc ĐỔI trong `engine/app/kb/data/*.json` ≤ 100 (câu chỉ dời chỗ, sửa bản phủ `en/` không tính;
     tệp kho nguồn, tệp do script sinh không tính);
  2. PR có trên 20 câu đổi thì không sửa cùng lúc trên 60 dòng mã `engine/app/**/*.py` (sổ `do_tin.py` không tính) — tách PR
     mã và PR lời, để golden của PR lời chỉ đổi vì lời.
Cần vượt thật thì ghi trong mô tả PR một dòng `Ngoại lệ cỡ PR: <lý do cụ thể>` (từ 30 ký tự) — vượt có lý do, không vượt âm thầm.

Dùng:  BODY="$(cat mo_ta.md)" python3 scripts/harness/kiem_co_pr.py [base] [head]     (mặc định origin/main HEAD)
"""
from __future__ import annotations

import collections
import json
import os
import re
import subprocess
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[2]
KB = "engine/app/kb/data/"
MAY_SINH = {"ngay_cap_nhat.json", "slug_en.json", "ten_en.json", "thuat_ngu_en.json", "dong_thuan_thong_ke.json", "tham_dinh.json"}
TRAN_CAU, CAU_LAN, TRAN_MA = 100, 20, 60
AM_TIET = 6          # nhãn, mã, tên mục ngắn hơn không tính là câu
BO_KHOA = {"han", "am", "trich", "nguon", "source_id", "school_id", "ma", "id", "slug", "trang_thai", "tu_khoa"}


def cau(o, khoa: str = "") -> list[str]:
    """Mọi câu lời trong một tệp KB (bỏ khoá kỹ thuật, câu Hán, phiên âm)."""
    if isinstance(o, dict):
        return [s for k, v in o.items() if not k.startswith("_") and k not in BO_KHOA for s in cau(v, k)]
    if isinstance(o, list):
        return [s for v in o for s in cau(v, khoa)]
    return [o] if isinstance(o, str) and len(o.split()) >= AM_TIET else []


def doi_cau(cu: dict[str, str | None], moi: dict[str, str | None]) -> dict[str, int]:
    """{tệp: số câu mới / đổi}. So theo CẢ LƯỢT các tệp đổi, nên câu dời từ tệp này sang tệp kia không tính."""
    co = collections.Counter(s for v in cu.values() if v for s in cau(json.loads(v)))
    ra: dict[str, int] = {}
    for t in sorted(moi):
        for s in cau(json.loads(moi[t] or "{}")):
            if co[s] > 0:
                co[s] -= 1
            else:
                ra[t] = ra.get(t, 0) + 1
    return ra


def kiem(so_cau: int, so_ma: int, body: str) -> list[str]:
    loi = []
    if so_cau > TRAN_CAU:
        loi.append(f"{so_cau} câu lời mới / đổi, trần là {TRAN_CAU} — chia thành nhiều PR")
    if so_cau > CAU_LAN and so_ma > TRAN_MA:
        loi.append(f"{so_cau} câu lời đi cùng {so_ma} dòng mã engine — tách PR mã và PR lời")
    m = re.search(r"^\s*(?:[-*]\s*)?Ngoại lệ cỡ PR:\s*(.+)$", body or "", re.M)
    return [] if m and len(m.group(1).strip()) >= 30 else loi


def _git(*a: str) -> str | None:
    r = subprocess.run(["git", *a], cwd=GOC, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def do(base: str, head: str) -> tuple[dict[str, int], int]:
    goc = (_git("merge-base", base, head) or base).strip()
    tep = [t for t in (_git("diff", "--name-only", goc, head, "--", KB) or "").split()
           if t.endswith(".json") and "/" not in t[len(KB):] and t[len(KB):] not in MAY_SINH]
    ds = doi_cau({t: _git("show", f"{goc}:{t}") for t in tep}, {t: _git("show", f"{head}:{t}") for t in tep})
    ma = 0
    for d in (_git("diff", "--numstat", goc, head, "--", "engine/app") or "").splitlines():
        them, bot, t = d.split("\t", 2)
        if t.endswith(".py") and not t.endswith("kb/do_tin.py") and them.isdigit():
            ma += int(them) + int(bot)
    return ds, ma


if __name__ == "__main__":
    b = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("BASE_SHA") or "origin/main"
    h = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("HEAD_SHA") or "HEAD"
    ds, ma = do(b, h)
    n = sum(ds.values())
    print(f"Lời mới / đổi: {n} câu ({', '.join(f'{t[len(KB):]} {c}' for t, c in ds.items()) or 'không có'}); mã engine: {ma} dòng.")
    sai = kiem(n, ma, os.environ.get("BODY", ""))
    if sai:
        print("Cửa cỡ PR ĐỎ:", *(f"  - {x}" for x in sai), "  (vượt có lý do: thêm dòng `Ngoại lệ cỡ PR: …` vào mô tả)", sep="\n", file=sys.stderr)
        sys.exit(1)
    print("Cửa cỡ PR: đạt.")

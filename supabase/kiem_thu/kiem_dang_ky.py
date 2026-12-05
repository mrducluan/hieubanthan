#!/usr/bin/env python3
"""HARNESS đợt 1 — cửa sổ đăng ký migration (chạy trong CI job `supabase` + `scripts/truoc-khi-day.sh`).

Migration là việc chủ dự án phải TỰ chạy trên Supabase production, nên mỗi migration mới phải đủ bốn thứ để anh chạy
được và biết đã chạy chưa (lỗi lọt ở PR #449: 0044 thiếu cả bốn):
  1. tệp rollback  NNNN_*.down.sql                     (CLAUDE.md: "Mọi migration có rollback")
  2. tệp test      kiem_thu/thu_*NNNN*.sql, được chay.sh gọi
  3. dấu hiệu      dòng 'NNNN …' trong kiem_thu/da_chay_chua.sql VÀ mục so: "NNNN" trong web/lib/migration-qt.ts —
                   hoặc migration ghi rõ `-- dau-hieu: khong <lý do>` (vd chỉ đổi quyền, API không nhìn thấy)
  4. việc của anh  tên tệp NNNN_… nhắc trong docs/VIEC-CUA-ANH.md
Áp từ MOC (0044) trở đi; migration cũ được miễn mục 2–4 (đã chạy trên production). Mục 1 và số không trùng áp cho mọi tệp.
Chỉ đọc tệp, không cần Postgres:  python3 supabase/kiem_thu/kiem_dang_ky.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

MOC = 44
_TEN = re.compile(r"^(\d{4})_[a-z0-9_]+\.sql$")


def kiem(goc: Path, moc: int = MOC) -> list[str]:
    mig = goc / "supabase" / "migrations"
    kt = goc / "supabase" / "kiem_thu"
    chay = (kt / "chay.sh").read_text(encoding="utf-8") if (kt / "chay.sh").exists() else ""
    dau = (kt / "da_chay_chua.sql").read_text(encoding="utf-8") if (kt / "da_chay_chua.sql").exists() else ""
    qt_tep = goc / "web" / "lib" / "migration-qt.ts"
    qt = qt_tep.read_text(encoding="utf-8") if qt_tep.exists() else ""
    viec_tep = goc / "docs" / "VIEC-CUA-ANH.md"
    viec = viec_tep.read_text(encoding="utf-8") if viec_tep.exists() else ""

    loi: list[str] = []
    so_da_thay: dict[str, str] = {}
    for p in sorted(mig.glob("*.sql")):
        if p.name.endswith(".down.sql"):
            len_tep = mig / p.name.replace(".down.sql", ".sql")
            if not len_tep.exists():
                loi.append(f"{p.name}: có tệp rollback nhưng không có migration lên tương ứng")
            continue
        m = _TEN.match(p.name)
        if not m:
            loi.append(f"{p.name}: tên phải dạng NNNN_ten_thuong.sql")
            continue
        so = m.group(1)
        if so in so_da_thay:
            loi.append(f"{p.name}: trùng số {so} với {so_da_thay[so]}")
        so_da_thay[so] = p.name
        if not (mig / f"{p.stem}.down.sql").exists():
            loi.append(f"{p.name}: thiếu {p.stem}.down.sql (mọi migration có rollback)")
        if int(so) < moc:
            continue
        nguon = p.read_text(encoding="utf-8")
        tests = [t.name for t in kt.glob(f"thu_*{so}*.sql")]
        if not tests:
            loi.append(f"{p.name}: thiếu tệp test supabase/kiem_thu/thu_*{so}*.sql")
        elif not any(t in chay for t in tests):
            loi.append(f"{p.name}: {', '.join(tests)} chưa được supabase/kiem_thu/chay.sh gọi")
        khong_dau = re.search(r"^--\s*dau-hieu:\s*khong\s+\S", nguon, re.M)
        if not khong_dau:
            if not re.search(rf"\('{so}\s", dau):
                loi.append(f"{p.name}: thiếu dòng '{so} …' trong supabase/kiem_thu/da_chay_chua.sql "
                           "(hoặc ghi `-- dau-hieu: khong <lý do>` trong migration)")
            if f'so: "{so}"' not in qt:
                loi.append(f"{p.name}: thiếu mục so: \"{so}\" trong web/lib/migration-qt.ts "
                           "(hoặc ghi `-- dau-hieu: khong <lý do>` trong migration)")
        if p.stem not in viec:
            loi.append(f"{p.name}: docs/VIEC-CUA-ANH.md chưa nhắc chủ dự án chạy {p.stem}.sql")
    # Số phải liền mạch: thiếu số ở giữa thường là migration bị xoá / đổi tên nhầm.
    so_list = sorted(int(s) for s in so_da_thay)
    for a, b in zip(so_list, so_list[1:]):
        if b - a > 1 and b >= moc:
            loi.append(f"thiếu migration số {a + 1:04d}…{b - 1:04d} (số phải liền mạch)")
    return loi


if __name__ == "__main__":
    goc = Path(__file__).resolve().parents[2]
    ds = kiem(goc)
    if ds:
        print("Cửa sổ đăng ký migration ĐỎ:", file=sys.stderr)
        for d in ds:
            print("  " + d, file=sys.stderr)
        sys.exit(1)
    print("Cửa sổ đăng ký migration: đạt.")

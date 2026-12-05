"""HARNESS đợt 1 — test cửa mô tả PR (scripts/harness/kiem_mo_ta_pr.py)."""
from __future__ import annotations

import importlib.util
from pathlib import Path

GOC = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("kiem_mo_ta_pr", GOC / "scripts" / "harness" / "kiem_mo_ta_pr.py")
kmt = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(kmt)  # type: ignore[union-attr]

# Rút gọn đúng mô tả PR #449 (phần kiểm chứng giữ nguyên chữ).
MO_TA_449 = """## Mục tiêu (PR 3 — đợt cuối sau kiểm toán #413–#421)
### 1. Chữ Hán & phông chữ
- web/lib/chu-han.ts: mở rộng dải chữ Hán sang CJK Ext-B+.
## Kiểm chứng
- `npm run typecheck`: **0 lỗi**.
- `npm test`: **164/164 passed**.
- Lưu ý: kiểm chứng trực quan 390px (tooltip `ThuatNgu` lật phải, chip `km-hop-viec` 44px) và chạy thử migration `0044` sẽ được xác nhận trực tiếp trên job `e2e`, `supabase` và Vercel Preview của PR này.
"""

MO_TA_TOT = """## Vì sao
Tooltip tràn màn hình.
## Thay đổi
- Kẹp tooltip vào màn hình.
## Bằng chứng
| Tuyên bố | Bằng chứng |
| --- | --- |
| Tooltip không tràn ở 360 / 390px | `web/e2e/cong-bo-cuc.spec.ts` (gỡ nợ tooltip) |
| CSS bố cục không tăng | đo: 67246 byte (`web/ngan-sach.json`) |
## Chưa kiểm được
Chưa thử trên iPhone thật — sẽ được xác nhận khi anh mở trên máy.
## Deploy
Chỉ web.
"""
DOI = {"web/components/hoi/ThuatNgu.tsx", "web/e2e/no-bo-cuc.json"}


def test_mo_ta_pr_449_bi_chan():
    loi = kmt.kiem(MO_TA_449, {"web/lib/chu-han.ts"})
    assert any("Bằng chứng" in x for x in loi)
    assert any("hứa kiểm sau" in x and "sẽ được xác nhận" in x for x in loi)


def test_mo_ta_dung_mau_qua():
    # Hứa ở mục "Chưa kiểm được" là được phép; test có sẵn trong repo được nhận làm bằng chứng.
    assert kmt.kiem(MO_TA_TOT, DOI) == []


def test_dong_bang_chung_khong_chi_ra_gi_bi_chan():
    body = MO_TA_TOT.replace("`web/e2e/cong-bo-cuc.spec.ts` (gỡ nợ tooltip)", "đã kiểm kỹ trên máy")
    loi = kmt.kiem(body, DOI)
    assert len(loi) == 1 and "Tooltip không tràn" in loi[0]


def test_duong_dan_trong_diff_duoc_nhan():
    body = MO_TA_TOT.replace("`web/e2e/cong-bo-cuc.spec.ts` (gỡ nợ tooltip)", "`web/components/hoi/ThuatNgu.tsx`")
    assert kmt.kiem(body, DOI) == []


def test_mau_pr_trong_repo_du_muc():
    mau = (GOC / ".github" / "pull_request_template.md").read_text(encoding="utf-8")
    muc = kmt.tach_muc(mau)
    for m in kmt.MUC:
        assert kmt._muc(muc, m) is not None, m


def test_trich_lai_loi_hua_cua_pr_khac_khong_bi_tinh():
    body = MO_TA_TOT.replace("Tooltip tràn màn hình.", 'PR #449 hứa "sẽ được xác nhận trên job e2e" mà không thêm test.')
    assert kmt.kiem(body, DOI) == []
    body2 = MO_TA_TOT.replace("Tooltip tràn màn hình.", "Phần 390px sẽ được xác nhận trên CI.")
    assert any("hứa kiểm sau" in x for x in kmt.kiem(body2, DOI))

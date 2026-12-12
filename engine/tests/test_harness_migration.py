"""HARNESS đợt 1 — test cửa sổ đăng ký migration (supabase/kiem_thu/kiem_dang_ky.py).

Ca đỏ dựng lại đúng migration 0044 của PR #449 (chỉ có tệp lên + tệp xuống) — cửa phải chặn.
"""
from __future__ import annotations

import importlib.util
import shutil
from pathlib import Path

import pytest

GOC = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("kiem_dang_ky", GOC / "supabase" / "kiem_thu" / "kiem_dang_ky.py")
kdk = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(kdk)  # type: ignore[union-attr]


@pytest.fixture()
def kho(tmp_path: Path) -> Path:
    """Bản sao tối thiểu của repo: migration + kiem_thu + migration-qt.ts + VIEC-CUA-ANH.md."""
    for rel in ["supabase/migrations", "supabase/kiem_thu"]:
        shutil.copytree(GOC / rel, tmp_path / rel)
    for rel in ["web/lib/migration-qt.ts", "docs/VIEC-CUA-ANH.md"]:
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(GOC / rel, tmp_path / rel)
    return tmp_path


def _so_moi(kho: Path) -> str:
    """Số migration kế tiếp (không trùng migration thật đang có — repo thêm migration thì test vẫn đúng)."""
    so = [int(p.name[:4]) for p in (kho / "supabase" / "migrations").glob("*.sql") if p.name[:4].isdigit()]
    return f"{max(so) + 1:04d}"


def test_repo_that_dat():
    assert kdk.kiem(GOC) == []


def test_migration_0044_cua_pr_449_bi_chan(kho: Path):
    mig, n = kho / "supabase" / "migrations", _so_moi(kho)
    (mig / f"{n}_sao_ngay_vn_quyen.sql").write_text(
        "revoke all on function public.sao_ngay_vn() from public, anon, authenticated;\n", encoding="utf-8")
    (mig / f"{n}_sao_ngay_vn_quyen.down.sql").write_text(
        "grant execute on function public.sao_ngay_vn() to public;\n", encoding="utf-8")
    loi = kdk.kiem(kho)
    assert any("thiếu tệp test" in x for x in loi)
    assert any("da_chay_chua.sql" in x for x in loi)
    assert any("migration-qt.ts" in x for x in loi)
    assert any("VIEC-CUA-ANH.md" in x for x in loi)


def test_migration_moi_du_bon_thu_thi_qua(kho: Path):
    mig, kt, n = kho / "supabase" / "migrations", kho / "supabase" / "kiem_thu", _so_moi(kho)
    (mig / f"{n}_vi_du.sql").write_text("-- dau-hieu: khong chỉ đổi quyền, API không nhìn thấy\nselect 1;\n", encoding="utf-8")
    (mig / f"{n}_vi_du.down.sql").write_text("select 1;\n", encoding="utf-8")
    (kt / f"thu_vi_du_{n}.sql").write_text("select 1;\n", encoding="utf-8")
    with (kt / "chay.sh").open("a", encoding="utf-8") as f:
        f.write(f'psql -d "$DB" -v ON_ERROR_STOP=1 -f kiem_thu/thu_vi_du_{n}.sql\n')
    with (kho / "docs" / "VIEC-CUA-ANH.md").open("a", encoding="utf-8") as f:
        f.write(f"- [ ] chạy {n}_vi_du.sql\n")
    assert kdk.kiem(kho) == []


def test_thieu_rollback_va_trung_so_bi_chan(kho: Path):
    mig = kho / "supabase" / "migrations"
    (mig / "0043_trung_so.sql").write_text("select 1;\n", encoding="utf-8")
    loi = kdk.kiem(kho)
    assert any("trùng số 0043" in x for x in loi)
    assert any("thiếu 0043_trung_so.down.sql" in x for x in loi)

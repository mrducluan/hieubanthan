"""HARNESS đợt 2 — cửa cho lỗi lọt CD-C3 (docs/harness/LOI-LOT.md).

Golden đầu ra đóng băng đồng hồ bằng cách thay tên `datetime` CẤP MODULE của các module `app.*` (tests/_dau_ra.dong_bang).
Hàm nào tự `import datetime` BÊN TRONG thân rồi gọi `.now()` / `.today()` thì đọc đồng hồ thật, bộ đóng băng không với tới:
golden đổi theo ngày chạy (CD-C3: `config.hom_nay_vn` làm golden Thần số hỏng khi sang tháng). Riêng `config.hom_nay_vn`, sau
CD-C3 bộ đóng băng thay luôn cả hàm (tests/_dau_ra.py) — cửa này giữ cho MỌI hàm khác trong `app/` không lặp lại lỗi đó.

Phạm vi (cố ý): chỉ lời gọi qua tên `datetime` / `date` import trong hàm. Không bắt `time.time()` (engine dùng hợp lệ để đo
thời gian, hạn mức — bộ đóng băng cũng không thay), không bắt gán bí danh rồi gọi (`x = datetime; x.now()`).
"""
from __future__ import annotations

import ast
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"
_DOC_DONG_HO = {"now", "today", "utcnow"}


def doc_dong_ho_trong_ham(nguon: str) -> list[tuple[int, str]]:
    """Các lời gọi đọc đồng hồ qua tên `datetime` được import ngay trong thân hàm (bộ đóng băng không thay được)."""
    ds: list[tuple[int, str]] = []
    for f in ast.walk(ast.parse(nguon)):
        if not isinstance(f, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        ten: set[str] = set()
        for n in ast.walk(f):
            if isinstance(n, ast.Import):
                ten |= {a.asname or a.name for a in n.names if a.name == "datetime"}
            elif isinstance(n, ast.ImportFrom) and n.module == "datetime":
                ten |= {a.asname or a.name for a in n.names}
        if not ten:
            continue
        for n in ast.walk(f):
            if (isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr in _DOC_DONG_HO
                    and ast.unparse(n.func.value).split(".")[0] in ten):
                ds.append((n.lineno, ast.unparse(n.func)))
    return ds


def test_dung_lai_loi_cd_c3():
    # Đúng hình dạng hàm `config.hom_nay_vn` trước CD-C3.
    cu = (
        "def hom_nay_vn():\n"
        "    from datetime import datetime, timedelta, timezone\n"
        "    return datetime.now(timezone(timedelta(hours=7))).date()\n"
    )
    assert doc_dong_ho_trong_ham(cu) == [(3, "datetime.now")]
    assert doc_dong_ho_trong_ham("def f():\n    import datetime as d\n    return d.date.today()\n") == [(3, "d.date.today")]


def test_import_trong_ham_khong_doc_dong_ho_thi_qua():
    # Dựng ngày cố định trong hàm là được — chỉ đọc đồng hồ mới lọt bộ đóng băng.
    assert doc_dong_ho_trong_ham("def f(n):\n    import datetime as dt\n    return dt.date(n, 1, 1)\n") == []
    assert doc_dong_ho_trong_ham("import datetime as dt\ndef f():\n    return dt.datetime.now()\n") == []


def test_engine_app_khong_doc_dong_ho_qua_import_trong_ham():
    vi_pham = [
        f"{p.relative_to(APP.parent)}:{dong} {loi}"
        for p in sorted(APP.rglob("*.py"))
        for dong, loi in doc_dong_ho_trong_ham(p.read_text(encoding="utf-8"))
    ]
    assert not vi_pham, (
        "Đọc đồng hồ qua `datetime` import TRONG hàm — golden không đóng băng được (CD-C3). Import ở đầu module, "
        f"hoặc dùng config.hom_nay_vn(): {vi_pham}"
    )

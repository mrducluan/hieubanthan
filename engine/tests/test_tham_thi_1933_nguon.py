"""Khoá nguyên văn Tăng Quảng Thẩm Thị Huyền Không Học (1933, Public Domain)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "fixtures" / "nguon" / "tham_thi_huyen_khong_1933.json"
HK_KB = ROOT / "app" / "kb" / "data" / "phongthuy_huyen_khong.json"

_BM1_BAD = re.compile(r"fengshui-xuankong-kb|trang_pdf|avg_conf|đã thẩm định|OCR", re.I)


def _ghep_nguon() -> str:
    fx = json.loads(FIXTURE.read_text(encoding="utf-8"))
    assert fx["ban_quyen"] == "public_domain"
    assert fx["nam_xuat_ban"] == 1933
    assert fx["can_doi_chieu"] is True
    assert fx["phien_am_ai"] is True
    return "\n".join(
        m["van"] for s in fx["sach"].values() for m in s["noi_dung"]
    )


def test_moi_cau_khop_nguyen_van_1933():
    nguon = _ghep_nguon()
    kb = json.loads(HK_KB.read_text(encoding="utf-8"))

    # 1. the_quai & thanh_mon (nằm trong nguyen_tac_tham_thi_1933 để không đổi khung API hiện hành)
    for k in ("the_quai", "thanh_mon"):
        nv = kb["nguyen_tac_tham_thi_1933"][k]
        assert nv["han"] in nguon, f"{k}.nguyen_van.han không khớp kho nguồn 1933"
        assert nv["y_doi_thuong"].strip()
        assert not _BM1_BAD.search(json.dumps(nv, ensure_ascii=False))

    # 2. 7 nguyên tắc cốt lõi (the_quai, thanh_mon + 5 nguyên tắc)
    nt = kb["nguyen_tac_tham_thi_1933"]
    assert len(nt) == 7
    for ma, item in nt.items():
        assert item["han"] in nguon, f"{ma}.han không khớp kho nguồn 1933"
        assert item["y_doi_thuong"].strip()
        assert not _BM1_BAD.search(json.dumps(item, ensure_ascii=False))

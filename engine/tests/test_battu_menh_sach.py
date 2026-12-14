"""ĐO-3: bộ đề mệnh mẫu Bát tự lấy từ cổ thư (`fixtures/golden/battu_menh_sach.json`).

Khoá: mỗi đề truy được về đúng thiên sách, tứ trụ hợp lệ, nhãn trong tập cho phép, tệp khớp script dựng lại.
"""
from __future__ import annotations

import importlib.util
import json
from pathlib import Path

import pytest

ENGINE = Path(__file__).resolve().parents[1]
_spec = importlib.util.spec_from_file_location("de_menh_mau_bat_tu", ENGINE / "scripts" / "de_menh_mau_bat_tu.py")
dm = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(dm)

BO = json.loads((ENGINE / "fixtures" / "golden" / "battu_menh_sach.json").read_text("utf-8"))


@pytest.fixture(scope="module")
def van_thien() -> dict:
    ra = {}
    for ma in dm.SACH:
        d = json.loads((dm.NGUON / f"{ma}.json").read_text("utf-8"))
        for i, th in enumerate(d["thien"]):
            if isinstance(th.get("van"), str):
                ra[(ma, th.get("ten", i))] = dm.chuan_van(th["van"])
    return ra


def test_tep_khop_script_dung_lai():
    assert dm.dung_bo_de() == BO, "chạy lại scripts/de_menh_mau_bat_tu.py rồi commit tệp mới"


def test_id_duy_nhat_va_so_menh():
    ids = [m["id"] for m in BO["menh"]]
    assert len(ids) == len(set(ids)) == BO["so_menh"]
    assert BO["can_doi_chieu"] is True


def test_moi_tu_tru_hop_le():
    for m in BO["menh"]:
        assert dm.hop_le(tuple(m["tru"])), m["id"]


def test_trich_la_chuoi_con_cua_dung_thien(van_thien):
    for m in BO["menh"]:
        ma = m["tep"].removesuffix(".json")
        assert ma in dm.SACH, m["id"]
        assert m["trich"] in van_thien[(ma, m["thien"])], m["id"]
        assert m["trich"].startswith(m["tru"][0]), m["id"]


def test_nhan_trong_tap_cho_phep():
    cach_hop_le = set(dm.THIEN_CACH.values())
    for m in BO["menh"]:
        n = m["nhan"]
        assert set(n) <= {"than", "cach", "ngoai"}, m["id"]
        if "than" in n:
            assert n["than"]["gia_tri"] in {"vuong", "nhuoc"}
            assert n["than"]["cum"] and all(c in dm.CUM_VUONG + dm.CUM_NHUOC for c in n["than"]["cum"])
        if "cach" in n:
            assert n["cach"]["gia_tri"] in cach_hop_le
        if "ngoai" in n:
            assert n["ngoai"]["gia_tri"] in {"tong", "hoa"}


def test_luat_nhan_than_bo_cau_phu_dinh_va_van():
    assert dm._nhan_than("此造身旺用財")[0] == "vuong"
    assert dm._nhan_than("似乎殺重身輕不知")[0] is None      # ước đoán, phủ định
    assert dm._nhan_than("運行南方身旺")[0] is None          # nói về vận
    assert dm._nhan_than("又趕身衰运")[0] is None            # cụm đứng trước 运
    assert dm._nhan_than("身旺而又身弱")[0] is None          # hai nhóm trái nhau → không nhãn


def test_engine_cham_tren_moi_de():
    for m in BO["menh"][:200]:
        e = dm.engine_cham(m["tru"])
        assert e["than"] in {"vuong", "nhuoc", "trung_hoa"}
        assert isinstance(e["cach"], str)

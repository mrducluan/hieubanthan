"""CD-C · tải thẻ khi mở: bài luận chỉ mang phần tóm của khối "Các cách đọc khác", route /luan-giai/cach-doc trả thẻ đầy
đủ — hai lối cùng một bộ tính nên phải khớp nhau từng chương."""
from __future__ import annotations

from fastapi.testclient import TestClient

from app.luangiai import cach_doc_tai
from app.main import app

_C = TestClient(app)
_LA = {"birth_date": "1990-06-15", "birth_time": "08:30", "gender": "nu", "vung": "north"}
_XEM = "2026-11-30"


def _hai(duong: str) -> tuple[dict, dict]:
    bc = _C.post(f"/v1/{duong}/luan-giai", json={"la_so": _LA, "ngay_xem": _XEM}).json()
    the = _C.post(f"/v1/{duong}/luan-giai/cach-doc", json={"la_so": _LA, "ngay_xem": _XEM}).json()
    return bc, the


def test_tom_khop_the_ca_hai_mang():
    for duong in ("tuvi", "battu"):
        bc, the = _hai(duong)
        tom = {c["ma"]: c["cach_doc"] for c in bc["chuong"] if c.get("cach_doc")}
        day = {c["ma"]: c["cach_doc"] for c in the["chuong"]}
        assert tom and set(tom) == set(day), duong
        for ma, t in tom.items():
            assert t["tai"] is True and "the" not in t, (duong, ma)
            assert t["so_the"] == len(day[ma]["the"]), (duong, ma)
            assert t["phai"] == list(dict.fromkeys(x["phai"] for x in day[ma]["the"])), (duong, ma)
            assert t["gap_nhau"] == day[ma]["gap_nhau"], (duong, ma)
            assert t["nhan"] == list(dict.fromkeys(x["nhan"] for x in day[ma]["the"])), (duong, ma)
            assert cach_doc_tai.tom(day[ma]) == t, (duong, ma)


def test_route_the_khong_nhan_truong_la():
    r = _C.post("/v1/tuvi/luan-giai/cach-doc", json={"la_so": _LA, "chuong": "su_nghiep"})
    assert r.status_code == 422


def test_cung_chieu_chi_khi_hai_phai_cung_mot_huong():
    the = [{"phai": "to_hop", "huong": "thuan"}, {"phai": "duong_bay", "huong": "thuan"}, {"phai": "sach_xua", "huong": None}]
    assert cach_doc_tai.tom({"the": the})["cung_chieu"] == 2
    the[1]["huong"] = "can_chu_y"
    assert "cung_chieu" not in cach_doc_tai.tom({"the": the})
    assert "cung_chieu" not in cach_doc_tai.tom({"the": the[:1]})

# -*- coding: utf-8 -*-
"""HC-2e (chủ dự án 2026-12-04) — điều người dùng TỰ KHAI (tình trạng · con cái · công việc) vào "Chân dung tổng hợp".
Test viết TRƯỚC. Luật giữ của HC-2: không suy đoán, engine không lưu, đầu ra không mang mã giá trị đã khai, mã kiểm chứng
không mang điều khai, dưới 16 tuổi không dùng; không đổi mức, ma trận."""
from __future__ import annotations

import json
import re

import pytest
from fastapi.testclient import TestClient

from app.luangiai import hoan_canh as hc
from app.main import app

C = TestClient(app)
LA = {"birth_date": "1960-05-17", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}
XEM = "2026-11-02"
HUU = {"cong_viec": "nghi_huu"}
GIA_TRI = set(hc.TINH_TRANG_KHAI + hc.CON_CAI + hc.CONG_VIEC) - {"doc_than", "co_doi", "kinh_doanh"}


def _cd(khai: dict | None = None, la: dict | None = None) -> dict:
    r = C.post("/v1/chan-dung", json={"la_so": {**(la or LA), **(khai or {})}, "ngay_xem": XEM})
    assert r.status_code == 200, r.text
    return r.json()


def _hop(bc):
    return [h for c in bc["chuong"] for h in c.get("hop") or []]


@pytest.mark.parametrize("khai", [HUU, {"tinh_trang": "ket_hon"}, {"tinh_trang": "goa", "con_cai": "con_lon"},
                                  {"tinh_trang": "doc_than", "con_cai": "chua_co", "cong_viec": "tim_viec"}])
def test_khong_lo_gia_tri(khai):
    s = json.dumps(_cd(khai), ensure_ascii=False)
    for v in GIA_TRI:
        assert f'"{v}"' not in s, v


def test_khong_khai_nhu_cu():
    assert _cd() == _cd({})


def test_ma_tran_va_muc_khong_doi():
    a, b = _cd(), _cd(HUU)
    assert a["ma_tran"] == b["ma_tran"]
    assert [c.get("muc") for c in a["chuong"]] == [c.get("muc") for c in b["chuong"]]


def test_ma_kiem_chung_khong_mang_khai():
    for h in _hop(_cd({"tinh_trang": "ket_hon", **HUU})):
        for v in GIA_TRI:
            assert not re.search(rf"(?<![a-z]){v}(?![a-z])", h.get("ma_mau") or "")      # trọn từ: "goa" nằm trong "ngoai"


def test_khong_muon_hop_da_gap_va_gap_hop_lech():
    """Nghỉ hưu: hộp có tiêu đề nói sếp / thăng tiến / tăng lương không ở phần hiện sẵn; it_lien_quan dồn cuối."""
    bc = _cd(HUU)
    cam = ("sếp", "cấp trên", "thăng tiến", "thăng chức", "tăng lương")
    for c in bc["chuong"]:
        hop = c.get("hop") or []
        for h in hop:
            if any(x in (h.get("tieu_de") or "").lower() for x in cam):
                assert h.get("it_lien_quan"), h["tieu_de"]
        co = [bool(h.get("it_lien_quan")) for h in hop]
        assert co == sorted(co)
    assert not any(h.get("it_lien_quan") for h in bc["cot_loi"])


def test_voi_ban_luc_nay_va_khung():
    # RIÊNG-1: từ 60 tuổi chương này là "Tiền bạc & dưỡng già", không còn câu dẫn về công việc → người mẫu 57 tuổi, đã nghỉ hưu
    la = {**LA, "birth_date": "1969-05-17"}
    a, b = _cd(None, la), _cd({"tinh_trang": "ket_hon", **HUU}, la)
    ca = {c["ma"]: c for c in a["chuong"]}
    cb = {c["ma"]: c for c in b["chuong"]}
    assert "loi_hoan_canh" not in ca["tinh_cam_gia_dinh"] and "loi_hoan_canh" not in ca["cong_viec_tien"]
    for ma in ("tinh_cam_gia_dinh", "cong_viec_tien"):
        lhc = cb[ma].get("loi_hoan_canh")
        assert lhc and lhc["tieu_de"] and "ma_mau" not in lhc, ma
    d = {c["ma"]: c for c in _cd({"tinh_trang": "doc_than", **HUU}, la)["chuong"]}
    for ma in ("tinh_cam_gia_dinh", "cong_viec_tien"):          # câu hướng dẫn đọc của mảng (độc thân, nghỉ hưu có câu)
        assert len(d[ma]["doan"]) > len(ca[ma]["doan"]), ma


def test_duoi_16_khong_dung_khai():
    la = {**LA, "birth_date": "2014-05-17"}
    assert _cd(None, la) == _cd({"cong_viec": "di_hoc", "tinh_trang": "doc_than"}, la)

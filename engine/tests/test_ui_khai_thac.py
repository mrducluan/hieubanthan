# -*- coding: utf-8 -*-
"""Khai thác dữ kiện engine đã tính mà giao diện chưa dùng (2026-12-24).

KM-LUOI: `/v1/ky-mon/ngay` trả mức + cửa của tám hướng trong từng khung giờ — một nguồn với bài đọc từng giờ.
CT-MOC: thẻ chu kỳ Thổ tinh không nói "chưa tới mốc" với người đã qua mốc; `van_han.moc_gan` = mốc vừa qua / sắp tới."""
import datetime as dt

from fastapi.testclient import TestClient

from app.calc import ky_mon as km
from app.luangiai import ky_mon as doc
from app.main import app

client = TestClient(app)
NGAY = dt.date(2026, 12, 24)


def test_km_luoi_khop_bai_doc_tung_gio():
    kq = doc.doc_ngay(NGAY)
    assert len(kq["gio"]) == 13
    for g, (t, _khung) in zip(kq["gio"], doc.moc_gio(NGAY)):
        d = doc.doc_gio(km.lap_ban(t))
        assert [h["phuong"] for h in g["huong_muc"]] == list(doc.PHUONG)
        assert [(h["muc"], h["cua"], h["noi_bat"]) for h in g["huong_muc"]] == \
               [(h["muc"], h["cua"]["ten"], h["noi_bat"]) for h in d["huong"]]
        assert [h["phuong"] for h in g["huong_muc"] if h["muc"] == "thuan"] == sorted(
            g["huong_thuan"], key=list(doc.PHUONG).index)
    for hn in kq["huong_ngay"]:
        assert hn["gio_thuan"] == [g["luc"] for g in kq["gio"] if hn["phuong"] in g["huong_thuan"]]


def _ban_do(ngay_sinh: str, ngay_xem: str = "2026-12-24") -> dict:
    r = client.post("/v1/chiem-tinh/ban-do", json={"ngay_sinh": ngay_sinh, "gio_sinh": "08:00", "gioi_tinh": "nu",
                                                   "noi_sinh": "ha-noi", "ngay_xem": ngay_xem})
    assert r.status_code == 200, r.text
    return r.json()["van_han"]


def test_ct_moc_nguoi_da_qua_tho_tinh_hoi_quy_khong_nhan_cau_chua_toi():
    vh = _ban_do("1992-09-14")                       # 34 tuổi: Thổ tinh hồi quy lần 1 đã qua (2021–2022)
    qua = [m for m in vh["moc_chu_ky_doi"] if m["hanh_tinh"] == "tho_tinh" and m["trang_thai"] == "da_qua"]
    assert qua, "ca mẫu phải có mốc Thổ tinh đã qua"
    assert "Chưa tới" not in vh["saturn_return"]["ten"]
    assert qua[-1]["ten"] in vh["saturn_return"]["ten"]
    assert str(qua[-1]["nam"]) in vh["saturn_return"]["y_nghia"] and "{" not in vh["saturn_return"]["y_nghia"]
    gan = vh["moc_gan"]
    assert gan["vua_qua"]["trang_thai"] == "da_qua" and gan["sap_toi"]["trang_thai"] != "da_qua"
    assert gan["vua_qua"]["tu_ngay"] <= "2026-12-24" <= gan["sap_toi"]["den_ngay"]


def test_ct_moc_nguoi_tre_giu_cau_chua_toi():
    vh = _ban_do("2008-03-02")                       # 18 tuổi: chưa có mốc Thổ tinh nào qua
    assert not [m for m in vh["moc_chu_ky_doi"] if m["hanh_tinh"] == "tho_tinh" and m["trang_thai"] == "da_qua"]
    assert vh["saturn_return"]["ten"].startswith("Chưa tới")


def test_ct_moc_ban_anh_khong_con_chu_viet():
    r = client.post("/v1/chiem-tinh/ban-do", headers={"x-ngon-ngu": "en"},
                    json={"ngay_sinh": "1992-09-14", "gio_sinh": "08:00", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-24"})
    sr = r.json()["van_han"]["saturn_return"]
    assert sr["ten"].startswith("Past your") and "{" not in sr["ten"] + sr["y_nghia"]

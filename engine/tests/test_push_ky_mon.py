# -*- coding: utf-8 -*-
"""PUSH-3 Ý4 — dòng "giờ thuận hôm nay theo Kỳ Môn" cho thông báo mốc đã đánh dấu (cron web)."""
import datetime as dt

from fastapi.testclient import TestClient

from app.luangiai import ky_mon as km
from app.main import app


def test_gio_thuan_ngan_chi_gio_ban_ngay_thuan_toi_da_hai():
    kq = km.doc_ngay(dt.date(2026, 12, 3))
    r = km.gio_thuan_ngan(kq)
    assert r is not None and 1 <= len(r["gio"]) <= 2
    theo_chi = {g["chi"] + g["luc"]: g for g in kq["gio"]}
    for g in r["gio"]:
        assert "05" <= g["luc"][:2] < "23"
        goc = theo_chi[g["chi"] + g["luc"]]
        assert goc["muc"] == "thuan" and g["phuong"] in goc["huong_thuan"]
    assert r["loi"].startswith("Giờ thuận hôm nay (Kỳ Môn):") and len(r["loi"]) <= 120
    assert "dự báo" not in r["loi"]


def test_gio_thuan_ngan_khong_co_gio_thuan_tra_none():
    assert km.gio_thuan_ngan({"gio": [{"luc": "07:30", "chi": "Thìn", "khung": "07:00–09:00", "muc": "binh",
                                        "huong_thuan": [], "noi_bat": []}]}) is None


def test_gio_thuan_ngan_uu_tien_noi_bat_roi_som():
    gio = [{"luc": "07:30", "chi": "Thìn", "khung": "07:00–09:00", "muc": "thuan", "huong_thuan": ["Đông"], "noi_bat": []},
           {"luc": "13:30", "chi": "Mùi", "khung": "13:00–15:00", "muc": "thuan", "huong_thuan": ["Nam", "Tây"], "noi_bat": ["Tây"]},
           {"luc": "01:30", "chi": "Sửu", "khung": "01:00–03:00", "muc": "thuan", "huong_thuan": ["Bắc"], "noi_bat": ["Bắc"]}]
    r = km.gio_thuan_ngan({"gio": gio})
    assert [g["chi"] for g in r["gio"]] == ["Thìn", "Mùi"]          # chọn: nổi bật trước; hiện: theo giờ trong ngày
    assert r["gio"][1]["phuong"] == "Tây"                             # hướng có thế nổi bật đứng trước hướng thuận khác
    assert r["loi"] == "Giờ thuận hôm nay (Kỳ Môn): Thìn 7–9h về phía Đông; Mùi 13–15h về phía Tây."


def test_route_push_ky_mon():
    c = TestClient(app)
    r = c.post("/v1/push/ky-mon", json={"ngay_xem": "2026-12-03"})
    assert r.status_code == 200
    b = r.json()
    assert b["ngay_xem"] == "2026-12-03" and (b["gio_thuan"] is None or b["gio_thuan"]["loi"])
    assert c.post("/v1/push/ky-mon", json={"ngay_xem": "2026-12-03", "ten": "x"}).status_code == 422


def test_route_push_ky_mon_theo_mui_gio():
    """KM-TZ: `utc` của thiết bị → giờ thuận đọc theo đồng hồ múi ấy (giống /v1/ky-mon/ngay cùng utc); thiếu → giờ VN như cũ."""
    from app.luangiai import ky_mon as km
    import datetime as dt
    c = TestClient(app)
    mac = c.post("/v1/push/ky-mon", json={"ngay_xem": "2026-12-03"}).json()["gio_thuan"]
    assert mac == km.gio_thuan_ngan(km.doc_ngay(dt.date(2026, 12, 3)))
    u5 = c.post("/v1/push/ky-mon", json={"ngay_xem": "2026-12-03", "utc": 5}).json()["gio_thuan"]
    assert u5 == km.gio_thuan_ngan(km.doc_ngay(dt.date(2026, 12, 3), utc=5))
    assert c.post("/v1/push/ky-mon", json={"ngay_xem": "2026-12-03", "utc": 5.1}).status_code == 422

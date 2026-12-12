# KM-TZ mục 5 — Kỳ Môn theo giờ mặt trời thực (công tắc `gio = "mat_troi"`, mặc định giờ đồng hồ không đổi).
import datetime as dt

from fastapi.testclient import TestClient

from app.calc import ky_mon as km
from app.calc import timebase
from app.main import app

c = TestClient(app)


def test_mac_dinh_khong_doi():
    """Không gửi `gio` → phản hồi y như trước (không có khoá mới)."""
    r = c.post("/v1/ky-mon/ban", json={"thoi_diem": "2026-12-12T10:40"}).json()
    assert "gio_mat_troi" not in r and "gio" not in r["tuy_chon"]
    n = c.post("/v1/ky-mon/ngay", json={"ngay": "2026-12-12"}).json()
    assert "gio_mat_troi" not in n and all("khung_dong_ho" not in g for g in n["gio"])


def test_can_kinh_do():
    assert c.post("/v1/ky-mon/ban", json={"gio": "mat_troi"}).status_code == 422
    assert c.post("/v1/ky-mon/ban", json={"gio": "mat_troi", "kinh_do": 200}).status_code == 422


def test_lech_phut_dung_cong_thuc():
    """Kashgar (75,99°Đ) dùng giờ Bắc Kinh UTC+8: giờ mặt trời chậm ≈ 2 giờ 56 phút ± phương trình thời gian."""
    t = "2026-12-12T14:00"
    r = c.post("/v1/ky-mon/ban", json={"gio": "mat_troi", "kinh_do": 75.99, "utc": 8, "thoi_diem": t}).json()
    mt = r["gio_mat_troi"]
    eot = timebase.phuong_trinh_thoi_gian_utc(dt.datetime(2026, 12, 12, 9, 0))
    assert abs(mt["lech_phut"] - (75.99 * 4 - 480 + eot)) < 1.5
    # thoi_diem gửi lên là GIỜ MẶT TRỜI; thoi_diem trả về là giờ đồng hồ tương ứng
    assert mt["thoi_diem_mat_troi"] == t
    dong_ho = dt.datetime.fromisoformat(r["thoi_diem"])
    assert abs((dong_ho - dt.datetime.fromisoformat(t)).total_seconds() / 60 + mt["lech_phut"]) <= 1
    # can chi giờ theo giờ mặt trời (14:00 → Mùi), không theo đồng hồ (≈ 16:56 → Thân)
    assert r["ban"]["can_chi"]["gio"].endswith("Mùi")
    assert r["doc"]["gio"]["khung_dong_ho"] != r["doc"]["gio"]["khung"]


def test_bang_lap_ban_truc_tiep():
    """Bàn ở chế độ giờ mặt trời = lap_ban tại giờ mặt trời (một bộ tính)."""
    t = "2026-06-20T09:30"
    r = c.post("/v1/ky-mon/ban", json={"gio": "mat_troi", "kinh_do": 105.85, "thoi_diem": t}).json()
    lech = r["gio_mat_troi"]["lech_phut"]
    b = km.lap_ban(dt.datetime.fromisoformat(t), utc=round((7 + lech / 60) * 4) / 4)
    assert r["ban"]["can_chi"] == b["can_chi"] and r["ban"]["cuc"] == b["cuc"]


def test_ngay_co_khung_dong_ho():
    n = c.post("/v1/ky-mon/ngay", json={"gio": "mat_troi", "kinh_do": 76.9, "utc": 5, "ngay": "2026-12-12"}).json()
    assert n["gio_mat_troi"]["kinh_do"] == 76.9
    lech = n["gio_mat_troi"]["lech_phut"]
    assert 0 < lech < 20                                          # Almaty: 76,9°Đ trên múi UTC+5 → giờ mặt trời sớm ~8 phút + EoT
    g = next(x for x in n["gio"] if x["khung"].startswith("11:00"))
    h, m = (int(v) for v in g["khung_dong_ho"].split("–")[0].split(":"))
    assert abs((h * 60 + m) - (11 * 60 - lech)) <= 1

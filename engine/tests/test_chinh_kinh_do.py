# -*- coding: utf-8 -*-
"""UI-6 — `chinh_kinh_do` (thói quen lập 사주 ở Hàn): chỉ bù kinh độ nơi sinh (Seoul 126,98°Đ trên múi giờ UTC+9 → lùi 32 phút).
Dời giờ sinh và múi giờ của khung lịch cùng một số phút nên mốc tiết khí (trụ năm, trụ tháng, ngày khởi vận) giữ nguyên."""
import pytest
from fastapi.testclient import TestClient

from app.main import app

C = TestClient(app)


def _bt(gio, ngay="1992-09-14", **them):
    r = C.post("/v1/battu/la-so", json={"birth_date": ngay, "birth_time": gio, "gender": "nu", "noi_sinh": "nuoc_ngoai", "mui_gio": "kr-seoul", **them})
    assert r.status_code == 200, r.text[:300]
    return r.json()


def _tru(d):
    return dict(zip(("nam", "thang", "ngay", "gio"), ((t["can"], t["chi"]) for t in d["tru"])))


def test_mac_dinh_khong_doi():
    assert _tru(_bt("09:10")) == _tru(_bt("09:10", chinh_kinh_do=False))


def test_gio_sat_ranh_lui_ve_canh_truoc():
    """09:10 đồng hồ Seoul = 08:38 theo kinh độ → giờ Thìn (07–09), không bù là giờ Tỵ."""
    khong, co = _tru(_bt("09:10")), _tru(_bt("09:10", chinh_kinh_do=True))
    assert khong["gio"][1] == "Tỵ" and co["gio"][1] == "Thìn"
    assert {k: co[k] for k in ("nam", "thang", "ngay")} == {k: khong[k] for k in ("nam", "thang", "ngay")}


def test_giua_canh_gio_khong_doi_gi():
    assert _tru(_bt("10:30")) == _tru(_bt("10:30", chinh_kinh_do=True))


def test_sau_nua_dem_lui_ve_ngay_truoc():
    """00:10 = 23:38 hôm trước theo kinh độ: trụ ngày là của ngày 13/9 (bằng trụ ngày của người sinh trưa 13/9)."""
    co = _tru(_bt("00:10", chinh_kinh_do=True))
    assert co["ngay"] == _tru(_bt("12:00", ngay="1992-09-13"))["ngay"]
    assert co["ngay"] != _tru(_bt("00:10"))["ngay"]


@pytest.mark.parametrize("gio", ["09:10", "00:10", "15:45"])
def test_moc_tiet_khi_va_khoi_van_giu_nguyen(gio):
    a, b = _bt(gio), _bt(gio, chinh_kinh_do=True)
    assert _tru(a)["nam"] == _tru(b)["nam"] and _tru(a)["thang"] == _tru(b)["thang"]
    assert a["dai_van"]["ngay_khoi"] == b["dai_van"]["ngay_khoi"] and a["dai_van"]["khoi_van"] == b["dai_van"]["khoi_van"]


def test_noi_sinh_khong_co_kinh_do_thi_bo_qua():
    than = {"birth_date": "1992-09-14", "birth_time": "09:10", "gender": "nu", "noi_sinh": "ha-noi"}
    a, b = C.post("/v1/battu/la-so", json=than).json(), C.post("/v1/battu/la-so", json={**than, "chinh_kinh_do": True}).json()
    assert _tru(a) == _tru(b)


def test_tu_vi_dung_cung_gio_da_bu():
    than = {"birth_date": "1992-09-14", "birth_time": "09:10", "gender": "nu", "noi_sinh": "nuoc_ngoai", "mui_gio": "kr-seoul", "lich": "trung"}
    a, b = (C.post("/v1/tuvi/an-sao", json={**than, **x}).json() for x in ({}, {"chinh_kinh_do": True}))
    assert (a["gio_chi_so"], b["gio_chi_so"]) == (5, 4)

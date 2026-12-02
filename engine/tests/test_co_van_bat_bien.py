# -*- coding: utf-8 -*-
"""RS-4b: Kiểm thử bất biến liên cổng cho /v1/co-van và mốc năm tới của Solar Return (/v1/chiem-tinh/ban-do).

Dùng oracle ĐỘC LẬP qua HTTP và hằng số lịch học cứng (không import lại helper nội bộ của code sửa):
1. Tết Mậu Thân 1968 (29/01/1968): miền Nam (UTC+8) = 30 Chạp Đinh Mùi (1967, tuổi Mùi — xung tháng Sửu T1/2027),
   miền Bắc (UTC+7) = Mồng 1 Tết Mậu Thân (1968, tuổi Thân — xung tháng Dần T2/2027), cả khi có giờ lẫn khuyết giờ.
2. Khuyết giờ sinh ở nơi có DST (San Jose 10/07/1990): không được dịch ngày sinh (năm cá nhân giữ nguyên) và không rò
   cờ cảnh báo của giờ sinh; nơi sinh lạ phải bị từ chối 422 ở mọi chế độ; `nuoc_ngoai` thiếu `mui_gio` gắn `co_canh_bao`.
3. Bất biến liên cổng qua HTTP: điểm ngũ hành Bát tự của /v1/co-van phải trùng khít 100% với `POST /v1/battu/la-so`
   trên các hồ sơ biên (sát Lập xuân ở San Jose UTC-8, DST 00:30, giờ Tý 23:30, miền Nam trước 1975).
4. Solar Return khi đã qua thời điểm thực trong năm xem phải trả thêm `tiep_theo` của năm kế tiếp (đồng khuôn VI/EN).
"""
from __future__ import annotations

import datetime as dt
import re

import pytest
from fastapi.testclient import TestClient

from app.calc import hoang_lich as hl_calc
from app.main import app
from tests import _dau_ra as dr

_C = TestClient(app)
_VIET = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)


def test_co_van_mien_nam_tet_1968_dong_nhat_tuoi_am_ca_co_gio_lan_khuyet_gio():
    """Sinh 29/01/1968 tại Sài Gòn: lịch miền Nam UTC+8 là 30 Chạp Đinh Mùi (tuổi Mùi — xung tháng Tân Sửu T1/2027),
    miền Bắc UTC+7 là Mồng 1 Tết Mậu Thân (tuổi Thân — xung tháng Nhâm Dần T2/2027)."""
    for gio, tin in (("10:00", "exact"), (None, "unknown")):
        r_nam = _C.post("/v1/co-van", json={
            "cau_hoi": "Năm sau tôi có nên chuyển việc không?",
            "ngay_sinh": "1968-01-29", "gio_sinh": gio, "do_tin_gio": tin,
            "gioi_tinh": "nam", "noi_sinh": "tp-ho-chi-minh", "ngay_xem": "2026-12-01",
        })
        r_bac = _C.post("/v1/co-van", json={
            "cau_hoi": "Năm sau tôi có nên chuyển việc không?",
            "ngay_sinh": "1968-01-29", "gio_sinh": gio, "do_tin_gio": tin,
            "gioi_tinh": "nam", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-01",
        })
        assert r_nam.status_code == 200 and r_bac.status_code == 200
        j_nam, j_bac = r_nam.json(), r_bac.json()
        assert j_nam["thoi_gian"]["luoi"] != j_bac["thoi_gian"]["luoi"]
        if gio is None:
            # Kiểm hằng số lịch cứng: không giờ sinh thì lớp duy nhất gây "tháng xung tuổi" là con giáp năm sinh âm lịch.
            xung_nam = [d["thang"] for d in j_nam["thoi_gian"]["doan"] if "tháng xung tuổi" in d["ly_do"]]
            xung_bac = [d["thang"] for d in j_bac["thoi_gian"]["doan"] if "tháng xung tuổi" in d["ly_do"]]
            assert xung_nam == [["T1/2027"]], f"Tuổi Đinh Mùi phải xung tháng Sửu T1/2027: {j_nam['thoi_gian']['doan']}"
            assert xung_bac == [["T2/2027"]], f"Tuổi Mậu Thân phải xung tháng Dần T2/2027: {j_bac['thoi_gian']['doan']}"
        # Không ngày hợp việc nào của người miền Nam (tuổi Mùi) được mang địa chi Sửu (xung Mùi)
        for nd in j_nam["thoi_gian"]["ngay_dep"]:
            chi_ngay = hl_calc.ngay(dt.date.fromisoformat(nd["ngay"]))["ngay_gz"][1]
            assert chi_ngay != "丑", f"Người tuổi Đinh Mùi miền Nam bị gợi ý ngày Sửu xung tuổi: {nd}"


def test_khuyet_gio_o_noi_co_dst_khong_dich_ngay_sinh_va_khong_ro_co_gio():
    """Khuyết giờ sinh tại San Jose mùa hè (10/07/1990): chỉ lấy utc_lich=-8 cho tiết khí, tuyệt đối không dịch ngày sinh
    lùi sang 09/07 và không nâng lên Bậc 2."""
    r = _C.post("/v1/co-van", json={
        "cau_hoi": "Năm sau tôi có nên chuyển việc không?",
        "ngay_sinh": "1990-07-10", "do_tin_gio": "unknown",
        "gioi_tinh": "nu", "noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose", "ngay_xem": "2026-12-01",
    })
    assert r.status_code == 200, r.text
    j = r.json()
    assert j["bac_dau_vao"] == 1
    assert j["bieu_do_ngu_hanh"]["co_gio"] is False
    # Ngày 10/07 + năm 2027 (1+0 + 0+7 + 2+0+2+7 = 19 -> 1+9 = 10 -> 1): năm cá nhân số 1 (nếu bị dịch sang 09/07 sẽ ra số 9!)
    assert "năm cá nhân số 1" in j["ba_tru_tam_tai"]["nhan"]["nguon"]
    assert not j.get("co_canh_bao")


def test_co_van_noi_sinh_la_422_o_moi_che_do_va_nuoc_ngoai_thieu_mui_gio_co_canh_bao():
    for h in ({}, {"X-Ngon-Ngu": "en"}):
        r_la = _C.post("/v1/co-van", json={
            "cau_hoi": "Năm sau tôi có nên chuyển việc không?",
            "ngay_sinh": "1992-05-10", "do_tin_gio": "unknown", "noi_sinh": "xxx-khong-ton-tai",
        }, headers=h)
        assert r_la.status_code == 422, r_la.text
        if h:
            assert not _VIET.search(r_la.text), r_la.text

    for h in ({}, {"X-Ngon-Ngu": "en"}):
        r_nn = _C.post("/v1/co-van", json={
            "cau_hoi": "Năm sau tôi có nên chuyển việc không?",
            "ngay_sinh": "1990-02-04", "gio_sinh": "08:30", "do_tin_gio": "exact",
            "noi_sinh": "nuoc_ngoai", "ngay_xem": "2026-12-01",
        }, headers=h)
        assert r_nn.status_code == 200, r_nn.text
        cb = r_nn.json().get("co_canh_bao") or []
        assert any(f.get("loai") == "mui_gio_nuoc_ngoai" for f in cb), cb
        if h:
            assert not _VIET.search(r_nn.text), r_nn.text


@pytest.mark.parametrize("ho_so", [
    # Giao tiết Lập xuân 1990 (04/02/1990 ~02:14 UTC = 18:14 ngày 03/02 tại San Jose UTC-8):
    # Sinh 20:00 ngày 03/02/1990 tại San Jose ĐÃ QUA Lập xuân (Canh Ngọ Mậu Dần), khác hẳn nếu tính nhầm UTC+7 (Kỷ Tỵ Đinh Sửu)!
    {"ngay_sinh": "1990-02-03", "gio_sinh": "20:00", "gioi_tinh": "nam", "noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose"},
    # DST mùa hè San Jose (00:30 ngày 10/07/1990 → trừ 1h DST lùi về 23:30 ngày 09/07/1990)
    {"ngay_sinh": "1990-07-10", "gio_sinh": "00:30", "gioi_tinh": "nu", "noi_sinh": "nuoc_ngoai", "mui_gio": "us-san_jose"},
    # Giờ Tý muộn 23:30 tại Hà Nội (Tử vi sang ngày hôm sau, Bát tự dạ Tý giữ ngày)
    {"ngay_sinh": "1993-08-15", "gio_sinh": "23:30", "gioi_tinh": "nam", "noi_sinh": "ha-noi"},
    # Miền Nam trước 1975 cận Tết Mậu Thân
    {"ngay_sinh": "1968-01-29", "gio_sinh": "10:00", "gioi_tinh": "nam", "noi_sinh": "tp-ho-chi-minh"},
])
def test_bat_bien_lien_cong_http_co_van_khop_battu_la_so(ho_so: dict):
    """Oracle độc lập qua HTTP: điểm ngũ hành và nhật chủ Bát tự của /v1/co-van phải trùng khít `POST /v1/battu/la-so`."""
    r_cv = _C.post("/v1/co-van", json={
        "cau_hoi": "Năm nay tôi có nên chuyển việc không?",
        "do_tin_gio": "exact", "ngay_xem": "2026-12-01", **ho_so,
    })
    r_bt = _C.post("/v1/battu/la-so", json={
        "birth_date": ho_so["ngay_sinh"], "birth_time": ho_so["gio_sinh"], "gender": ho_so["gioi_tinh"],
        "noi_sinh": ho_so["noi_sinh"], **({"mui_gio": ho_so["mui_gio"]} if "mui_gio" in ho_so else {}),
    })
    assert r_cv.status_code == 200 and r_bt.status_code == 200
    cv_j, bt_j = r_cv.json(), r_bt.json()
    diem_bt = bt_j["ngu_hanh"]["diem"]
    map_ma = {"kim": "Kim", "moc": "Mộc", "thuy": "Thủy", "hoa": "Hỏa", "tho": "Thổ"}
    diem_chuan = {ma: round(float(diem_bt.get(ten, diem_bt.get(ten.replace("ủy", "uỷ").replace("ỏa", "oả"), 0.0))), 2)
                  for ma, ten in map_ma.items()}
    diem_cv = {x["hanh_ma"]: round(float(x["diem"]), 2) for x in cv_j["bieu_do_ngu_hanh"]["hanh"]}
    assert diem_cv == diem_chuan, (ho_so, diem_cv, diem_chuan)


def test_solar_return_da_qua_tra_them_moc_nam_toi_dong_khuon_song_ngu():
    p_sau = {"ngay_sinh": "1997-05-17", "gio_sinh": "09:30", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-02"}
    vi_sau = _C.post("/v1/chiem-tinh/ban-do", json=p_sau).json()
    en_sau = _C.post("/v1/chiem-tinh/ban-do", json=p_sau, headers={"X-Ngon-Ngu": "en"}).json()
    sr_sau = vi_sau["van_han"]["solar_return"]
    assert sr_sau["nam"] == 2026
    assert sr_sau["da_qua"] is True
    assert sr_sau["tiep_theo"] is not None and sr_sau["tiep_theo"]["nam"] == 2027
    assert sr_sau["tiep_theo"]["thoi_diem_utc"].startswith("2027-05-")
    assert sr_sau["tiep_theo"]["nha_mat_troi_solar_return"] in range(1, 13)
    assert dr.khung(vi_sau) == dr.khung(en_sau)
    assert not _VIET.search(str(en_sau))

    p_truoc = {"ngay_sinh": "1997-05-17", "gio_sinh": "09:30", "noi_sinh": "ha-noi", "ngay_xem": "2026-03-01"}
    sr_truoc = _C.post("/v1/chiem-tinh/ban-do", json=p_truoc).json()["van_han"]["solar_return"]
    assert sr_truoc["nam"] == 2026 and sr_truoc["da_qua"] is False and sr_truoc["tiep_theo"] is None

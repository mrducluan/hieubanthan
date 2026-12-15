"""DUYET-2 phương án a (chủ dự án chọn 2026-12-15): bài Luận giải toàn bộ cho người chưa đủ 16 tuổi chỉ giữ chương hợp
tuổi — không chương việc làm, tiền bạc (Tử vi thêm: đường bay tứ hoá); chỗ mượn chương (hỏi đáp, Chân dung…) giữ đủ."""
import datetime as dt

from app.luangiai import battu_doi_song as btd
from app.luangiai import toan_bo
from app.luangiai import tuvi_doi_song as tvd

XEM = dt.date(2026, 11, 10)
TRE = dt.date(2015, 3, 14)        # 11 tuổi
LON = dt.date(1992, 9, 14)


def _tv(d):
    return {"ngay": d, "ti": 4, "gioi_tinh": "nu"}


def _bt(d):
    return {"lich": dt.datetime(d.year, d.month, d.day, 8, 0), "gioi_tinh": "nu"}


def _ma(bc):
    return [c["ma"] for c in bc["chuong"]]


def test_tuvi_bai_tre_bo_chuong_nguoi_lon():
    bc = toan_bo.tuvi(_tv(TRE), XEM)
    assert bc["vai_doc"] == "cha_me"
    assert not (set(_ma(bc)) & (tvd.CHUONG_BO_TRE | {"tinh_cam"}))
    assert {"tong_quan", "gia_dinh", "suc_khoe", "quan_he", "nam_nay", "van_han", "loi_khuyen"} <= set(_ma(bc))
    assert not ({x["ma"] for x in bc["luu_y_mang"]} & {"tien_bac", "cong_viec", "tinh_cam", "con_cai"})
    assert all(h.get("_ch") not in tvd.CHUONG_BO_TRE for h in bc["cot_loi"])


def test_battu_bai_tre_bo_chuong_nguoi_lon():
    bc = toan_bo.battu(_bt(TRE), XEM)
    assert bc["vai_doc"] == "cha_me"
    assert not (set(_ma(bc)) & (btd.CHUONG_BO_TRE | {"tinh_cam"}))
    assert {"tong_quan", "hoc_tap", "gia_dinh", "suc_khoe", "nam_nay", "loi_khuyen"} <= set(_ma(bc))
    assert not ({x["ma"] for x in bc["luu_y_mang"]} & {"tien_bac", "cong_viec"})


def test_nguoi_lon_khong_doi():
    assert tvd.CHUONG_BO_TRE <= set(_ma(toan_bo.tuvi(_tv(LON), XEM)))
    assert btd.CHUONG_BO_TRE <= set(_ma(toan_bo.battu(_bt(LON), XEM)))


def test_cho_muon_chuong_giu_du():
    """Mặc định `gon_tre=False`: hỏi đáp, Chân dung, Thời gian tới vẫn đọc được mức chương việc làm / tiền của trẻ."""
    assert tvd.CHUONG_BO_TRE <= set(_ma(tvd.lap(_tv(TRE), XEM)))
    assert btd.CHUONG_BO_TRE <= set(_ma(btd.lap(_bt(TRE), XEM)))

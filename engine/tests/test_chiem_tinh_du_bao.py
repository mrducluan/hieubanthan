# -*- coding: utf-8 -*-
"""CT-DB — Báo cáo chiêm tinh: năm hạn, Điểm Phúc, chạm điểm gốc 12 tháng tới, chủ đề đời sống (viết TRƯỚC hàm)."""
from __future__ import annotations

import datetime as dt
import json
import re

from fastapi.testclient import TestClient

from app import ngon_ngu
from app.calc import chiem_tinh_du_bao as cdb, chiem_tinh_lich as ctl, chiem_tinh_natal as ctn
from app.kb import nl1
from app.luangiai import chiem_tinh_du_bao as rdb
from app.main import app

_VIET = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)
_C = TestClient(app)


def _natal_gia(asc: float, mt: float, mn: float, ns: str = "1990-05-10") -> dict:
    """Bản đồ giả tối thiểu (tính tay): nhà trọn cung từ cung chứa ASC."""
    i0 = int(asc // 30)
    nha = [{"so": i + 1, "kinh_do": ((i0 + i) % 12) * 30.0, "cung": ctl.CUNG_HOANG_DAO[(i0 + i) % 12]} for i in range(12)]
    tt = {}
    for ma in ctl.HANH_TINH_THU_TU:
        lon = {"mat_troi": mt, "mat_trang": mn}.get(ma, 0.0)
        tt[ma] = {"kinh_do": lon, "cung": ctl.CUNG_HOANG_DAO[int(lon // 30) % 12],
                  "nha": ctl.nha_cua_kinh_do(lon, [n["kinh_do"] for n in nha])}
    return {"dau_vao_da_chuan": {"ngay_sinh": ns}, "nha": nha, "thien_the": tt,
            "truc": {"asc": {"kinh_do": asc, "cung": ctl.CUNG_HOANG_DAO[i0]}}}


def test_chu_tinh_co_dien_12_cung():
    assert cdb.CHU_TINH_CUNG == {
        "bach_duong": "hoa_tinh", "kim_nguu": "kim_tinh", "song_tu": "thuy_tinh", "cu_giai": "mat_trang",
        "su_tu": "mat_troi", "xu_nu": "thuy_tinh", "thien_binh": "kim_tinh", "bo_cap": "hoa_tinh",
        "nhan_ma": "moc_tinh", "ma_ket": "tho_tinh", "bao_binh": "tho_tinh", "song_ngu": "moc_tinh",
    }


def test_nam_han_tinh_tay():
    n = _natal_gia(asc=95.0, mt=50.0, mn=200.0)          # ASC Cự Giải
    a = cdb.nam_han(n, dt.date(2026, 5, 9))               # tuổi 35 → 35 mod 12 = 11 → nhà 12 = Song Tử → Thuỷ tinh
    assert (a["tuoi"], a["nha"], a["cung"], a["chu_tinh"]) == (35, 12, "song_tu", "thuy_tinh")
    assert (a["tu_ngay"], a["den_ngay"]) == ("2025-05-10", "2026-05-09")
    b = cdb.nam_han(n, dt.date(2026, 5, 10))              # sinh nhật 36 → vòng về nhà 1 = Cự Giải → Mặt Trăng
    assert (b["tuoi"], b["nha"], b["cung"], b["chu_tinh"]) == (36, 1, "cu_giai", "mat_trang")
    assert cdb.nam_han({**n, "truc": None}, dt.date(2026, 5, 9)) is None


def test_diem_phuc_ngay_dem_tinh_tay():
    dem = cdb.diem_phuc(_natal_gia(asc=100.0, mt=250.0, mn=30.0))   # Mặt Trời cách ASC 150° → dưới chân trời
    assert dem["ban_ngay"] is False and dem["kinh_do"] == 320.0      # 100 + 250 − 30
    ngay = cdb.diem_phuc(_natal_gia(asc=100.0, mt=10.0, mn=30.0))    # cách ASC 270° → trên chân trời
    assert ngay["ban_ngay"] is True and ngay["kinh_do"] == 120.0     # 100 + 30 − 10
    assert ngay["cung"] == "su_tu" and ngay["chu_tinh"] == "mat_troi"   # 120° = 0° Sư Tử


def test_cham_dinh_dung_goc_that():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1988, 12, 2), gio_sinh="23:00", noi_sinh="hai-duong")
    ds = cdb.cham_dinh(n, dt.date(2026, 12, 9), them=("moc_tinh", "tho_tinh"))
    assert ds
    diem = cdb.diem_nhan_cham(n, ("moc_tinh", "tho_tinh"))
    for c in ds:
        for ngay in c["ngay"]:
            assert "2026-12-09" <= ngay <= "2027-12-09"
            lon, _ = ctl.vi_tri_hanh_tinh(c["transit"], dt.datetime.fromisoformat(ngay + "T12:00"))
            sep = abs((lon - diem[c["natal"]]) % 360.0)
            sep = 360.0 - sep if sep > 180 else sep
            # Mộc tinh / Thổ tinh đi ≤ 0,25°/ngày → lệch ≤ 0,3° trong vòng nửa ngày quanh lúc chạm đúng.
            assert abs(sep - c["goc_chuan"]) < 0.3, c


def test_khong_gio_khong_doan_nha_va_nam_han():
    r = rdb.doc_du_bao(ngay_sinh=dt.date(1988, 12, 2), ngay_xem=dt.date(2026, 12, 9))
    assert r["co_gio_sinh"] is False
    assert r["nam_han"].get("can_gio") and "nha" not in r["nam_han"]
    assert r["diem_phuc"].get("can_gio") and "kinh_do" not in r["diem_phuc"]
    assert r["tong_quan"]["ban_cau"] is None
    for cd in r["chu_de"]:
        assert cd["goc"] == [] and cd["can_gio"]
    assert all(c["natal"] not in ("mat_trang", "asc", "mc") for c in r["nam_toi"]["cham"])
    assert all(t["moc_tinh"]["nha"] is None for t in r["nam_toi"]["thang"])


def test_bao_cao_du_12_thang_cac_chu_de_va_ranh_gioi_tien():
    r = rdb.doc_du_bao(ngay_sinh=dt.date(1988, 12, 2), gio_sinh="23:00", noi_sinh="hai-duong", ngay_xem=dt.date(2026, 12, 9))
    assert [t["thang"] for t in r["nam_toi"]["thang"]][:2] == ["2026-12", "2027-01"]
    assert len(r["nam_toi"]["thang"]) == 12
    assert [c["ma"] for c in r["chu_de"]] == list(rdb.THU_TU_CHU_DE)
    tien = r["chu_de"][0]
    assert "không phải lời khuyên đầu tư" in tien["ranh_gioi"]
    for t in r["nam_toi"]["thang"]:
        assert set(t["nhip"].values()) <= {"mo_rong", "sap_xep", "hai_mat", "tieu_diem", "binh"}
    s = json.dumps(r, ensure_ascii=False)
    for cam in ("phá sản", "chắc chắn", "bạn sẽ", "định mệnh"):
        assert cam not in s
    assert not nl1.goi_y_mua(s)


def test_tuoi_16_chuyen_huong():
    r = rdb.doc_du_bao(ngay_sinh=dt.date(2015, 1, 1), ngay_xem=dt.date(2026, 12, 9))
    assert "chuyen_huong_tuoi" in r and "chu_de" not in r


def test_api_va_ban_anh_khong_con_chu_viet():
    than = {"ngay_sinh": "1994-09-10", "gio_sinh": "09:30", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-09"}
    r = _C.post("/v1/chiem-tinh/du-bao", json=than)
    assert r.status_code == 200 and r.json()["chu_de"]
    for b in (than, {k: v for k, v in than.items() if k != "gio_sinh"}):
        with ngon_ngu.dung("en"):
            kq = rdb.doc_du_bao(ngay_sinh=dt.date.fromisoformat(b["ngay_sinh"]), gio_sinh=b.get("gio_sinh"),
                                noi_sinh="ha-noi", ngay_xem=dt.date(2026, 12, 9))
        assert not _VIET.search(json.dumps(kq, ensure_ascii=False))
    assert _C.post("/v1/chiem-tinh/du-bao", json={**than, "ngay_sinh": "1900-01-01"}).status_code == 422


# ---------------------------------------------------------------- CT-NT: nhịp tháng thật (viết TRƯỚC hàm)

def test_thang_han_tinh_tay():
    """Năm hạn chia tháng (Valens IV): từ nhà của năm, mỗi tháng tuổi (tính từ ngày sinh) dời một nhà."""
    n = _natal_gia(asc=95.0, mt=50.0, mn=200.0)                    # ASC Cự Giải, sinh 10/5/1990
    a = cdb.thang_han(n, dt.date(2026, 5, 15))                     # tuổi 36 → năm ở nhà 1; tháng tuổi đầu → nhà 1
    assert (a["nha"], a["cung"], a["tu_ngay"], a["den_ngay"]) == (1, "cu_giai", "2026-05-10", "2026-06-09")
    b = cdb.thang_han(n, dt.date(2026, 12, 15))                    # 7 tháng tuổi trọn (10/12) → nhà 8 = Bảo Bình
    assert (b["nha"], b["cung"], b["tu_ngay"], b["den_ngay"]) == (8, "bao_binh", "2026-12-10", "2027-01-09")
    c = cdb.thang_han(n, dt.date(2026, 12, 9))                     # chưa tới ngày 10 → mới 6 tháng trọn → nhà 7
    assert c["nha"] == 7
    d = cdb.thang_han(n, dt.date(2026, 5, 9))                      # tuổi 35 (nhà 12), 11 tháng trọn → 12 + 11 → nhà 11
    assert d["nha"] == 11
    assert cdb.thang_han({**n, "truc": None}, dt.date(2026, 5, 15)) is None


def test_tuan_trang_khop_mung_mot_am_lich():
    """Trăng mới tự tính phải rơi đúng mùng 1 âm lịch Việt (bộ đổi lịch Hồ Ngọc Đức — phép tính độc lập)."""
    from app.calc import lunar
    ds = cdb.tuan_trang(dt.date(2026, 12, 10), 12)
    moi = [x for x in ds if x["loai"] == "trang_moi"]
    tron = [x for x in ds if x["loai"] == "trang_tron"]
    assert 12 <= len(moi) <= 13 and 12 <= len(tron) <= 13
    assert "2027-02-06" in [x["ngay"] for x in moi]                # Tết Đinh Mùi 6/2/2027
    for x in moi:
        d = dt.date.fromisoformat(x["ngay"])
        am = lunar.solar_to_lunar(d.day, d.month, d.year, 7.0)
        assert am[0] == 1, (x, am)
    for x in tron:                                                  # trăng tròn: Mặt Trăng đối Mặt Trời (lệch < 0,05°)
        t = dt.datetime.fromisoformat(x["thoi_diem_utc"])
        ms, _ = ctl.vi_tri_hanh_tinh("mat_troi", t)
        mn, _ = ctl.vi_tri_hanh_tinh("mat_trang", t)
        assert abs(((mn - ms) % 360.0) - 180.0) < 0.05
        assert x["thang"] == x["ngay"][:7]


def test_qua_nha_thang_dem_du_ngay_va_khop_lich():
    n = ctn.lap_ban_do_natal(ngay_sinh=dt.date(1988, 12, 2), gio_sinh="23:00", noi_sinh="hai-duong")
    ds = cdb.qua_nha_thang(n, dt.date(2026, 12, 9), 12)
    assert [x["thang"] for x in ds][:2] == ["2026-12", "2027-01"] and len(ds) == 12
    dinh = [h["kinh_do"] for h in n["nha"]]
    for x in ds:
        y, m = map(int, x["thang"].split("-"))
        so_ngay = ((dt.date(y + (m == 12), m % 12 + 1, 1)) - dt.date(y, m, 1)).days
        for ma in ("mat_troi", "thuy_tinh", "kim_tinh", "hoa_tinh"):
            assert sum(s["so_ngay"] for s in x[ma]) == so_ngay
            for s in x[ma]:
                lon, _ = ctl.vi_tri_hanh_tinh(ma, dt.datetime.fromisoformat(s["tu"] + "T12:00"))
                assert ctl.nha_cua_kinh_do(lon, dinh) == s["nha"]
                assert 0 <= s["nghich_ngay"] <= s["so_ngay"]
        assert all(s["nghich_ngay"] == 0 for s in x["mat_troi"])   # Mặt Trời không bao giờ đi lùi
    assert any(s["nghich_ngay"] >= 7 for x in ds for s in x["thuy_tinh"])   # Thuỷ tinh lùi ~3 lần mỗi năm
    assert cdb.qua_nha_thang({**n, "nha": None}, dt.date(2026, 12, 9)) is None


def test_nhip_thang_khong_con_to_ca_nam_theo_tho_tinh():
    """Lá số mẫu của lỗi: Thổ tinh nằm nhà 8 suốt 12 tháng → trước đây 12 ô tiền bạc cùng một lời."""
    hn = dt.date(2026, 12, 10)
    tim = None
    for gio in range(0, 24, 2):                                     # dò giờ sinh để Thổ tinh rơi vào nhà 2 hoặc 8 cả năm
        r = rdb.doc_du_bao(ngay_sinh=dt.date(1990, 3, 14), gio_sinh=f"{gio:02d}:10", noi_sinh="ha-noi", ngay_xem=hn)
        if all(t["tho_tinh"]["nha"] in (2, 8) for t in r["nam_toi"]["thang"]):
            tim = r
            break
    assert tim, "không dựng được lá số mẫu"
    tien = next(c for c in tim["chu_de"] if c["ma"] == "tien_bac")
    nen = [x for x in tien["nen"] if x["hanh_tinh"] == "tho_tinh"]
    assert nen and nen[0]["ca_giai_doan"] is True and nen[0]["y"]
    o = [(t["nhip"]["tien_bac"], tuple(x["y"] for x in t["tin_hieu"]["tien_bac"])) for t in tim["nam_toi"]["thang"]]
    assert len(set(o)) >= 6, o                                      # ít nhất nửa số tháng có lời riêng
    for t in tim["nam_toi"]["thang"]:
        for cd, ds in t["tin_hieu"].items():
            ys = [x["y"] for x in ds]
            assert len(ys) == len(set(ys))                          # một ô không lặp câu
            assert (t["nhip"][cd] == "binh") == (not ds)
            for x in ds:
                assert x["loai"] in ("mo", "siet", "tieu_diem") and x["nhan"] and x["y"]


def test_sau_mang_co_suc_khoe_va_cau_bac_si():
    r = rdb.doc_du_bao(ngay_sinh=dt.date(1988, 12, 2), gio_sinh="23:00", noi_sinh="hai-duong", ngay_xem=dt.date(2026, 12, 9))
    assert [c["ma"] for c in r["chu_de"]] == ["tien_bac", "cong_viec", "tinh_cam", "gia_dinh", "hoc_xa", "suc_khoe"]
    sk = r["chu_de"][-1]
    assert "bác sĩ" in sk["ranh_gioi"]
    assert set(r["nhip"]) == {"mo_rong", "sap_xep", "hai_mat", "tieu_diem", "binh"}
    s = json.dumps(r, ensure_ascii=False)
    for cam in ("sẽ ốm", "mắc bệnh", "bạn bị", "bỏ thuốc", "tuổi thọ"):
        assert cam not in s


def test_do_trung_loi_thang_tren_60_la():
    """Thước đo của lỗi: số ô (nhịp + lời) khác nhau trong 12 tháng, trung bình mỗi mảng — trước đây 2,8–4,9."""
    import random
    rd = random.Random(11)
    tong: dict[str, int] = {}
    n_la = 60
    for _ in range(n_la):
        ns = dt.date(rd.randint(1962, 2004), rd.randint(1, 12), rd.randint(1, 28))
        r = rdb.doc_du_bao(ngay_sinh=ns, gio_sinh=f"{rd.randint(0, 23):02d}:{rd.randint(0, 59):02d}",
                           vi_do=21.03, kinh_do=105.85, utc_lech=7.0, ngay_xem=dt.date(2026, 12, 10))
        for cd in rdb.THU_TU_CHU_DE:
            o = {(t["nhip"][cd], tuple(x["y"] for x in t["tin_hieu"][cd])) for t in r["nam_toi"]["thang"]}
            tong[cd] = tong.get(cd, 0) + len(o)
    for cd, v in tong.items():
        assert v / n_la >= (6.0 if cd == "gia_dinh" else 8.0), (cd, v / n_la)

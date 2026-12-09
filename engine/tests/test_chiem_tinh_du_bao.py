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


def test_bao_cao_du_12_thang_5_chu_de_va_ranh_gioi_tien():
    r = rdb.doc_du_bao(ngay_sinh=dt.date(1988, 12, 2), gio_sinh="23:00", noi_sinh="hai-duong", ngay_xem=dt.date(2026, 12, 9))
    assert [t["thang"] for t in r["nam_toi"]["thang"]][:2] == ["2026-12", "2027-01"]
    assert len(r["nam_toi"]["thang"]) == 12
    assert [c["ma"] for c in r["chu_de"]] == list(rdb.THU_TU_CHU_DE)
    tien = r["chu_de"][0]
    assert "không phải lời khuyên đầu tư" in tien["ranh_gioi"]
    for t in r["nam_toi"]["thang"]:
        assert set(t["nhip"].values()) <= {"mo_rong", "sap_xep", "hai_mat", "binh"}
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

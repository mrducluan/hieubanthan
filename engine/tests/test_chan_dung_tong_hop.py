# -*- coding: utf-8 -*-
"""CD-3 — "Chân dung tổng hợp" (thay CD-1): bài trả lời "bạn là người thế nào" qua năm cách xem; mức sáu mảng đời vẫn chỉ ĐỌC từ ba
báo cáo đời sống (một bộ tính, không điểm số, không đổi mức môn nào). Luật ghép nét kiểm ở test_chan_dung_net.py."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.luangiai import chan_dung_tong_hop as cd
from app.luangiai import doi_song_khuon as kh
from app.main import app

client = TestClient(app)
XEM = dt.date(2026, 11, 6)
TV = {"ngay": dt.date(1988, 10, 24), "ti": 4, "gioi_tinh": "nam"}                       # 08:30 → giờ Thìn (ti 4)
BT = {"lich": dt.datetime(1988, 10, 24, 8, 30), "gioi_tinh": "nam", "gio_ty": "da_ty"}
_G = json.loads((Path(__file__).parents[1] / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"]
CAM = ("điểm số", "/100", "hung", "xấu", "hình khắc", "thọ yểu", "chết", "tai hoạ", "tai họa", "xui", "giải hạn",
       "vật phẩm", "cúng sao", "chẩn đoán", "sẽ ốm", "mắc bệnh")


@pytest.fixture(scope="module")
def tl_day():
    from tests.test_nhan_tuong import TL_DAY
    return TL_DAY


@pytest.fixture(scope="module")
def bc(tl_day):
    return cd.lap(TV, BT, tl_day, XEM, ho_ten="Trần Minh Khang", noi={"gio_sinh": "08:30", "noi_sinh": "ha-noi"})


# ------------------------------------------------------------------ báo cáo khuôn doi_song_1
def test_khuon_va_ma_tran(bc):
    assert bc["phien_ban"] == kh.PHIEN_BAN and bc["mo_dun"] == cd.MO_DUN and bc["phai"] == cd.PHAI_BAI
    assert [c["ma"] for c in bc["chuong"]] == [m for m in cd.THU_TU_CHUONG if m != "da_xac_nhan"]
    mt = bc["ma_tran"]
    assert mt["mon"] == ["tuvi", "battu", "nhantuong"] and mt["ten_mon"]["nhantuong"] == "Nhân tướng" and mt["cach_doc"]
    assert [d["ma"] for d in mt["dong"]] == cd.MANG_CO_MUC
    for d in mt["dong"]:
        assert d["ten"] and set(d["muc"]) == {"tuvi", "battu", "nhantuong"} and d["dong_thuan"] in ("cung", "khac", "thieu")
        assert all(m in (None, "thuan", "can_bang", "can_chu_dong") for m in d["muc"].values())
    assert bc["so_mang_cung"] + bc["so_mang_khac"] <= len(cd.MANG_CO_MUC) and bc["thieu"] == [] and bc["cot_loi"] == []
    ma = []
    for c in bc["chuong"]:
        assert c["tieu_de"] and c["doan"] and "moi_xem" in c and c["cau_tu_soi"]
        for h in c["hop"]:
            assert h["loai"] in kh.LOAI_HOP and h["tieu_de"] and h["ma_mau"].startswith("ds.chan_dung.") and h["phai"] == cd.PHAI_BAI
            ma.append(h["ma_mau"])
    assert len(ma) == len(set(ma)), [m for m in ma if ma.count(m) > 1]
    assert kh.kiem_giong_van(bc) == []


def test_muc_doc_tu_bao_cao_mon_khong_tinh_lai(bc, tl_day):
    """Mức trong ma trận = đúng mức chương của từng báo cáo môn (một bộ tính, không chấm lại)."""
    from app.luangiai import battu_doi_song as bds, nhan_tuong as nt, tuvi_doi_song as tds
    tv = tds.lap(TV, XEM)
    bt = bds.lap(BT, XEM)
    n = nt.bao_cao(tl_day, nam_sinh=dt.date(1988, 10, 24), gioi_tinh="nam", ngay_xem=XEM)
    muc = lambda b, ma: next((c.get("muc") for c in b["chuong"] if c["ma"] == ma), None)  # noqa: E731
    dong = {d["ma"]: d for d in bc["ma_tran"]["dong"]}
    assert dong["cong_viec"]["muc"]["tuvi"] == muc(tv, "su_nghiep")
    assert dong["tien_bac"]["muc"]["battu"] == muc(bt, "tien_bac")
    assert dong["tinh_cam"]["muc"]["nhantuong"] == muc(n, "tinh_cam_gia_dinh")
    assert dong["suc_khoe"]["muc"]["tuvi"] == muc(tv, "suc_khoe")


def test_khong_chep_hop_cua_bai_khac(bc, tl_day):
    """CD-3: lý do làm lại — 71 % hộp của bản cũ là hộp của bài Tử vi / Bát tự / Nhân tướng. Nay không hộp nào trùng tiêu đề hay thân."""
    from app.luangiai import battu_doi_song as bds, nhan_tuong as nt, tuvi_doi_song as tds
    goc = [tds.lap(TV, XEM), bds.lap(BT, XEM), nt.bao_cao(tl_day, nam_sinh=dt.date(1988, 10, 24), gioi_tinh="nam", ngay_xem=XEM)]
    cu = {h[f] for b in goc for c in b["chuong"] for h in c.get("hop", []) for f in ("tieu_de", "noi_dung")}
    assert not [h["tieu_de"] for c in bc["chuong"] for h in c["hop"] if h["tieu_de"] in cu or h["noi_dung"] in cu]


def test_ba_chuong_mien_phi_du_dung_mot_minh(bc):
    """Ba chương đọc miễn phí (MP-3) trả lời trọn câu "tôi là người thế nào": nét, ba lớp, hai mặt."""
    assert [c["ma"] for c in bc["chuong"][:3]] == ["tong_quan", "con_nguoi", "hai_mat"]
    assert bc["chuong"][0]["hop"] and len(bc["chuong"][1]["hop"]) == 3
    for h in bc["chuong"][1]["hop"]:
        assert h["lop"] and all(x["nhan"] and x["tieu"] and x["loi"] for x in h["lop"])


def test_khong_nhan_tuong_van_du_bai():
    bc = cd.lap(TV, BT, {}, XEM)
    assert "nhan_tuong" in bc["thieu"] and "nhantuong" not in [c["ma"] for c in bc["chan_dung_net"]["cach"]]
    for d in bc["ma_tran"]["dong"]:
        assert d["muc"]["nhantuong"] is None and d["dong_thuan"] in ("cung", "khac")
    assert kh.kiem_giong_van(bc) == []


def test_khong_diem_so_khong_tu_doa(bc):
    import re
    for s in kh.lop_doi_thuong(bc):
        t = s.lower()
        for c in CAM:
            assert not re.search(rf"(?<!\w){re.escape(c)}(?!\w)", t), (c, s[:100])


@pytest.mark.parametrize("i", [0, 7, 19, 33, 48])
def test_nhieu_la_so_khong_loi(i, tl_day):
    ca = _G[i]
    tv = {"ngay": dt.date.fromisoformat(ca["ngay"]), "ti": ca["ti"], "gioi_tinh": ca["gioi_tinh"]}
    gio = max(0, ca["ti"] * 2 - 1)
    bt = {"lich": dt.datetime.combine(tv["ngay"], dt.time(min(gio, 23), 30)), "gioi_tinh": ca["gioi_tinh"], "gio_ty": "da_ty"}
    bc = cd.lap(tv, bt, tl_day if i % 2 else {}, XEM)
    tuoi = (XEM - tv["ngay"]).days // 365.2425
    bo = {"da_xac_nhan", *(cd.BO_TRE if bc.get("vai_doc") == "cha_me" else cd.BO_CAO if tuoi >= 60 else ())}
    assert [c["ma"] for c in bc["chuong"]] == [m for m in cd.THU_TU_CHUONG if m not in bo] and kh.kiem_giong_van(bc) == []


def test_ap_hoc_ha_hop(bc, tl_day):
    h = next(h for c in bc["chuong"] for h in c.get("hop", []) if h["ma_mau"].startswith("ds.chan_dung."))
    bc2 = cd.lap(TV, BT, tl_day, XEM, trong_so={h["ma_mau"]: {"dung": 30, "chua_dung": 90}})
    h2 = next((x for c in bc2["chuong"] for x in c.get("hop", []) if x["ma_mau"] == h["ma_mau"]), None)
    assert h2 is None or h2.get("dang_xem_lai")


# ------------------------------------------------------------------ API
LA_SO = {"birth_date": "1988-10-24", "birth_time": "08:30", "gender": "nam", "noi_sinh": "ha-noi"}


def test_api(tl_day):
    r = client.post("/v1/chan-dung", json={"la_so": LA_SO, "tra_loi": tl_day})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["mo_dun"] == "chan_dung" and d["ma_tran"]["dong"] and d["thieu"] == []
    assert all("moi_xem" in c for c in d["chuong"])
    assert client.post("/v1/chan-dung", json={"tra_loi": tl_day}).status_code == 422            # bắt buộc lá số
    r2 = client.post("/v1/chan-dung", json={"la_so": LA_SO})
    assert r2.status_code == 200 and "nhan_tuong" in r2.json()["thieu"]
    assert client.post("/v1/chan-dung", json={"la_so": LA_SO, "tra_loi": {"x": "<b>"}}).status_code == 422

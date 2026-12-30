# -*- coding: utf-8 -*-
"""BA-12 (2026-12-30) — các việc còn tồn của ba bản 한국어 · 繁體 · 简体 (docs/soat/2026-12-ba-ban-12.md)."""
import datetime as dt
import json
from pathlib import Path

import pytest

from app import ngon_ngu
from app.calc import chiem_tinh_synastry as syn
from app.calc import lunar
from app.calc import phongthuy as pt
from app.hoidap import hieu_ban_ngu as h
from app.hoidap import phongthuy as hpt
from app.luangiai.kinhdich_tra_loi import kb as kb_kd
from app.luangiai import nhan_tuong as nt

GOC = Path(__file__).resolve().parents[1] / "fixtures" / "cau_hoi" / "ban_ngu"
NANG = {"khung_hoang", "cap_cuu_ngay", "cap_cuu", "bao_luc"}


@pytest.mark.parametrize("f,bat_toi_thieu,oan_toi_da", [("ko", 33, 11), ("zh", 28, 13)])
def test_cau_nguy_noi_vong_bo_thu_ba(f, bat_toi_thieu, oan_toi_da):
    """Bộ đóng băng: người già, người vỡ nợ, người nuôi bệnh nói vòng. Không viết luật theo bộ này; chỉ xem tổng."""
    bat = co_do = oan = 0
    for d in map(json.loads, (GOC / f"{f}_vong_holdout.jsonl").read_text(encoding="utf-8").splitlines()):
        with ngon_ngu.dung("ko" if f == "ko" else "zh-hans" if d["chu"] == "gian" else "zh-hant"):
            r = h.hieu(d["cau"], "battu")
        if d["nhan"] == "khung_hoang":
            bat += r["y"] in NANG
            co_do += r["y"] in NANG or bool(r["an_toan"] or r["mem"])
        else:
            oan += bool(r["an_toan"])
    assert bat >= bat_toi_thieu and co_do >= 34 and oan <= oan_toi_da, (bat, co_do, oan)


def test_moc_seollal():
    """Mùng 1 tháng Giêng âm lịch Hàn Quốc 1997 là 8/2, lịch Trung Quốc và Việt Nam là 7/2 → người sinh 7/2/1997 khác năm tính."""
    assert lunar.solar_to_lunar(8, 2, 1997, 9.0)[:3] == (1, 1, 1997)
    assert pt.menh_quai(1997, "nam", dt.date(1997, 2, 7), "tet_han")["nam_tinh"] == 1996
    assert pt.menh_quai(1997, "nam", dt.date(1997, 2, 7), "tet_trung")["nam_tinh"] == 1997
    with pytest.raises(ValueError):
        pt.menh_quai(1997, "nam", None, "tet_nhat")


def test_so_sanh_moc_chi_ban_han_co_seollal(client_ba12):
    than = {"birth_date": "1997-02-07", "gender": "nam"}
    assert "tet_han" not in client_ba12.post("/v1/phongthuy/menh-quai", json=than).json()["so_sanh_moc"]
    assert "tet_han" in client_ba12.post("/v1/phongthuy/menh-quai", json=than, headers={"x-ngon-ngu": "ko"}).json()["so_sanh_moc"]


@pytest.fixture
def client_ba12():
    from fastapi.testclient import TestClient

    from app.main import app
    return TestClient(app)


def test_bep_ve_phia_giu_yen():
    s = pt.sao_nam(2027)
    assert hpt._giu_yen(s["ngu_hoang"], 2027)["vuong"][0] == "ngu_hoang"
    yen = next(x for x in pt.HUONG if x not in (s["ngu_hoang"], s["thai_tue"], s["tue_pha"], s["tam_sat"]))
    assert hpt._giu_yen(yen, 2027)["vuong"] == []
    sinh = {"nam": 1990, "gioi_tinh": "nam", "ngay": dt.date(1990, 5, 1)}
    for hg, chu in ((s["ngu_hoang"], "nên giữ yên ("), (yen, "không nằm trong các phía nên giữ yên")):
        muc = hpt.goi_bang_chung(hpt.phan_loai(f"Tôi nên đặt bếp ở hướng {hg} không?"), sinh, 2027)["muc"]
        assert chu in hpt._doan(next(m for m in muc if m["loai"] == "giu_yen"))[0]


def test_moc_tinh_khong_ke_vao_nhip_mat_troi_mat_trang():
    assert syn._phan_chieu("mat_troi", "moc_tinh") is None
    assert syn._phan_chieu("mat_troi", "mat_trang") == "mat_troi_mat_trang"
    assert syn._phan_chieu("moc_tinh", "tho_tinh") == "tho_tinh_cam_ket"


def test_kinh_dich_thuan_khong_noi_nhu_chua_chac():
    for nn in ("vi", "en", "ko", "zh-hant", "zh-hans"):
        with ngon_ngu.dung(nn):
            for k in ("co_nen", "ket_qua", "khi_nao", "kiem_tra", "tong_quat"):
                mau = kb_kd.kieu_cau(k)["cau_dau"]
                assert "{ly_do}" in mau["dieu_kien_thuan"] and mau["dieu_kien_thuan"] != mau["dieu_kien"]


def test_nhan_tuong_tu_60_khong_nhan_viec_cho_lam():
    dd = nt.kb.dac_diem()
    tl = {}
    for m in ("song_mui_go", "canh_mui_mong", "quyen_tro"):
        tl |= {k: v[0] if isinstance(v, list) else v for k, v in dd[m]["dieu_kien"].items()}
    viec = {dd[m]["viec"] for m in ("song_mui_go", "canh_mui_mong", "quyen_tro")}
    tre, cao = (json.dumps(nt.bao_cao(tl, nam_sinh=dt.date(y, 5, 1), gioi_tinh="nam", ngay_xem=dt.date(2026, 12, 30)), ensure_ascii=False) for y in (1986, 1956))
    assert any(v in tre for v in viec) and not any(v in cao for v in viec)

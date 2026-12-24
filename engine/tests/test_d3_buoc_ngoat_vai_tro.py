# -*- coding: utf-8 -*-
"""D3 — (1) hộp "Bước ngoặt" khi sắp đổi giai đoạn mười năm: đọc SAO của cung sắp tới bằng câu KB có sẵn, tên sao chỉ ở
căn cứ; (2) lá số trả `vai_tro_sao` cho thẻ "chạm vào sao" (KB có sẵn, trước chưa đoạn mã nào đọc)."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.calc import tuvi_an_sao as az
from app.luangiai import toan_bo, tuvi_doi_song as ds
from app.main import app

client = TestClient(app)
KB = json.loads((Path(__file__).parents[1] / "app/kb/data/tuvi_phi_hoa_kb.json").read_text("utf-8"))["vai_tro_sao"]
CHINH = [k for k in KB if " - " not in k]


def _cd(ngay: dt.date, xem: dt.date, gt: str = "nu") -> dict:
    b = toan_bo.tuvi({"ngay": ngay, "ti": az.time_index(8, 0), "gioi_tinh": gt, "tz_lich": 7.0}, ngay_xem=xem)
    return next(c for c in b["chuong"] if c["ma"] == "cuoc_doi")


def _bn(c: dict) -> list[dict]:
    return [h for h in c["hop"] if h["ma_mau"].endswith(".buoc_ngoat")]


def test_sap_doi_giai_doan_co_hop_buoc_ngoat_doc_sao_cung_moi():
    c = _cd(dt.date(1992, 9, 14), dt.date(2026, 12, 24))       # 35 tuổi mụ, sang giai đoạn 36–45 năm 2027
    (h,) = _bn(c)
    assert h["tu_tuoi"] == 36 and "2027" in h["noi_dung"]
    assert h["ma_mau"].startswith("ds.cuoc_doi.dh_") and h["loai"] == "thoi_diem"
    # tên sao chỉ ở "Vì sao nói vậy", không ở lời hiển thị
    sao = [s for s in CHINH if any(s in x for x in h["can_cu"])]
    assert sao and not any(s in h["noi_dung"] or s in h["tieu_de"] for s in CHINH)
    assert h.get("loi_khuyen")
    # thay cho hộp "Giai đoạn kế tiếp", không nói hai lần
    assert not any(x["ma_mau"].endswith(".tiep") for x in c["hop"])


def test_con_xa_thi_giu_hop_giai_doan_ke_tiep():
    c = _cd(dt.date(1992, 9, 14), dt.date(2021, 6, 1))         # còn 6 năm nữa mới đổi
    assert not _bn(c) and any(x["ma_mau"].endswith(".tiep") for x in c["hop"])


def test_tre_va_nguoi_tu_60_khong_co_hop_buoc_ngoat():
    for ngay in (dt.date(2013, 3, 3), dt.date(2014, 8, 20), dt.date(1962, 5, 5), dt.date(1958, 2, 2), dt.date(1950, 11, 11)):
        for gt in ("nam", "nu"):
            b = toan_bo.tuvi({"ngay": ngay, "ti": az.time_index(8, 0), "gioi_tinh": gt, "tz_lich": 7.0}, ngay_xem=dt.date(2026, 12, 24))
            c = next((c for c in b["chuong"] if c["ma"] == "cuoc_doi"), None)
            for h in _bn(c or {"hop": []}):
                assert config_tuoi_ok(h["tu_tuoi"])


def config_tuoi_ok(tu: int) -> bool:
    from app import config
    return config.TUOI_NGUOI_LON < tu < config.TUOI_CAO


def test_muc_chuong_khong_doi_theo_hop_moi(monkeypatch):
    kw = ({"ngay": dt.date(1992, 9, 14), "ti": az.time_index(8, 0), "gioi_tinh": "nu", "tz_lich": 7.0},)
    co = toan_bo.tuvi(*kw, ngay_xem=dt.date(2026, 12, 24))
    monkeypatch.setattr(ds, "SO_NAM_BUOC_NGOAT", 0)
    khong = toan_bo.tuvi(*kw, ngay_xem=dt.date(2026, 12, 24))
    assert [(c["ma"], c.get("muc")) for c in co["chuong"]] == [(c["ma"], c.get("muc")) for c in khong["chuong"]]
    assert not _bn(next(c for c in khong["chuong"] if c["ma"] == "cuoc_doi"))


def test_la_so_tra_vai_tro_sao_tu_kb():
    v = client.post("/v1/tuvi/an-sao", json={"birth_date": "1992-09-14", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}).json()
    so = 0
    for c in v["cung"]:
        vt = c["vai_tro_sao"]
        for s in c["chinh_tinh"]:
            assert vt[s["ten"]] == {k: KB[s["ten"]][k] for k in ("vai_tro", "the_manh", "can_luu_y", "goi_y")}
            so += 1
        ten = {s["ten"] for s in c["chinh_tinh"]} | {s["ten"] for s in c["phu_tinh"]}
        assert set(vt) <= ten                                   # chỉ sao đang đứng trong cung
        for t, m in vt.items():
            assert "source_id" not in m and "school_id" not in m
    assert so == 14
    cap = [c["vai_tro_sao"] for c in v["cung"] if "Kình Dương" in c["vai_tro_sao"]]
    assert cap and cap[0]["Kình Dương"]["vai_tro"] == KB["Kình Dương - Đà La"]["vai_tro"]


def test_ban_anh_vai_tro_khong_con_chu_viet():
    import re
    v = client.post("/v1/tuvi/an-sao", json={"birth_date": "1992-09-14", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"},
                    headers={"x-ngon-ngu": "en"}).json()
    viet = re.compile(r"[ăâđêôơưĂÂĐÊÔƠƯáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]")
    for c in v["cung"]:
        for m in c["vai_tro_sao"].values():
            assert not viet.search(" ".join(m.values()))

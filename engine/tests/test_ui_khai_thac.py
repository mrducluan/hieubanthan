# -*- coding: utf-8 -*-
"""Khai thác dữ kiện engine đã tính mà giao diện chưa dùng (2026-12-24).

KM-LUOI: `/v1/ky-mon/ngay` trả mức + cửa của tám hướng trong từng khung giờ — một nguồn với bài đọc từng giờ.
CT-VT: "Vòng tuổi này của bạn" — Mặt Trời quay về rơi nhà nào, đủ điểm sáng · nên để ý · việc; cần giờ sinh, từ 16 tuổi.
CT-MOC: thẻ chu kỳ Thổ tinh không nói "chưa tới mốc" với người đã qua mốc; `van_han.moc_gan` = mốc vừa qua / sắp tới."""
import datetime as dt

from fastapi.testclient import TestClient

from app.calc import ky_mon as km
from app.luangiai import ky_mon as doc
from app.main import app

client = TestClient(app)
NGAY = dt.date(2026, 12, 24)


def test_km_luoi_khop_bai_doc_tung_gio():
    kq = doc.doc_ngay(NGAY)
    assert len(kq["gio"]) == 13
    for g, (t, _khung) in zip(kq["gio"], doc.moc_gio(NGAY)):
        d = doc.doc_gio(km.lap_ban(t))
        assert [h["phuong"] for h in g["huong_muc"]] == list(doc.PHUONG)
        assert [(h["muc"], h["cua"], h["noi_bat"]) for h in g["huong_muc"]] == \
               [(h["muc"], h["cua"]["ten"], h["noi_bat"]) for h in d["huong"]]
        assert [h["phuong"] for h in g["huong_muc"] if h["muc"] == "thuan"] == sorted(
            g["huong_thuan"], key=list(doc.PHUONG).index)
    for hn in kq["huong_ngay"]:
        assert hn["gio_thuan"] == [g["luc"] for g in kq["gio"] if hn["phuong"] in g["huong_thuan"]]


def _ban_do(ngay_sinh: str, ngay_xem: str = "2026-12-24") -> dict:
    r = client.post("/v1/chiem-tinh/ban-do", json={"ngay_sinh": ngay_sinh, "gio_sinh": "08:00", "gioi_tinh": "nu",
                                                   "noi_sinh": "ha-noi", "ngay_xem": ngay_xem})
    assert r.status_code == 200, r.text
    return r.json()["van_han"]


def test_ct_moc_nguoi_da_qua_tho_tinh_hoi_quy_khong_nhan_cau_chua_toi():
    vh = _ban_do("1992-09-14")                       # 34 tuổi: Thổ tinh hồi quy lần 1 đã qua (2021–2022)
    qua = [m for m in vh["moc_chu_ky_doi"] if m["hanh_tinh"] == "tho_tinh" and m["trang_thai"] == "da_qua"]
    assert qua, "ca mẫu phải có mốc Thổ tinh đã qua"
    assert "Chưa tới" not in vh["saturn_return"]["ten"]
    assert qua[-1]["ten"] in vh["saturn_return"]["ten"]
    assert str(qua[-1]["nam"]) in vh["saturn_return"]["y_nghia"] and "{" not in vh["saturn_return"]["y_nghia"]
    gan = vh["moc_gan"]
    assert gan["vua_qua"]["trang_thai"] == "da_qua" and gan["sap_toi"]["trang_thai"] != "da_qua"
    assert gan["vua_qua"]["tu_ngay"] <= "2026-12-24" <= gan["sap_toi"]["den_ngay"]


def test_ct_moc_nguoi_tre_giu_cau_chua_toi():
    vh = _ban_do("2008-03-02")                       # 18 tuổi: chưa có mốc Thổ tinh nào qua
    assert not [m for m in vh["moc_chu_ky_doi"] if m["hanh_tinh"] == "tho_tinh" and m["trang_thai"] == "da_qua"]
    assert vh["saturn_return"]["ten"].startswith("Chưa tới")


def test_ct_moc_ban_anh_khong_con_chu_viet():
    r = client.post("/v1/chiem-tinh/ban-do", headers={"x-ngon-ngu": "en"},
                    json={"ngay_sinh": "1992-09-14", "gio_sinh": "08:00", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-24"})
    sr = r.json()["van_han"]["saturn_return"]
    assert sr["ten"].startswith("Past your") and "{" not in sr["ten"] + sr["y_nghia"]


def test_ct_vt_vong_tuoi_dang_di_va_sap_toi():
    vh = _ban_do("1992-09-14")                       # sinh nhật 14/9 đã qua → vòng đang đi là vòng 2026, vòng tới 2027
    vt, sr = vh["vong_tuoi"], vh["solar_return"]
    assert sr["da_qua"] and vt["dang_di"]["nam"] == 2026 and vt["sap_toi"]["nam"] == 2027
    assert vt["dang_di"]["nha"] == sr["nha_mat_troi_solar_return"] and vt["sap_toi"]["nha"] == sr["tiep_theo"]["nha_mat_troi_solar_return"]
    for m in (vt["dang_di"], vt["sap_toi"]):
        assert all(m[k] for k in ("chu_de", "diem_sang", "nen_de_y", "viec", "ten_nha")) and m["ma_mau"] == f"ds.chiem_tinh.vong_tuoi.{m['nha']}"
    assert "nơi sinh" in vt["cach_tinh"]
    assert vt["sap_toi"]["con_ngay"] == (dt.date(2027, 9, 14) - dt.date(2026, 12, 24)).days and "con_ngay" not in vt["dang_di"]
    assert _ban_do("1992-09-14", "2026-08-20")["vong_tuoi"]["sap_toi"]["con_ngay"] == 25      # Hôm nay nhắc trong 30 ngày cuối


def test_ct_vt_sinh_nhat_chua_toi_thi_vong_dang_di_la_nam_truoc():
    vh = _ban_do("1992-09-14", "2026-06-01")
    vt = vh["vong_tuoi"]
    assert not vh["solar_return"]["da_qua"] and vt["dang_di"]["nam"] == 2025 and vt["sap_toi"]["nam"] == 2026


def test_ct_vt_khong_gio_sinh_hoac_duoi_16_tuoi_thi_khong_co():
    r = client.post("/v1/chiem-tinh/ban-do", json={"ngay_sinh": "1992-09-14", "noi_sinh": "ha-noi", "ngay_xem": "2026-12-24"})
    assert r.json()["van_han"]["vong_tuoi"] is None
    tre = client.post("/v1/chiem-tinh/ban-do", json={"ngay_sinh": "2014-03-02", "gio_sinh": "08:00", "noi_sinh": "ha-noi",
                                                     "ngay_xem": "2026-12-24"}).json()
    assert not (tre.get("van_han") or {}).get("vong_tuoi")       # dưới 16 tuổi: không lời việc làm, tiền, đôi lứa


def test_ct_vt_kb_du_12_nha_hai_ngon_ngu_va_loi_khong_phan():
    import json
    from pathlib import Path
    goc = Path(__file__).parent.parent / "app" / "kb" / "data"
    for tep in ("chiem_tinh_van_han_kb.json", "en/chiem_tinh_van_han_kb.json"):
        nha = json.loads((goc / tep).read_text("utf-8"))["solar_return"]["nha"]
        assert sorted(nha, key=int) == [str(i) for i in range(1, 13)]
        assert len({m["diem_sang"] for m in nha.values()}) == 12 and len({m["viec"] for m in nha.values()}) == 12
        for k, m in nha.items():
            chu = " ".join(str(v) for v in m.values()).lower()
            for cam in ("bạn sẽ", "chắc chắn", "định mệnh", "you will", "guaranteed", "destiny"):
                assert cam not in chu, (tep, k, cam)
        assert "bác sĩ" in nha["6"]["ranh_gioi"] or "medical" in nha["6"]["ranh_gioi"]       # SK-1
        assert all("ranh_gioi" in nha[k] for k in ("2", "8"))                                  # CY-1: tiền bạc

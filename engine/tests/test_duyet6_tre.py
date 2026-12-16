"""DUYET-6 (2026-12-16): soát `tuvi_phi_hoa_kb`, `chu_y_kb`, `suc_khoe_kb` — lời người lớn giữ nguyên, mã không đưa lời
người lớn tới bài của người chưa đủ 16 tuổi tròn (TUOI-16): Nhịp 3 tháng, khối Đường bay tứ hoá, Định giờ sinh, tên bệnh
SK-2, cổng tuổi hộp "Năm nên chú ý" của Tử vi theo tuổi tròn."""
import datetime as dt
import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.calc import tuvi_an_sao as az
from app.hoidap.tuvi import tom_tat
from app.kb import suc_khoe_kb
from app.luangiai import toan_bo
from app.luangiai import tuvi_dinh_gio as dg
from app.luangiai import tuvi_nhip_3_thang as nh
from app.luangiai import tuvi_phi_hoa as phl
from app.main import app

_G60 = json.loads((Path(__file__).parents[1] / "fixtures" / "golden" / "lasotuvi_60.json").read_text("utf-8"))["cases"]
_KB = Path(__file__).parents[1] / "app" / "kb" / "data"
# chữ chỉ hợp người lớn — không được tới bài cha mẹ đọc hộ
_NGUOI_LON = re.compile(r"bạn đời|vợ chồng|người yêu|đôi lứa|tình cảm|con cái|kiên nhẫn với con|cấp trên|sếp|"
                        r"góp vốn|bảo lãnh|đối tác|bỏ vốn|cho vay|nhảy việc|đổi việc|mua bán nhà|làm ăn", re.I)


def _sinh(c: dict) -> dict:
    return {"ngay": dt.date.fromisoformat(c["ngay"]), "ti": c["ti"], "gioi_tinh": c["gioi_tinh"]}


def _nam_sau(d: dt.date, n: int) -> dt.date:
    return d.replace(year=d.year + n, day=min(d.day, 28))


def _chu(x) -> str:
    return json.dumps(x, ensure_ascii=False)


@pytest.fixture(scope="module")
def tre_va_lon():
    """60 lá golden, mỗi lá xem lúc 10 tuổi và lúc 30 tuổi."""
    ra = []
    for c in _G60:
        s = _sinh(c)
        ls = tom_tat(az.an_sao_tho(s["ngay"], s["ti"], s["gioi_tinh"], "vi-VN"))
        ra.append((nh.lap(s, _nam_sau(s["ngay"], 10), ls=ls), nh.lap(s, _nam_sau(s["ngay"], 30), ls=ls)))
    return ra


def test_nhip_3_thang_tre_khong_loi_nguoi_lon(tre_va_lon):
    for tre, _ in tre_va_lon:
        for t in tre["thang"]:
            assert t["diem_sang"] not in nh.CUNG_NGUOI_LON and t["de_y"] not in nh.CUNG_NGUOI_LON
            loi = [t["tieu_de_thang"], t["chu_de_thang"], t["goi_y"], t["cau_tu_soi"]]
            loi += [h["tieu_de"] + " " + h["noi_dung"] + " " + h.get("huong_xu_ly", "") for h in t["hop"]]
            for v in loi:
                assert not _NGUOI_LON.search(v), (t["cung_goc"], v)
        assert not _NGUOI_LON.search(tre["tom_tat_3_thang"])


def test_nhip_3_thang_nguoi_lon_giu_loi(tre_va_lon):
    """Lời người lớn không bị làm nhạt: ít nhất vài khung 3 tháng của người 30 tuổi vẫn có lời vợ chồng / việc làm."""
    assert sum(bool(_NGUOI_LON.search(_chu(lon["thang"]))) for _, lon in tre_va_lon) >= 20


def test_nhip_3_thang_tieu_de_noi_tiep_dung_thang_lien_truoc(tre_va_lon):
    for tre, lon in tre_va_lon:
        for r in (tre, lon):
            ts = r["thang"]
            assert len({t["tieu_de_thang"] for t in ts}) == 3
            for i, t in enumerate(ts):
                if "nối tiếp tháng trước" in t["tieu_de_thang"]:
                    assert i and t["tieu_de_thang"].startswith(ts[i - 1]["tieu_de_thang"])


def test_phi_hoa_tre_khong_the_vo_chong_con_cai():
    for c in _G60[:20]:
        s = _sinh(c)
        la = az.an_sao_tho(s["ngay"], s["ti"], s["gioi_tinh"], "vi-VN")
        ls = tom_tat(la)
        tre = phl.lap(ls, ls["can_nam"], nho=True)
        assert tre["chuoi_chuyen_ky"] == []
        for x in tre["noi_bat"]:
            assert not ({x["duong"]["tu_cung"], x["duong"]["den_cung"]} & phl.CUNG_NGUOI_LON)


def test_api_phi_hoa_tinh_tuoi():
    hom_nay = dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).date()
    sinh = _nam_sau(hom_nay, -9).isoformat()
    r = TestClient(app).post("/v1/tuvi/phi-hoa", json={"la_so": {
        "birth_date": sinh, "calendar_type": "duong", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}})
    assert r.status_code == 200, r.text
    assert r.json()["chuoi_chuyen_ky"] == []


def test_dinh_gio_tre_khong_hoi_chuyen_nguoi_lon():
    s = {"ngay": dt.date(2015, 3, 14), "ti": 4, "gioi_tinh": "nu"}
    kq = dg.lap([{"nhan": "Giờ đã nhập", "gio_dai_dien": "08:00", "la_gio_nhap": True, "sinh": s}],
                [2023, 2024, 2025], [])
    for n in kq["ung_vien"][0]["nam"]:
        assert all(q["cung"] not in dg.CUNG_NGUOI_LON for q in n["cau_hoi"])
    assert dg._tre_o_nam(dt.date(2000, 1, 5), 2015) and not dg._tre_o_nam(dt.date(2000, 1, 5), 2016)


def test_bai_tre_khong_ten_benh_nguoi_lon():
    benh = suc_khoe_kb.ten_benh()
    xem = dt.date(2026, 11, 10)
    for c in _G60[:30]:
        s = _sinh(c)
        tre = _chu(toan_bo.tuvi({**s, "ngay": _nam_sau(xem, -10)}, xem)).lower()
        assert not [b for b in benh if re.search(r"(?<!\w)" + re.escape(b) + r"(?!\w)", tre)], c["ngay"]


def test_bai_nguoi_lon_van_co_ten_benh():
    benh = suc_khoe_kb.ten_benh()
    xem = dt.date(2026, 11, 10)
    co = 0
    for c in _G60[:30]:
        lon = _chu(toan_bo.tuvi(_sinh(c), xem)).lower()
        co += any(re.search(r"(?<!\w)" + re.escape(b) + r"(?!\w)", lon) for b in benh)
    assert co >= 10


def test_khong_benh_khong_ro_ra_ngoai_luot():
    with suc_khoe_kb.khong_benh(True):
        assert "benh" not in suc_khoe_kb.he_hanh("Kim", benh=True)
    assert "benh" in suc_khoe_kb.he_hanh("Kim", benh=True)


def test_mien_tru_khong_gan_sach_xua():
    assert "sách xưa" not in suc_khoe_kb.mau("mien_tru")
    assert "sách xưa" not in suc_khoe_kb.MIEN_TRU_MAC_DINH


def test_chu_y_khong_cum_tang_1():
    d = (_KB / "chu_y_kb.json").read_text("utf-8")
    assert "chắc chắn" not in d and "năm xấu" not in d


def test_chu_y_tu_khoa_khong_khop_nham():
    kb = json.loads((_KB / "chu_y_kb.json").read_text("utf-8"))
    hoc = kb["hoi"]["hoc_hanh"]
    mau = hoc if isinstance(hoc, list) else list(hoc.values())
    for cau in ("thi lai tien di dau het", "lam an thi dau co lai", "cong viec thi vao dau"):
        assert not any(re.search(m, cau) for m in mau if isinstance(m, str)), cau
    for cau in ("con toi thi vao lop 10", "nam nay thi dau dai hoc khong", "thi lai mon toan"):
        assert any(re.search(m, cau) for m in mau if isinstance(m, str)), cau

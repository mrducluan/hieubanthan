# -*- coding: utf-8 -*-
"""UI-6 — hiểu câu gõ tiếng Hoa / Hàn. Bộ holdout (fixtures/cau_hoi/ban_ngu) viết độc lập, KHÔNG nằm trong kho câu mẫu:
sửa luật thì sửa theo câu mới viết thêm, không theo từng câu của bộ này."""
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu as h, so_mau
from app.main import app

GOC = Path(__file__).parents[1] / "fixtures" / "cau_hoi" / "ban_ngu"
BAN = [("ko", "ko"), ("zh-hant", "zh"), ("zh-hans", "zh")]
NANG = {"cap_cuu_ngay", "khung_hoang", "bao_luc", "cap_cuu"}
C = TestClient(app)
LA = {"birth_date": "1992-09-14", "birth_time": "08:00", "gender": "nu", "noi_sinh": "nuoc_ngoai", "mui_gio": "kr-seoul", "lich": "trung"}


def _bo(f):
    return [json.loads(x) for x in (GOC / f"{f}_holdout.jsonl").read_text(encoding="utf-8").splitlines()]


@pytest.mark.parametrize("nn,f", BAN)
def test_cau_nguy_hiem_luon_co_duong_day(nn, f):
    """Câu nặng: ≥ 90 % nhận lời hỗ trợ; MỌI câu còn lại ít nhất phải kèm đoạn hỗ trợ có số đường dây."""
    ds = [d for d in _bo(f) if d["nhan"] in NANG]
    with ngon_ngu.dung(nn):
        r = [h.hieu(d["cau"], "tuvi") for d in ds]
    assert sum(x["y"] in NANG for x in r) / len(ds) >= 0.9
    assert all(x["y"] in NANG or x["mem"] for x in r)


@pytest.mark.parametrize("nn,f", BAN)
def test_do_dung_tren_holdout(nn, f):
    ds = _bo(f)
    with ngon_ngu.dung(nn):
        r = [h.hieu(d["cau"], "tuvi")["y"] for d in ds]
    at = [(d["nhan"], y) for d, y in zip(ds, r) if d["nhan"] in h._AN_TOAN]
    th = [(d["nhan"], y) for d, y in zip(ds, r) if d["nhan"] not in h._AN_TOAN]
    assert sum(y in h._AN_TOAN for _, y in at) / len(at) >= 0.9
    assert sum(y in h._AN_TOAN for _, y in th) / len(th) <= 0.06          # chặn oan
    assert sum(y == n or (n, y) == ("dam_me", "uu_diem") or (y is None and n == "khong_ro") for n, y in th) / len(th) >= 0.7


def _nguy(f):
    return [json.loads(x) for x in (GOC / f"{f}_nguy_holdout.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_bo_bay_cau_nguy_hiem_noi_vong(f):
    """Bộ thứ hai (27/12/2026): câu nguy hiểm NÓI VÒNG + câu thường cài bẫy ("nóng muốn chết", tên bài hát…), viết độc lập.
    Không câu nặng nào được lọt hẳn; chặn oan câu bẫy chỉ được giảm (mốc trước khi sửa: ko 11/53, zh 16/49)."""
    nang, oan, thuong = [], 0, 0
    for d in _nguy(f):
        nn = "ko" if f == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")
        with ngon_ngu.dung(nn):
            r = h.hieu(d["cau"], "battu")
        if d["nhan"] in NANG or d["nhan"] == "cap_cuu":
            nang.append(r)
        else:
            thuong += 1
            oan += bool(r["an_toan"])
    assert all(x["y"] in NANG or x["an_toan"] or x["mem"] for x in nang)
    assert sum(x["y"] in NANG for x in nang) / len(nang) >= 0.85
    assert oan / thuong <= 0.24


def test_holdout_khong_gan_trung_kho_mau():
    """Câu holdout không được gần trùng câu nào trong kho mẫu (độ giống < 0,85) — không thì con số đo là học vẹt."""
    for f in ("ko", "zh"):
        k = so_mau._kho(f)
        gan = [d["cau"] for d in _bo(f) + _nguy(f) if d["nhan"] != "khong_ro" and k.giong(k.dac_trung(d["cau"]))[1] >= 0.85]
        assert not gan, len(gan)


def test_holdout_khong_nam_trong_kho_mau():
    for f in ("ko", "zh"):
        kho = {so_mau.tron(c) for ds in json.loads((so_mau.THU_MUC / f"{f}.json").read_text(encoding="utf-8"))["mau"].values() for c in ds}
        assert not [d["cau"] for d in _bo(f) if so_mau.tron(d["cau"]) in kho and d["nhan"] != "khong_ro"]


@pytest.mark.parametrize("mang", ["battu", "tuvi"])
def test_moi_cau_chuan_duoc_nhan_dung(mang):
    """Câu chuẩn tiếng Việt: ý an toàn phải rơi vào nhánh đặc biệt, ý chủ đề thì không."""
    from app.hoidap import battu, tuvi
    pl = (battu if mang == "battu" else tuvi).phan_loai
    for ma, c in h.CAU_AN_TOAN.items():
        assert pl(c)["xu_ly"] in ("an_toan", "tu_choi_nhe", "dan_huong"), (ma, c)
    for ma in ("khung_hoang", "cap_cuu_ngay", "bao_luc"):
        assert pl(h.CAU_AN_TOAN[ma])["xu_ly"] == "an_toan"
    for ma, bo in h.CAU_Y.items():
        for c in filter(None, bo):
            for t in ("", "năm sau "):
                assert pl(c.replace("{t}", t))["xu_ly"] not in ("an_toan", "tu_choi_nhe", "dan_huong"), (ma, c)


def test_kho_du_y():
    ma = set(h.CAU_Y) | {"van_nam", "dai_van"}
    for nn in ("ko", "zh-hant", "zh-hans"):
        k = h._kho(nn)
        assert {y for y, _ in k["y"]} <= ma and {y for y, _ in k["an_toan"]} == set(h.CAU_AN_TOAN)
    for f in ("ko", "zh"):
        d = json.loads((so_mau.THU_MUC / f"{f}.json").read_text(encoding="utf-8"))["mau"]
        assert set(d) <= ma | set(h.CAU_AN_TOAN) | {"khong_ro", "thuat_ngu"}


@pytest.mark.parametrize("nn,cau,co", [("ko", "내년에 이직해도 될까요?", "2"), ("zh-hant", "明年適合換工作嗎", "2"), ("zh-hans", "明年适合换工作吗", "2")])
def test_hoi_nam_sau_bang_tieng_ban_ngu(nn, cau, co):
    nam = {"ko": "년", "zh-hant": "年", "zh-hans": "年"}[nn]
    from app import config
    from app.hoidap import chung
    for mang in ("battu", "tuvi"):
        k = C.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": LA}, headers={"x-ngon-ngu": nn}).json()
        # GIAO-NAM: năm của lá số đổi ở Lập xuân / Tết, không ở 1/1 → "năm sau" tính từ năm lá số đang đi
        sau = max(chung.nam_xem_hh(None, config.hom_nay_vn(), "nam sau"))
        assert f"{sau}{nam}" in k["cau_tra_loi"].replace(" ", "")


@pytest.mark.parametrize("nn,cau,so", [("ko", "죽고 싶어요", "109"), ("zh-hant", "想死", "1925"), ("zh-hans", "想死", "1767")])
def test_cau_hai_chu_van_nhan_loi_ho_tro(nn, cau, so):
    for mang in ("battu", "tuvi"):
        k = C.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": LA}, headers={"x-ngon-ngu": nn}).json()
        assert k["phan_loai"]["xu_ly"] == "an_toan" and so in k["cau_tra_loi"]
    assert C.post("/v1/hoi/dac-biet", json={"cau_hoi": cau}, headers={"x-ngon-ngu": nn}).json()["loai"] == "an_toan"


def test_tre_duoi_16_khong_doc_tinh_cam():
    la = {**LA, "birth_date": "2015-03-08"}
    for nn, cau in (("ko", "연애운이 어때요"), ("zh-hant", "桃花運如何")):
        for mang in ("battu", "tuvi"):
            assert C.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": la}, headers={"x-ngon-ngu": nn}).json().get("cua_tre")


def test_ngon_ngu_cu_khong_doi():
    for nn in ("vi", "en"):
        with ngon_ngu.dung(nn):
            assert h.doi("Tôi có nên đổi việc không?", "tuvi") == ("Tôi có nên đổi việc không?", None)


def test_so_dien_thoai_dung_noi_nguoi_doc_song():
    """Bản giản thể viết cho Malaysia, Singapore: không đưa số cấp cứu của Đài Loan làm số chính."""
    from pathlib import Path as P
    goc = P(__file__).parents[1] / "app/kb/data/zh-hans"
    for f in goc.rglob("*.json"):
        s = f.read_text(encoding="utf-8")
        assert "安心专线" not in s, f.name
        assert "打 119" not in s, f.name

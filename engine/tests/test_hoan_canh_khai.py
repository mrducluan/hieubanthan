# -*- coding: utf-8 -*-
"""HC-2 (chủ dự án 2026-12-03) — lời luận theo điều người dùng TỰ KHAI: tình trạng hôn nhân (5 lựa chọn), con cái, công
việc hiện tại. Không suy đoán, không lưu, không ra đầu ra; không đổi mức, hộp, nhãn, câu trả lời.

Ba lớp dùng điều tự khai:
  1. dòng "Với bạn lúc này" (`loi_hoan_canh`) của 4 chương: tình yêu ← tình trạng · gia đình ← con cái (không khai thì tình
     trạng) · công việc + tiền bạc ← công việc hiện tại; sức khoẻ không đổi;
  2. lớp "Luận theo câu hỏi" (LH-1 / LH-2): đổi thứ tự, ẩn câu không hợp, đổi cách hỏi, thêm một câu "với bạn";
  3. chương 1 (miễn phí) chép MỘT dòng "Với bạn lúc này" (`hoan_canh_mau`).
"""
from __future__ import annotations

import datetime as dt
import json
import re

import pytest

from app.kb import nap
from pathlib import Path
_D = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
from app.kb import tuvi_doi_song_kb as tvkb
from app.luangiai import hoan_canh as hc
from app.luangiai import toan_bo

XEM = dt.date(2026, 11, 2)
SINH = {"tuvi": {"ngay": dt.date(1980, 5, 17), "ti": 6, "gioi_tinh": "nu"},
        "battu": {"lich": dt.datetime(1980, 5, 17, 12, 0), "gioi_tinh": "nu", "gio_ty": "da_ty"}}
DU = {"tinh_trang": "ket_hon", "con_cai": "con_nho", "cong_viec": "kinh_doanh"}
GIA_TRI_KHAI = set(hc.TINH_TRANG_KHAI + hc.CON_CAI + hc.CONG_VIEC) - {"doc_than", "co_doi", "kinh_doanh"}
CAM_THEM = ("ly hôn", "ly dị", "chia tay", "bệnh", "ung thư", "tai hoạ", "phải cưới", "ế", "hết thời", "vòng tay",
            "cúng", "giải hạn", "chắc chắn", "nhất định sẽ")


def _lap(mang: str, khai: dict | None = None, **them):
    return getattr(toan_bo, mang)({**SINH[mang], **(khai or {}), **them}, ngay_xem=XEM)


def _ch(bc: dict, ma: str) -> dict:
    return next(c for c in bc["chuong"] if c["ma"] == ma)


# ------------------------------------------------------------------ KB
def _theo_khai(kb: dict):
    for ch, theo in kb["theo_khai"].items():
        for gt, muc in theo.items():
            for m, o in muc.items():
                yield ch, gt, m, o


def test_kb_theo_khai_du_moi_to_hop():
    tk = hc._kb()["theo_khai"]
    can = {"tinh_cam": {"hen_ho", "ket_hon", "tung_ket_hon"},
           "gia_dinh": {"hen_ho", "ket_hon", "tung_ket_hon", *hc.CON_CAI},
           "su_nghiep": set(hc.CONG_VIEC), "tien_bac": set(hc.CONG_VIEC)}
    assert {k: set(v) for k, v in tk.items()} == can
    for ch, gt, _m, _o in _theo_khai(hc._kb()):
        assert set(tk[ch][gt]) == set(hc.MUC), (ch, gt)


def test_kb_theo_khai_khong_trung_khong_giong_ai_khong_doa():
    cam = [c.lower() for c in tvkb.cum_cam()] + list(CAM_THEM)
    cu = {x for _c, _m, _n, tt in hc.moi_to_hop() for o in [hc.loi(_c, _m, _n, tt)] for x in (o["tieu_de"], o["noi_dung"])}
    thay = []
    for ch, gt, m, o in _theo_khai(hc._kb()):
        assert o["tieu_de"] and o["noi_dung"] and len(o["tieu_de"]) <= 90 and o["tieu_de"] not in o["noi_dung"]
        chu = f"{o['tieu_de']} {o['noi_dung']}".lower()
        for c in cam:
            assert not re.search(rf"(?<![\wà-ỹ]){re.escape(c)}(?![\wà-ỹ])", chu), (ch, gt, m, c)
        thay += [o["tieu_de"], o["noi_dung"]]
    assert len(thay) == len(set(thay)) and not (set(thay) & cu), "câu lặp"


def test_kb_tien_bac_kinh_doanh_va_huu_co_ranh_gioi_dau_tu():
    tk = hc._kb()["theo_khai"]["tien_bac"]
    for gt, m in (("kinh_doanh", "thuan"), ("kinh_doanh", "can_chu_dong"), ("nghi_huu", "thuan")):
        assert "không phải lời khuyên đầu tư" in tk[gt][m]["noi_dung"]


def test_kb_ban_anh_du_va_khong_chu_viet():
    vi_dau = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáàãéèíìóòõúùýđ]", re.I)
    en = nap.gop(nap._doc_tho(_D / "hoan_canh_kb.json"), nap._doc_tho(_D / "en" / "hoan_canh_kb.json"))
    assert "cau_theo_khai" not in en          # lớp Luận theo câu hỏi chỉ có bản Việt
    for ch, gt, m, o in _theo_khai(en):
        assert not vi_dau.search(o["tieu_de"] + o["noi_dung"]), (ch, gt, m)


def test_kb_cau_theo_khai_chi_tro_ma_co_that():
    from app.kb import tuvi_luan_hoi_kb as lkb
    luat = {k: v for k, v in hc._kb()["cau_theo_khai"].items() if not k.startswith("_")}
    gia_tri = {"tinh_cam": set(hc.TINH_TRANG_KHAI), "gia_dinh": set(hc.CON_CAI),
               "su_nghiep": set(hc.CONG_VIEC), "tien_bac": set(hc.CONG_VIEC)}
    for ch, theo in luat.items():
        ma = {c["ma"] for c in lkb.cau(ch)}
        for gt, l in theo.items():
            assert gt in gia_tri[ch], (ch, gt)
            for khoa in ("truoc", "bo"):
                assert set(l.get(khoa) or ()) <= ma, (ch, gt, khoa)
            for khoa in ("doi_cau", "voi_ban"):
                assert set(l.get(khoa) or {}) <= ma, (ch, gt, khoa)
            assert not set(l.get("bo") or ()) & set(l.get("truoc") or ()), (ch, gt)
            assert set(l.get("bo") or ()) < ma, "không ẩn hết câu của chương"


# ------------------------------------------------------------------ chọn lời
def test_khai_loc_gia_tri_la():
    assert hc.khai({"tinh_trang": "goa", "con_cai": "con_nho", "cong_viec": "x", "ho_ten": "A"}) == {"con_cai": "con_nho"}
    assert hc.khai("ket_hon") == {"tinh_trang": "ket_hon"}
    assert hc.khai(None) == {} and hc.khai({}) == {}


@pytest.mark.parametrize("ch, k, gt", [
    ("tinh_cam", {"tinh_trang": "ket_hon", "con_cai": "con_lon"}, "ket_hon"),
    ("gia_dinh", {"tinh_trang": "ket_hon", "con_cai": "con_lon"}, "con_lon"),     # con cái cụ thể hơn tình trạng
    ("gia_dinh", {"tinh_trang": "hen_ho"}, "hen_ho"),
    ("su_nghiep", {"cong_viec": "nghi_huu", "tinh_trang": "ket_hon"}, "nghi_huu"),
    ("tien_bac", {"cong_viec": "tim_viec"}, "tim_viec"),
    ("suc_khoe", DU, None),
])
def test_yeu_to_moi_chuong(ch, k, gt):
    assert hc.yeu_to(ch, k) == gt


def test_loi_cu_doc_than_co_doi_giu_nguyen():
    for tt in ("doc_than", "co_doi"):
        o, rieng = hc.loi_khai("tinh_cam", "thuan", "t25_44", {"tinh_trang": tt})
        assert o == hc.loi("tinh_cam", "thuan", "t25_44", tt) and rieng


# ------------------------------------------------------------------ báo cáo
@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_khong_khai_thi_dau_ra_nhu_cu(mang):
    """Không khai gì → không `hoan_canh_mau`, không `voi_ban`, câu hỏi giữ thứ tự gốc của KB."""
    bc = _lap(mang)
    assert "hoan_canh_mau" not in bc["chuong"][0]
    for c in bc["chuong"]:
        for t in (c.get("luan_hoi") or {}).get("tra_loi", []):
            assert "voi_ban" not in t


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_khai_doi_loi_khong_doi_muc_hop_nhan(mang):
    a, b = _lap(mang), _lap(mang, DU)
    assert [c["muc"] for c in a["chuong"]] == [c["muc"] for c in b["chuong"]]
    assert [c["hop"] for c in a["chuong"]] == [c["hop"] for c in b["chuong"]]
    tk = hc._kb()["theo_khai"]
    for ch, gt in (("tinh_cam", "ket_hon"), ("gia_dinh", "con_nho"), ("su_nghiep", "kinh_doanh"), ("tien_bac", "kinh_doanh")):
        h = _ch(b, ch)["loi_hoan_canh"]
        assert h["tieu_de"] == tk[ch][gt][_ch(b, ch)["muc"]]["tieu_de"] and "ma_mau" not in h, (ch, h)
    assert _ch(a, "suc_khoe")["loi_hoan_canh"] == _ch(b, "suc_khoe")["loi_hoan_canh"]
    # câu trả lời, nhãn giữ nguyên với mọi câu còn lại
    for ch in ("tinh_cam", "gia_dinh", "su_nghiep", "tien_bac", "quan_he"):
        goc = {t["ma"]: (t["tra_loi"], t["nhan"]) for t in _ch(a, ch)["luan_hoi"]["tra_loi"]}
        for t in _ch(b, ch)["luan_hoi"]["tra_loi"]:
            assert goc[t["ma"]] == (t["tra_loi"], t["nhan"]), (ch, t["ma"])


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_da_ket_hon_khong_hoi_cuoi_som_hay_muon(mang):
    tl = _ch(_lap(mang, {"tinh_trang": "ket_hon"}), "tinh_cam")["luan_hoi"]["tra_loi"]
    assert "som_muon" not in [t["ma"] for t in tl] and tl[0]["ma"] == "hanh_phuc"
    assert next(t for t in tl if t["ma"] == "nguoi_ay")["cau"].startswith("Vợ / chồng")
    assert next(t for t in tl if t["ma"] == "hanh_phuc").get("voi_ban")


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_doc_than_hoi_duyen_truoc(mang):
    tl = _ch(_lap(mang, {"tinh_trang": "doc_than"}), "tinh_cam")["luan_hoi"]["tra_loi"]
    assert [t["ma"] for t in tl][:2] == ["som_muon", "nguoi_ay"]
    assert next(t for t in tl if t["ma"] == "hanh_phuc")["cau"].startswith("Sau này")


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_nghi_huu_bo_cau_sep_va_cau_mau_doi_theo(mang):
    bc = _lap(mang, {"cong_viec": "nghi_huu"})
    ma = [t["ma"] for t in _ch(bc, "su_nghiep")["luan_hoi"]["tra_loi"]]
    assert not {"sep", "dong_nghiep", "chu_hay_cong"} & set(ma) and ma[0] == "nghe_hop"
    cm = bc["chuong"][0]["cau_mau"]
    assert cm["cau"] == "Sau khi nghỉ hưu, tôi hợp làm việc gì?" and cm.get("voi_ban")
    tong = sum(len(c["luan_hoi"]["tra_loi"]) for c in bc["chuong"] if c.get("luan_hoi"))
    assert cm["con"] == tong - 1, "số câu còn lại theo danh sách đã ẩn"


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoan_canh_mau_chuong_1(mang):
    bc = _lap(mang, {"con_cai": "con_lon", "cong_viec": "lam_cong"})
    m = bc["chuong"][0]["hoan_canh_mau"]
    goc = _ch(bc, "gia_dinh")["loi_hoan_canh"]                    # con cái đứng trước công việc khi không khai tình trạng
    assert m["tu_chuong"] == "gia_dinh" and m["tieu_de"] == goc["tieu_de"] and m["ten_chuong"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_dau_ra_khong_mang_gia_tri_khai(mang):
    """Như EN-2 C1: đầu ra (lưu bài, phiếu, đo lường lấy từ đây) không có mã giá trị tự khai ở bất kỳ trường nào."""
    goc = json.dumps(_lap(mang), ensure_ascii=False)     # vài mã cũ có sẵn chữ trùng (vd ".._lam_cong" của một ý bổ sung)
    for k in ({"tinh_trang": "hen_ho", "con_cai": "chua_co", "cong_viec": "di_hoc"},
              {"tinh_trang": "tung_ket_hon", "con_cai": "con_lon", "cong_viec": "tim_viec"}, DU,
              {"tinh_trang": "ket_hon", "cong_viec": "nghi_huu", "con_cai": "con_nho"}):
        chu = json.dumps(_lap(mang, k), ensure_ascii=False)
        assert "tinh_trang" not in chu
        for gt in GIA_TRI_KHAI | {'"con_cai":', '"cong_viec":'}:
            assert chu.count(gt) == goc.count(gt), (k, gt)


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_ma_kiem_chung_khong_mang_khai(mang):
    sql = re.compile(r"^ds\.[a-z0-9_]+(\.[a-z0-9_+-]+)+$")
    bc = _lap(mang, DU)
    ma = [h.get("ma_mau") for c in bc["chuong"] for h in c["hop"] + [c.get("loi_hoan_canh") or {}] if h.get("ma_mau")]
    assert ma and all(sql.match(m) and len(m) <= 60 for m in ma)
    assert not any(gt in m for m in ma for gt in GIA_TRI_KHAI | {"kinh_doanh"} if ".hoan_canh." in m)


def test_tre_duoi_16_khong_nhan_lop_khai():
    bc = toan_bo.tuvi({"ngay": dt.date(2012, 3, 3), "ti": 4, "gioi_tinh": "nam", **DU}, ngay_xem=XEM)
    assert not any(c.get("loi_hoan_canh") for c in bc["chuong"])
    assert "hoan_canh_mau" not in bc["chuong"][0]


# ------------------------------------------------------------------ API
@pytest.mark.parametrize("duong", ["/v1/tuvi/luan-giai", "/v1/battu/luan-giai"])
def test_api_nhan_truong_moi_va_tu_choi_gia_tri_la(duong):
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    la = {"birth_date": "1980-05-17", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}
    r = c.post(duong, json={"la_so": {**la, **DU}, "ngay_xem": "2026-11-02"})
    assert r.status_code == 200, r.text
    assert r.json()["chuong"][0]["hoan_canh_mau"]["tu_chuong"] == "tinh_cam"
    for sai in ({"con_cai": "ba_con"}, {"cong_viec": "ca_si"}, {"tinh_trang": "goa"}):
        assert c.post(duong, json={"la_so": {**la, **sai}, "ngay_xem": "2026-11-02"}).status_code == 422


def test_api_ban_anh_loi_khai_khong_chu_viet():
    from fastapi.testclient import TestClient
    from app.main import app
    vi_dau = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.I)
    c = TestClient(app)
    la = {"birth_date": "1980-05-17", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi", **DU}
    r = c.post("/v1/tuvi/luan-giai?ngon_ngu=en", json={"la_so": la, "ngay_xem": "2026-11-02"})
    assert r.status_code == 200, r.text
    for ch in r.json()["chuong"]:
        h = ch.get("loi_hoan_canh")
        if h:
            assert not vi_dau.search(h["tieu_de"] + h["noi_dung"]), h

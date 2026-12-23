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
    can = {"tinh_cam": {"hen_ho", "ket_hon", "tung_ket_hon", "goa"},
           "gia_dinh": {"hen_ho", "ket_hon", "tung_ket_hon", "goa", *hc.CON_CAI},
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
    assert "cau_theo_khai" in en
    for ch, theo in en["cau_theo_khai"].items():
        if ch.startswith("_") or not isinstance(theo, dict):
            continue
        for gt, l in theo.items():
            for khoa in ("doi_cau", "voi_ban"):
                for ma_c, s in (l.get(khoa) or {}).items():
                    assert not vi_dau.search(s), (ch, gt, khoa, ma_c, s)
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
            assert gt in gia_tri[ch] or gt.startswith("_tuoi_"), (ch, gt)          # RIÊNG-1: luật theo tuổi
            for khoa in ("truoc", "bo"):
                assert set(l.get(khoa) or ()) <= ma, (ch, gt, khoa)
            for khoa in ("doi_cau", "voi_ban"):
                assert set(l.get(khoa) or {}) <= ma, (ch, gt, khoa)
            assert not set(l.get("bo") or ()) & set(l.get("truoc") or ()), (ch, gt)
            assert set(l.get("bo") or ()) < ma, "không ẩn hết câu của chương"


# ------------------------------------------------------------------ chọn lời
def test_khai_loc_gia_tri_la():
    assert hc.khai({"tinh_trang": "goa_bua", "con_cai": "con_nho", "cong_viec": "x", "ho_ten": "A"}) == {"con_cai": "con_nho"}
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
    # HC-2c: hộp có thể đổi câu theo hoàn cảnh hoặc gập xuống cuối (`it_lien_quan`) — nhưng cùng bộ hộp, cùng mã, cùng loại
    def _bo(bc):
        return [sorted((h.get("ma_mau") or "", h.get("loai")) for h in c["hop"]) for c in bc["chuong"]]
    assert _bo(a) == _bo(b)
    tk = hc._kb()["theo_khai"]
    for ch, gt in (("tinh_cam", "ket_hon"), ("gia_dinh", "con_nho"), ("su_nghiep", "kinh_doanh"), ("tien_bac", "kinh_doanh")):
        h = _ch(b, ch)["loi_hoan_canh"]
        assert h["tieu_de"] == tk[ch][gt][_ch(b, ch)["muc"]]["tieu_de"] and "ma_mau" not in h, (ch, h)
    assert _ch(a, "suc_khoe")["loi_hoan_canh"] == _ch(b, "suc_khoe")["loi_hoan_canh"]
    # nhãn + mã kiểm chứng giữ nguyên với mọi câu còn lại (lời có thể đổi thì theo hoàn cảnh — HC-2b)
    for ch in ("tinh_cam", "gia_dinh", "su_nghiep", "tien_bac", "quan_he"):
        goc = {t["ma"]: (t["nhan"], t["ma_mau"]) for t in _ch(a, ch)["luan_hoi"]["tra_loi"]}
        for t in _ch(b, ch)["luan_hoi"]["tra_loi"]:
            assert goc[t["ma"]] == (t["nhan"], t["ma_mau"]), (ch, t["ma"])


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
    for sai in ({"con_cai": "ba_con"}, {"cong_viec": "ca_si"}, {"tinh_trang": "goa_bua"}):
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


# ------------------------------------------------------------------ HC-2b: cả bài đọc theo điều tự khai
LTK = lambda: hc._kb()["luan_theo_khai"]          # noqa: E731


def test_kb_luan_theo_khai_tro_ma_co_that():
    from app.kb import tuvi_luan_hoi_kb as lkb
    tv = nap.doc("tuvi_luan_hoi_kb.json")
    gia_tri = set(hc.TINH_TRANG_KHAI + hc.CON_CAI + hc.CONG_VIEC)
    l = LTK()
    for gt, theo in l["tra_loi"].items():
        assert gt in gia_tri or gt.startswith("_tuoi_")
        for ma, nhan in theo.items():
            assert ma in tv["tra_loi"] and set(nhan) <= set(tv["tra_loi"][ma]), (gt, ma)
    ma_dg = {it["ma"] for ds in tv["dan_gian"].values() for it in ds}
    for gt, ds in l["bo_dan_gian"].items():
        assert (gt in gia_tri or gt.startswith("_tuoi_")) and set(ds) <= ma_dg, gt
    for gt, vai in l["nguoi"].items():
        assert (gt in gia_tri or gt.startswith("_tuoi_")) and set(vai) <= set(lkb.vai()), gt
    for ch, theo in l["khung"].items():
        assert ch in hc.CHUONG and {g for g in theo if not g.startswith("_tuoi_")} <= gia_tri, ch
    cam = [c.lower() for c in tvkb.cum_cam()] + list(CAM_THEM)
    chu = [x for theo in l["khung"].values() for x in theo.values()]
    chu += [o[k] for theo in l["tra_loi"].values() for nh in theo.values() for o in nh.values() for k in ("tl", "gt")]
    for x in chu:
        for c in cam:
            assert not re.search(rf"(?<![\wà-ỹ]){re.escape(c)}(?![\wà-ỹ])", x.lower()), (x, c)


def test_kb_khung_ban_anh_du():
    vi_dau = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáàãéèíìóòõúùý]", re.I)
    en = nap.gop(nap._doc_tho(_D / "hoan_canh_kb.json"), nap._doc_tho(_D / "en" / "hoan_canh_kb.json"))
    for ch, theo in en["luan_theo_khai"]["khung"].items():
        assert set(theo) == set(LTK()["khung"][ch]), ch
        for x in theo.values():
            assert not vi_dau.search(x), x


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_khung_khai_dung_chuong(mang):
    bc = _lap(mang, {"tinh_trang": "doc_than", "cong_viec": "nghi_huu"})
    assert _ch(bc, "tinh_cam")["khung_khai"] == LTK()["khung"]["tinh_cam"]["doc_than"]
    assert _ch(bc, "su_nghiep")["khung_khai"] == LTK()["khung"]["su_nghiep"]["nghi_huu"]
    assert "khung_khai" not in _ch(bc, "suc_khoe")
    assert not any(c.get("khung_khai") for c in _lap(mang)["chuong"])


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_da_ket_hon_tra_loi_thi_hien_tai_va_bo_dan_gian_truoc_cuoi(mang):
    bc = _lap(mang, {"tinh_trang": "ket_hon"})
    tc = _ch(bc, "tinh_cam")["luan_hoi"]
    ben = next(t for t in tc["tra_loi"] if t["ma"] == "ben")
    assert ben["tra_loi"].startswith(LTK()["tra_loi"]["ket_hon"]["ben"][ben["nhan"]]["tl"])
    chu = json.dumps(tc["hoa_giai"]["dan_gian"], ensure_ascii=False)
    assert "Trước khi cưới" not in chu and "cưới sau tuổi" not in chu


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_tung_ket_hon_khong_phan_chuyen_cu(mang):
    tc = _ch(_lap(mang, {"tinh_trang": "tung_ket_hon"}), "tinh_cam")
    ma = [t["ma"] for t in tc["luan_hoi"]["tra_loi"]]
    assert "ben" not in ma
    som = next(t for t in tc["luan_hoi"]["tra_loi"] if t["ma"] == "som_muon")
    assert som["tra_loi"].startswith(LTK()["tra_loi"]["tung_ket_hon"]["som_muon"][som["nhan"]]["tl"])
    assert "cùng lứa" not in som["tra_loi"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_the_nguoi_theo_khai(mang):
    bc = _lap(mang, {"tinh_trang": "doc_than", "cong_viec": "nghi_huu", "con_cai": "chua_co"})
    ten = {n["ma"]: n["ten"] for n in bc["nguoi_quanh"]}
    assert ten["phoi_ngau"] == "Người bạn đời sau này" and "sep" not in ten and ten["con"] == "Con cái sau này"
    sn = _ch(bc, "su_nghiep")["luan_hoi"]
    assert not any(n["ma"] == "sep" for n in sn["nguoi"])
    assert {n["ma"]: n["ten"] for n in _lap(mang)["nguoi_quanh"]}["phoi_ngau"] in ("Vợ", "Chồng")


def test_bo_lua_chon_khong_hop_tuoi():
    assert hc.khai({"cong_viec": "nghi_huu", "con_cai": "con_lon", "tinh_trang": "ket_hon"}, 24) == {"tinh_trang": "ket_hon"}
    assert hc.khai({"cong_viec": "nghi_huu", "con_cai": "con_lon"}, 62) == {"cong_viec": "nghi_huu", "con_cai": "con_lon"}
    assert hc.khai({"tinh_trang": "ket_hon"}, 15) == {}
    bc = toan_bo.tuvi({"ngay": dt.date(2002, 1, 1), "ti": 6, "gioi_tinh": "nam", "cong_viec": "nghi_huu"}, ngay_xem=XEM)
    assert "khung_khai" not in _ch(bc, "su_nghiep") and any(n["ma"] == "sep" for n in bc["nguoi_quanh"])


# Đọc như người dùng: với mỗi điều khai, cả bài (lớp câu hỏi, hoá giải, thẻ người) không còn cụm nói ngược hoàn cảnh.
NGUOC = {
    ("tinh_trang", "ket_hon"): ("Trước khi cưới", "cưới sau tuổi", "nên cưới sớm hay muộn"),
    ("tinh_trang", "tung_ket_hon"): ("cưới muộn hơn bạn bè cùng lứa", "một đời vợ chồng hay", "Một hai mối đầu"),
    ("cong_viec", "nghi_huu"): ('"ten": "Sếp', "Sếp của tôi là người thế nào"),
    ("con_cai", "chua_co"): ("bán khoán",),
    ("con_cai", "con_lon"): ("bán khoán",),
}


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
@pytest.mark.parametrize("khoa_gt", list(NGUOC))
def test_doc_nhu_nguoi_dung_khong_noi_nguoc(mang, khoa_gt):
    khoa, gt = khoa_gt
    for i in range(12):
        ns = dt.date(1958 + i * 3, 1 + i % 12, 3 + i)
        sinh = ({"ngay": ns, "ti": i % 12, "gioi_tinh": ("nam", "nu")[i % 2]} if mang == "tuvi"
                else {"lich": dt.datetime(ns.year, ns.month, ns.day, 2 * (i % 12)), "gioi_tinh": ("nam", "nu")[i % 2], "gio_ty": "da_ty"})
        bc = getattr(toan_bo, mang)({**sinh, khoa: gt}, ngay_xem=XEM)
        if hc.tuoi_tron(ns, XEM) < hc.TUOI_TOI_THIEU_KHAI.get(gt, 16):
            continue
        chu = json.dumps([[c.get("luan_hoi"), c.get("cau_mau")] for c in bc["chuong"]] + [bc.get("nguoi_quanh")], ensure_ascii=False)
        for cum in NGUOC[khoa_gt]:
            assert cum not in chu, (mang, ns, khoa_gt, cum)


# ------------------------------------------------------------------ HC-2c: gập phần ít liên quan, đo bằng số
# Cụm "nói sai hoàn cảnh lúc này" viết ĐỘC LẬP với KB `lech_khai` (không chép từ luật gập) — thước đo, không phải luật.
_SAI_LUC_NAY = {
    ("cong_viec", "nghi_huu"): r"sếp|cấp trên|đồng nghiệp|thăng tiến|tăng lương|nhảy việc|đổi việc|chỗ làm|lập nghiệp|nhận lương(?! hưu)|hạn chót",
    ("cong_viec", "di_hoc"): r"nhận lương|tăng lương|thăng tiến|chỗ làm ghi ra giấy|không bỏ việc khi chưa có chỗ mới",
    ("cong_viec", "tim_viec"): r"nhận lương|tăng lương|không bỏ việc khi chưa có chỗ mới",
    ("cong_viec", "kinh_doanh"): r"nhận lương|tăng lương|thăng tiến|xin việc",
    ("con_cai", "con_lon"): r"bài vở|trường lớp|giai đoạn có con",
    ("con_cai", "con_nho"): r"giai đoạn có con",
    ("tinh_trang", "ket_hon"): r"dang dở ở lần đầu|tránh cưới sớm",
    ("tinh_trang", "ly_hon"): r"dang dở ở lần đầu",
    ("tinh_trang", "goa"): r"dang dở ở lần đầu|trước khi cưới|cưới cho kịp tuổi|người thứ ba",
    ("tinh_trang", "doc_than"): r"^Giữ quan hệ tốt với gia đình hai bên|^Giữ một việc hai người làm chung",
}
_CH_KHAI = {"cong_viec": ("su_nghiep", "tien_bac"), "con_cai": ("gia_dinh",), "tinh_trang": ("tinh_cam",)}


def _chu_hien(c: dict):
    for h in c.get("hop") or []:
        if not h.get("it_lien_quan"):
            yield f"{h.get('tieu_de', '')} — {h.get('noi_dung', '')}"
    lh = c.get("luan_hoi") or {}
    for t in lh.get("tra_loi") or []:
        if not t.get("it_lien_quan"):
            yield t["tra_loi"]
    for loai in hc._DS_HOA_GIAI:
        yield from (lh.get("hoa_giai") or {}).get(loai) or ()
    for d in (lh.get("hoa_giai") or {}).get("dan_gian") or ():
        yield d.get("loi", "")


@pytest.mark.parametrize("khoa,gt", list(_SAI_LUC_NAY))
def test_hc2c_phan_hien_it_noi_sai_hoan_canh(khoa, gt):
    """Mỗi hoàn cảnh, phần HIỆN SẴN (không tính mục gập) còn < 0,3 câu nói sai hoàn cảnh mỗi bài — trên 12 lá × 2 mảng."""
    import random
    rd = random.Random(f"hc2c-{khoa}-{gt}")
    rx = re.compile(_SAI_LUC_NAY[(khoa, gt)], re.I | re.M)
    sai = bai = 0
    for _ in range(6):
        nam = {"nghi_huu": rd.randint(1955, 1972), "con_lon": rd.randint(1955, 1975),
               "di_hoc": rd.randint(2001, 2008)}.get(gt, rd.randint(1975, 1996))
        ns = dt.date(nam, rd.randint(1, 12), rd.randint(1, 28))
        gioi = rd.choice(["nam", "nu"])
        for mang in ("tuvi", "battu"):
            sinh = ({"ngay": ns, "ti": rd.randint(0, 11), "gioi_tinh": gioi} if mang == "tuvi" else
                    {"lich": dt.datetime(ns.year, ns.month, ns.day, rd.randint(1, 22)), "gioi_tinh": gioi, "gio_ty": "da_ty"})
            bc = getattr(toan_bo, mang)({**sinh, khoa: gt}, ngay_xem=XEM)
            bai += 1
            for c in bc["chuong"]:
                if c["ma"] in _CH_KHAI[khoa]:
                    sai += sum(1 for chu in _chu_hien(c) if rx.search(chu))
    assert sai / bai < 0.3, (khoa, gt, sai, bai)


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hc2c_gap_khong_mat_gi(mang, monkeypatch):
    """Gập chỉ dời xuống cuối: so với cùng điều khai mà tắt bước gập — cùng số hộp, cùng số câu trả lời, mọi dòng hoá giải
    vẫn còn (ở cột cũ hoặc mục gập); hộp gập luôn đứng sau hộp hiện."""
    if mang == "tuvi":
        s = {**SINH["tuvi"], "ngay": dt.date(1962, 5, 17), "cong_viec": "nghi_huu"}
    else:
        s = {**SINH["battu"], "lich": dt.datetime(1962, 5, 17, 12, 0), "cong_viec": "nghi_huu"}
    b = getattr(toan_bo, mang)(s, ngay_xem=XEM)
    monkeypatch.setattr(hc, "gap_theo_khai", lambda *a, **k: None)
    a = getattr(toan_bo, mang)(s, ngay_xem=XEM)
    for ca, cb in zip(a["chuong"], b["chuong"]):
        assert len(ca["hop"]) == len(cb["hop"]), ca["ma"]
        la, lb = ca.get("luan_hoi") or {}, cb.get("luan_hoi") or {}
        if la:
            assert len(la["tra_loi"]) == len(lb["tra_loi"])
            ha, hb = la["hoa_giai"], lb["hoa_giai"]
            assert (sum(len(ha[x]) for x in hc._DS_HOA_GIAI)
                    == sum(len(hb[x]) for x in hc._DS_HOA_GIAI) + len(hb.get("it_lien_quan") or []))
        co = [bool(h.get("it_lien_quan")) for h in cb["hop"]]
        assert co == sorted(co), cb["ma"]
    assert json.dumps(a, ensure_ascii=False) != json.dumps(b, ensure_ascii=False), "nghỉ hưu phải có chỗ gập / thay câu"


def test_hc2c_ly_hon_dung_loi_tung_ket_hon_goa_co_loi_rieng():
    k_ly = hc.khai({"tinh_trang": "ly_hon"})
    k_goa = hc.khai({"tinh_trang": "goa"})
    assert k_ly == {"tinh_trang": "ly_hon"} and k_goa == {"tinh_trang": "goa"}
    tk = hc._kb()["theo_khai"]["tinh_cam"]
    assert hc.loi_khai("tinh_cam", "thuan", "t45_59", k_ly)[0] == tk["tung_ket_hon"]["thuan"]
    assert hc.loi_khai("tinh_cam", "thuan", "t45_59", k_goa)[0] == tk["goa"]["thuan"]
    for mang in ("tuvi", "battu"):
        tc = _ch(_lap(mang, {"tinh_trang": "goa"}), "tinh_cam")
        ma = [t["ma"] for t in tc["luan_hoi"]["tra_loi"]]
        assert "nguoi_thu_ba" not in ma and "ben" not in ma
        assert "người đã mất" in tc["khung_khai"]
        assert all("Trước khi cưới" not in d["loi"] for d in tc["luan_hoi"]["hoa_giai"]["dan_gian"])


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hc2c_tuoi_50_khong_noi_hoi_y_cha_me(mang):
    """Từ 50 tuổi (không cần khai gì): dòng hoá giải không bảo "hỏi ý người lớn / cha mẹ ở việc lớn" (cha mẹ có thể đã mất
    hoặc đã già cần được chăm); câu trả lời cho câu hỏi về cha mẹ giữ nguyên."""
    if mang == "tuvi":
        bc = toan_bo.tuvi({**SINH["tuvi"], "ngay": dt.date(1960, 3, 2)}, ngay_xem=XEM)
    else:
        bc = toan_bo.battu({**SINH["battu"], "lich": dt.datetime(1960, 3, 2, 12, 0)}, ngay_xem=XEM)
    hg = (_ch(bc, "gia_dinh").get("luan_hoi") or {}).get("hoa_giai") or {}
    chu = json.dumps({x: hg.get(x) for x in hc._DS_HOA_GIAI}, ensure_ascii=False)   # câu trả lời về cha mẹ giữ nguyên
    assert "hỏi ý người lớn trong nhà trước" not in chu and "hỏi ý cha mẹ ở các việc lớn" not in chu

# -*- coding: utf-8 -*-
"""DUYET-13 — lời GHÉP của Thời gian tới (báo cáo trả Sao), Việc bạn định làm, Tuần này, Nhà Tôi, cửa trẻ: không nói ngược
nhau, không lặp, không nói chuyện người lớn với người chưa đủ 16 tuổi tròn. Không đổi mức, phép đếm, mã kiểm chứng."""
from __future__ import annotations

import collections
import datetime as dt
import re

import pytest

from app import ngon_ngu
from app.luangiai import chon_ngay_nhieu, gia_dinh as G, ke_hoach_thang as K, loi_tre, thoi_gian_lop as L
from app.luangiai import thoi_gian_toi as T, tuan_hai_nguoi as W

X = dt.date(2026, 11, 20)
_GIO = (1, 5, 8, 11, 14, 17, 20, 22)


def _bai(d: dt.date, i: int) -> dict:
    gt = ("nam", "nu")[i % 2]
    h = _GIO[i % len(_GIO)]
    sinh = {} if i % 4 == 3 else {
        "tv_sinh": {"ngay": d, "ti": (h + 1) // 2, "gioi_tinh": gt},
        "bt_sinh": {"lich": dt.datetime(d.year, d.month, d.day, h), "gioi_tinh": gt}}
    return T.lap(d, X, 2027, gt, **sinh)


@pytest.fixture(scope="module")
def lon() -> list[dict]:
    return [_bai(dt.date(1946, 3, 7) + dt.timedelta(days=i * 653), i) for i in range(32)]


@pytest.fixture(scope="module")
def tre() -> list[dict]:
    return [_bai(dt.date(2012, 1, 9) + dt.timedelta(days=i * 361), i) for i in range(12)]


def _ch(bc: dict, ma: str) -> dict:
    return next(c for c in bc["chuong"] if c["ma"] == ma)


def _thang(bc: dict) -> list[dict]:
    return [h for h in _ch(bc, "muoi_hai_thang")["hop"] if h.get("lop")]


def _hien(o):
    """Chuỗi HIỆN SẴN: bỏ hộp đã gập, căn cứ, mã."""
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        if not o.get("it_lien_quan"):
            for k, v in o.items():
                if k not in ("can_cu", "ma_mau", "ma", "nguon", "phai"):
                    yield from _hien(v)
    elif isinstance(o, list):
        for v in o:
            yield from _hien(v)


# ---- 0: tháng nên đi chậm không giục việc quan trọng nhất
def test_thang_di_cham_khong_giuc_viec_lon(lon, tre):
    so = 0
    for bc in lon + tre:
        cung_cham = {h["thang"] for h in _ch(bc, "muoi_hai_thang")["hop"] if h["ma_mau"].startswith("ds.tgt.noi_bat.can_chu_dong")}
        for h in _thang(bc):
            if "nên đi chậm" in h["noi_dung"] or h["thang"] in cung_cham:
                so += 1
                assert "quan trọng nhất" not in (h.get("huong_xu_ly") or ""), (h["noi_dung"], h["huong_xu_ly"])
    assert so >= 5                                       # bộ mẫu thật sự có tháng như vậy


def test_viec_chinh_giu_hop_dong_cu():
    o = L.lop_thang(3, 2027, dt.date(1990, 5, 15), "Khảm")
    assert "quan trọng nhất" in L.viec_chinh(o, "học sâu") or "Dành tháng này" in L.viec_chinh(o, "học sâu")
    v = L.viec_chinh(o, "học sâu", {"dau": [], "cham": ["Tử vi cần lưu ý", "Bát tự cần lưu ý"]})
    assert v.startswith("Việc lớn dời được thì để sang tháng khác")


# ---- 1, 13: bài xem năm tới
def test_nam_toi_khong_goi_la_nam_dang_di(lon, tre):
    for bc in lon + tre:
        assert bc["nam_toi"]
        s = " ".join(_hien(bc["chuong"]))
        assert "năm đang đi" not in s and "nếu chưa khám trong năm" not in s


def test_cau_hoi_moi_theo_nam_da_chon(lon):
    q = [c["moi_xem"]["cau_hoi"] for c in lon[0]["chuong"]]
    assert not re.search(r"[Nn]ăm tới|ba cách xem|\{", " ".join(q)) and sum("năm 2027" in x.lower() for x in q) == 3
    q = [c["moi_xem"]["cau_hoi"] for c in T.lap(dt.date(1990, 5, 17), X, 2026)["chuong"]]
    assert "2027" not in " ".join(q) and "năm 2026" in q[0]


# ---- 2, 3, 4, 5: chữ của các tháng
def test_can_cu_khong_lap_chu_thang(lon):
    for bc in lon:
        for h in _ch(bc, "muoi_hai_thang")["hop"]:
            assert not any("tháng tháng" in x for x in h.get("can_cu") or [])


def test_hang_lop_khong_lap_qua_hai_lan(lon, tre):
    for bc in lon + tre:
        dem = collections.Counter((r["ma"], r["loi"]) for h in _thang(bc) for r in h["lop"] if r["loi"])
        assert max(dem.values()) <= 2, dem.most_common(1)
        binh = [r for h in _thang(bc) for r in h["lop"] if r["ma"] == "con_giap" and "bình thường" in r["tieu"]]
        assert sum(bool(r["loi"]) for r in binh) <= 1 and all(r["tieu"] for r in binh)
        assert sum("ở góc ấy" in r["loi"] for h in _thang(bc) for r in h["lop"] if r["ma"] == "phong_thuy") <= 1


def test_hop_hai_la_so_cham_khong_lap_viec(lon, tre):
    nhieu = 0
    for bc in lon + tre:
        v = [h["huong_xu_ly"] for h in _ch(bc, "muoi_hai_thang")["hop"] if h["ma_mau"].startswith("ds.tgt.noi_bat.can_chu_dong")]
        nhieu += len(v) > 1
        assert sum("chuẩn bị kỹ hơn, hỏi thêm một người có kinh nghiệm" in x for x in v) <= 1
    assert nhieu


def test_thang_hinh_hai_khong_noi_khong_lech(lon):
    for bc in lon:
        for h in _thang(bc):
            if any(r["ma"] == "con_giap" and r["loai"] == "luu_y" for r in h["lop"]):
                assert "không cách xem nào lệch hẳn" not in h["noi_dung"]
    o = next(o for o in (L.lop_thang(m, 2027, dt.date(1946, 5, 1), None) for m in range(1, 13)) if o["con_giap"]["quan_he"] in ("hinh", "hai"))
    th = L.tin_hieu(o, None, None)
    assert th["dau"] == th["cham"] == [] and "lời ăn tiếng nói" in L.tom_lai(th)       # phép đếm không đổi


# ---- 14, 15, Cn16
def test_goc_nha_va_tap_quan(lon):
    s = " ".join(x for bc in lon for x in _hien(bc["chuong"]))
    assert "hợp bạn nhất" not in s and "hợp bạn và đón sao tốt" in s
    assert "làm nhà, cưới hỏi: gia đình" not in s
    assert "cưới hỏi thì thường dời sang năm sau" in s


def test_thang_dang_di_noi_khong_con_ngay():
    d = dt.date(1990, 5, 15)
    o = L.lop_thang(11, 2026, d, None, tu_ngay=dt.date(2026, 11, 30))
    assert o["dang_di"] and not o["ngay_dep"]
    assert "Từ nay tới hết tháng không còn ngày nào" in L.hang_lop(o)[2]["loi"]
    assert not L.lop_thang(12, 2026, d, None, tu_ngay=dt.date(2026, 11, 30))["dang_di"]
    assert not L.lop_thang(11, 2026, d, None, tu_ngay=dt.date(2026, 11, 1))["dang_di"]
    kq = K.lap("cuoi_hoi", d, dt.date(2026, 11, 30), "nam")
    if not kq["thang"][0]["ngay"]:
        assert any("không còn ngày hợp" in x for x in kq["thang"][0]["cham"])


# ---- 6: bài trẻ
_NGUOI_LON = re.compile(r"nhận lời hợp tác|khởi sự|chưa vội ký|đọc kỹ giấy tờ|ký kết|khởi công|cưới|làm nhà|bàn làm việc|người cùng làm|"
                        r"hợp đồng|đầu tư|kinh doanh|sự nghiệp|chuyện tiền theo tháng|người làm chung|tiền/quyền|cam kết", re.I)


def test_bai_tre_khong_con_loi_nguoi_lon(tre):
    for bc in tre:
        assert bc["vai_doc"] == "cha_me"
        sai = [s for s in _hien({k: v for k, v in bc.items() if k != "nguon"}) if _NGUOI_LON.search(s) or loi_tre.con_nguoi_lon(s)]
        assert not sai, sai[:3]
        assert len(_thang(bc)) == 12 and all(h["lop"] for h in _thang(bc))
        assert not any(h.get("it_lien_quan") for h in bc["cot_loi"])


# ---- 7, 12: Việc bạn định làm
def test_viec_dinh_lam_cua_tre():
    d = dt.date(2017, 8, 9)
    for ma in K.KB["viec"]:
        kq = K.lap(ma, d, X, "nam")
        nguoi_lon = K.lap(ma, dt.date(1990, 5, 17), X, "nam")
        assert set(nguoi_lon) <= set(kq) and "chi_viec" not in nguoi_lon                 # cùng khuôn: web cũ không vỡ
        if ma in ("hoc_thi", "di_xa"):
            assert len(kq["thang"]) == 12
        else:
            assert kq["thang"] == [] and "cha mẹ" in kq["tra_loi"] and not kq["viec_lam"] and not kq["nam_luu_y"]
    # đủ 16 tuổi tròn đúng ngày sinh nhật
    assert K.lap("khoi_su", dt.date(2010, 11, 20), X)["thang"] and not K.lap("khoi_su", dt.date(2010, 11, 21), X)["thang"]
    with ngon_ngu.dung("en"):
        assert "parents" in K.lap("khoi_su", d, X)["tra_loi"]


def test_ly_do_lui_chi_cua_thang_duoc_ke():
    gap = 0
    for i in range(24):
        d = dt.date(1960, 1, 5) + dt.timedelta(days=i * 701)
        kq = K.lap("cuoi_hoi", d, X, "nu", tv_sinh={"ngay": d, "ti": i % 12, "gioi_tinh": "nu", "tz_lich": 7.0},
                   bt_sinh={"lich": dt.datetime(d.year, d.month, d.day, i), "gioi_tinh": "nu"})
        if len(kq["nen_lui"]) <= 4:
            continue
        gap += 1
        ke = {c for x in kq["thang"] if x["thang"] in kq["nen_lui"][:4] for c in x["cham"]}
        ly = kq["tra_loi"].rsplit("(", 1)[1].rstrip(").").split("; ")
        assert set(ly) == ke
    assert gap


# ---- 8: Tuần này
def test_tuan_cua_tre_khong_neu_viec_nguoi_lon():
    rx = re.compile(r"cưới|khai trương|làm nhà|động thổ|mua xe|về nhà mới|ký kết|cầu tài|tiền bạc|cộng sự|bàn làm việc", re.I)
    for i in range(12):
        x = dt.date(2026, 12, 1) + dt.timedelta(days=i * 23)
        t = W.tuan(9, 8, 2017, x, "nu")
        assert not [s for s in _hien({k: t[k] for k in ("ngay", "noi_bat", "tom_tat", "viec_tuan", "moc", "phong_thuy")}) if rx.search(s)]
        assert all(l["cau"] for n in t["ngay"] for l in n["lop"])
    lon = W.tuan(9, 8, 1990, dt.date(2026, 12, 1), "nu")
    assert any(rx.search(s) for s in _hien(lon["ngay"]))


# ---- 9, 10, 11: Nhà Tôi
def _nha(*ds) -> dict:
    return G.bang(2027, [{"id": str(i), "vai": v, "nam_sinh": n, "gioi_tinh": "nam"} for i, (v, n) in enumerate(ds)])


def test_nhip_khong_noi_0_cach_thuan():
    so = 0
    for y in range(1970, 2000):
        for z in range(-6, 7):
            for c in _nha(("ban_than", y), ("vo_chong", y + z))["cap"]:
                assert ", 0 cách" not in c["noi_dung"]
                if c["nhip"] == "hai_mat" and not c["so_lop"]["thuan"]:
                    so += 1
                    assert c["tieu_de"] == "Có chỗ cần nhường" or c["quan_he"]
    assert so


@pytest.mark.parametrize("a,b,nhom", [
    ("bo", "me", "vo_chong"), ("con", "con_dau_re", "gia_dinh"), ("ong_ba", "ong_ba", "gia_dinh"), ("bo", "bo_me_ben_kia", "gia_dinh"),
    ("anh_chi", "vo_chong", "gia_dinh"), ("em", "con", "gia_dinh"), ("anh_chi", "con_dau_re", "gia_dinh"), ("anh_chi", "em", "anh_em"),
    ("ban_than", "em", "anh_em"), ("con", "con", "anh_em"), ("chau", "chau", "anh_em"), ("ban_than", "con", "cha_me_con"),
    ("bo", "ban_than", "cha_me_con"), ("vo_chong", "con", "cha_me_con"), ("bo", "con", "ong_chau"), ("ban_than", "vo_chong", "vo_chong"),
    ("nguoi_cung_nha", "con", "gia_dinh")])
def test_nhom_quan_he(a, b, nhom):
    assert G.nhom_cap(a, b) == G.nhom_cap(b, a) == nhom


def test_loi_cha_me_con_theo_tuoi():
    for sinh, co in ((2024, False), (2017, False), (2010, True), (1998, True), (1970, False)):
        thay = False
        for y in range(1940, 1992):
            if sinh - y < 18:
                continue
            for c in _nha(("ban_than", y), ("con", sinh))["cap"]:
                s = " ".join(m["mang"] + m["chu"] for m in c["mang"])
                thay |= "nghề nghiệp" in s
                if 2027 - sinh < 12:
                    assert not re.search(r"chọn trường|chọn nghề|dự định|kế hoạch", s + c["viec"])
        assert thay is co, sinh


def test_ong_ba_chau_nho():
    for y in range(1945, 1970):
        for c in _nha(("bo", y), ("con", 2020))["cap"]:
            assert "ông bà" in c["viec"].lower() and "Họp mặt" not in c["viec"]


# ---- C12: mượn tuổi là tục làm nhà, không phải tục cưới
def test_kim_lau_cuoi_khong_khuyen_muon_tuoi():
    thay = 0
    for n in range(1996, 2006):
        kq = chon_ngay_nhieu.chon("cuoi_hoi", dt.date(2027, 3, 1), dt.date(2027, 4, 30), [{"vai": "co_dau", "nam_sinh": n}])
        s = " ".join(x["loi"] for x in kq["giai_thich"])
        if "Kim lâu" in s:
            thay += 1
            assert "mượn tuổi" not in s and "xin dâu" in s
    assert thay


# ---- bản Anh: cùng cấu trúc, không sót chữ Việt ở khoá mới
def test_ban_anh_khong_sot_chu_viet():
    co = re.compile(r"[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.I)
    for d, i in ((dt.date(1990, 5, 17), 0), (dt.date(2015, 8, 9), 1)):
        with ngon_ngu.dung("en"):
            en = _bai(d, i)
            t = W.tuan(d.day, d.month, d.year, X, "nu")
        vi = _bai(d, i)
        assert [len(c["hop"]) for c in en["chuong"]] == [len(c["hop"]) for c in vi["chuong"]]
        assert [[r["ma"] for r in h["lop"]] for h in _thang(en)] == [[r["ma"] for r in h["lop"]] for h in _thang(vi)]
        assert not [s for h in _thang(en) for r in h["lop"] for s in (r["loi"], r["tieu"] if "tieu" in r else "") if co.search(s)]
        assert not [l["cau"] for n in t["ngay"] for l in n["lop"] if co.search(l["cau"])]
        assert not re.search(r"\bthis year\b", " ".join(h["noi_dung"] for h in _ch(en, "nam")["hop"] if "health" in h["tieu_de"].lower()), re.I)

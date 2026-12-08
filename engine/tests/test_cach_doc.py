# -*- coding: utf-8 -*-
"""Phương án C (2026-11-30) — khối "Các cách đọc" của báo cáo Tử vi + Bát tự đời sống.

Bất biến: thêm khối KHÔNG đổi mức chương, hộp, mã kiểm chứng, cốt lõi; mỗi thẻ có nguồn + mã `ds.*` hợp regex phiếu;
không lặp câu Toàn Thư đã gắn vào hộp; một đường bay một lần trong cả bài và không trùng chương đường bay; thẻ đúng lĩnh
vực chương; câu ghép chỉ ghép nhãn; chỉ bản Việt; báo cáo vẫn dưới ngân sách dung lượng."""
from __future__ import annotations

import datetime as dt
import json
import random
import re

import pytest

from app import ngon_ngu
from app.kb import tuvi_phai_kb
from app.luangiai import battu_cach_doc as bcd
from app.luangiai import battu_doi_song as bt
from app.luangiai import tuvi_cach_doc as tcd
from app.luangiai import tuvi_doi_song as tv

MA_RE = re.compile(r"^ds\.[a-z0-9_]+(\.[a-z0-9_+-]+)+$")
PHAI_RE = re.compile(r"^[a-z0-9_]{2,32}$")
NGAY_XEM = dt.date(2026, 11, 30)


def _mau_tv(n: int, hat: int = 7) -> list[dict]:
    r = random.Random(hat)
    return [{"ngay": dt.date(1950, 1, 1) + dt.timedelta(days=r.randrange(25000)), "ti": r.randrange(12),
             "gioi_tinh": r.choice(["nam", "nu"])} for _ in range(n)]


def _mau_bt(n: int, hat: int = 11) -> list[dict]:
    r = random.Random(hat)
    return [{"lich": dt.datetime(1940, 1, 1) + dt.timedelta(days=r.randrange(30000), hours=r.randrange(24)),
             "gioi_tinh": r.choice(["nam", "nu"])} for _ in range(n)]


def _bo_cach_doc(bc: dict) -> dict:
    return {**bc, "chuong": [{k: v for k, v in c.items() if k != "cach_doc"} for c in bc["chuong"]]}


@pytest.mark.parametrize("sinh", _mau_tv(12), ids=lambda s: f"{s['ngay']}-{s['ti']}")
def test_tuvi_them_khoi_khong_doi_gi_khac(sinh):
    co = tv.lap(sinh, NGAY_XEM)
    khong = tv.lap(sinh, NGAY_XEM, cach_doc=False)
    assert _bo_cach_doc(co) == khong


@pytest.mark.parametrize("sinh", _mau_bt(12), ids=lambda s: s["lich"].isoformat())
def test_battu_them_khoi_khong_doi_gi_khac(sinh):
    co = bt.lap(sinh, NGAY_XEM)
    khong = bt.lap(sinh, NGAY_XEM, cach_doc=False)
    assert _bo_cach_doc(co) == khong


def _the_tv(bc: dict):
    for c in bc["chuong"]:
        for t in (c.get("cach_doc") or {}).get("the", []):
            yield c, t


def test_tuvi_the_hop_le_tren_60_la():
    co_phai = set()
    for sinh in _mau_tv(60):
        bc = tv.lap(sinh, NGAY_XEM)
        assert len(json.dumps(bc, ensure_ascii=False).encode()) < 205_000
        da_sach = {s["han"] for c in bc["chuong"] for h in c.get("hop") or [] for s in h.get("sach") or [] if s.get("han")}
        duong, ma = [], []
        for c, t in _the_tv(bc):
            co_phai.add(t["phai"])
            assert c["ma"] in tcd.cung_chuong()
            assert MA_RE.match(t["ma_mau"]) and len(t["ma_mau"]) <= 60 and t["ma_mau"].startswith(f"ds.{c['ma']}.cd.")
            assert PHAI_RE.match(t["phai_phieu"]) and t["nguon"] and t["loi"] and t["tieu_de"]
            assert t["so_voi_muc"] == tcd.so_voi_muc(t.get("huong"), c.get("muc"))
            if t["phai"] == "sach_xua":
                assert t["sach"]["han"] not in da_sach, "không lặp câu Toàn Thư đã gắn vào hộp"
                da_sach.add(t["sach"]["han"])
            if t["phai"] == "duong_bay":
                duong.append(t["ma_mau"].split(".cd.pt.")[1])
            ma.append(t["ma_mau"])
        assert len(duong) == len(set(duong)), "một đường bay một lần trong cả bài"
        assert len(ma) == len(set(ma))
        bay = next(c for c in bc["chuong"] if c["ma"] == "duong_bay")
        assert "cach_doc" not in bay
    assert co_phai == {"sach_xua", "to_hop", "duong_bay"}


def test_tuvi_the_dung_linh_vuc_chuong():
    for sinh in _mau_tv(30, hat=3):
        bc = tv.lap(sinh, NGAY_XEM)
        for c, t in _the_tv(bc):
            if t["phai"] == "duong_bay":
                cung, hoa, den = t["ma_mau"].split(".cd.pt.")[1].split(".")
                lp = next(x for x in tuvi_phai_kb._luong()["tuong"].values() if x["tu_cung"] == {
                    tcd.slug(k): k for k in tcd.cung_chuong()[c["ma"]]}[cung] and tcd.slug(x["hoa"]) == hoa
                    and tcd.slug(x["den_cung"]) == den)
                assert set(lp["linh_vuc"]) & tcd.LINH_VUC_CHUONG[c["ma"]]


def test_gap_nhau_chi_ghep_nhan():
    a = {"phai": "sach_xua", "huong": "thuan"}
    b = {"phai": "duong_bay", "huong": "thuan"}
    k = {"phai": "to_hop", "huong": "can_chu_y"}
    assert tcd.gap_nhau([a]) is None
    assert tcd.gap_nhau([a, b]) == "Các cách đọc ở đây cùng thấy thuận."
    s = tcd.gap_nhau([a, k])
    assert "Sách xưa thấy thuận" in s and "Tổ hợp sao dặn chú ý" in s and "phép chấm chung" in s
    assert tcd.so_voi_muc("thuan", "thuan") == "cung_chieu"
    assert tcd.so_voi_muc("can_chu_y", "thuan") == "dan_ky_hon"
    assert tcd.so_voi_muc("thuan", "can_chu_dong") == "nhe_hon"
    assert tcd.so_voi_muc("thuan", "can_bang") is None and tcd.so_voi_muc("trung_tinh", "thuan") is None


def test_loc_the_nguoi_lon_duoi_16_tuoi():
    assert tcd._la_the_nguoi_lon({"tieu_de": "X", "loi": "Dễ đa tình khi gặp đào hoa."})
    assert tcd._la_the_nguoi_lon({"tieu_de": "Mẹ chồng nàng dâu", "loi": "Lời nhẹ."})
    assert tcd._la_the_nguoi_lon({"tieu_de": "X", "loi": "Nguy cơ ly hôn nếu thiếu kiên nhẫn."})
    assert not tcd._la_the_nguoi_lon({"tieu_de": "Học hành", "loi": "Chăm chỉ đọc sách sẽ tiến bộ đều."})
    # Hồi quy trên lá <16 tuổi thật (2017-07-19, Tỵ, nam — có tổ hợp wtz_ss_46 chứa "đa tình" từng lọt qua regex cũ):
    bc_17 = tv.lap({"ngay": dt.date(2017, 7, 19), "ti": 5, "gioi_tinh": "nam"}, NGAY_XEM)
    assert all(t["ma_mau"] != "ds.tong_quan.cd.tc.wtz_ss_46" for _, t in _the_tv(bc_17))
    # Không bao giờ để lại khối cach_doc rỗng thẻ sau khi lọc, và không còn từ khoá người lớn trên lá <16 tuổi
    for nam in (2014, 2015, 2017, 2018, 2020):
        bc = tv.lap({"ngay": dt.date(nam, 6, 15), "ti": 4, "gioi_tinh": "nu"}, NGAY_XEM)
        for c in bc["chuong"]:
            if "cach_doc" in c:
                assert len(c["cach_doc"].get("the") or []) >= 1, (nam, c["ma"])
        for c, t in _the_tv(bc):
            assert c["ma"] != "tinh_cam"
            assert not tcd._la_the_nguoi_lon(t), (nam, c["ma"], t)


def test_ve_cua_ban_bon_nhanh_va_xuat_hien_tren_la_that():
    """`_ve_cua_ban`: câu sách có cả Miếu/Vượng và Hãm → chỉ rõ lá số ứng với vế nào; câu 1 vế hoặc thiếu độ sáng → None."""
    hai_ve = "入庙大吉，陷地凶"
    assert "chỗ sáng (Miếu)" in (tcd._ve_cua_ban(hai_ve, "Thái Dương", "Miếu") or "")
    assert "chỗ hãm" in (tcd._ve_cua_ban(hai_ve, "Thái Dương", "Hãm") or "")
    assert "chưa thuộc hẳn vế nào" in (tcd._ve_cua_ban(hai_ve, "Thái Dương", "Bình") or "")
    assert tcd._ve_cua_ban("入庙大吉", "Thái Dương", "Miếu") is None
    assert tcd._ve_cua_ban(hai_ve, "Thái Dương", None) is None
    co_ve = 0
    for sinh in _mau_tv(60):
        bc = tv.lap(sinh, NGAY_XEM)
        co_ve += sum(1 for _, t in _the_tv(bc) if t["phai"] == "sach_xua" and (t.get("sach") or {}).get("cua_ban"))
    assert co_ve >= 5, f"Quá ít thẻ sách xưa có cua_ban trên 60 lá: {co_ve}"


def test_thu_tu_chuong_hoi_web_khop_engine():
    """`web/lib/sao-xem-truoc.ts` giữ danh sách `THU_TU_CHUONG_HOI` cố định — phải khớp 1-1 thứ tự `CHUONG` của engine."""
    from pathlib import Path
    tep = Path(__file__).resolve().parents[2] / "web" / "lib" / "sao-xem-truoc.ts"
    if not tep.exists():
        pytest.skip("chỉ chạy khi có thư mục web/ cùng repo")
    src = tep.read_text("utf-8")
    for khoa, chuong in (("tuvi", tv.CHUONG), ("battu", bt.CHUONG)):
        m = re.search(rf"{khoa}:\s*\[([^\]]+)\]", src)
        assert m, f"Không tìm thấy THU_TU_CHUONG_HOI.{khoa} trong sao-xem-truoc.ts"
        web_ds = re.findall(r'"([a-z0-9_]+)"', m.group(1))
        eng_ds = [c[0] for c in chuong]
        assert web_ds == eng_ds, f"Lệch thứ tự chương {khoa}: web={web_ds} != engine={eng_ds}"


def test_trung_chau_cung_rong_va_tra_duoc_khi_co(monkeypatch):
    monkeypatch.setattr(tuvi_phai_kb, "_trung_chau_cung", lambda: {"tinh_he_cung": []})
    assert tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Dần") is None
    kho = {"tinh_he_cung": [{"ma": "TCC_QL_01", "cung": "Quan Lộc", "chinh_tinh": ["Tham Lang"], "cung_chi": ["Dần", "Thân"],
                             "ten": "Tham Lang ở Dần, Thân, cung Quan Lộc", "y_chinh": "Lời thử.", "linh_vuc": ["cong_viec"],
                             "huong": "trung_tinh", "trang": "tr. 1"}]}
    monkeypatch.setattr(tuvi_phai_kb, "_trung_chau_cung", lambda: kho)
    th = tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Dần")
    assert th and th["ma"] == "TCC_QL_01"
    assert tuvi_phai_kb.tra_trung_chau_cung("Quan Lộc", ["Tham Lang"], "Tý") is None
    assert tuvi_phai_kb.tra_trung_chau_cung("Tài Bạch", ["Tham Lang"], "Dần") is None


def test_battu_ba_the_va_gap_nhau_tren_200_la():
    dem = {}
    for sinh in _mau_bt(200):
        bc = bt.lap(sinh, NGAY_XEM)
        cd = next(c for c in bc["chuong"] if c["ma"] == "ngu_hanh")["cach_doc"]
        assert [t["phai"] for t in cd["the"]] == ["can_suc", "thang_sinh", "theo_mua"]
        assert cd["cach_phai"] == {"cach_1": "can_suc", "cach_2": "thang_sinh"}
        for t in cd["the"]:
            assert MA_RE.match(t["ma_mau"]) and t["ma_mau"].startswith("ds.bt.ngu_hanh.cd.") and PHAI_RE.match(t["phai_phieu"])
        tm = cd["the"][2]
        assert tm["trich"]["han"] and tm["trich"]["sach"] == "Cùng Thông Bảo Giám"
        assert sum(c["ma"] == "ngu_hanh" for c in bc["chuong"]) == 1
        assert all("cach_doc" not in c for c in bc["chuong"] if c["ma"] != "ngu_hanh")
        dem[cd["gap_nhau"][:12]] = dem.get(cd["gap_nhau"][:12], 0) + 1
    assert len(dem) >= 2, dem


def test_battu_the_theo_mua_dung_thu_tu_can_cua_sach():
    from app.kb import battu_kb
    ls = bt._la_so({"lich": dt.datetime(1990, 3, 15, 9, 30), "gioi_tinh": "nu"})
    t = bcd.the_theo_mua(ls)
    can = battu_kb.dieu_hau("Kỷ", "Mão")["can"]
    assert [x.split(" (")[0] for x in t["can_cu"]] == can               # căn cứ giữ đúng thứ tự can của ô sách
    assert t["hanh"] == ["Mộc", "Thủy", "Hỏa"] and "Mộc, rồi Thủy, rồi Hỏa" in t["loi"]
    assert t["trich"]["han"] == battu_kb.dieu_hau("Kỷ", "Mão")["trich"]


def test_ban_anh_khong_co_khoi():
    sinh = _mau_tv(1)[0]
    with ngon_ngu.dung("en"):
        assert not any(c.get("cach_doc") for c in tv.lap(sinh, NGAY_XEM)["chuong"])
        bt_cd = [c["cach_doc"] for c in bt.lap(_mau_bt(1)[0], NGAY_XEM)["chuong"] if c.get("cach_doc")]
        assert len(bt_cd) == 1 and bt_cd[0]["the"]
        loi_en = [bt_cd[0].get("gap_nhau") or ""] + [
            str(x)
            for t in bt_cd[0]["the"]
            for k in ("tieu_de", "loi", "nguon", "can_cu", "nhan", "trich")
            for x in ([t.get(k)] if t.get(k) else [])
        ]
        assert not bcd._VIET_RX.search(" ".join(loi_en))


def test_tu_vung_linh_vuc_cua_khuon_kb_khop_ma():
    """Khuôn trong tệp KB nói từ vựng nào thì mã phải nhận đúng từ ấy (agent nạp theo khuôn không bị bỏ thẻ âm thầm)."""
    import json as _j
    from pathlib import Path
    kho = _j.loads((Path(__file__).resolve().parents[1] / "app/kb/data/tuvi_trung_chau_cung.json").read_text("utf-8"))
    tu = set(re.findall(r"[a-z_]+", kho["_khuon_muc"]["linh_vuc"].split("[")[1].split("]")[0]))
    assert tu == set().union(*tcd.LINH_VUC_CHUONG.values())
    for m in kho["tinh_he_cung"]:
        assert set(m["linh_vuc"]) <= tu and re.match(r"tr\. \d", m["trang"]) and m["huong"] in ("thuan", "trung_tinh", "can_chu_y")


def test_duoi_16_khong_co_the_chuyen_nguoi_lon():
    for sinh in [{"ngay": dt.date(2016, 3, 5), "ti": 4, "gioi_tinh": "nu"}] + [
            {"ngay": dt.date(2014, 1, 1) + dt.timedelta(days=37 * i), "ti": i % 12, "gioi_tinh": "nam"} for i in range(8)]:
        bc = tv.lap(sinh, NGAY_XEM)
        for c, t in _the_tv(bc):
            assert c["ma"] != "tinh_cam"
            assert not tcd._NGUOI_LON.search(t["loi"]), t["loi"]


def test_gap_nhau_noi_ro_khi_huong_chung_khac_muc():
    a = {"phai": "sach_xua", "huong": "thuan"}
    b = {"phai": "duong_bay", "huong": "thuan"}
    assert tcd.gap_nhau([a, b], "can_chu_dong").endswith("Mức của chương vẫn theo phép chấm chung.")
    assert tcd.gap_nhau([a, b], "thuan") == "Các cách đọc ở đây cùng thấy thuận."


def test_cau_nhom_c_khong_gan_huong():
    for sinh in _mau_tv(40, hat=9):
        for _, t in _the_tv(tv.lap(sinh, NGAY_XEM)):
            if t["phai"] == "sach_xua" and t["sach"]["nhom"] == "C":
                assert t.get("huong") is None and t["so_voi_muc"] is None

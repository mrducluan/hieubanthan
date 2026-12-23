# -*- coding: utf-8 -*-
"""RIÊNG-1 — người từ 60 tuổi tròn (chủ dự án chốt 2026-12-23): bài luận bỏ hết lời công việc, học hành; thiên về nghỉ ngơi,
sức khoẻ, gia đình, con cháu, hưởng thụ. Một cửa: `luangiai/loi_cao_tuoi.py` + KB `tuoi_cao_kb.json`."""
from __future__ import annotations

import datetime as dt
import re

import pytest

from app import config, ngon_ngu
from app.kb import nap
from app.luangiai import chan_dung_tong_hop as cd
from app.luangiai import loi_cao_tuoi as lc
from app.luangiai import thoi_gian_toi as tgt
from app.luangiai import toan_bo

X = dt.date(2026, 11, 10)
NGUOI = [(dt.date(1943 + (i * 7) % 24, 1 + (i * 5) % 12, 3 + (i * 11) % 25), (i * 5) % 12, "nam" if i % 2 else "nu") for i in range(14)]
NGUOI = [x for x in NGUOI if (X - x[0]).days >= 60 * 365.25]
# căn cứ, câu sách, tên thuật ngữ được giữ nguyên (thuật ngữ "Quan Lộc", câu Hán…)
KHONG_XET = {"can_cu", "ma_mau", "ma", "sach", "can_cu_sach", "thuat_ngu", "khop", "sao_han", "_nguon", "cach_doc", "thuat_ngu_bai", "trich",
             "nguon"}


def _sinh(x):
    d, ti, gt = x
    return {"ngay": d, "ti": ti, "gioi_tinh": gt}, {"lich": dt.datetime(d.year, d.month, d.day, 2 * ti, 30), "gioi_tinh": gt}


def _di(o, p=""):
    if isinstance(o, dict):
        for k, v in o.items():
            if k not in KHONG_XET:
                yield from _di(v, f"{p}/{k}")
    elif isinstance(o, list):
        for v in o:
            yield from _di(v, p)
    elif isinstance(o, str):
        yield p, o


def _bai(x):
    tv, bt = _sinh(x)
    return {"tuvi": toan_bo.tuvi(dict(tv), ngay_xem=X), "battu": toan_bo.battu(dict(bt), ngay_xem=X),
            "thoi_gian": tgt.lap(x[0], X, 2027, x[2], tv, bt), "chan_dung": cd.lap(tv, bt, {}, X)}


@pytest.fixture(scope="module")
def cac_bai():
    return [_bai(x) for x in NGUOI]


def test_khong_con_loi_viec_lam_hoc_hanh(cac_bai):
    assert len(cac_bai) >= 10
    sot = [(ten, p, s[:120]) for b in cac_bai for ten, v in b.items() for p, s in _di(v) if lc.con_viec(s)]
    assert not sot, (len(sot), sot[:8])


def test_chuong_va_mang(cac_bai):
    for b in cac_bai:
        for ten in ("tuvi", "battu"):
            ma = [c["ma"] for c in b[ten]["chuong"]]
            assert not {"su_nghiep", "hoc_tap"} & set(ma) and "an_nhan" in ma, ma
            assert max(ma.index(m) for m in ("suc_khoe", "gia_dinh", "an_nhan")) < ma.index("tien_bac")   # sức khoẻ, con cháu, thú vui trước
            assert "cong_viec" not in [m["ma"] for m in b[ten]["luu_y_mang"]]
            assert "sep" not in [n["ma"] for n in b[ten].get("nguoi_quanh") or []]


def test_chuong_nghi_ngoi_la_cua_rieng_la_so(cac_bai):
    """Mỗi chương có thú vui, sống với con cháu, năm hợp sum họp; năm ấy đọc đúng năm thuận của hai chương kia."""
    thu = set()
    for b in cac_bai:
        for ten in ("tuvi", "battu"):
            ch = {c["ma"]: c for c in b[ten]["chuong"]}
            hoi = {t["ma"]: t for t in ch["an_nhan"]["luan_hoi"]["tra_loi"]}
            assert {"thu_vui", "nam_vui"} <= set(hoi) and all(len(t["tra_loi"]) > 20 and t["can_cu"] for t in hoi.values())
            thu.add(hoi["thu_vui"]["tra_loi"])
            thuan = {x["nam"] for m in ("gia_dinh", "quan_he") for x in ((ch.get(m) or {}).get("luan_hoi") or {}).get("dong_mang") or []
                     if x["muc"] == "thuan"}
            if hoi["nam_vui"]["nhan"] == "co":
                assert {int(n) for n in re.findall(r"\b20\d\d\b", hoi["nam_vui"]["tra_loi"])} <= thuan
    assert len(thu) >= 6                     # không phải một câu cho mọi người


def test_dieu_nguoi_tuoi_nay_mong_doc(cac_bai):
    """Các cháu · để lại cho con · khám gì mỗi năm · lời yên lòng — có mặt và còn nguyên câu (bộ lọc việc làm không cắt mất)."""
    for b in cac_bai:
        for ten in ("tuvi", "battu"):
            ch = {c["ma"]: c for c in b[ten]["chuong"]}
            for m, cau in (("gia_dinh", "cac_chau"), ("tien_bac", "de_lai")):
                t = next(t for t in ch[m]["luan_hoi"]["tra_loi"] if t["ma"] == cau)
                assert len(t["tra_loi"]) > 30 and len(t["giai_thich"]) > 60 and t["can_cu"]
            assert any("kham_tuoi_cao" in (h.get("ma_mau") or "") for h in ch["suc_khoe"]["hop"])
            assert "nguoi_thu_ba" not in [t["ma"] for t in ch["tinh_cam"]["luan_hoi"]["tra_loi"]]


def test_khong_hop_cut_y(cac_bai):
    """Bỏ câu việc làm không để lại hộp rỗng hay lưu ý không còn việc nên làm."""
    for b in cac_bai:
        for ten in ("tuvi", "battu"):
            assert len(b[ten]["cot_loi"]) >= 3
            for c in b[ten]["chuong"]:
                assert c["tom_tat"].strip() and c["doan"], c["ma"]
                for h in c["hop"]:
                    assert h["tieu_de"].strip(), h["ma_mau"]
                    if h["loai"] == "luu_y":
                        assert (h.get("huong_xu_ly") or "").strip() and h["huong_xu_ly"].rstrip(".") != h["tieu_de"].rstrip("."), h


@pytest.mark.parametrize("x", NGUOI[:3])
def test_ban_anh_cung_cau_truc_khong_chu_viet(x):
    def khung(b):
        return [(c["ma"], [h.get("ma_mau") for h in c.get("hop") or []], [t["ma"] for t in (c.get("luan_hoi") or {}).get("tra_loi") or []])
                for c in b["chuong"]]
    v = _bai(x)
    with ngon_ngu.dung("en"):
        e = _bai(x)
    assert {k: khung(b) for k, b in v.items()} == {k: khung(b) for k, b in e.items()}
    for b in e.values():
        for c in b["chuong"]:
            if c["ma"] == "an_nhan":
                chu = " ".join(s for p, s in _di(c))
                assert not re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", chu.lower()), chu[:300]


def test_moc_tuoi_la_sinh_nhat_thu_60():
    assert config.TUOI_CAO == 60
    for d, cao in ((dt.date(1966, 11, 10), True), (dt.date(1966, 11, 11), False)):
        ma = [c["ma"] for c in toan_bo.tuvi({"ngay": d, "ti": 4, "gioi_tinh": "nam"}, ngay_xem=X)["chuong"]]
        assert ("an_nhan" in ma) is cao and ("su_nghiep" in ma) is not cao


def test_giai_doan_tu_60_cua_nguoi_tre_hon_cung_dung_loi_tuoi_cao():
    """Người 45 tuổi đọc dòng giai đoạn: chặng bắt đầu từ 60 tuổi không nói chuyện thăng chức, học hành."""
    so = 0
    for ti in range(0, 12, 2):
        for ten, s in (("tuvi", {"ngay": dt.date(1981, 3, 4), "ti": ti, "gioi_tinh": "nu"}),
                       ("battu", {"lich": dt.datetime(1981, 3, 4, 2 * ti, 30), "gioi_tinh": "nu"})):
            for g in getattr(toan_bo, ten)(s, ngay_xem=X)["thoi_gian_bieu"]:
                if g["tu_tuoi"] >= 60:
                    so += 1
                    assert not lc.con_viec(g["chu_de"]) and not lc.con_viec(g.get("mot_cau") or ""), g
    assert so >= 12


def test_kb_du_o_va_ban_phu():
    k = nap.doc("tuoi_cao_kb.json")
    assert k["source_id"] and k["school_id"] and set(k["chuong"]) >= {"an_nhan", "gia_dinh", "tien_bac"}
    assert not any(lc.con_viec(v) for nh in ("dai_han", "van_han_tv", "nam_ca_nhan", "thang_ca_nhan", "an_nhan", "them", "thang_chung") for _, v in _di(k[nh]))


def test_ban_do_chi_noi_lai_khong_bo_o():
    """Bản đồ 12 cung / Bản đồ lá số: đủ 12 cung, 8 ô; giai đoạn từ 60 tuổi không nói thăng tiến, học hành."""
    from app.luangiai import battu_ban_do, tuvi_ban_do  # noqa: PLC0415
    for x in NGUOI[:4]:
        tv, bt = _sinh(x)
        t, b = tuvi_ban_do.lap(tv, x[0], X), battu_ban_do.lap(bt, X)
        assert len(t["o"]) == 12 and len(b["o"]) == 8
        assert not [g for g in t["thoi_gian"]["dai_van"] if g["tu_tuoi"] >= 60 and lc.con_viec(g["chu_de"])]
        assert not [g for g in b["thoi_gian"]["dai_van"] if g["tu_tuoi"] >= 60 and lc.con_viec(g["cau"])]


def test_khai_mot_minh_va_khong_co_con():
    """Người 60+ tự khai goá / chưa có con: không hỏi chuyện con cháu, không mở chương bằng "hai người đi cùng nhau"."""
    for x in NGUOI[:4]:
        tv, bt = _sinh(x)
        kh = {"tinh_trang": "goa", "con_cai": "chua_co"}
        for b in (toan_bo.tuvi({**tv, **kh}, ngay_xem=X), toan_bo.battu({**bt, **kh}, ngay_xem=X)):
            ch = {c["ma"]: c for c in b["chuong"]}
            hoi = {t["ma"] for c in b["chuong"] for t in (c.get("luan_hoi") or {}).get("tra_loi") or []}
            assert not hoi & {"o_voi_con", "cac_chau", "de_lai", "con_cai"}
            assert "con" not in [n["ma"] for n in b.get("nguoi_quanh") or []]
            assert ch["tinh_cam"]["tieu_de"] == "Chuyện tình cảm" and "nếu bạn muốn" not in ch["gia_dinh"]["khung_khai"]


def test_vui_o_nha_khong_hen_nam_di_xa():
    """Hộp nói đi xa dễ mệt thì câu trả lời năm vui không bảo năm ấy hợp đi xa."""
    for x in NGUOI:
        c = next(c for c in toan_bo.tuvi(dict(_sinh(x)[0]), ngay_xem=X)["chuong"] if c["ma"] == "an_nhan")
        if any("an_nhan.di.can_chu_dong" in h["ma_mau"] for h in c["hop"]):
            assert "Hợp đi xa" not in next(t for t in c["luan_hoi"]["tra_loi"] if t["ma"] == "nam_vui")["tra_loi"]


def test_cap_noi_lai_khong_bi_cap_ngan_chan():
    """Cặp dài phải đứng trước cặp ngắn nằm trong nó; lời nói lại không được dính bộ lọc việc làm."""
    cap = lc._cap()
    for j, (a, b) in enumerate(cap):
        assert not lc.con_viec(b), (a, b)
        t = a
        for x, y in cap[:j]:
            t = t.replace(x, y)
        assert t == a or lc.thay(a) == lc.thay(b), (a, t, b)

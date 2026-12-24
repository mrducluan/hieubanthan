# -*- coding: utf-8 -*-
"""KM-KV — Kỳ Môn: hướng trống (Không Vong) của giờ + việc sách ghi hợp giờ «Bàn đứng yên / lật ngược».

Căn cứ (kho nguồn `ky_mon_co_kim_do_thu`): «空亡為孤對衝為虛如甲子旬孤戌亥虛巳辰», «空亡終不得» (thiên 占得財),
«所請方不落空亡…者來» (thiên 請人來否), «子來臨子為伏吟此時不宜用兵惟宜斂財貨». Không đổi mức hướng / mức giờ."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app.calc import ky_mon as km
from app.calc import ky_mon_cach as kc
from app.kb import ky_mon_kb as kb
from app.kb import sach_ghi
from app.luangiai import ky_mon as lg

ROOT = Path(__file__).resolve().parents[1]


def _cac_ban(so_ngay: int = 40):
    d0 = dt.date(2027, 1, 1)
    for i in range(so_ngay):
        for t, _ in lg.moc_gio(d0 + dt.timedelta(days=i)):
            yield km.lap_ban(t)


def test_cung_khong_theo_cau_sach():
    """«甲子旬孤戌亥» → Tuất, Hợi đều thuộc cung Càn (Tây Bắc); sáu tuần ra đúng sáu cặp chi."""
    assert kc.cung_khong(["Tuất", "Hợi"]) == [6]
    assert kc.cung_khong(["Thân", "Dậu"]) == [2, 7]
    assert kc.cung_khong(["Ngọ", "Mùi"]) == [9, 2]
    assert kc.cung_khong(["Thìn", "Tỵ"]) == [4]
    assert kc.cung_khong(["Dần", "Mão"]) == [8, 3]
    assert kc.cung_khong(["Tý", "Sửu"]) == [1, 8]


def test_gio_giap_ty_trong_tay_bac():
    ban = next(b for b in _cac_ban() if b["gio"] % 60 == 0)          # giờ Giáp Tý
    assert ban["tuan_khong"] == ["Tuất", "Hợi"]
    d = lg.doc_gio(ban)
    assert d["khong_vong"]["phuong"] == ["Tây Bắc"]
    assert [h["phuong"] for h in d["huong"] if h.get("khong_vong")] == ["Tây Bắc"]


def test_khong_vong_khong_doi_muc():
    """Chỉ đánh dấu: mức tám hướng và mức giờ y như khi chưa có lớp này (cửa + cách quyết định)."""
    for ban in _cac_ban(12):
        d = lg.doc_gio(ban)
        for h in d["huong"]:
            hung = any(c["loai"] == "hung" for c in h["cach"])
            goc = lg._muc_huong(h["cua"]["loai"], hung)
            tran = any(c["ma"] in lg.GIO_CHAM for c in d["cach_gio"])
            assert h["muc"] == ("binh" if tran and goc == "thuan" else goc)
        assert 1 <= len(d["khong_vong"]["phuong"]) <= 2
        assert d["khong_vong"]["loi"] and d["khong_vong"]["sach"]


def test_viec_cau_tien_ne_huong_trong_khi_co_huong_khac():
    """Việc cầu tiền / hẹn người: hướng trống xếp SAU hướng cùng mức không trống; việc khác không đổi."""
    thay = 0
    for ban in _cac_ban():
        d = lg.doc_gio(ban)
        for viec in lg.VIEC_TRONG:
            ung = [h for h in d["huong"] if h["cua"]["ma"] in kb.phan("viec")[viec]["cua"] and h["muc"] == "thuan"]
            h = lg._chon_huong(d, viec)
            if h and h["muc"] == "thuan" and any(not x.get("khong_vong") for x in ung):
                assert not h.get("khong_vong"), (ban["gio"], viec)
            if h and h.get("khong_vong"):
                thay += 1
                v = lg._doc_viec(d, viec)
                if "gio_sach" in v:                               # giờ Bàn đứng yên: lời riêng, không gợi hướng
                    continue
                assert v["khong_vong"]["loi"] and v["khong_vong"]["sach"]["han"]
    assert thay > 0                                               # có ca chỉ còn hướng trống → vẫn gợi, kèm lời nhắc


def test_viec_khac_khong_bi_doi_huong():
    for ban in _cac_ban(10):
        d = lg.doc_gio(ban)
        for viec in set(kb.phan("viec")) - set(lg.VIEC_TRONG):
            uu = kb.phan("viec")[viec]["cua"]
            ung = [h for h in d["huong"] if h["cua"]["ma"] in uu and h["muc"] != "cham"]
            cu = min(ung, key=lambda h: (lg._XEP[h["muc"]], not h["noi_bat"], uu.index(h["cua"]["ma"]))) if ung else None
            assert lg._chon_huong(d, viec) is cu
            assert "khong_vong" not in lg._doc_viec(d, viec)


def test_gio_dung_yen_hop_thu_ve():
    """«惟宜斂財貨»: giờ Bàn đứng yên, việc Thu hồi có lời riêng; mức giờ vẫn «nên chậm», không gợi hướng thuận."""
    ban = next(b for b in _cac_ban() if any(c["ma"] == "phuc_ngam" for c in kc.nhan_dien(b)))
    d = lg.doc_gio(ban, viec="thu_no")
    assert d["gio"]["muc"] == "cham"
    assert d["gio"]["hop_sach"][0]["ma"] == "phuc_ngam" and "thu_no" in d["gio"]["hop_sach"][0]["viec"]
    assert d["viec"]["co"] is False and d["viec"]["gio_sach"]
    assert "gio_sach" not in lg.doc_gio(ban, viec="di_xa")["viec"]


def test_gio_lat_nguoc_co_loi_sach_nhung_khong_gan_viec():
    ban = next(b for b in _cac_ban(120) if any(c["ma"] == "phan_ngam" for c in kc.nhan_dien(b)))
    hs = lg.doc_gio(ban)["gio"]["hop_sach"]
    assert hs[0]["ma"] == "phan_ngam" and hs[0]["viec"] == [] and hs[0]["loi"]


def test_ngay_co_danh_sach_gio_sach_rieng():
    """Danh sách RIÊNG `gio_sach` (≤ 2, giờ thức) — `gio_tot` không nhận giờ đứng yên."""
    co = 0
    for i in range(30):
        n = lg.doc_ngay(dt.date(2027, 1, 1) + dt.timedelta(days=i), viec="thu_no")
        gs = n["viec"]["gio_sach"]
        assert len(gs) <= 2 and all("05" <= g["luc"][:2] < "23" for g in gs)
        luc_tot = {g["luc"] for g in n["viec"]["gio_tot"]}
        assert not luc_tot & {g["luc"] for g in gs}
        co += bool(gs)
        assert all(1 <= len(g["khong_vong"]) <= 2 for g in n["gio"])
        assert "gio_sach" not in lg.doc_ngay(dt.date(2027, 1, 1) + dt.timedelta(days=i), viec="di_xa")["viec"] or \
            lg.doc_ngay(dt.date(2027, 1, 1) + dt.timedelta(days=i), viec="di_xa")["viec"]["gio_sach"] == []
    assert co > 0


def test_cau_sach_khop_kho_nguon():
    d = json.loads((ROOT / "app/kb/data/ky_mon_kb.json").read_text("utf-8"))
    kv = d["khong_vong"]
    cac = [kv["sach"]] + [x["sach"] for x in kv["viec"].values()]
    for s in cac:
        assert sach_ghi.chuan(s["han"]) in sach_ghi.van_nguon(s["nguon"])
        assert not sach_ghi.kiem_muc(s)
    assert set(lg.VIEC_TRONG) == {v for x in kv["viec"].values() for v in x["ap"]} <= set(d["viec"])


def test_ban_anh_khong_con_chu_viet():
    from app import ngon_ngu
    with ngon_ngu.dung("en"):
        ban = next(b for b in _cac_ban() if any(c["ma"] == "phuc_ngam" for c in kc.nhan_dien(b)))
        d = lg.doc_gio(ban, viec="thu_no")
        van = json.dumps([d["khong_vong"]["loi"], d["khong_vong"]["nen"], d["gio"]["hop_sach"], d["viec"]["gio_sach"]],
                         ensure_ascii=False)
        assert not re.search(r"[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]", van.lower()), van

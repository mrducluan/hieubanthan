# -*- coding: utf-8 -*-
"""CN-2 — Cầu nối Đông – Tây theo năm mảng đời."""
from __future__ import annotations

import collections
import datetime as dt
import random
import re

import pytest

from app import ngon_ngu
from app.calc import chiem_tinh_natal as ctn
from app.luangiai import chiem_tinh as ct
from app.luangiai import chiem_tinh_cau_noi as cn

HN = dt.date(2026, 12, 10)
_VIET = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)


def _natal(d, g):
    return ctn.lap_ban_do_natal(ngay_sinh=d, gio_sinh=g, noi_sinh=None, vung_vn="north", vi_do=None, kinh_do=None,
                                utc_lech=None, he_nha="whole_sign")


def _lap(d, g, gt="nam"):
    return cn.lap(ngay_sinh=d, gio_sinh=g, gioi_tinh=gt, noi_sinh=None, vung_vn="north", natal=_natal(d, g),
                  ngay_xem=HN, kb_br=ct._kb_bridge(), kb_ht=ct._kb_ht())


def test_quan_he_thuan():
    assert cn.quan_he("thuan", {"tuvi": "thuan", "battu": "thuan"}) == "cung_thuan"
    assert cn.quan_he("thuan", {"tuvi": "can_bang", "battu": "can_chu_dong"}) == "tay_cao"
    assert cn.quan_he("can_chu_dong", {"tuvi": "can_bang", "battu": None}) == "tay_thap"
    assert cn.quan_he("can_bang", {"tuvi": "thuan", "battu": "can_chu_dong"}) == "xen"
    assert cn.quan_he(None, {"tuvi": "thuan"}) == "mot_phia"
    assert cn.quan_he("thuan", {"tuvi": None, "battu": None}) == "mot_phia"


def test_moi_quan_he_co_du_hai_ve_va_viec():
    k = ct._kb_bridge()["cau_noi_v2"]
    for truc in cn.TRUC:
        loi = k["truc"][truc]["loi"]
        assert set(loi) == {"cung_thuan", "cung_can_bang", "cung_can_chu_dong", "tay_cao", "tay_thap", "xen", "mot_phia"}
        for q, x in loi.items():
            for f in ("tieu_de", "diem_sang", "nen_de_y", "viec"):
                assert x[f].strip(), (truc, q, f)
    # Lời không lặp nguyên văn giữa các mục (quy tắc: lời không chung chung)
    tat_ca = [x[f] for t in k["truc"].values() for q, x in t["loi"].items() if q != "mot_phia" for f in ("diem_sang", "nen_de_y", "viec")]
    assert len(tat_ca) == len(set(tat_ca))


def test_phan_bo_muc_phia_tay_khong_lech():
    """Luật NGUONG: trên lá mẫu, mỗi mức phía Tây ≥ 10 % và ≤ 60 % ở mọi mảng."""
    random.seed(11)
    dem = collections.defaultdict(collections.Counter)
    for _ in range(120):
        d = dt.date(1955, 1, 1) + dt.timedelta(days=random.randrange(0, 365 * 50))
        n = _natal(d, f"{random.randrange(24):02d}:{random.randrange(60):02d}")
        for t in ("cong_viec", "tien_bac", "tinh_cam"):
            dem[t][cn.muc_tay(cn.dau_hieu_nha(n, t))] += 1
        dem["ban_nga"][cn.muc_tay(cn.dau_hieu_ban_nga(n))] += 1
        dem["nam_nay"][cn.muc_tay(cn.dau_hieu_nam(n, HN))] += 1
    for t, c in dem.items():
        for muc in ("thuan", "can_bang", "can_chu_dong"):
            assert 0.10 <= c[muc] / 120 <= 0.60, (t, dict(c))


def test_co_gio_doc_du_hai_phia():
    r = _lap(dt.date(1990, 5, 12), "08:30")
    assert r["thieu"] is None and [t["ma"] for t in r["truc"]] == list(cn.TRUC)
    for t in r["truc"]:
        assert t["dong"] and t["tay"] and t["quan_he"] != "mot_phia"
        assert all(d["muc"] in (None, "thuan", "can_bang", "can_chu_dong") for d in t["dong"])
        if t["quan_he"] == "xen":
            assert t["ghep"]


def test_khong_gio_chi_mot_phia():
    r = _lap(dt.date(1990, 5, 12), None)
    assert r["thieu"] == "gio" and r["loi_thieu"]
    q = {t["ma"]: t for t in r["truc"]}
    assert q["cong_viec"]["tay"] is None and q["cong_viec"]["quan_he"] == "mot_phia"
    assert q["nam_nay"]["tay"] is not None


def test_duoi_16_khong_doc():
    assert _lap(dt.date(2015, 3, 1), "08:00") is None


def test_ban_anh_khong_con_chu_viet():
    with ngon_ngu.dung("en"):
        r = _lap(dt.date(1988, 10, 24), "14:20", "nu")
    import json
    s = json.dumps(r, ensure_ascii=False)
    assert not _VIET.search(s), _VIET.findall(s)[:10]

# -*- coding: utf-8 -*-
"""ĐO-7 / việc 6 (Thần số) — câu nguyên văn Balliett 1908 + Sepharial 1911 trong `thanso_sach_co_dien.json`.

Khoá: (1) mọi câu là chuỗi con của kho nguồn (chữ máy nhận dạng, so sau khi gộp khoảng trắng); (2) `ap` đúng một trong
chung / duong_doi / su_menh, và câu «birth» chỉ gắn Đường đời; (3) bài đọc gắn ≤ 2 câu, đúng vị trí; (4) Sepharial chỉ ở khối
đa phái, không vào bài chính; (5) bản Anh không còn chữ Việt; (6) lời Việt không có cụm cấm sức khoẻ / vật phẩm."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from app.kb import nap

NGUON = Path(__file__).resolve().parents[1] / "fixtures" / "nguon"
KB = nap.doc("thanso_sach_co_dien.json")
_VIET = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)


def _chu(kho: str) -> str:
    d = json.loads((NGUON / kho).read_text(encoding="utf-8"))
    return re.sub(r"\s+", " ", " ".join(" ".join(c.get("doan") or []) for c in d["chuong"]))


def _gon(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


@pytest.mark.parametrize("ten", ["balliett", "sepharial"])
def test_cau_la_nguyen_van_kho_nguon(ten):
    goc = _chu(KB[ten]["kho"])
    ts = KB[ten]["theo_so"]
    ds = [c for v in ts.values() for c in (v if isinstance(v, list) else [v])]
    assert ds
    for c in ds:
        assert _gon(c["nguyen_van"]) in goc, c["nguyen_van"]


def test_ap_hop_le():
    for so, ds in KB["balliett"]["theo_so"].items():
        assert 1 <= len(ds)
        for c in ds:
            assert c["ap"] in ("chung", "duong_doi", "su_menh")
            if "birth" in c["nguyen_van"].lower():
                assert c["ap"] == "duong_doi"


def test_bai_doc_gan_dung_vi_tri():
    from app.luangiai import thanso as lt
    r = lt.luan_giai(["Nguyễn", "Minh", "Anh"], 24, 10, 1988)
    for vt in r["cac_vi_tri"]:
        sc = vt["sach_co_dien"]
        assert len(sc) <= 2
        for c in sc:
            assert "Balliett" in c["sach"] and "Sepharial" not in c["sach"]
    assert lt.sach_co_dien("duong_doi", 4) and all(
        any(x["nguyen_van"] == c["nguyen_van"] and x["ap"] in ("chung", "duong_doi") for x in KB["balliett"]["theo_so"]["4"])
        for c in lt.sach_co_dien("duong_doi", 4))
    assert not any(c["nguyen_van"].startswith("comes to work") for c in lt.sach_co_dien("su_menh", 4))
    assert lt.sach_co_dien("linh_hon", 33) == lt.sach_co_dien("linh_hon", 6)


def test_loi_viet_khong_cum_cam():
    cam = ("bệnh", "chữa", "đá quý", "vật phẩm", "mua", "tiền kiếp", "chắc chắn", "định mệnh")
    for ten in ("balliett", "sepharial"):
        for v in KB[ten]["theo_so"].values():
            for c in (v if isinstance(v, list) else [v]):
                assert not any(x in c["nghia"].lower() for x in cam), c["nghia"]


def test_ban_anh_khong_chu_viet():
    en = json.loads((Path(nap.__file__).parent / "data" / "en" / "thanso_sach_co_dien.json").read_text(encoding="utf-8"))
    for ten in ("balliett", "sepharial"):
        for v in en[ten]["theo_so"].values():
            for c in (v if isinstance(v, list) else [v]):
                assert not _VIET.search(c.get("nghia") or ""), c

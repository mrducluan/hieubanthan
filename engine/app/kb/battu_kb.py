# -*- coding: utf-8 -*-
"""Tầng KB — Bát tự (10 nhật chủ × 4 mùa, 10 thập thần, 4 trụ, ngũ hành, cách cục, giải thích,
mẫu). Nguồn: app/kb/data/battu_kb.json (nháp AI, `can_doi_chieu`). Không có → None.
"""
from __future__ import annotations

from pathlib import Path
from app import ngon_ngu
from app.kb import nap

_F = Path(__file__).parent / "data" / "battu_kb.json"
SOURCE_ID, SCHOOL_ID = "tu_binh_chan_thuyen", "tu_binh"


@nap.nho
def _d() -> dict:
    return nap.doc(_F.name)


def meta() -> dict:
    d = _d()
    return {"trang_thai": d["trang_thai"], "can_doi_chieu": d["can_doi_chieu"],
            "source_id": SOURCE_ID, "school_id": SCHOOL_ID}


def _lay(nhom: str, ma: str) -> dict | None:
    m = _d()[nhom].get(ma)
    if m is None:
        return None
    return {**(m if isinstance(m, dict) else {"noi_dung": m}), **meta()}


def nhat_chu(can: str) -> dict | None:
    return _lay("nhat_chu", can)


def co_tho(can: str) -> dict | None:
    """Bài «thể tượng» của thiên can trong Uyên Hải Tử Bình: {han (nguyên văn), y (tóm ý Việt)}."""
    return _lay("co_tho", can)


def thap_than(ten: str) -> dict | None:
    return _lay("thap_than", ten)


def ten_thap_than() -> list[str]:
    return list(_d()["thap_than"])


def tru(ten: str) -> str | None:
    return _d()["tru"].get(ten)


def ngu_hanh(hanh: str) -> dict | None:
    return _lay("ngu_hanh", hanh)


def cach_cuc(ten: str) -> str | None:
    return _d()["cach_cuc"].get(ten)


def cach_cuc_tbct(ma: str) -> dict | None:
    """KB-3b: nghĩa + hỷ/kỵ của cách theo Tử Bình Chân Thuyên, kèm nguồn."""
    k = _d()["cach_cuc_tbct"]
    c = k["cach"].get(ma)
    if not c:
        return None
    ra = {**c, "nguon": k["_nguon"], "nguyen_tac": k["nguyen_tac"], "trang_thai": k["trang_thai"],
          "can_doi_chieu": k["can_doi_chieu"]}
    if not ngon_ngu.la_viet() and ra.get("trich"):
        ra["trich"] = [{**t, "y": ""} if "y" in t else dict(t) for t in ra["trich"]]
    return ra


def giai_thich_tat_ca() -> dict:
    return _d()["giai_thich"]


def giai_thich(ma: str) -> dict | None:
    return _lay("giai_thich", ma)


def mau(ma: str) -> str | None:
    return _d()["mau"].get(ma)


def luu_y(ma: str) -> str | None:
    return _d()["luu_y"].get(ma)


# --------------------------------------------------------------------------- KB-3: điều hậu
_F_DH = Path(__file__).parent / "data" / "battu_dieu_hau.json"


@nap.nho
def _dh() -> dict:
    return nap.doc(_F_DH.name)


def dieu_hau(can: str, chi_thang: str) -> dict | None:
    d = _dh()
    ds = d["bang"].get(can, {}).get(chi_thang)
    if ds is None:
        return None
    return {"can": list(ds), "trich": (d.get("trich") or {}).get(can, {}).get(chi_thang),
            "y": (d.get("y") or {}).get(can, {}).get(chi_thang) if ngon_ngu.la_viet() else None,
            "nguon": d["_nguon"], "trang_thai": d["trang_thai"],
            "can_doi_chieu": d["can_doi_chieu"], "source_id": d["source_id"], "school_id": d["school_id"]}

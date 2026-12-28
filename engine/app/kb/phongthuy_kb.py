# -*- coding: utf-8 -*-
"""Tầng KB — Phong thuỷ (8 du niên, 8 quái, bố trí / loan đầu, âm trạch, giải thích, mẫu).
Nguồn: app/kb/data/phongthuy_kb.json (nháp AI, `can_doi_chieu`; mục dân gian gắn `nguon=dan_gian`).
"""
from __future__ import annotations

from pathlib import Path

from app import ngon_ngu
from app.kb import nap
from app.kb.loi import L

_F = Path(__file__).parent / "data" / "phongthuy_kb.json"
SOURCE_ID, SCHOOL_ID = "duong_trach_tam_yeu", "bat_trach"


@nap.nho
def _d() -> dict:
    d = nap.doc(_F.name)
    if not ngon_ngu.la_viet():
        # KT-PT1: câu sách (`sach`) mới có lời Việt (phiên âm + tóm ý) — chưa có bản dịch thì bản khác ngôn ngữ không mang.
        d = {**d, **{n: {k: {x: y for x, y in v.items() if x != "sach"} for k, v in d[n].items()}
                     for n in ("du_nien", "bo_tri") if n in d}}
    return d


def meta() -> dict:
    d = _d()
    return {"trang_thai": d["trang_thai"], "can_doi_chieu": d["can_doi_chieu"],
            "source_id": SOURCE_ID, "school_id": SCHOOL_ID}


def _lay(nhom: str, ma: str) -> dict | None:
    m = _d()[nhom].get(ma)
    return {**m, **meta()} if m else None


def ten_sach(ma: str) -> str:
    """Tên hiển thị của sách có kho nguồn (KT-PT1)."""
    return _d().get("source_ten", {}).get(ma, ma)


def du_nien(ten: str) -> dict | None:
    return _lay("du_nien", ten)


def quai(ten: str) -> dict | None:
    return _lay("quai", ten)


def bo_tri_tat_ca() -> dict:
    return _d()["bo_tri"]


def bo_tri(ma: str) -> dict | None:
    m = _lay("bo_tri", ma)
    if m and m["nguon"] == "dan_gian":
        m["source_id"], m["school_id"] = "dan_gian", "dan_gian"
    return m


def quy_tac_thuc_hanh() -> dict:
    """Q6: bảy luật thực hành (từ Drive, viết lại thành KB) — {mã: {tieu_de, ap_dung, noi_dung, trong_engine?}}."""
    return _d().get("quy_tac_thuc_hanh") or {}


def mau_an_toan(thu: str) -> str:
    """Câu mở đầu cho lưu ý an toàn của cặp sao (lửa điện / nước / vật nhọn…), không doạ."""
    return (_d().get("mau_an_toan") or "Sách xưa gắn cặp sao này với {thu} — lời nhắc chăm nhà, không phải dự báo.").format(thu=thu)


def am_trach_tat_ca() -> dict:
    return _d()["am_trach"]


def am_trach(ma: str) -> dict | None:
    m = _lay("am_trach", ma)
    if m:
        m["source_id"], m["school_id"] = "tang_thu", "loan_dau"
    return m


def giai_thich_tat_ca() -> dict:
    return _d()["giai_thich"]


def giai_thich(ma: str) -> dict | None:
    return _lay("giai_thich", ma)


def mau(ma: str) -> str | None:
    return _d()["mau"].get(ma)


def luu_y(ma: str) -> str | None:
    return _d()["luu_y"].get(ma)


# --------------------------------------------------------------------------- PT-HK: Huyền Không
_F_HK = Path(__file__).parent / "data" / "phongthuy_huyen_khong.json"


@nap.nho
def huyen_khong() -> dict:
    return nap.doc(_F_HK.name)


def bo_cuc() -> dict:
    """PT-V0 — vị trí phòng / hướng vật dụng theo du niên + câu tự soi + lưu ý cho luận từ bố cục nhà."""
    return _d()["bo_cuc"]


def sach_xua(mang: str, so: int = 1, viet: bool = True) -> list[str]:
    """PT-NG5: ≤ `so` câu cổ thư (nguyên văn đã đối chiếu kho nguồn) của một mảng, dựng thành dòng cho "Vì sao nói vậy"."""
    d = _d()
    ten = d.get("co_thu_sach") or {}
    ra = []
    for m in (d.get("co_thu") or {}).values():
        if m.get("mang") == mang and len(ra) < so:
            if viet:
                ra.append(f"Sách xưa — {ten.get(m['sach'], m['sach'])}: «{m['nguyen_van']}» ({m['phien_am']}) {m['nghia']}")
            else:                                          # bản dịch: cùng số dòng, chỉ nguyên văn (chưa có lời dịch được duyệt)
                ra.append(L("pt.sach_goc", "Sách xưa: «{x}»", x=m["nguyen_van"]))
    return ra

# -*- coding: utf-8 -*-
"""BA-9 — câu hỏi gọi đúng tên một chỉ số ("số cân bằng của tôi là gì?", "ngày sinh tôi thiếu số 4") được trả lời đúng điều hỏi: con số của người hỏi,
nó nói về điều gì, nét sáng, mặt tối, việc nên thử. Chỉ ĐỌC bài luận đã dựng (`luangiai.thanso.luan_giai`), không tính lại, không lời mới."""
from __future__ import annotations

import functools

from app.kb import dinh_dang, thanso_v2 as kb2
from app.kb.loi import L
from app.luangiai import thanso

CHINH = ("duong_doi", "linh_hon", "su_menh", "nhan_cach")
TEN_CHU = ("dam_me_an", "can_bang", "tu_duy", "tiem_thuc", "cau_noi")
MO_RONG = {"ngay_sinh": "so_ngay_sinh", "thai_do": "so_thai_do", "truong_thanh": "so_truong_thanh"}


def _cua_toi(ten: str, so: object, doc: str) -> str:
    return L("tsq.so.cua_toi", "{ten} của bạn là {so}. {doc}", ten=ten, so=so, doc=doc)


def _noi(*ds: str) -> str:
    """Nối các câu theo lối của ngôn ngữ (chữ Hán không có dấu cách)."""
    return functools.reduce(lambda a, b: L("tsq.so.noi", "{a} {b}", a=a, b=b), [d for d in ds if d])


def _than(n: dict) -> str:
    x, toi, goi = n.get("xu_huong") or n.get("y_nghia") or "", n.get("mat_toi"), n.get("goi_y")
    ds = [x, L("tsq.so.mat_toi", "Mặt tối cần để ý: {x}", x=toi) if toi else "", L("tsq.so.goi_y", "Gợi ý: {x}", x=goi) if goi else ""]
    return _noi(*ds)


def _o_so(bc: dict, so: int) -> list[str]:
    """Hỏi về MỘT con số vắng: nó vắng trong ngày sinh, trong tên, cả hai hay không vắng."""
    bd = bc["mo_rong"]["bieu_do"]
    ra = []
    if so in bd["so_thieu"] and (n := kb2.nghia_o_so(so)):
        ra.append(L("tsq.d.o_so", "Ô số {so} ({y_nghia_o}) — ngày sinh {lan}: {mo_ta}", so=so, y_nghia_o=n["y_nghia"].rstrip(".。"),
                    lan=L("tsq.d.o_khong", "không có"), mo_ta=n["thieu"]))
    ra += [b["nghia"] for b in bc["mo_rong"].get("bai_hoc_nghiep") or [] if b["so"] == so and b.get("nghia")]
    return ra or [L("tsq.so.khong_vang", "Con số {so} có mặt cả trong ngày sinh lẫn trong tên bạn đã nhập, nên ở đây nó không phải số vắng.", so=so)]


def doan(nhan: str, so: int | None, nguoi: dict) -> list[str] | None:
    """Các đoạn trả lời thẳng; None = chỉ số này không trả lời riêng được (đi tiếp đường cũ)."""
    if nhan not in (*CHINH, *TEN_CHU, *MO_RONG) and not (nhan in ("bai_hoc", "bieu_do") and so in range(1, 10)):
        return None
    bc = thanso.luan_giai(nguoi["ho_ten"] if isinstance(nguoi["ho_ten"], list) else [nguoi["ho_ten"]], nguoi["ngay"], nguoi["thang"],
                          nguoi["nam"], nguoi.get("quy_uoc") or "tong_het")
    if nhan in ("bai_hoc", "bieu_do"):
        return _o_so(bc, so)
    if nhan in CHINH:
        v = next((x for x in bc["cac_vi_tri"] if x["vi_tri"] == nhan), None)
        if not v or not v.get("nghia"):
            return None
        kc = (v.get("kiem_chung") or {}).get("ket_qua") or {}
        n = kb2.nghia_linh_vuc(v["gia_tri"], "ban_than") or {}
        return [_cua_toi(v["ten"], v["gia_tri"], L("tsq.so.noi_ve", "Con số này nói về {x}.", x=v["khung"].rstrip(".。"))), _than(n),
                *([L("tsq.so.huong", "Hướng lớn lên: {x}", x=kc["huong_lon"])] if kc.get("huong_lon") else [])]
    if nhan in MO_RONG:
        x = bc["mo_rong"].get(MO_RONG[nhan]) or {}
        return [x["nghia"]] if x.get("nghia") else None
    x = bc["chi_so_ten"].get(nhan)
    if nhan == "cau_noi":
        return [_noi(L("tsq.so.cau_noi", "{ten} giữa {giua} là {so}.", ten=c["ten"], giua=c["giua"], so=c["so"]), _than(c["nghia"]))
                for c in x or []] or None
    if not x or x.get("so") in (None, []):
        return None
    if nhan == "dam_me_an":
        return [_cua_toi(x["ten"], dinh_dang.ke(str(s) for s in x["so"]), x["doc"]),
                *(_than(n) if len(x["nghia"]) == 1 else L("tsq.so.moi_so", "Số {so}: {x}", so=n["so"], x=_than(n)) for n in x["nghia"])]
    return [_cua_toi(x["ten"], x["so"], x["doc"]), _than(x["nghia"])]

# -*- coding: utf-8 -*-
"""ZH-1 — route của BẢN THỬ một ngôn ngữ: `/v1/ban-gon/{ma}/…` (kho lời riêng, không đụng các route chung).

Ngôn ngữ thử nằm trong đường dẫn, không dùng header `x-ngon-ngu`: sổ `ngon_ngu.json` vẫn để `mo: false`, mọi route khác vẫn không phục vụ
ngôn ngữ ấy. Đầu vào chỉ ngày giờ sinh, giới tính, nơi sinh — engine không lưu.
"""
from __future__ import annotations

import datetime as dt
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app import battu_api, config, ngon_ngu, tuvi_api
from app.kb import ban_gon as kho
from app.luangiai import ban_gon, ban_gon_la_so
from app.tuvi_api import TuanTrietInput, _DauVao

router = APIRouter(prefix="/v1/ban-gon", tags=["ban-gon"])


class SinhVao(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: dt.date
    gio_sinh: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    gioi_tinh: Literal["nam", "nu"]
    noi_sinh: str = Field(min_length=2, max_length=40)
    # Chỉ có tác dụng ở bản khai `gio_dia_phuong` (tiếng Hàn): chỉnh giờ theo kinh độ nơi sinh hay giữ giờ đồng hồ.
    gio: Literal["noi_sinh", "dong_ho"] = "noi_sinh"


def _ma(ma: str) -> str:
    if ma not in kho.cac_ma():
        raise HTTPException(404, detail="Not Found")
    return ma


def _vao(ma: str, x: SinhVao) -> TuanTrietInput:
    c = kho.doc(ma, "chung")
    if not dt.date(1920, 1, 1) <= x.ngay_sinh <= config.hom_nay_vn() or x.noi_sinh not in {n["ma"] for n in c["noi_sinh"]}:
        raise HTTPException(422, detail=c["loi"]["ngay" if x.noi_sinh in {n["ma"] for n in c["noi_sinh"]} else "chung"])
    return TuanTrietInput(birth_date=x.ngay_sinh, birth_time=x.gio_sinh, gender=x.gioi_tinh, noi_sinh="nuoc_ngoai", mui_gio=x.noi_sinh,
                          lich="trung", hoa_linh="trung")


@router.get("/{ma}")
def api_muc_luc(ma: str) -> dict:
    """Mục lục bốn cụm + danh sách nơi sinh của hai công cụ."""
    _ma(ma)
    return {"cum": {k: [{"slug": v["slug"], "ten": v["ten"], "h1": v["h1"], "net": v["tom"].get("net") or v["tom"].get("noi")}
                        for v in kho.muc(ma, k).values()] for k in kho.cum(ma)},
            "noi_sinh": kho.doc(ma, "chung")["noi_sinh"]}


@router.get("/{ma}/trang/{cum}/{slug}")
def api_trang(ma: str, cum: str, slug: str) -> dict:
    _ma(ma)
    ds = list(kho.muc(ma, cum).items()) if cum in kho.cum(ma) else []
    i = next((i for i, (_, v) in enumerate(ds) if v["slug"] == slug), None)
    if i is None:
        raise HTTPException(404, detail="Not Found")
    vi, v = ds[i]
    ra = {k: v.get(k) for k in ("slug", "ten", "tieu_de", "h1", "mo_ta", "tra_loi", "muc", "hoi_dap")}
    ra["tom"] = {k: v["tom"][k] for k in ("net", "noi", "manh", "luu_y", "viec") if v["tom"].get(k)}
    ra["sach"] = {k: v["sach"][k] for k in ("han", "ten_sach", "y")} if v.get("sach") else None
    # Bảng của trang: sao × 12 cung, hoặc cung × 14 sao — cùng lời với công cụ (một nguồn).
    if cum in ("sao", "cung"):
        SC, kia = kho.doc(ma, "sao_cung"), "cung" if cum == "sao" else "sao"
        ra["bang"] = [{"ten": o["ten"], "slug": o["slug"], **SC[f"{vi}|{k}" if cum == "sao" else f"{k}|{vi}"]} for k, o in kho.muc(ma, kia).items()]
    # Trang sao nào cũng có dòng 疾厄 trong bảng, trang cung Tật Ách nói thẳng về sức khoẻ → luôn kèm câu không thay bác sĩ (SK-1).
    ra["nhac"] = kho.doc(ma, "chung")["tuvi"]["suc_khoe"] if cum == "sao" or cum == "cung" and vi == "Tật Ách" else None
    ra["ke"] = [{"slug": ds[j % len(ds)][1]["slug"], "ten": ds[j % len(ds)][1]["ten"]} for j in (i - 1, i + 1)]
    return ra


@router.post("/{ma}/bat-tu")
def api_bat_tu(ma: str, inp: SinhVao) -> dict:
    vao = _vao(_ma(ma), inp)
    with ngon_ngu.dung(ngon_ngu.MAC_DINH):   # tên Việt = mã; lời lấy ở kho bản gọn
        sinh, _ = battu_api._sinh(vao)
        return ban_gon.bat_tu(ma, sinh, _DauVao(vao), inp.ngay_sinh, chinh_gio=inp.gio == "noi_sinh")


def _nam(ma: str, nam: int, inp: SinhVao) -> None:
    if not ban_gon_la_so.nam_hop_le(nam, inp.ngay_sinh):
        raise HTTPException(422, detail=kho.doc(ma, "chung")["loi"]["chung"])


@router.post("/{ma}/bat-tu/nam/{nam}")
def api_bat_tu_nam(ma: str, nam: int, inp: SinhVao) -> dict:
    """Lưu niên + 12 lưu nguyệt của một năm (bấm một đại vận trên dải)."""
    vao = _vao(_ma(ma), inp)
    _nam(ma, nam, inp)
    with ngon_ngu.dung(ngon_ngu.MAC_DINH):
        sinh, _ = battu_api._sinh(vao)
        return ban_gon_la_so.luu_nien(ma, ban_gon.tinh_bat_tu(ma, sinh, _DauVao(vao), inp.gio == "noi_sinh")[0], nam)


@router.post("/{ma}/tu-vi/nam/{nam}")
def api_tu_vi_nam(ma: str, nam: int, inp: SinhVao) -> dict:
    """Lớp đại hạn + lưu niên của một năm vẽ đè lên bàn 12 cung."""
    if "sao" not in kho.cum(_ma(ma)):
        raise HTTPException(404, detail="Not Found")
    vao = _vao(ma, inp)
    _nam(ma, nam, inp)
    with ngon_ngu.dung(ngon_ngu.MAC_DINH):
        return ban_gon_la_so.van_han(ma, tuvi_api.api_van_han(tuvi_api.VanHanInput(la_so=vao, nam_xem=nam)))


@router.post("/{ma}/tu-vi")
def api_tu_vi(ma: str, inp: SinhVao) -> dict:
    if "sao" not in kho.cum(_ma(ma)):
        raise HTTPException(404, detail="Not Found")
    vao = _vao(ma, inp)
    with ngon_ngu.dung(ngon_ngu.MAC_DINH):
        return ban_gon.tu_vi(ma, tuvi_api.api_an_sao(vao), _DauVao(vao), inp.ngay_sinh)

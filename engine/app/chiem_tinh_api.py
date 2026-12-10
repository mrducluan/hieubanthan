# -*- coding: utf-8 -*-
"""Chặng 4.2 — Route Chiêm tinh phương Tây & Cầu nối Đông–Tây (`/v1/chiem-tinh/*`)."""
from __future__ import annotations

import datetime as dt
import re
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field

from app import config, gioi_han, ngon_ngu
from app.calc import chiem_tinh_natal as ctn, chiem_tinh_transit as ctt
from app.calc.chiem_tinh_natal import LoiNoiSinh
from app.config import ENGINE_VERSION
from app.luangiai import chiem_tinh as ct

router = APIRouter(prefix="/v1/chiem-tinh", tags=["chiem-tinh"])

# Lời 422 khi nơi sinh không tra được — theo ngôn ngữ lượt gọi (không lặng lẽ đổi về Hà Nội).
_LOI_NOI_SINH = {
    "khong_ro_noi_sinh": (
        "Chưa tìm thấy nơi sinh này. Hãy chọn tỉnh/thành hoặc thành phố trong danh sách gợi ý.",
        "We could not find this birthplace. Please pick a city from the suggestions.",
    ),
    "mui_gio_can_toa_do": (
        "Chỉ có múi giờ thì chưa đủ để lập bản đồ sao: hãy chọn thành phố nơi sinh để có toạ độ.",
        "A time zone alone is not enough for a birth chart: please pick the birth city so we have coordinates.",
    ),
    "thieu_toa_do": (
        "Cần nhập đủ cả vĩ độ và kinh độ.",
        "Please give both latitude and longitude.",
    ),
}


def _loi_noi_sinh(e: LoiNoiSinh) -> HTTPException:
    vi, en = _LOI_NOI_SINH.get(e.ma, _LOI_NOI_SINH["khong_ro_noi_sinh"])
    return HTTPException(422, detail=vi if ngon_ngu.la_viet() else en)


def _loi_nn(vi: str, en: str) -> HTTPException:
    return HTTPException(422, detail=vi if ngon_ngu.la_viet() else en)


class BanDoSaoIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: dt.date
    gio_sinh: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    gioi_tinh: Literal["nam", "nu"] = "nam"
    noi_sinh: str | None = Field(default=None, max_length=60)
    vung_vn: Literal["north", "south"] = "north"
    vi_do: float | None = Field(default=None, ge=-89.9, le=89.9)
    kinh_do: float | None = Field(default=None, ge=-180.0, le=180.0)
    utc_lech: float | None = Field(default=None, ge=-12.0, le=14.0)
    he_nha: Literal["whole_sign", "placidus"] = "whole_sign"
    ngay_xem: dt.date | None = None
    kem_cau_noi_dong_tay: bool = True


class NguoiSynastryIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: dt.date
    gio_sinh: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    noi_sinh: str | None = Field(default=None, max_length=60)
    vung_vn: Literal["north", "south"] = "north"


class HopDoiSaoIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    nguoi_a: NguoiSynastryIn
    nguoi_b: NguoiSynastryIn
    dong_y_tu_nguyen: bool = Field(default=False, description="Bắt buộc true: người liên quan đã tự nguyện đồng ý")
    ngay_xem: dt.date | None = None


@router.post("/ban-do")
def api_ban_do_chiem_tinh(inp: BanDoSaoIn) -> dict:
    if not (1926 <= inp.ngay_sinh.year <= 2049):
        raise _loi_nn("Năm sinh cần nằm trong phạm vi 1926–2049.", "Birth year must be within 1926–2049.")
    if inp.ngay_xem and not (1926 <= inp.ngay_xem.year <= 2049):
        raise _loi_nn("Năm xem cần nằm trong phạm vi 1926–2049.", "Target year must be within 1926–2049.")
    try:
        kq = ct.doc_ban_do_chiem_tinh(
            ngay_sinh=inp.ngay_sinh,
            gio_sinh=inp.gio_sinh,
            gioi_tinh=inp.gioi_tinh,
            noi_sinh=inp.noi_sinh,
            vung_vn=inp.vung_vn,
            vi_do=inp.vi_do,
            kinh_do=inp.kinh_do,
            utc_lech=inp.utc_lech,
            he_nha=inp.he_nha,
            ngay_xem=inp.ngay_xem,
            kem_cau_noi_dong_tay=inp.kem_cau_noi_dong_tay,
        )
    except LoiNoiSinh as e:
        raise _loi_noi_sinh(e) from e
    except ValueError as e:
        raise HTTPException(422, detail=str(e)) from e
    return {"engine_version": ENGINE_VERSION, **kq}


@router.post("/hop-doi")
def api_hop_doi_chiem_tinh(inp: HopDoiSaoIn) -> dict:
    if not inp.dong_y_tu_nguyen:
        raise _loi_nn(
            "Cần xác nhận người liên quan đã tự nguyện đồng ý chia sẻ ngày sinh.",
            "Please confirm that the other person voluntarily consented to sharing their birth date.",
        )
    for ng in (inp.nguoi_a, inp.nguoi_b):
        if not (1926 <= ng.ngay_sinh.year <= 2049):
            raise _loi_nn("Năm sinh cần nằm trong phạm vi 1926–2049.", "Birth year must be within 1926–2049.")
    if inp.ngay_xem and not (1926 <= inp.ngay_xem.year <= 2049):
        raise _loi_nn("Năm xem cần nằm trong phạm vi 1926–2049.", "Target year must be within 1926–2049.")
    try:
        kq = ct.doc_hop_doi_synastry(
            nguoi_a=inp.nguoi_a.model_dump(),
            nguoi_b=inp.nguoi_b.model_dump(),
            ngay_xem=inp.ngay_xem,
        )
    except LoiNoiSinh as e:
        raise _loi_noi_sinh(e) from e
    except ValueError as e:
        raise HTTPException(422, detail=str(e)) from e
    return {"engine_version": ENGINE_VERSION, **kq}


_KHOA_TRANSIT_RE = re.compile(
    r"^[a-z_]{3,16}:(tong_quan|nha:([1-9]|1[0-2])|(trung_hop|luc_hop|vuong_goc|tam_hop|doi_xung):[a-z_]{2,16})$"
)


class TransitDocSauIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    khoa: str = Field(..., min_length=6, max_length=64)


def _tra_transit_doc_sau(khoa: str, request: Request) -> dict:
    if not gioi_han.xin_transit_doc_sau(request.headers.get("x-nguoi-goi")):
        raise HTTPException(
            429,
            detail="Bạn đang mở quá nhiều mục đọc sâu liên tiếp. Vui lòng đợi khoảng 1 phút rồi thử lại."
            if ngon_ngu.la_viet()
            else "You are opening too many deep readings in a row. Please wait about a minute and try again.",
            headers={"Retry-After": "60"},
        )
    if not _KHOA_TRANSIT_RE.match(khoa):
        raise _loi_nn("Mã khóa transit không hợp lệ.", "Invalid transit lookup key.")
    kq = ct.doc_transit_chi_tiet(khoa)
    if kq is None:
        raise HTTPException(
            404,
            detail="Mục đọc sâu này chưa được nạp trong bản hiện tại."
            if ngon_ngu.la_viet()
            else "Deep reading for this transit is not yet available.",
        )
    return {"engine_version": ENGINE_VERSION, **kq}


@router.get("/transit-doc-sau")
def api_transit_doc_sau_get(request: Request, khoa: str = Query(..., min_length=6, max_length=64)) -> dict:
    """Trả bài đọc sâu 2 tầng (Supabase private DB -> fallback Tầng 1 JSON) cho 1 khóa Transit."""
    return _tra_transit_doc_sau(khoa, request)


@router.post("/transit-doc-sau")
def api_transit_doc_sau_post(request: Request, inp: TransitDocSauIn) -> dict:
    """Trả bài đọc sâu 2 tầng qua POST (khớp helper `goiEngine` của Web proxy)."""
    return _tra_transit_doc_sau(inp.khoa, request)


class TransitLichIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: dt.date
    gio_sinh: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    noi_sinh: str | None = Field(default=None, max_length=60)
    vung_vn: Literal["north", "south"] = "north"
    vi_do: float | None = Field(default=None, ge=-89.9, le=89.9)
    kinh_do: float | None = Field(default=None, ge=-180.0, le=180.0)
    utc_lech: float | None = Field(default=None, ge=-12.0, le=14.0)
    he_nha: Literal["whole_sign", "placidus"] = "whole_sign"
    ngay_xem: dt.date | None = None
    khoa: str = Field(..., min_length=6, max_length=64)


@router.post("/transit-lich")
def api_transit_lich(inp: TransitLichIn) -> dict:
    """Tính dòng thời gian chi tiết (từ ngày → các lần đạt đỉnh / 3-pass nghịch hành → đến ngày) cho 1 góc Transit.
    Gọi lazy khi người dùng mở chi tiết góc transit để không làm chậm `/ban-do`."""
    if not (1926 <= inp.ngay_sinh.year <= 2049):
        raise _loi_nn("Năm sinh cần nằm trong phạm vi 1926–2049.", "Birth year must be within 1926–2049.")
    if inp.ngay_xem and not (1926 <= inp.ngay_xem.year <= 2049):
        raise _loi_nn("Năm xem cần nằm trong phạm vi 1926–2049.", "Target year must be within 1926–2049.")
    parts = inp.khoa.split(":")
    if len(parts) != 3 or parts[1] == "nha":
        raise _loi_nn(
            "Chỉ hỗ trợ tính dòng thời gian cho góc chiếu (dạng hanh_tinh:loai_goc:diem_natal).",
            "Timeline lookup is only available for aspect keys (planet:aspect:natal_point).",
        )
    ma_tr, loai_goc, ma_na = parts
    try:
        natal = ctn.lap_ban_do_natal(
            ngay_sinh=inp.ngay_sinh,
            gio_sinh=inp.gio_sinh,
            noi_sinh=inp.noi_sinh,
            vung_vn=inp.vung_vn,
            vi_do=inp.vi_do,
            kinh_do=inp.kinh_do,
            utc_lech=inp.utc_lech,
            he_nha=inp.he_nha,
        )
        hn = inp.ngay_xem or config.hom_nay_vn()
        lich = ctt.tinh_dong_thoi_gian_transit(natal, ma_tr, loai_goc, ma_na, hn)
    except LoiNoiSinh as e:
        raise _loi_noi_sinh(e) from e
    except ValueError as e:
        raise HTTPException(422, detail=str(e)) from e
    return {"engine_version": ENGINE_VERSION, **lich}

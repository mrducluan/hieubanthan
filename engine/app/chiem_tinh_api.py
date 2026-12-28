# -*- coding: utf-8 -*-
"""Chặng 4.2 — Route Chiêm tinh phương Tây & Cầu nối Đông–Tây (`/v1/chiem-tinh/*`)."""
from __future__ import annotations

import datetime as dt
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app import ngon_ngu
from app.calc.chiem_tinh_natal import LoiNoiSinh
from app.config import ENGINE_VERSION
from app.kb.loi import cau
from app.luangiai import chiem_tinh as ct, chiem_tinh_du_bao as ctdb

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
    return HTTPException(422, detail=vi if ngon_ngu.la_viet() else cau(en))


def _loi_nn(vi: str, en: str) -> HTTPException:
    return HTTPException(422, detail=vi if ngon_ngu.la_viet() else cau(en))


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


@router.post("/du-bao")
def api_du_bao_chiem_tinh(inp: BanDoSaoIn) -> dict:
    """CT-DB — Báo cáo chiêm tinh: chủ đề đời sống, 12 tháng tới, năm hạn, Điểm Phúc (cùng đầu vào bản đồ sao)."""
    if not (1926 <= inp.ngay_sinh.year <= 2049):
        raise _loi_nn("Năm sinh cần nằm trong phạm vi 1926–2049.", "Birth year must be within 1926–2049.")
    if inp.ngay_xem and not (1926 <= inp.ngay_xem.year <= 2049):
        raise _loi_nn("Năm xem cần nằm trong phạm vi 1926–2049.", "Target year must be within 1926–2049.")
    try:
        kq = ctdb.doc_du_bao(
            ngay_sinh=inp.ngay_sinh, gio_sinh=inp.gio_sinh, noi_sinh=inp.noi_sinh, vung_vn=inp.vung_vn,
            vi_do=inp.vi_do, kinh_do=inp.kinh_do, utc_lech=inp.utc_lech, he_nha=inp.he_nha, ngay_xem=inp.ngay_xem,
        )
    except LoiNoiSinh as e:
        raise _loi_noi_sinh(e) from e
    except ValueError as e:
        raise HTTPException(422, detail=str(e)) from e
    return {"engine_version": ENGINE_VERSION, **kq}


@router.post("/cau-noi")
def api_cau_noi_chiem_tinh(inp: BanDoSaoIn) -> dict:
    """CN-2 — Cầu nối Đông – Tây theo năm mảng đời: mức Tử vi · Bát tự (đã chấm) cạnh dấu hiệu bản đồ sao.
    Route riêng để bản đồ sao không phải chờ an sao Tử vi; web gọi khi mở thẻ Cầu nối. Không lưu gì."""
    from app import config  # noqa: PLC0415
    from app.calc import chiem_tinh_natal as ctn  # noqa: PLC0415
    from app.luangiai import chiem_tinh_cau_noi as cn  # noqa: PLC0415

    if not (1926 <= inp.ngay_sinh.year <= 2049):
        raise _loi_nn("Năm sinh cần nằm trong phạm vi 1926–2049.", "Birth year must be within 1926–2049.")
    if inp.ngay_xem and not (1926 <= inp.ngay_xem.year <= 2049):
        raise _loi_nn("Năm xem cần nằm trong phạm vi 1926–2049.", "Target year must be within 1926–2049.")
    hn = inp.ngay_xem or config.hom_nay_vn()
    try:
        natal = ctn.lap_ban_do_natal(
            ngay_sinh=inp.ngay_sinh, gio_sinh=inp.gio_sinh, noi_sinh=inp.noi_sinh, vung_vn=inp.vung_vn,
            vi_do=inp.vi_do, kinh_do=inp.kinh_do, utc_lech=inp.utc_lech, he_nha=inp.he_nha,
        )
        kq = cn.lap(ngay_sinh=inp.ngay_sinh, gio_sinh=inp.gio_sinh, gioi_tinh=inp.gioi_tinh, noi_sinh=inp.noi_sinh,
                    vung_vn=inp.vung_vn, natal=natal, ngay_xem=hn, kb_br=ct._kb_bridge(), kb_ht=ct._kb_ht())
    except LoiNoiSinh as e:
        raise _loi_noi_sinh(e) from e
    except ValueError as e:
        raise HTTPException(422, detail=str(e)) from e
    if kq is None:
        return {"engine_version": ENGINE_VERSION, "chuyen_huong_tuoi": True}
    return {"engine_version": ENGINE_VERSION, **kq}

# -*- coding: utf-8 -*-
"""POST /v1/co-van — Cố vấn liên mảng Tam Tài: ba cách xem đọc riêng (không gộp mức), miễn phí, không lưu."""
from __future__ import annotations

import datetime as dt
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from app.calc import tuvi_an_sao
from app.config import ENGINE_VERSION
from app.luangiai import co_van_tam_tai as cv
from app.luangiai import su_vu_tuc_thoi as sv
from app.kb.loi import L
from app import config, loi_http
from app.config import Region
from app.narrative import phan_loai_en
from app.tuvi_api import TuanTrietInput, _DauVao, _loi_an_sao

router = APIRouter(tags=["co-van"])


class NhaCoVanIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    do_huong: float = Field(..., ge=0.0, lt=360.0)
    nam_xay: int | None = Field(default=None, ge=1864, le=2043)
    vai: Literal["mat_bang", "nha_o"] = Field(
        default="nha_o", description="Hướng này là của CỬA HÀNG / mặt bằng kinh doanh hay của NHÀ Ở (câu hỏi kinh doanh không dùng hướng nhà ở)")


class MatBangCoVanIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    do_huong: float = Field(..., ge=0.0, lt=360.0)
    nam_xay: int | None = Field(default=None, ge=1864, le=2043)


class DoiTacCoVanIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: dt.date
    gioi_tinh: Literal["nam", "nu"] = "nam"
    vai_tro: Literal["nguoi_thuong", "gop_von", "cong_su"] = "cong_su"
    dong_y_tu_nguyen: bool = Field(default=False, description="Bắt buộc true: người liên quan đã đồng ý cho dùng ngày sinh")


class CoVanIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cau_hoi: str = Field(..., min_length=3, max_length=500)
    ngay_sinh: dt.date
    gioi_tinh: Literal["nam", "nu"] = "nam"
    gio_sinh: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    do_tin_gio: Literal["exact", "approx", "unknown"] = "unknown"
    # Mã tỉnh (GET /v1/dia-ly/tinh) hoặc "nuoc_ngoai" + `mui_gio` (mã thành phố) — cùng nghĩa với lá số Tử vi. Chỉ dùng khi có giờ
    # sinh: engine đổi giờ đồng hồ về giờ lập lá (miền Nam 1947–1955 UTC+8, giờ mùa hè nước ngoài) và chọn lịch âm (miền Nam
    # 1960–1975 UTC+8) bằng ĐÚNG đường của /v1/tuvi/an-sao — trước bản sửa này nơi sinh bị nhận rồi bỏ qua.
    noi_sinh: str | None = Field(default=None, max_length=40)
    vung: Region | None = None
    mui_gio: str | None = Field(default=None, min_length=2, max_length=64)
    nha: NhaCoVanIn | None = None
    mat_bang: MatBangCoVanIn | None = Field(default=None, description="Hướng mặt tiền CỬA HÀNG (hồ sơ cửa hàng / đo riêng) — câu hỏi kinh doanh dùng cái này")
    doi_tac: DoiTacCoVanIn | None = None
    che_do: Literal["doi_song", "kinh_doanh"] = "doi_song"
    ngay_xem: dt.date | None = None


@router.post("/v1/co-van")
def api_co_van(inp: CoVanIn, request: Request) -> dict:
    if not (1930 <= inp.ngay_sinh.year <= 2025):
        raise loi_http.loi(422, "nam_sinh_1930_2025", "Năm sinh cần nằm trong khoảng 1930–2025.")
    if inp.doi_tac:
        if not inp.doi_tac.dong_y_tu_nguyen:
            raise loi_http.loi(422, "dong_y_nguoi_lien_quan", "Cần xác nhận người liên quan đã đồng ý cho dùng ngày sinh.")
        if not (1930 <= inp.doi_tac.ngay_sinh.year <= 2025):
            raise loi_http.loi(422, "nam_sinh_nguoi_lien_quan", "Năm sinh người liên quan cần nằm trong khoảng 1930–2025.")
        hn = inp.ngay_xem or config.hom_nay_vn()
        ns = inp.doi_tac.ngay_sinh
        if hn.year - ns.year - ((hn.month, hn.day) < (ns.month, ns.day)) < config.TUOI_NGUOI_LON:
            raise loi_http.loi(422, "nguoi_lien_quan_du_16", "Người liên quan cần đủ 16 tuổi.")
    co_gio = bool(inp.gio_sinh and inp.do_tin_gio != "unknown")
    ngay_sinh = inp.ngay_sinh
    gio_sinh = inp.gio_sinh if co_gio else None
    tz_lich = config.CALENDAR_MERIDIAN_TZ
    utc_lich = config.CALENDAR_MERIDIAN_TZ
    canh_bao: list[dict] = []
    if inp.noi_sinh is not None or inp.vung is not None or inp.mui_gio is not None:
        dv = _DauVao(TuanTrietInput(
            birth_date=inp.ngay_sinh,
            birth_time=inp.gio_sinh if co_gio and inp.gio_sinh else "12:00",
            gender=inp.gioi_tinh,
            noi_sinh=inp.noi_sinh,
            vung=inp.vung,
            mui_gio=inp.mui_gio,
        ))
        tz_lich, utc_lich = dv.tz_lich, dv.utc_lich
        if co_gio:
            lap_dt = dv.tb.calendar_dt
            ngay_sinh, gio_sinh = lap_dt.date(), lap_dt.strftime("%H:%M")
        if dv.nuoc_ngoai and dv.utc_noi_sinh is None:
            canh_bao.append({"loai": "mui_gio_nuoc_ngoai", "chi_tiet": L("co.mui_gio_nuoc_ngoai", (
                "Chưa khai múi giờ nơi sinh: Bát tự đang so mốc giao tiết theo giờ Việt Nam. Người sinh sát ngày giao tiết "
                "(đầu tháng dương lịch) có thể lệch trụ tháng, trụ năm — khai múi giờ nơi sinh trong hồ sơ để tính đúng."))})
    try:
        with phan_loai_en.ap_dung(inp.cau_hoi.strip(), "co_van", request.headers.get("x-phan-loai-ai") == "1"):
            kq = cv.lap(
                cau_hoi=inp.cau_hoi,
                ngay_sinh=ngay_sinh,
                gioi_tinh=inp.gioi_tinh,
                gio_sinh=gio_sinh,
                do_tin_gio=inp.do_tin_gio if co_gio else "unknown",
                noi_sinh=inp.noi_sinh,
                tz_lich=tz_lich,
                utc_lich=utc_lich,
                nha=inp.nha.model_dump() if inp.nha else None,
                mat_bang=inp.mat_bang.model_dump() if inp.mat_bang else None,
                doi_tac=inp.doi_tac.model_dump() if inp.doi_tac else None,
                che_do=inp.che_do,
                ngay_xem=inp.ngay_xem,
            )
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e)) from e
    return {"engine_version": ENGINE_VERSION, **kq, **({"co_canh_bao": canh_bao} if canh_bao else {})}


TinhHuongSuVu = Literal[
    "dam_phan_thuong_vu",
    "ky_ket_hop_dong",
    "thu_hoi_cong_no",
    "ra_mat_khai_truong",
    "hoa_giai_bat_dong",
    "cho_tin_ket_qua",
]


class SuVuIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cau_hoi: str = Field(..., min_length=3, max_length=500)
    tinh_huong: TinhHuongSuVu = "dam_phan_thuong_vu"
    ngay_xem: dt.date | None = None
    gio_xem: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    utc: float = Field(default=7.0, ge=-12.0, le=14.0, multiple_of=0.25)
    gia_tri_hao: list[Literal[6, 7, 8, 9]] | None = Field(default=None, min_length=6, max_length=6)
    hat_giong: str | None = Field(default=None, min_length=4, max_length=128, pattern=r"^[A-Za-z0-9._:-]+$")
    ngay_sinh: dt.date | None = None


@router.post("/v1/co-van/su-vu")
def api_co_van_su_vu(inp: SuVuIn, request: Request) -> dict:
    if inp.ngay_sinh and not (1900 <= inp.ngay_sinh.year and inp.ngay_sinh <= config.hom_nay_vn()):
        # Chỉ cần ngày sinh cho cổng TUOI-16 → nhận mọi ngày hợp lệ, không chặn người sinh trước 1930 / sau 2025.
        raise HTTPException(422, detail=L("chang3.ngay_sinh", "Ngày sinh cần trong khoảng từ năm 1900 đến hôm nay."))
    try:
        with phan_loai_en.ap_dung(inp.cau_hoi.strip(), "co_van", request.headers.get("x-phan-loai-ai") == "1"):
            kq = sv.xem_su_vu(
                cau_hoi=inp.cau_hoi,
                tinh_huong=inp.tinh_huong,
                ngay_xem=inp.ngay_xem,
                gio_xem=inp.gio_xem,
                utc=inp.utc,
                gia_tri_hao=list(inp.gia_tri_hao) if inp.gia_tri_hao else None,
                hat_giong=inp.hat_giong,
                ngay_sinh=inp.ngay_sinh,
            )
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e)) from e
    return {"engine_version": ENGINE_VERSION, **kq}



class NhanDienIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cau_hoi: str = Field(..., min_length=3, max_length=500)


@router.post("/v1/co-van/nhan-dien")
def api_co_van_nhan_dien(inp: NhanDienIn) -> dict:
    """Khung hỏi đáp hỏi: câu vừa hỏi có phải một quyết định Cố vấn đọc được không (không ngày sinh, không lưu)."""
    return cv.nhan_dien(inp.cau_hoi)

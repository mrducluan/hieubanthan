# -*- coding: utf-8 -*-
"""NAM-2 — POST /v1/thoi-gian-toi: "Thời gian tới của bạn" (3 tháng · 12 tháng · năm). Ngày sinh / lá số chỉ dùng
trong lượt gọi, không lưu. Có `la_so` (giờ + giới tính + nơi sinh) → thêm lớp Tử vi + Bát tự; tiền xử lý thời gian dùng
lại `_DauVao` (một bộ tính)."""
from __future__ import annotations

import datetime as _dt
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app import loi_http
from app.calc import tuvi_an_sao
from app.config import ENGINE_VERSION, HourConfidence
from app.luangiai import thoi_gian_toi as T

from app.tuvi_api import TuanTrietInput, _DauVao, _loi_an_sao, _MaMau, _Phieu

router = APIRouter(tags=["thoi-gian-toi"])
_VN = _dt.timezone(_dt.timedelta(hours=7))


class ThoiGianToiInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay_sinh: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))   # EN-1: ngoài khoảng → 422
    gioi_tinh: Literal["nam", "nu"] | None = None
    la_so: TuanTrietInput | None = None
    nam: int | None = Field(default=None, ge=1901, le=2099)
    ngay_xem: _dt.date | None = None
    dien_dat_toi_da: int | None = Field(default=None, ge=0, le=13)     # SAO-2 gửi kèm; báo cáo này không diễn đạt AI
    trong_so: dict[_MaMau, _Phieu] | None = Field(default=None, max_length=5000)
    ca_nhan: dict[_MaMau, Literal["dung", "chua_dung"]] | None = Field(default=None, max_length=500)


@router.post("/v1/thoi-gian-toi")
def api_thoi_gian_toi(inp: ThoiGianToiInput) -> dict:
    hom_nay = inp.ngay_xem or _dt.datetime.now(_VN).date()
    if inp.ngay_sinh > hom_nay:
        raise loi_http.loi(422, "ngay_sinh_truoc_hom_nay", "Ngày sinh phải trước hôm nay")
    tv_sinh = bt_sinh = None
    gioi_tinh = inp.gioi_tinh
    flags: list = []
    # HC-2d: điều người dùng tự khai đi kèm lá số (chỉ đổi lời / gập phần không hợp hoàn cảnh; không lưu).
    khai = inp.la_so.khai() if inp.la_so else {}
    # Review EN-2 (#10): không biết giờ sinh → không đọc Tử vi / Bát tự theo giờ tạm (mức tháng, năm phụ thuộc giờ); vẫn
    # đọc thần số + tập quán và lấy giới tính, như khi thiếu giờ.
    if inp.la_so and inp.la_so.do_tin_gio is HourConfidence.UNKNOWN:
        gioi_tinh = gioi_tinh or inp.la_so.gender
    elif inp.la_so:
        dv = _DauVao(inp.la_so)
        cal = dv.tb.calendar_dt
        gioi_tinh = gioi_tinh or inp.la_so.gender
        tv_sinh = {"ngay": cal.date(), "ti": tuvi_an_sao.time_index(cal.hour, cal.minute), "gioi_tinh": inp.la_so.gender,
                   "tz_lich": dv.tz_lich, **dv.tuy_chon, "luu_nguyet": inp.la_so.luu_nguyet, **khai}
        bt_sinh = {"lich": cal, "gioi_tinh": inp.la_so.gender, "gio_ty": inp.la_so.gio_ty, "utc_lich": dv.utc_lich, **khai}
        flags = list(dv.flags)
    try:
        bc = T.lap(inp.ngay_sinh, hom_nay, inp.nam, gioi_tinh, tv_sinh, bt_sinh,
                   trong_so={k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None,
                   ca_nhan=inp.ca_nhan, khai=khai)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
    return {"engine_version": ENGINE_VERSION, **bc, "co_canh_bao": flags}


@router.get("/v1/thoi-gian-toi/nam")
def api_thoi_gian_toi_nam() -> dict:
    """Năm chọn được (năm âm đang đi + năm tới) và năm mặc định (năm tới khi Tết sau còn ≤ 120 ngày) — web chỉ hiện."""
    hom_nay = _dt.datetime.now(_VN).date()
    return {"cac_nam": T.cac_nam(hom_nay), "mac_dinh": T.nam_mac_dinh(hom_nay)}


# ---- KH-1 (2026-11-23): "Việc bạn định làm: tháng nào hợp" — danh mục việc cố định, 12 tháng tới, không lưu.
from app.luangiai import ke_hoach_thang as KH  # noqa: E402

_MA_KH = Literal["doi_viec", "khoi_su", "ky_ket", "mua_nha", "xay_nha", "cuoi_hoi", "di_xa", "hoc_thi", "mua_xe"]


class KeHoachInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ke_hoach: _MA_KH
    ngay_sinh: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))
    gioi_tinh: Literal["nam", "nu"] | None = None
    la_so: TuanTrietInput | None = None
    ngay_xem: _dt.date | None = None


@router.get("/v1/thoi-gian-toi/ke-hoach")
def api_ke_hoach_danh_muc() -> dict:
    return {"viec": KH.danh_muc()}


@router.post("/v1/thoi-gian-toi/ke-hoach")
def api_ke_hoach(inp: KeHoachInput) -> dict:
    hom_nay = inp.ngay_xem or _dt.datetime.now(_VN).date()
    if inp.ngay_sinh > hom_nay:
        raise loi_http.loi(422, "ngay_sinh_truoc_hom_nay", "Ngày sinh phải trước hôm nay")
    gioi_tinh = inp.gioi_tinh or (inp.la_so.gender if inp.la_so else None)
    try:
        kq = KH.lap(inp.ke_hoach, inp.ngay_sinh, hom_nay, gioi_tinh, **KH.sinh_tu_la_so(inp.la_so))
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
    return {"engine_version": ENGINE_VERSION, **kq}


# ---- 90N (2026-12-26): thẻ "90 ngày tới" — Tử vi · Bát tự · Chiêm tinh trên một trục ngày; chỉ mức và ngày đã tính, không lưu.
class ChinMuoiNgayInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay_sinh: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))
    gioi_tinh: Literal["nam", "nu"] | None = None
    la_so: TuanTrietInput | None = None
    ngay_xem: _dt.date | None = Field(default=None, ge=_dt.date(1926, 1, 1), le=_dt.date(2049, 9, 1))


@router.post("/v1/thoi-gian-toi/90-ngay")
def api_chin_muoi_ngay(inp: ChinMuoiNgayInput) -> dict:
    from app.kb.loi import L  # noqa: PLC0415
    from app.luangiai import chin_muoi_ngay as CMN  # noqa: PLC0415
    hom_nay = inp.ngay_xem or _dt.datetime.now(_VN).date()
    if inp.ngay_sinh > hom_nay:
        raise loi_http.loi(422, "ngay_sinh_truoc_hom_nay", "Ngày sinh phải trước hôm nay")
    ls = inp.la_so
    if ls is None:
        raise HTTPException(422, detail=L("cmn.can_la_so", "Thêm giờ sinh, giới tính và nơi sinh để xem 90 ngày tới."))
    noi = {"gio_sinh": None if ls.do_tin_gio is HourConfidence.UNKNOWN else ls.birth_time,
           "noi_sinh": ls.mui_gio if ls.noi_sinh == "nuoc_ngoai" else ls.noi_sinh,
           **({"vung_vn": ls.vung.value} if ls.vung and ls.vung.value in ("north", "south") else {})}
    try:
        kq = CMN.lap(inp.ngay_sinh, hom_nay, **KH.sinh_tu_la_so(ls), noi=noi if noi["noi_sinh"] else None)
        from app.luangiai import hoan_canh  # noqa: PLC0415
        kq = hoan_canh.doi_chu(kq, ls.khai(), inp.ngay_sinh, hom_nay)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
    return {"engine_version": ENGINE_VERSION, **kq}


# ---- SAT-BAN (2027-01-01): "Sát với bạn lúc này" — điều tự khai + lá số chọn việc, câu hỏi; nói rõ đang dùng dữ liệu nào.
class SatBanInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay_sinh: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))
    gioi_tinh: Literal["nam", "nu"] | None = None
    la_so: TuanTrietInput | None = None
    co_ten: bool = False                        # web chỉ báo hồ sơ có tên hay không, không gửi tên
    tinh_trang: Literal["doc_than", "hen_ho", "ket_hon", "ly_hon", "goa", "tung_ket_hon", "co_doi"] | None = None
    con_cai: Literal["chua_co", "con_nho", "con_lon"] | None = None
    cong_viec: Literal["di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu"] | None = None
    ngay_xem: _dt.date | None = None


@router.post("/v1/sat-ban")
def api_sat_ban(inp: SatBanInput) -> dict:
    from app.luangiai import sat_ban  # noqa: PLC0415
    hom_nay = inp.ngay_xem or _dt.datetime.now(_VN).date()
    if inp.ngay_sinh > hom_nay:
        raise loi_http.loi(422, "ngay_sinh_truoc_hom_nay", "Ngày sinh phải trước hôm nay")
    ls = inp.la_so
    k = {x: getattr(inp, x) or (getattr(ls, x) if ls else None) for x in ("tinh_trang", "con_cai", "cong_viec")}
    try:
        kq = sat_ban.lap(inp.ngay_sinh, hom_nay, k, inp.gioi_tinh or (ls.gender if ls else None), **KH.sinh_tu_la_so(ls), co_ten=inp.co_ten,
                         co_gio=bool(ls) and ls.do_tin_gio is not HourConfidence.UNKNOWN, co_noi=bool(ls and ls.noi_sinh))
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    return {"engine_version": ENGINE_VERSION, **kq}

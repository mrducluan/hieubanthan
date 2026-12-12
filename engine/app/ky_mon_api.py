# -*- coding: utf-8 -*-
"""Kỳ Môn Độn Giáp — route `/v1/ky-mon/*`. Lớp vỏ mỏng: lập bàn (CALC), đọc bàn (RULES), tra KB. Không lưu gì.

  POST /v1/ky-mon/ban        bàn của một giờ + bài đọc (hướng nào thuận, hợp việc gì); `viec` (tuỳ chọn) → hướng cho việc ấy
  POST /v1/ky-mon/ngay       13 khung giờ của một ngày; `viec` → các giờ hợp việc ấy
  GET  /v1/ky-mon/danh-muc   tám cửa, chín sao, tám thần, cách cục, danh sách việc (trang giải nghĩa)

Không nhận tên, ngày sinh: bàn Kỳ Môn theo giờ là của THỜI ĐIỂM, ai xem cũng ra cùng một bàn."""
from __future__ import annotations

import datetime as _dt
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.calc import ky_mon as km
from app.calc import timebase
from app.config import ENGINE_VERSION
from app.kb import ky_mon_kb as kb
from app.kb.loi import L
from app.loi_http import chi_tiet_loi
from app.luangiai import ky_mon as doc

router = APIRouter(prefix="/v1/ky-mon", tags=["ky-mon"])

Phep = Literal["sach_bo", "tri_nhuan"]
GioTy = Literal["da_ty", "sang_ngay"]
Huong = Literal["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"]
Viec = Literal["gap_go", "ky_ket", "di_xa", "giay_to", "hoa_giai", "thu_no", "tinh_tam",
               "mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu"]


class _Chung(BaseModel):
    model_config = ConfigDict(extra="forbid")
    utc: float = Field(default=7, ge=-12, le=14, multiple_of=0.25)
    phep: Phep = "sach_bo"
    gio_ty: GioTy = "da_ty"
    viec: Viec | None = None
    huong_hop: list[Huong] | None = Field(default=None, max_length=8)   # KM-3: tên hướng hợp mệnh (không năm sinh)
    # KM-TZ mục 5: "dong_ho" (mặc định, như các trang / app Kỳ Môn phổ biến) | "mat_troi" = giờ mặt trời thực của nơi đứng
    # (sách xưa tính giờ theo bóng nắng). Giờ mặt trời cần kinh độ (web làm tròn 0,1° trên máy, engine không lưu).
    gio: Literal["dong_ho", "mat_troi"] = "dong_ho"
    kinh_do: float | None = Field(default=None, ge=-180, le=180)


class BanIn(_Chung):
    # giờ đồng hồ địa phương (không múi giờ); bỏ trống = bây giờ theo `utc`. `gio = "mat_troi"`: là GIỜ MẶT TRỜI của nơi đứng
    # (đúng giờ các khung engine trả ở chế độ ấy — bấm một khung giờ gửi lại đúng giờ đó).
    thoi_diem: _dt.datetime | None = None


class NgayIn(_Chung):
    ngay: _dt.date | None = None


def _bay_gio(utc: float) -> _dt.datetime:
    return (_dt.datetime.now(_dt.timezone.utc) + _dt.timedelta(hours=utc)).replace(tzinfo=None, second=0, microsecond=0)


def _lech_mat_troi(d: _Chung, t_utc: _dt.datetime) -> float:
    """Phút giờ mặt trời thực sớm (+) / muộn (−) so với đồng hồ múi `utc` tại thời điểm UTC `t_utc`: 4 phút mỗi độ kinh lệch
    kinh tuyến của múi + phương trình thời gian (cùng hàm VSOP87 của cảnh báo giờ mặt trời lá số — HTT-1)."""
    return d.kinh_do * 4 - d.utc * 60 + timebase.phuong_trinh_thoi_gian_utc(t_utc)


def _utc_lich(d: _Chung, lech: float) -> float:
    """Độ lệch UTC đưa vào phép định cục khi bàn lập theo giờ mặt trời: làm tròn 15 phút (định cục chỉ dùng để biết giờ giao
    tiết và ranh ngày — lệch ≤ 7,5 phút; can chi giờ thì lấy từ giờ mặt trời đúng tới phút)."""
    return round((d.utc + lech / 60) * 4) / 4


def _doi_khung(khung: str, phut: float) -> str:
    """"11:00–13:00" dời `phut` phút (đổi khung giờ mặt trời ra giờ đồng hồ, làm tròn phút)."""
    def doi(hhmm: str) -> str:
        h, m = (int(x) for x in hhmm.split(":"))
        tong = (h * 60 + m + round(phut)) % 1440
        return f"{tong // 60:02d}:{tong % 60:02d}"
    a, _, b = khung.partition("–")
    return f"{doi(a)}–{doi(b)}" if b else khung


def _kiem_mat_troi(d: _Chung) -> None:
    if d.gio == "mat_troi" and d.kinh_do is None:
        raise HTTPException(status_code=422, detail=chi_tiet_loi(ValueError("gio_mat_troi_can_kinh_do"), "ky_mon_can_kinh_do",
                                                                  L("ky_mon.can_kinh_do", "Xem theo giờ mặt trời cần kinh độ nơi bạn đứng.")))


def _tuy_chon(d: _Chung) -> dict:
    return {"utc": d.utc, "phep": d.phep, "gio_ty": d.gio_ty, **({"gio": d.gio} if d.gio != "dong_ho" else {}),
            "phep_ghi_chu": None if d.phep == "sach_bo" else L("ky_mon.phep_tri_nhuan", "Phép trí nhuận dựng theo sách xưa, chưa có bộ đối chiếu ngoài.")}


def _meta() -> dict:
    return {"engine_version": ENGINE_VERSION, **kb.meta()}


@router.post("/ban")
def ban(d: BanIn) -> dict:
    _kiem_mat_troi(d)
    mt = None
    if d.gio == "mat_troi":
        if d.thoi_diem:                                          # giờ mặt trời người dùng chọn → tìm UTC (lặp một lần cho EoT)
            t_mt = d.thoi_diem.replace(tzinfo=None)
            t_utc = t_mt - _dt.timedelta(hours=d.utc)
            lech = _lech_mat_troi(d, t_utc)
            lech = _lech_mat_troi(d, t_mt - _dt.timedelta(minutes=d.utc * 60 + lech))
        else:
            t_utc = _dt.datetime.now(_dt.timezone.utc).replace(tzinfo=None, second=0, microsecond=0)
            lech = _lech_mat_troi(d, t_utc)
            t_mt = (t_utc + _dt.timedelta(hours=d.utc, minutes=lech)).replace(second=0, microsecond=0)
        t, utc_lap = t_mt, _utc_lich(d, lech)
        t_dong_ho = (t_mt - _dt.timedelta(minutes=lech)).replace(second=0, microsecond=0)
        mt = {"kinh_do": d.kinh_do, "lech_phut": round(lech, 1), "thoi_diem_mat_troi": t_mt.isoformat(timespec="minutes")}
    else:
        t = d.thoi_diem.replace(tzinfo=None) if d.thoi_diem else _bay_gio(d.utc)
        utc_lap, t_dong_ho = d.utc, t
    try:
        b = km.lap_ban(t, utc=utc_lap, phep=d.phep, gio_ty=d.gio_ty)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=chi_tiet_loi(e, "ky_mon_khong_lap", "Không lập được bàn cho thời điểm này.")) from e
    doc_gio = doc.doc_gio(b, d.viec, d.huong_hop)
    if mt:
        doc_gio["gio"]["khung_dong_ho"] = _doi_khung(doc_gio["gio"]["khung"], -mt["lech_phut"])
    ra = {"thoi_diem": t_dong_ho.isoformat(timespec="minutes"), "ban": b, "doc": doc_gio, "tuy_chon": _tuy_chon(d), "meta": _meta()}
    return {**ra, "gio_mat_troi": mt} if mt else ra


@router.post("/ngay")
def ngay(d: NgayIn) -> dict:
    _kiem_mat_troi(d)
    lech = None
    if d.gio == "mat_troi":
        if d.ngay:
            t_utc = _dt.datetime.combine(d.ngay, _dt.time(12)) - _dt.timedelta(hours=d.utc)   # trưa ngày ấy (EoT đổi < 1 phút / ngày)
        else:
            t_utc = _dt.datetime.now(_dt.timezone.utc).replace(tzinfo=None)
        lech = _lech_mat_troi(d, t_utc)
        n = d.ngay or (t_utc + _dt.timedelta(hours=d.utc, minutes=lech)).date()
        utc_lap = _utc_lich(d, lech)
    else:
        n = d.ngay or _bay_gio(d.utc).date()
        utc_lap = d.utc
    try:
        kq = doc.doc_ngay(n, utc=utc_lap, phep=d.phep, gio_ty=d.gio_ty, viec=d.viec, huong_hop=d.huong_hop)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=chi_tiet_loi(e, "ky_mon_khong_lap", "Không lập được bàn cho thời điểm này.")) from e
    ra = {**kq, "tuy_chon": _tuy_chon(d), "meta": _meta()}
    if lech is not None:
        for g in ra.get("gio", []):
            g["khung_dong_ho"] = _doi_khung(g["khung"], -lech)
        ra["gio_mat_troi"] = {"kinh_do": d.kinh_do, "lech_phut": round(lech, 1)}
    return ra


@router.get("/danh-muc")
def danh_muc() -> dict:
    return {**doc.danh_muc(), "meta": _meta()}

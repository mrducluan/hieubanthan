# -*- coding: utf-8 -*-
"""TV-A — đổi lịch âm ↔ dương cho form hồ sơ + danh sách nơi sinh.

Web không tự đổi lịch (quy tắc "web không tính"): form gọi endpoint này để đổi
ngày âm người dùng nhập ra ngày dương (lưu hồ sơ) và hiển thị ngày âm để họ đối
chiếu với giấy tờ/sổ tử vi của gia đình.
"""
from __future__ import annotations

import datetime as _dt
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Path as FPath, Query
from pydantic import BaseModel, ConfigDict, Field

from app.kb.loi import L
from app import config, loi_http
from app.calc import dia_ly, lunar, mui_gio
from app.config import Region
from app.luangiai import lich_nam as _lich_nam

from app import ngon_ngu  # noqa: E402

router = APIRouter(tags=["lich"])


@router.get("/v1/dia-ly/tinh")
def api_tinh() -> dict:
    from app.kb import ten as _ten  # noqa: PLC0415 — EN-ALL: tên tỉnh theo ngôn ngữ (bản Việt trả nguyên)
    return {"tinh": [{"ma": t["ma"], "ten": _ten.ten("tinh", t["ten"]), "vung": t["vung"]} for t in dia_ly.danh_sach()],
            "nuoc_ngoai": dia_ly.NUOC_NGOAI}


@router.get("/v1/dia-ly/mui-gio")
def api_mui_gio() -> dict:
    """QTE-2 giai đoạn 0 — nước + thành phố cho người sinh ở nước ngoài (web hiện hai ô chọn; mã thành phố / mã vùng IANA
    gửi lại qua `mui_gio` của lá số). Danh sách tĩnh, web cache 1 ngày. Ý6: kèm cờ `canh_bao_mat_troi` /
    `nam_ban_cau_kha_dung` từng thành phố để form gợi ý công tắc Trường phái (web không tự tính)."""
    ds = mui_gio.danh_sach_day_du(config.hom_nay_vn().year)
    if ngon_ngu.hien_tai() != ngon_ngu.MAC_DINH:
        # EN-ALL: CALC giữ tên Việt + `ten_en` đã soạn sẵn; lớp hiển thị chọn chữ theo ngôn ngữ (mã, toạ độ, cờ không đổi).
        ds = [{**n, "ten": n.get("ten_en") or n["ten"],
               "thanh_pho": [{**t, "ten": t.get("ten_en") or t["ten"]} for t in n["thanh_pho"]]} for n in ds]
    return {"nuoc": ds}


@router.get("/v1/dia-ly/tim")
def api_tim_noi(q: Annotated[str, Query(max_length=40)] = "", gh: Annotated[int, Query(ge=1, le=20)] = 8, vn: bool = False) -> dict:
    """NS-QT — gợi ý nơi sinh khi người dùng gõ (GeoNames cities15000, CC BY 4.0). Không ghi lại chữ gõ. `vn` (BA-11): gồm cả tỉnh Việt Nam,
    `q` trống → nơi hay chọn."""
    from app.calc import dia_danh  # noqa: PLC0415
    if vn:
        return {"ket_qua": dia_danh.goi_y(q, gh, ngon_ngu.hien_tai())}
    return {"ket_qua": dia_danh.tim(q, gh, ngon_ngu.hien_tai())}


@router.get("/v1/dia-ly/noi/{ma}")
def api_noi(ma: Annotated[str, FPath(min_length=4, max_length=64)]) -> dict:
    """NS-QT — một nơi theo mã (gn-… hoặc mã thành phố cũ): để form hồ sơ hiện lại tên + dòng phụ khi mở hồ sơ đã lưu."""
    from app.calc import dia_danh  # noqa: PLC0415
    if tinh := dia_ly.tra(ma):
        from app.kb import ten as _ten  # noqa: PLC0415
        return dia_ly.hien(ma, ngon_ngu.hien_tai(), _ten.ten("tinh", tinh["ten"]))
    g = dia_danh.tra(ma, ngon_ngu.hien_tai())
    if g is None:
        t = mui_gio.thanh_pho(ma)
        if t is None:
            raise loi_http.loi(404, "khong_co_noi", "Không có nơi này")
        en = ngon_ngu.hien_tai() != ngon_ngu.MAC_DINH
        g = {"ma": t["ma"], "ten": (t.get("ten_en") if en else None) or t["ten"], "nuoc": t["nuoc"].upper(),
             "phu": "", "vi_do": t.get("vi_do"), "kinh_do": t.get("kinh_do"), "zone": t["zone"]}
    return dia_danh.them_co(g)


class MuiGioInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mui_gio: str = Field(min_length=2, max_length=64, description="Mã thành phố (us-san_jose) hoặc mã vùng IANA")
    ngay: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))
    gio: str = Field(pattern=r"^\d{2}:\d{2}$")


@router.post("/v1/dia-ly/mui-gio/tai")
def api_mui_gio_tai(inp: MuiGioInput) -> dict:
    """Múi giờ chuẩn + giờ mùa hè tại đúng ngày giờ (để form hồ sơ hiện dòng xác nhận; lá số tự tính lại, không tin web)."""
    g, ph = int(inp.gio[:2]), int(inp.gio[3:])
    if g > 23 or ph > 59:
        raise loi_http.loi(422, "gio_khong_hop_le", "Giờ không hợp lệ")
    try:
        return mui_gio.tai(inp.mui_gio, inp.ngay.year, inp.ngay.month, inp.ngay.day, g, ph)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))


class DoiLichInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    chieu: Literal["am_sang_duong", "duong_sang_am"]
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    nhuan: bool = False                 # chỉ với am_sang_duong
    noi_sinh: str | None = Field(default=None, max_length=40)
    # TP-LICH: ngày âm người dùng nhập theo âm lịch nào (sổ tử vi/lịch Trung Quốc → "trung").
    lich: Literal["viet", "trung", "han"] = "viet"       # "han": âm lịch Hàn Quốc (UTC+9)


def _tz_lich(d: _dt.date, noi_sinh: str | None) -> float:
    """Lịch âm đang lưu hành tại nơi sinh vào ngày đó (miền Nam 1960–1975: UTC+8)."""
    t = dia_ly.tra(noi_sinh) if noi_sinh and noi_sinh != dia_ly.NUOC_NGOAI else None
    if t and t["vung"] == Region.SOUTH.value:
        return config.tz_lich_am(d, Region.SOUTH)
    return config.CALENDAR_MERIDIAN_TZ


@router.post("/v1/lich/doi")
def api_doi_lich(inp: DoiLichInput) -> dict:
    if inp.noi_sinh and inp.noi_sinh != dia_ly.NUOC_NGOAI and dia_ly.tra(inp.noi_sinh) is None:
        raise HTTPException(422, detail=L("tv2.ht.loi.noi_sinh", "Nơi sinh không có trong danh sách tỉnh/thành"))
    try:
        if inp.chieu == "am_sang_duong":
            args = (inp.ngay, inp.thang, inp.nam, 1 if inp.nhuan else 0)
            if inp.lich != "viet":
                tz = config.TZ_LICH_AM[inp.lich]
                d, m, y = lunar.lunar_to_solar(*args, tz)
            else:
                d, m, y = lunar.lunar_to_solar(*args, config.CALENDAR_MERIDIAN_TZ)
                tz = _tz_lich(_dt.date(y, m, d), inp.noi_sinh)
                if tz != config.CALENDAR_MERIDIAN_TZ:
                    d, m, y = lunar.lunar_to_solar(*args, tz)
            duong = _dt.date(y, m, d)
            am = (inp.ngay, inp.thang, inp.nam, inp.nhuan)
        else:
            duong = _dt.date(inp.nam, inp.thang, inp.ngay)
            tz = config.TZ_LICH_AM[inp.lich] if inp.lich != "viet" else _tz_lich(duong, inp.noi_sinh)
            ld, lm, ly, leap = lunar.solar_to_lunar(duong.day, duong.month, duong.year, tz)
            am = (ld, lm, ly, bool(leap))
    except ValueError as e:
        raise HTTPException(422, detail=f"Ngày không tồn tại: {e}" if ngon_ngu.la_viet()
                            else loi_http.chi_tiet("ngay_khong_ton_tai_e", "Ngày không tồn tại"))
    can, chi = lunar.can_chi_nam(am[2])
    # TV-LICH: lịch Trung Quốc (UTC+8) — sổ tử vi/phần mềm Trung Quốc đổi theo lịch này; lệch thì lá số khác.
    t = lunar.solar_to_lunar(duong.day, duong.month, duong.year, 8.0)
    am_tq = {"ngay": t[0], "thang": t[1], "nam": t[2], "nhuan": bool(t[3])}
    am_d = {"ngay": am[0], "thang": am[1], "nam": am[2], "nhuan": bool(am[3])}
    v = lunar.solar_to_lunar(duong.day, duong.month, duong.year, _tz_lich(duong, inp.noi_sinh))
    am_viet = {"ngay": v[0], "thang": v[1], "nam": v[2], "nhuan": bool(v[3])}
    from app.luangiai import lich_trang_hien as _lth  # noqa: PLC0415 — EN-ALL GĐ 8: can chi theo ngôn ngữ
    return _lth.doi({
        "duong": {"ngay": duong.day, "thang": duong.month, "nam": duong.year},
        "am": am_d,
        "am_trung_quoc": am_tq,
        "am_viet": am_viet,
        "lich": inp.lich,
        "lech_lich_trung": am_tq != am_viet,
        "can_chi_nam": f"{can} {chi}",
        # Để người dùng đối chiếu sổ tử vi/lịch vạn niên (ngày theo lịch, chưa xét giờ Tý).
        "can_chi_ngay": " ".join(lunar.can_chi_ngay(duong)),
        "can_chi_thang": " ".join(lunar.can_chi_thang(am[1], am[2])),
        "thang_nhuan_nam": lunar.thang_nhuan(am[2], tz),
        "so_ngay_thang": lunar.so_ngay_thang(am[1], am[2], int(am[3]), tz),
        "lich_mien_nam_utc8": inp.lich == "viet" and tz != config.CALENDAR_MERIDIAN_TZ,
    })


# SEO-L5: lịch âm cả năm (các tháng, Tết, nhuận) — không dữ liệu cá nhân.
# SEO-O: bảng Tết nhiều năm (≤ 30 năm một lượt) cho mục lục /lich-am.
@router.get("/v1/lich/cac-nam")
def api_lich_cac_nam(tu: Annotated[int, Query(ge=1901, le=2098)], den: Annotated[int, Query(ge=1901, le=2098)]) -> list[dict]:
    if den < tu or den - tu > 29:
        raise loi_http.loi(422, "khoang_nam_30", "Khoảng năm từ 1 đến 30 năm.")
    return _lich_nam.cac_nam(tu, den)


# LA-UI: mọi ngày của năm âm (component lịch) — không dữ liệu cá nhân, web cache được.
@router.get("/v1/lich/nam-ngay/{nam}")
def api_lich_nam_ngay(nam: Annotated[int, FPath(ge=1901, le=2098)]) -> dict:
    return _lich_nam.lich_ngay(nam)


@router.get("/v1/lich/nam/{nam}")
def api_lich_nam(nam: Annotated[int, FPath(ge=1901, le=2098)]) -> dict:
    return _lich_nam.lich_nam(nam)

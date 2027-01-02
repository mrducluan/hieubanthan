# -*- coding: utf-8 -*-
"""SPEC-004a — endpoint tuần/triệt + can chi (chưa phải lá số an sao đầy đủ).

Đường đi: giờ đồng hồ → timebase (múi giờ lịch sử) → lịch âm (HND, UTC+7)
→ can chi năm → tuan_triet_vendor.phan_tich (bản sao nguyên văn engine của
người dùng — KHÔNG viết lại logic).

Phạm vi output khai báo rõ: /tuan-triet → pham_vi = "tuan_triet_only";
/an-sao (SPEC-005, iztro cục bộ) → pham_vi = "an_sao_day_du".
"""
from __future__ import annotations

import datetime as _dt
from functools import lru_cache
from typing import Annotated, Literal

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app import config, loi_http, ngon_ngu
from app.narrative import phan_loai_en
from app.kb import ban_gon
from app.kb import ten as _ten
from app.kb.loi import L
from app.kb import tu_dien
from app.luangiai import cach_doc_tai, hoan_canh, sach_ghi_mon, sach_xua
from app.calc import can_chi, dia_danh, dia_ly, lunar, mui_gio, tuvi_cach_cuc, tuvi_do_sang_vn, timebase, tuan_triet_vendor, tuvi_an_sao, tuvi_thai_tue_vn
from app.calc import tuvi_luu_nguyet as calc_luu_nguyet
from app.hoidap import tuvi as hoidap_tv
from app.luangiai import tuvi_luu_nguyet as luan_luu_nguyet
from app.luangiai import tuvi_the_cung as the_cung
from app.luangiai import cung_sao_menh
from app.luangiai import tuvi_hien
from app import ngon_ngu
from app import nhat_ky
from app.kb import trang_tuvi, tuvi_kb
from app.config import ENGINE_VERSION, HourConfidence, Region

router = APIRouter(prefix="/v1/tuvi", tags=["tuvi"])


def _loi_an_sao(e: Exception) -> HTTPException:
    """SEC-1: lỗi iztro/Node → báo Sentry (nếu bật) + câu chung cho người dùng, không lộ đường dẫn/stderr máy chủ."""
    try:
        import sentry_sdk
        sentry_sdk.capture_exception(e)
    except Exception:  # noqa: BLE001 — Sentry không cài/không bật thì thôi
        pass
    return loi_http.loi(503, "may_an_sao_ban", "Máy an sao Tử vi đang bận, vui lòng thử lại sau ít phút.")

_NGAY_THONG_NHAT_MUI_GIO = _dt.date(1975, 6, 13)
_TET_EDGE_DAYS = 2
LOI_DO_TIN_GIO = {"approx": "Giờ sinh bạn ghi là áng chừng; nếu sinh gần lúc đổi canh thì nên xem thêm canh liền kề.",
                  "unknown": "Bạn chưa rõ giờ sinh nên lá số đang an tạm."}
_CHI = ("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")   # sinh cách mùng 1 Tết ≤ 2 ngày → gắn cờ nhạy cảm


class TuanTrietInput(BaseModel):
    birth_date: _dt.date = Field(ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))   # EN-1: ngoài khoảng → 422
    birth_time: str = Field(pattern=r"^\d{2}:\d{2}$", examples=["23:30"])
    gender: Literal["nam", "nu"]
    calendar_type: Literal["duong", "am"] = "duong"
    am_nhuan: bool = False                       # chỉ dùng khi calendar_type=am
    vung: Region | None = None                   # bắt buộc nếu sinh trước 13/06/1975 và không khai noi_sinh
    noi_sinh: str | None = Field(default=None, max_length=40,
                                 description="Mã tỉnh (GET /v1/dia-ly/tinh) hoặc 'nuoc_ngoai'")
    gio_mua_he: bool = False                     # chỉ khi sinh ở nước ngoài: giờ đồng hồ đang là giờ mùa hè
    # EN-6 BI-3: múi giờ CHUẨN nơi sinh (UTC±, không tính giờ mùa hè) — chỉ khi sinh ở nước ngoài; Bát tự dùng để so
    # mốc tiết khí. Bỏ trống → như cũ (coi giờ địa phương theo UTC+7) và Bát tự gắn cờ nhắc khai.
    utc_noi_sinh: float | None = Field(default=None, ge=-12, le=14, multiple_of=0.25)
    # QTE-2 giai đoạn 0: mã thành phố (GET /v1/dia-ly/mui-gio, vd "us-san_jose") hoặc mã vùng IANA ("America/Los_Angeles")
    # — chỉ khi sinh ở nước ngoài; engine tự suy `utc_noi_sinh` + `gio_mua_he` đúng ngày giờ sinh (tzdata), THẮNG hai ô khai tay.
    mui_gio: str | None = Field(default=None, min_length=2, max_length=64)
    truong_phai: Literal["npl", "vvt"] | None = None
    che_do: Literal["hep", "tam_hop", "tptc"] | None = None
    do_tin_gio: HourConfidence = HourConfidence.EXACT
    # TV-PHAI (chủ dự án chốt 2026-10-02): "hiện cả hai" — mặc định lối Việt / tính tháng sau.
    hoa_linh: Literal["viet", "trung"] = "viet"
    # TV-NHUAN3: "ca_thang_sau" = cả tháng nhuận tính như tháng sau (tuvi_an_sao.THANG_NHUAN).
    thang_nhuan: Literal["thang_sau", "thang_chinh", "ca_thang_sau"] = "thang_sau"
    # TV-LICH (chủ dự án yêu cầu 2026-10-02): âm lịch Việt Nam (mặc định) ↔ lịch Trung Quốc (cách iztro tự đổi).
    lich: Literal["viet", "trung", "han"] = "viet"
    # TV-LN (chủ dự án yêu cầu 2026-10-08): phái tính lưu nguyệt (tháng hạn), người dùng chọn.
    luu_nguyet: Literal["dau_quan_thai_tue", "dau_quan_tieu_han", "tieu_han", "luu_nien",
                        "dia_chi_thang"] = "dau_quan_thai_tue"
    # TP-LICH (chủ dự án yêu cầu 2026-10-08): Bát tự — sinh 23:xx giữ trụ ngày hôm đó (dạ Tý, mặc định) hay đổi
    # ngày lúc 23:00. Chỉ Bát tự đọc trường này (Tử vi theo iztro luôn sang ngày mới lúc 23:00).
    gio_ty: Literal["da_ty", "sang_ngay"] = "da_ty"
    # EN-2 mục 5: tình trạng NGƯỜI DÙNG TỰ CHỌN (không suy đoán), chỉ để chọn lời ở chương tình yêu / gia đình; không lưu.
    # HC-2 (chủ dự án 2026-12-03): thêm "đang tìm hiểu", "đã kết hôn", "đã từng kết hôn"; "co_doi" giữ cho máy đã lưu trước.
    tinh_trang: Literal["doc_than", "hen_ho", "ket_hon", "ly_hon", "goa", "tung_ket_hon", "co_doi"] | None = None
    # HC-2: con cái + công việc hiện tại NGƯỜI DÙNG TỰ KHAI — chỉ chọn lời "Với bạn lúc này" + sắp câu hỏi, không lưu, không ra đầu ra.
    con_cai: Literal["chua_co", "con_nho", "con_lon"] | None = None
    cong_viec: Literal["di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu"] | None = None

    def khai(self) -> dict:
        """Điều người dùng tự khai (bỏ trường trống) — chỉ báo cáo đời sống đọc."""
        return {k: v for k, v in (("tinh_trang", self.tinh_trang), ("con_cai", self.con_cai), ("cong_viec", self.cong_viec)) if v}
    # HTT-1 (chủ dự án hỏi "làm được không" 2026-11-09): giờ sinh theo đồng hồ (mặc định, như sách Việt) hay theo GIỜ MẶT
    # TRỜI THỰC tại kinh độ nơi sinh (tỉnh Việt Nam / thành phố nước ngoài) — một công tắc "trường phái", người dùng chọn.
    # Cần kinh độ: không có (nước ngoài chỉ khai múi giờ / mục "khác") → 422. Mặc định không đổi → không tăng ENGINE_VERSION.
    gio_sinh: Literal["dong_ho", "mat_troi"] = "dong_ho"
    # UI-6: chỉ bù theo KINH ĐỘ nơi sinh, không tính phương trình thời gian (thói quen lập 사주 ở Hàn: Seoul chậm ~32 phút). Dời cả giờ
    # lẫn múi giờ của khung lịch nên thời điểm so với tiết khí giữ nguyên. Nơi sinh không có kinh độ → bỏ qua. `mat_troi` thắng.
    chinh_kinh_do: bool = False
    # HTT-2 H1 (chỉ Bát tự): lớp điều hậu đọc theo mùa thực nơi sinh — chỉ có tác dụng khi nơi sinh ở ngoài chí tuyến Nam
    # (vĩ độ ≤ −23,44°: Sydney, Melbourne, Auckland, São Paulo, Johannesburg…); mặc định theo lịch tiết khí (Bắc bán cầu).
    dieu_hau: Literal["bac_ban_cau", "noi_sinh"] = "bac_ban_cau"


def _dich_mat_troi(clock_dt: _dt.datetime, lech_h: float, kinh_do: float) -> tuple[_dt.datetime, int]:
    """HTT-1: thời điểm trong khung UTC+`lech_h` (giờ chuẩn địa phương hoặc kinh tuyến lịch 105°Đ — KHÔNG kể giờ mùa hè) → giờ
    mặt trời thực tại `kinh_do` cùng khung; trả (giờ mới, số phút đã dịch). Một bộ tính: `timebase.gio_mat_troi_thuc_utc`."""
    utc = clock_dt - _dt.timedelta(hours=lech_h)
    mt = timebase.gio_mat_troi_thuc_utc(utc, kinh_do)
    # Giờ mặt trời thực = UTC + 4 phút/độ + E; đồng hồ = UTC + lech_h → độ lệch so với ĐỒNG HỒ là hiệu hai thứ.
    phut = round((mt - utc).total_seconds() / 60 - lech_h * 60)
    return clock_dt + _dt.timedelta(minutes=phut), phut


class _DauVao:
    """Kết quả chuẩn bị đầu vào dùng chung cho /tuan-triet và /an-sao."""

    def __init__(self, inp: TuanTrietInput):
        gio, phut = int(inp.birth_time[:2]), int(inp.birth_time[3:])
        if gio > 23 or phut > 59:
            raise HTTPException(422, detail=L("tv_loi.gio", "Giờ sinh không hợp lệ"))

        # ---- 0. Nơi sinh → vùng múi giờ / nước ngoài ------------------------
        nuoc_ngoai = inp.noi_sinh == dia_ly.NUOC_NGOAI or inp.vung is Region.ABROAD
        tinh = None
        if inp.noi_sinh and not nuoc_ngoai:
            tinh = dia_ly.tra(inp.noi_sinh)
            if tinh is None:
                raise HTTPException(422, detail=L("tv2.ht.loi.noi_sinh", "Nơi sinh không có trong danh sách tỉnh/thành"))
        if inp.gio_mua_he and not nuoc_ngoai:
            raise HTTPException(422, detail=L("tv_loi.gio_mua_he", "Giờ mùa hè chỉ áp dụng khi sinh ở nước ngoài"))
        if inp.mui_gio and not nuoc_ngoai:
            raise HTTPException(422, detail=L("tv_loi.mui_gio", "Múi giờ nơi sinh chỉ áp dụng khi sinh ở nước ngoài"))
        # QTE-2: thành phố / vùng IANA → múi giờ chuẩn + giờ mùa hè tại ngày giờ sinh (thắng khai tay); không có → khai tay.
        self.gio_mua_he, self.utc_noi_sinh, self.mui_gio = inp.gio_mua_he, inp.utc_noi_sinh, None
        if inp.mui_gio and nuoc_ngoai:
            try:
                mg = mui_gio.tai(inp.mui_gio, inp.birth_date.year, inp.birth_date.month, inp.birth_date.day, gio, phut)
            except ValueError as e:
                raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
            self.gio_mua_he, self.utc_noi_sinh, self.mui_gio = mg["gio_mua_he"], mg["utc_chuan"], mg
        vung_khai = None if nuoc_ngoai else inp.vung
        if tinh and tinh["vung"]:
            if vung_khai and vung_khai.value != tinh["vung"]:
                raise HTTPException(422, detail=L("tv_loi.vung", "Vùng khai báo mâu thuẫn với nơi sinh"))
            vung_khai = Region(tinh["vung"])

        # ---- 1. Âm lịch đầu vào? Đổi về dương trước đã --------------------
        # Miền Nam 1960 → 13/06/1975 dùng lịch âm tính theo UTC+8 (Tết Mậu Thân
        # 30/01/1968, miền Bắc 29/01) — ngày âm ghi trong giấy tờ thời đó theo lịch ấy.
        duong_goc = inp.birth_date
        self.lich_mien_nam = False
        if inp.calendar_type == "am":
            def _doi(tz: float) -> _dt.date:
                try:
                    d, m, y = lunar.lunar_to_solar(
                        inp.birth_date.day, inp.birth_date.month, inp.birth_date.year,
                        1 if inp.am_nhuan else 0, tz,
                    )
                except ValueError as e:
                    raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
                return _dt.date(y, m, d)
            duong_goc = _doi(config.CALENDAR_MERIDIAN_TZ)
            if vung_khai is Region.SOUTH:
                tz_nam = config.tz_lich_am(duong_goc, Region.SOUTH)
                if tz_nam != config.CALENDAR_MERIDIAN_TZ:
                    duong_goc, self.lich_mien_nam = _doi(tz_nam), True

        # ---- 2. Múi giờ lịch sử (hoặc giờ địa phương nếu sinh ở nước ngoài) -
        clock_dt = _dt.datetime(duong_goc.year, duong_goc.month, duong_goc.day, gio, phut)
        # HTT-1: kinh độ nơi sinh (tỉnh Việt Nam hoặc thành phố nước ngoài trong danh sách) — chỉ để cảnh báo / công tắc
        # "giờ sinh theo mặt trời thực". Khai múi giờ IANA hay mục "khác" → không có kinh độ.
        self.thanh_pho = mui_gio.thanh_pho(inp.mui_gio) if (nuoc_ngoai and inp.mui_gio) else None
        self.kinh_do = (tinh["kinh_do"] if tinh else None) if not nuoc_ngoai else (self.thanh_pho or {}).get("kinh_do")
        # Vĩ độ chỉ dùng cho công tắc điều hậu Nam bán cầu (HTT-2 H1): tỉnh Việt Nam nằm trọn phía Bắc chí tuyến (8°–23,4°N) → vĩ
        # độ danh nghĩa 16° (không cần toạ độ từng tỉnh); thành phố nước ngoài lấy từ `mui_gio.json`.
        self.vi_do = (16.0 if tinh else None) if not nuoc_ngoai else (self.thanh_pho or {}).get("vi_do")
        self.ten_noi = (tinh["ten"] if tinh else None) if not nuoc_ngoai else (self.thanh_pho or {}).get("ten_en") or (self.thanh_pho or {}).get("ten")
        if nuoc_ngoai and ngon_ngu.hien_tai() in ban_gon.cac_ma():      # tên nơi sinh bằng tiếng của bản (danh sách của form bản ấy)
            gn = str(inp.mui_gio or "")
            self.ten_noi = (dia_danh.ten_ban_dia(int(gn[3:]), ngon_ngu.hien_tai()) if gn[:3] == "gn-" and gn[3:].isdigit() else None) or \
                next((n["ten"].split("·")[0] for n in ban_gon.doc(ngon_ngu.hien_tai(), "chung")["noi_sinh"] if n["ma"] == inp.mui_gio), self.ten_noi)
        self.doi_mat_troi: int | None = None   # phút đã dịch khi gio_sinh = "mat_troi" (so với giờ chuẩn của khung lịch)
        self.gio_chuan_truoc: _dt.datetime | None = None
        if inp.gio_sinh == "mat_troi" and self.kinh_do is None:
            raise HTTPException(422, detail=L("tv_loi.mat_troi", "Giờ sinh theo mặt trời thực cần nơi sinh có kinh độ (tỉnh Việt Nam hoặc thành phố trong danh sách)"))
        if nuoc_ngoai:
            # config.ABROAD_LOCAL_TIME: giữ giờ địa phương, chỉ bỏ giờ mùa hè.
            if self.gio_mua_he:
                clock_dt -= _dt.timedelta(hours=1)
            tb = timebase.CalendarTime(calendar_dt=clock_dt, clock_offset=None, tz_disputed=False)
        else:
            if duong_goc < _NGAY_THONG_NHAT_MUI_GIO and vung_khai is None:
                raise HTTPException(422, detail=L("tv_loi.truoc_1975", (
                    "Sinh trước 13/06/1975: bắt buộc khai 'vung' (north/south theo NƠI "
                    "SINH) vì hai miền dùng múi giờ khác nhau — kết quả có thể lệch cả "
                    "ngày can chi.")))
            vung = vung_khai or Region.NORTH   # sau 1975 hai vùng cùng UTC+7, chọn gì cũng vậy
            tb = timebase.to_calendar_time(clock_dt, vung)
        self.nuoc_ngoai, self.tinh = nuoc_ngoai, tinh
        self.utc_lich = self.utc_noi_sinh if nuoc_ngoai and self.utc_noi_sinh is not None else config.CALENDAR_MERIDIAN_TZ
        # HTT-1: dịch sang giờ mặt trời thực SAU khi đã về khung lịch (giờ chuẩn địa phương / kinh tuyến 105°Đ) — làm trước thì
        # bước trừ giờ mùa hè / đổi UTC+8 → UTC+7 bên trên chạy lần nữa lên giờ đã dịch (review 2026-11-09).
        if inp.gio_sinh == "mat_troi":
            self.gio_chuan_truoc = tb.calendar_dt
            moi, self.doi_mat_troi = _dich_mat_troi(tb.calendar_dt, self.utc_lich, self.kinh_do)
            tb = timebase.CalendarTime(calendar_dt=moi, clock_offset=tb.clock_offset, tz_disputed=tb.tz_disputed)
        self.doi_kinh_do: int | None = None
        if inp.chinh_kinh_do and inp.gio_sinh != "mat_troi" and self.kinh_do is not None:
            self.doi_kinh_do = round(self.kinh_do * 4 - self.utc_lich * 60)
            self.utc_lich += self.doi_kinh_do / 60
            tb = timebase.CalendarTime(calendar_dt=tb.calendar_dt + _dt.timedelta(minutes=self.doi_kinh_do), clock_offset=tb.clock_offset, tz_disputed=tb.tz_disputed)
        ngay_kinh_tuyen = tb.calendar_dt.date()

        # ---- 2. Lịch âm + can chi năm ------------------------------------
        # Âm lịch VIỆT NAM (không phải lịch Trung Quốc của iztro — LS60). Miền Nam 1960–1975 dùng lịch
        # tính theo UTC+8 như giấy tờ thời đó.
        # EN-6 BI-2: Tử vi đổi ngày lúc 23:00 — ngày âm, can chi năm, kinh tuyến lịch tính theo NGÀY LẬP LÁ (giờ Tý muộn
        # = ngày hôm sau), cùng ngày iztro an sao; ngày dương người dùng nhập vẫn giữ ở `ngay_kinh_tuyen`.
        ngay_lap = ngay_kinh_tuyen + _dt.timedelta(days=1) if tb.calendar_dt.hour == 23 else ngay_kinh_tuyen
        self.ngay_lap = ngay_lap
        nam_bo = not nuoc_ngoai and vung_khai is Region.SOUTH

        def _tz(d: _dt.date) -> float:
            if inp.lich != "viet":
                return tuvi_an_sao.tz_cua(inp.lich)
            return config.tz_lich_am(d, Region.SOUTH) if nam_bo else config.CALENDAR_MERIDIAN_TZ
        self.tz_lich = config.tz_lich_am(ngay_lap, Region.SOUTH) if nam_bo else config.CALENDAR_MERIDIAN_TZ
        # `am` = ngày âm của NGÀY SINH người dùng nhập (hiển thị, đối chiếu giấy tờ); `am_lap` = ngày âm của ngày lập lá
        # (can chi năm, nạp âm, Tuần/Triệt, tháng nhuận — cùng ngày iztro an sao).
        ld, lm, ly, leap = lunar.solar_to_lunar(ngay_kinh_tuyen.day, ngay_kinh_tuyen.month, ngay_kinh_tuyen.year,
                                                _tz(ngay_kinh_tuyen))
        self.am_lap = lunar.solar_to_lunar(ngay_lap.day, ngay_lap.month, ngay_lap.year, _tz(ngay_lap))
        self.lich_khac = tuvi_an_sao.lich_khac(ngay_lap, self.tz_lich)
        self.tz_lich = tuvi_an_sao.tz_cua(inp.lich, self.tz_lich)      # năm âm sinh, Tết… quanh lá số đọc cùng lịch với lá số
        self.duong_goc, self.tb, self.ngay_kinh_tuyen = duong_goc, tb, ngay_kinh_tuyen
        self.am = (ld, lm, ly, leap)
        self.phai = {"hoa_linh": inp.hoa_linh, "thang_nhuan": inp.thang_nhuan, "lich": inp.lich,
                     "luu_nguyet": inp.luu_nguyet,
                     "co_the_doi_thang_nhuan": bool(self.am_lap[3]) and self.am_lap[0] > 15,
                     # TV-NHUAN3: sinh trong tháng nhuận (mọi ngày) — cách "cả tháng tính tháng sau" đổi được lá số
                     "sinh_thang_nhuan": bool(self.am_lap[3]),
                     # ngày sinh này có ngày âm khác nhau giữa lịch Việt và lịch Trung Quốc → lá số có thể khác
                     "lich_khac": self.lich_khac}
        self.tuy_chon = {"hoa_linh": inp.hoa_linh, "thang_nhuan": inp.thang_nhuan, "lich": inp.lich}
        self.can, self.chi = lunar.can_chi_nam(self.am_lap[2])
        self.flags = self._co(inp)

    def _co(self, inp: TuanTrietInput) -> list[dict]:
        tb, ngay_kinh_tuyen, ly = self.tb, self.ngay_kinh_tuyen, self.am[2]
        # ---- Cờ cảnh báo — phơi ra hết, không giấu -----------------------
        flags: list[dict] = []
        if self.nuoc_ngoai:
            flags.append({"loai": "sinh_nuoc_ngoai", "chi_tiet": L("co.sinh_nuoc_ngoai", (
                "Sinh ở nước ngoài: lá số lập theo giờ địa phương nơi sinh, không quy "
                "đổi về giờ Việt Nam."))})
            if self.gio_mua_he:
                flags.append({"loai": "gio_mua_he", "chi_tiet": L("co.gio_mua_he", (
                    f"Đã trừ 1 giờ mùa hè: giờ chuẩn địa phương {tb.calendar_dt.strftime('%H:%M')}."),
                    gio=tb.calendar_dt.strftime("%H:%M"))})
            # QTE-2: múi giờ suy từ thành phố — nhắc hai trường hợp tzdata không chắc giờ đồng hồ.
            if self.mui_gio and self.mui_gio.get("gio_mo_ho"):
                flags.append({"loai": "gio_doi_mui", "chi_tiet": L("co.gio_doi_mui", (
                    "Giờ sinh rơi đúng lúc nơi đó đổi giờ (giờ mùa hè bắt đầu / kết thúc): đồng hồ lúc đó có thể lệch 1 giờ "
                    "so với lá số đang lập. Nếu biết chắc giờ chuẩn, khai tay ở mục \"Không thấy thành phố\"."))})
            if self.mui_gio and self.mui_gio.get("lam_tron"):
                flags.append({"loai": "mui_gio_lam_tron", "chi_tiet": L("co.mui_gio_lam_tron", (
                    "Thời đó nơi sinh dùng giờ địa phương lẻ phút; đã làm tròn về múi giờ gần nhất để so mốc giao tiết."))})
        al = self.am_lap
        if al[3] and al[0] > 15:
            flags.append({"loai": "thang_nhuan", "chi_tiet": L("co.thang_nhuan", (
                f"Sinh nửa sau tháng {al[1]} nhuận (ngày {al[0]}): lá số theo quy tắc phổ biến "
                f"\"nửa sau tháng nhuận tính sang tháng sau\" (tức tháng {al[1] % 12 + 1}). Có trường phái "
                f"tính cả tháng nhuận như tháng {al[1]} — Mệnh, Cục và các sao có thể khác."),
                thang=al[1], ngay=al[0], thang_sau=al[1] % 12 + 1)})
        if self.ngay_lap != self.ngay_kinh_tuyen and al[:3] != self.am[:3]:
            flags.append({"loai": "ty_muon_ngay_sau", "chi_tiet": L("co.ty_muon_ngay_sau" + ("_nhuan" if al[3] else ""), (
                f"Sinh sau 23 giờ: Tử vi đổi ngày lúc 23:00 nên lá số lập như sinh ngày {al[0]}/{al[1]}"
                f"{' nhuận' if al[3] else ''} năm {lunar.can_chi_nam(al[2])[0]} {lunar.can_chi_nam(al[2])[1]} (âm lịch), "
                f"giờ Tý. Bát tự và thần số vẫn giữ ngày {self.am[0]}/{self.am[1]}."),
                ngay=al[0], thang=al[1], nam=_ten.ten("can", lunar.can_chi_nam(al[2])[0]) + " " + _ten.ten("chi", lunar.can_chi_nam(al[2])[1]),
                ngay_goc=self.am[0], thang_goc=self.am[1])})
        # Chuyện âm lịch Việt Nam lệch lịch Trung Quốc chỉ có nghĩa với người đọc theo tục Việt (sổ ngôn ngữ `tap_quan`): bản Hàn, Hoa an
        # sẵn theo lịch Trung Quốc, câu nhắc này chỉ gây khó hiểu.
        if self.lich_khac and ngon_ngu.so().get("tap_quan", "viet") == "viet":
            flags.append({"loai": "lich_viet_trung", "chi_tiet": L("co.lich_viet_trung_" + ("trung" if inp.lich == "trung" else "viet"), (
                "Ngày sinh này rơi vào đợt âm lịch Việt Nam (UTC+7) và lịch Trung Quốc (UTC+8) lệch nhau: "
                + ("lá số đang xem theo lịch Trung Quốc theo lựa chọn của bạn" if inp.lich == "trung"
                   else "lá số đang xem theo lịch Việt Nam") + " — đổi lịch sẽ ra tháng/ngày âm khác, nên Mệnh, "
                "Cục và lời luận có thể khác."))})
        if self.lich_mien_nam:
            flags.append({"loai": "lich_am_mien_nam", "chi_tiet": L("co.lich_am_mien_nam", (
                "Ngày âm đổi theo lịch miền Nam thời 1960–1975 (tính theo UTC+8): "
                f"ứng với dương lịch {self.duong_goc.strftime('%d/%m/%Y')}."), ngay=self.duong_goc.strftime("%d/%m/%Y"))})
        if self.doi_mat_troi is not None and self.gio_chuan_truoc is not None:
            flags.append({"loai": "gio_sinh_mat_troi", "chi_tiet": L("co.gio_sinh_mat_troi", (
                f"Lá số lập theo GIỜ MẶT TRỜI THỰC ở {self.ten_noi} (bạn chọn): {tb.calendar_dt.strftime('%H:%M')} "
                f"({'+' if self.doi_mat_troi >= 0 else '−'}{abs(self.doi_mat_troi)} phút so với giờ chuẩn {self.gio_chuan_truoc.strftime('%H:%M')}, "
                f"theo kinh độ và phương trình thời gian), giờ {_CHI[timebase.chi_gio(tb.calendar_dt)]}. Phần lớn sách Việt lập theo giờ "
                "đồng hồ — đổi lại ở khung Trường phái."), noi=_ten.ten("tinh", self.ten_noi or ""), gio=tb.calendar_dt.strftime("%H:%M"),
                lech=f"{'+' if self.doi_mat_troi >= 0 else '−'}{abs(self.doi_mat_troi)}", gio_chuan=self.gio_chuan_truoc.strftime("%H:%M"),
                chi=_ten.ten("chi", _CHI[timebase.chi_gio(tb.calendar_dt)]))})
        elif self.doi_kinh_do is not None:
            flags.append({"loai": "gio_kinh_do", "chi_tiet": L("co.gio_kinh_do", (
                f"Giờ sinh đã chỉnh theo kinh độ {self.ten_noi}: {'+' if self.doi_kinh_do >= 0 else '−'}{abs(self.doi_kinh_do)} phút, thành {tb.calendar_dt.strftime('%H:%M')}."),
                noi=_ten.ten("tinh", self.ten_noi or ""), lech=f"{'+' if self.doi_kinh_do >= 0 else '−'}{abs(self.doi_kinh_do)}", gio=tb.calendar_dt.strftime("%H:%M"))})
        elif self.kinh_do is not None:
            # Khung của tb.calendar_dt: trong nước = kinh tuyến lịch 105°Đ; nước ngoài = giờ chuẩn địa phương (UTC + utc_lich).
            # HTT-1: cảnh báo cho cả thành phố nước ngoài; cùng một phép tính với công tắc (_dich_mat_troi, VSOP87).
            mt, _ = _dich_mat_troi(tb.calendar_dt, self.utc_lich, self.kinh_do)
            if timebase.chi_gio(mt) != timebase.chi_gio(tb.calendar_dt):
                flags.append({"loai": "gio_mat_troi", "chi_tiet": L("co.gio_mat_troi", (
                    f"Theo giờ mặt trời thực ở {self.ten_noi} ({mt.strftime('%H:%M')}), bạn "
                    f"thuộc giờ {_CHI[timebase.chi_gio(mt)]} thay vì giờ "
                    f"{_CHI[timebase.chi_gio(tb.calendar_dt)]}. Lá số vẫn lập theo giờ đồng hồ "
                    "như phần lớn sách Việt; nếu thấy không khớp, hãy xem thêm lá số giờ kia (chọn \"Giờ mặt trời thực\" ở khung Trường phái)."),
                    noi=_ten.ten("tinh", self.ten_noi or ""), gio=mt.strftime("%H:%M"), chi_mt=_ten.ten("chi", _CHI[timebase.chi_gio(mt)]),
                    chi=_ten.ten("chi", _CHI[timebase.chi_gio(tb.calendar_dt)]))})
        if tb.clock_offset is not None and tb.clock_offset != config.CALENDAR_MERIDIAN_TZ:
            flags.append({"loai": "tz_adjusted", "chi_tiet": L("co.tz_adjusted", (
                f"Đồng hồ nơi sinh chạy UTC+{tb.clock_offset:g}; đã quy đổi về kinh "
                f"tuyến lịch UTC+7: {tb.calendar_dt.strftime('%H:%M ngày %d/%m/%Y')}."), utc=f"{tb.clock_offset:g}",
                gio=tb.calendar_dt.strftime("%H:%M"), ngay=tb.calendar_dt.strftime("%d/%m/%Y"))})
        if tb.tz_disputed:
            flags.append({"loai": "tz_disputed", "chi_tiet": L("co.tz_disputed", (
                "Ngày sinh nằm trong giai đoạn nguồn sử liệu về múi giờ mâu thuẫn — "
                "cần đối chiếu cả hai giả thiết."))})
        if timebase.sat_bien_gio_ty(tb.calendar_dt):
            flags.append({"loai": "ty_edge", "chi_tiet": L("co.ty_edge", (
                "Giờ sinh sát ranh giới giờ Tý (23:00–00:59) — trụ ngày nhạy với "
                "sai số vài phút và với quy ước ranh giới chưa chốt."))})
        if inp.do_tin_gio is not HourConfidence.EXACT:
            flags.append({"loai": "hour_confidence",
                          "chi_tiet": L("co.hour_confidence." + inp.do_tin_gio.value, LOI_DO_TIN_GIO[inp.do_tin_gio.value])})

        # Sát Tết: cách mùng 1 âm ≤ 2 ngày (về cả hai phía) → năm can chi nhạy cảm
        try:
            d1, m1, y1 = lunar.lunar_to_solar(1, 1, ly, 0, tuvi_an_sao.tz_cua(inp.lich))
            tet_nam_nay = _dt.date(y1, m1, d1)
            d2, m2, y2 = lunar.lunar_to_solar(1, 1, ly + 1, 0, tuvi_an_sao.tz_cua(inp.lich))
            tet_nam_sau = _dt.date(y2, m2, d2)
            khoang = min(abs((ngay_kinh_tuyen - tet_nam_nay).days),
                         abs((tet_nam_sau - ngay_kinh_tuyen).days))
            if khoang <= _TET_EDGE_DAYS:
                flags.append({"loai": "tet_edge", "chi_tiet": L("co.tet_edge", (
                    f"Sinh cách mùng 1 Tết {khoang} ngày — năm can chi đổi ngay tại "
                    "ranh giới này. Sai ngày sinh một ngày là sai cả lá số."), so=khoang)})
        except ValueError:
            pass
        return flags


@router.post("/tuan-triet")
def api_tuan_triet(inp: TuanTrietInput) -> dict:
    dv = _DauVao(inp)
    ld, lm, ly, leap = dv.am
    can, chi = dv.can, dv.chi

    # ---- 3. Tuần/Triệt qua engine gốc (vendor nguyên văn) -----------------
    che_do = inp.che_do or (
        tuan_triet_vendor.PHAI[inp.truong_phai]["che_do"] if inp.truong_phai else "hep"
    )
    tt = tuan_triet_vendor.phan_tich(can, chi, che_do, inp.truong_phai)

    ngay_cc: str | None = None
    if config.TY_BOUNDARY_POLICY is not None:
        ngay_cc = timebase.ngay_can_chi(dv.tb.calendar_dt).isoformat()

    return {
        "engine_version": ENGINE_VERSION,
        "pham_vi": "tuan_triet_only",
        "duong_lich_goc": dv.duong_goc.isoformat(),
        "duong_lich_kinh_tuyen": dv.ngay_kinh_tuyen.isoformat(),
        "mui_gio_dong_ho": dv.tb.clock_offset,
        "am_lich": {"ngay": ld, "thang": lm, "nam": ly, "nhuan": leap},
        "can_chi_nam": {"can": can, "chi": chi},
        "gioi_tinh": inp.gender,
        "ngay_can_chi": ngay_cc,
        "ty_boundary_policy": (config.TY_BOUNDARY_POLICY.value
                               if config.TY_BOUNDARY_POLICY else None),
        "tuan_triet": tt if ngon_ngu.la_viet() else tuvi_hien.tuan_triet(tt),
        "co_canh_bao": dv.flags,
    }


def _sao(s: dict) -> dict:
    return {"ten": s["name"], "do_sang": s["brightness"] or None, "tu_hoa": s["mutagen"] or None}


@lru_cache(maxsize=1)
def _trang_sao_cung() -> dict[tuple[str, str], str]:
    """(chính tinh, tên cung) → slug trang kiến thức "sao ở cung" (một nguồn với mục lục kiến thức)."""
    return dict(trang_tuvi.ds_sao_cung())


def _phu(s: dict) -> dict:
    # loai = phân nhóm của iztro: soft (cát), tough (sát), lucun, tianma, flower, helper, adjective
    return {**_sao(s), "loai": s["type"]}


def _ds_doc(s: dict, nam_phai: str | None) -> str | None:
    """Độ sáng dùng để ĐỌC lời: bảng Nam phái; bản Hoa / Hàn đọc theo bảng phái Trung (cùng bảng với lá số vẽ)."""
    b = s.get("brightness")
    return ({"Hạn": "Hãm", "Lợi": "Bình", "Bất": "Bình"}.get(b, b) or nam_phai) if ngon_ngu.do_sang_trung() else nam_phai


def _giai_nghia_sao(ten: str, do_sang: str | None, cung: str) -> dict | None:
    """Lời đời thường cho thẻ chi tiết cung: điều thường thấy ở bạn + một việc nên làm, theo sao × cung × sáng/hãm
    (Nam phái); tên sao, độ sáng, tính chất sao ở `can_cu` (rà chung chung đợt 2)."""
    return the_cung.loi_sao_cung(ten, cung, do_sang)


def _nghia_sao_nho(p: dict) -> dict[str, dict]:
    """KT-TT: nghĩa ngắn của tạp diệu + sao bốn vòng đang đứng trong cung (KB `sao_nho`; bản Anh qua bản phủ
    en/tuvi_kb.json — khoá vẫn là MÃ tên sao, tên hiển thị ở `ten_hien`)."""
    ten = [x["name"] for x in p["adjectiveStars"]] + [p["changsheng12"], p["boshi12"], p["jiangqian12"], p["suiqian12"],
                                                      tuvi_thai_tue_vn.ten_nam_phai(p["suiqian12"])]
    ra = {t: {"nhom": m["nhom"], "y_nghia": m["y_nghia"], "do_tin": m["do_tin"]}
          for t in dict.fromkeys(ten) if t and (m := tuvi_kb.sao_nho(t))}
    # KT-TT3: phụ tinh ở chính cung này theo Toàn Thư quyển 3 (6 cung về việc và nếp sống) — tóm ý + nguyên văn.
    for x in p["minorStars"]:
        if (m := tuvi_kb.phu_tinh_cung(x["name"], p["name"])):
            ra[x["name"]] = {"nhom": L("tuvi.sao_nho.phu_tinh_cung", "Phụ tinh ở cung này"), "y_nghia": m["y"], "trich": m["trich"], "do_tin": "co_thu"}
    return ra


_VAI_TRO_CAP = {t: cap for cap in ("Địa Không - Địa Kiếp", "Kình Dương - Đà La", "Văn Xương - Văn Khúc", "Lộc Tồn - Thiên Mã")
                for t in cap.split(" - ")}


def _vai_tro_sao(p: dict) -> dict[str, dict]:
    """D3 "chạm vào sao": vai trò · thế mạnh · cần lưu ý · gợi ý của sao đang đứng trong cung (KB `tuvi_phi_hoa_kb.vai_tro_sao`
    — 14 chính tinh + bốn cặp phụ tinh; lời có sẵn, trước chưa đoạn mã nào đọc). Khoá = MÃ tên sao; sao không có mục thì
    không có khoá. Chỉ hiển thị ở thẻ sao, không đổi mức nào."""
    from app.kb import tuvi_phi_hoa_kb as pk  # noqa: PLC0415
    ra = {}
    for x in p["majorStars"] + p["minorStars"]:
        m = pk.vai_tro_sao(_VAI_TRO_CAP.get(x["name"], x["name"]))
        if m:
            ra[x["name"]] = {k: m[k] for k in ("vai_tro", "the_manh", "can_luu_y", "goi_y") if m.get(k)}
    return ra


def _do_sang_phu(p: dict) -> dict[str, str]:
    """TV-NP2: độ sáng lối Việt của phụ tinh, tạp diệu, Đại/Tiểu Hao (vòng Bác sĩ) và Hoá Kỵ trong cung
    — chỉ những sao sách có luận đắc/hãm ở cung đó."""
    chi = p["earthlyBranch"]
    ten = [x["name"] for x in p["minorStars"] + p["adjectiveStars"]] + [p["boshi12"]]
    if any(x["mutagen"] == "Kỵ" for x in p["majorStars"] + p["minorStars"]):
        ten.append("Hóa Kỵ")
    return {t: m for t in ten if (m := tuvi_do_sang_vn.do_sang_phu(t, chi))}


def _bo_sung(dv: "_DauVao", la: dict, gioi_tinh: str) -> dict:
    """VZ-1: thông tin phần giữa lá số + Tuần/Triệt Nam phái (đóng giữa hai cung)."""
    na = can_chi.nap_am(dv.can, dv.chi)
    i = tuan_triet_vendor.chi_so_hoa_giap(dv.can, dv.chi)
    tuan, triet = tuan_triet_vendor.TUAN[i // 10], tuan_triet_vendor.TRIET[i % 10]
    nam = "Dương" if can_chi.la_duong_can(dv.can) else "Âm"
    return {
        "menh_nap_am": na,
        "am_duong": {"nam_sinh": nam, "nhan": f"{nam} {'Nam' if gioi_tinh == 'nam' else 'Nữ'}",
                     "ly": can_chi.am_duong_ly(dv.can, la["earthlyBranchOfSoulPalace"])},
        "menh_cuc": can_chi.menh_cuc(na["hanh"], can_chi.hanh_cuc(la["fiveElementsClass"])),
        "tuan_triet": {"tuan": [tuan_triet_vendor.CHI[c] for c in tuan],
                       "triet": [tuan_triet_vendor.CHI[c] for c in triet]},
    }


@router.post("/an-sao")
def api_an_sao(inp: TuanTrietInput) -> dict:
    """SPEC-005 — lá số an sao đầy đủ qua iztro chạy cục bộ (Tử Vi Đẩu Số).

    Cùng đường tiền xử lý với /tuan-triet (âm→dương, múi giờ lịch sử, cờ). Giờ Tý
    tử vi THEO IZTRO (23:00 sang ngày mới, quyết định 2026-08-15) — người sinh
    23:00–23:59 luôn bị gắn cờ `ty_conflict` vì thần số/bát tự dùng quy ước khác.
    """
    dv = _DauVao(inp)
    cal = dv.tb.calendar_dt
    ti = tuvi_an_sao.time_index(cal.hour, cal.minute)
    try:
        la = tuvi_an_sao.an_sao_tho(cal.date(), ti, inp.gender, "vi-VN", tz_lich=dv.tz_lich, **dv.tuy_chon)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)

    flags = list(dv.flags)
    if ti == 12:
        flags.append({"loai": "ty_conflict", "chi_tiet": L("tuvi_ls.co.ty_conflict", (
            "Sinh 23:00–23:59: tử vi (theo iztro) tính là giờ Tý của NGÀY HÔM SAU, "
            "còn thần số học/bát tự ở đây tính vẫn là ngày hôm đó. Hai phần có thể "
            "lệch ngày — đây là quy ước, không phải lỗi."))})
    flags.append({"loai": "nam_phai", "chi_tiet": L("tuvi_ls.co.nam_phai", (
        "An sao theo iztro (Tử Vi Đẩu Số). Chính tinh, tứ hoá khớp aov.cc; bộ phụ "
        "tinh Nam phái (Việt) chưa được đối chiếu đầy đủ. Tuần/Triệt theo lối Việt (đóng giữa "
        "hai cung)."))})

    ld, lm, ly, leap = dv.am
    viet = ngon_ngu.la_viet()
    kq = {
        "engine_version": ENGINE_VERSION,
        "pham_vi": "an_sao_day_du",
        "iztro": la["iztro"],
        "duong_lich_goc": dv.duong_goc.isoformat(),
        "duong_lich_kinh_tuyen": dv.ngay_kinh_tuyen.isoformat(),
        "mui_gio_dong_ho": dv.tb.clock_offset,
        "gio_chi_so": ti,
        "gio": la["time"],
        "khoang_gio": la["timeRange"],
        "am_lich": {"ngay": ld, "thang": lm, "nam": ly, "nhuan": leap},
        "am_lich_iztro": la["lunarDate"],
        "tu_tru": la["chineseDate"],
        "can_chi_nam": {"can": dv.can, "chi": dv.chi},
        "gioi_tinh": inp.gender,
        "ngu_hanh_cuc": la["fiveElementsClass"],
        "menh_chu": la["soul"],
        "than_chu": la["body"],
        "chi_cung_menh": la["earthlyBranchOfSoulPalace"],
        "chi_cung_than": la["earthlyBranchOfBodyPalace"],
        **_bo_sung(dv, la, inp.gender),
        "cung": [{
            "ten": p["name"], "can": p["heavenlyStem"], "chi": p["earthlyBranch"],
            # isOriginalPalace của iztro là Lai nhân cung (來因宮), KHÔNG phải cung Mệnh.
            "la_menh": p["name"] == "Mệnh", "la_than": p["isBodyPalace"],
            "la_lai_nhan": p["isOriginalPalace"],
            "chinh_tinh": [{**_sao(x), "do_sang_nam_phai": (ds := tuvi_do_sang_vn.do_sang(x["name"], p["earthlyBranch"])),
                            "giai_nghia": _giai_nghia_sao(x["name"], _ds_doc(x, ds), p["name"]),
                            **({"do_sang_doc": _ds_doc(x, ds)} if ngon_ngu.do_sang_trung() else {}),
                            "trang_sao_cung": _trang_sao_cung().get((x["name"], p["name"]))}
                           for x in p["majorStars"]],
            "phu_tinh": [{**_phu(x), "do_sang_nam_phai": tuvi_do_sang_vn.do_sang_phu(x["name"], p["earthlyBranch"])}
                         for x in p["minorStars"]],
            "tap_dieu": [x["name"] for x in p["adjectiveStars"]],
            "nghia_sao_nho": _nghia_sao_nho(p),
            "vai_tro_sao": _vai_tro_sao(p),
            "truong_sinh": p["changsheng12"], "bac_si": p["boshi12"],
            "tuong_tien": p["jiangqian12"], "tue_tien": p["suiqian12"],
            "thai_tue_nam_phai": tuvi_thai_tue_vn.ten_nam_phai(p["suiqian12"]),
            # TV-HOA-HAN: năm (âm lịch) đầu / cuối hạn = năm âm lập lá + tuổi mụ − 1 — để nhảy năm xem tới đúng hạn.
            "dai_han": {"tu_tuoi": p["decadal"]["range"][0], "den_tuoi": p["decadal"]["range"][1],
                        "tu_nam": dv.am_lap[2] + p["decadal"]["range"][0] - 1,
                        "den_nam": dv.am_lap[2] + p["decadal"]["range"][1] - 1},
            "tieu_han_tuoi": p["ages"],
            "do_sang_phu": _do_sang_phu(p),
        } for p in la["palaces"]],
        # KB-TV3: `dieu_kien_dat` = điều kiện có / điểm cộng / điểm trừ (dữ kiện đã tính, chữ từ KB, chỉ thuật ngữ).
        "cach_cuc": [{**sach_xua.bo_co_ca_nang(tuvi_kb.cach_cuc(c["ma"]) or {}), "cung_lien_quan": c["cung"], "sat_hoi": c["sat_hoi"],
                      "dieu_kien_dat": tuvi_kb.dieu_kien_dat(c["du_kien"]) if viet else tuvi_hien.dieu_kien_dat(c["du_kien"])}
                     for c in tuvi_cach_cuc.nhan_dien(la)],
        "cach_cuc_luu_y": tuvi_kb.luu_y_pha_cach() if viet else L("tuvi_ls.cach_cuc_luu_y", tuvi_kb.luu_y_pha_cach()),
        # TV-ZW "Cùng sao Mệnh": tỉ lệ thời điểm sinh (mẫu 1940–2010 × 12 canh) có cùng chính tinh cung Mệnh — không
        # phải thống kê dân số. Không biết giờ sinh → cung Mệnh là tạm, không hiện.
        "cung_sao_menh": None if inp.do_tin_gio is HourConfidence.UNKNOWN else cung_sao_menh.tu_la_so(la),
        "phai": dv.phai,
        "co_canh_bao": flags,
    }
    # SX-1: câu sách xưa ứng với lá số này (chỉ chọn câu đã có trong KB; không biết giờ sinh thì cung là tạm → không hiện).
    kq["sach_xua"] = [] if inp.do_tin_gio is HourConfidence.UNKNOWN else sach_xua.tuvi(kq["cach_cuc"], kq["cung"])
    # SX-C: lời Toàn Thư về từng sao ở từng cung của đúng lá số (ba nhóm A / B / C đã nói giảm; chưa đủ 18 tuổi bỏ nhóm C).
    # Chỉ bản Việt (lời đã nói giảm chưa có bản dịch).
    kq["sach_ghi"] = None if inp.do_tin_gio is HourConfidence.UNKNOWN or not viet else sach_ghi_mon.tuvi(
        kq["cung"], hoan_canh.tuoi_tron(dv.duong_goc, config.hom_nay_vn()))
    return kq if viet else tuvi_hien.la_so(kq)


class VanHanInput(BaseModel):
    """VZ-1 — lớp vận hạn phủ lên lá số: đại hạn + lưu niên (tên cung lưu, sao lưu, tứ hoá) + tiểu hạn."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    nam_xem: int | None = Field(default=None, ge=1900, le=2100,
                                description="Năm xem (lấy giữa năm 1/7 để chắc nằm trong năm âm đó)")
    ngay_xem: _dt.date | None = None


@router.post("/van-han")
def api_van_han(inp: VanHanInput) -> dict:
    dv = _DauVao(inp.la_so)
    cal = dv.tb.calendar_dt
    ti = tuvi_an_sao.time_index(cal.hour, cal.minute)
    if inp.ngay_xem:
        ngay = inp.ngay_xem
    elif inp.nam_xem:
        ngay = _dt.date(inp.nam_xem, 7, 1)
    else:
        ngay = config.hom_nay_vn()
    # GIAO-NAM: năm của lưu niên đổi ở Tết, không ở 1/1 (cùng lịch với lá số) — nhãn năm phải đúng năm đã tính.
    nam_am = lunar.nam_am(ngay, tuvi_an_sao.tz_cua(inp.la_so.lich))
    try:
        vh = tuvi_an_sao.van_han(cal.date(), ti, inp.la_so.gender, ngay, chi_tiet=True, tz_lich=dv.tz_lich,
                                 thang_nhuan=dv.tuy_chon["thang_nhuan"], lich=dv.tuy_chon["lich"])
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    can, chi = lunar.can_chi_nam(nam_am)
    return {"engine_version": ENGINE_VERSION, "ngay_xem": ngay.isoformat(), "nam_xem": nam_am,
            "can_chi_nam_xem": f"{can} {chi}" if ngon_ngu.la_viet() else tuvi_hien.can_chi(f"{can} {chi}"), **vh}


class LuuNguyetInput(BaseModel):
    """TV-LN — lưu nguyệt cả năm âm theo phái `la_so.luu_nguyet` (kèm cung tháng của mọi phái để so)."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    nam_am: int | None = Field(default=None, ge=1900, le=2100, description="Năm âm lịch; mặc định năm âm hiện tại")


@router.post("/luu-nguyet")
def api_luu_nguyet(inp: LuuNguyetInput) -> dict:
    dv = _DauVao(inp.la_so)
    cal = dv.tb.calendar_dt
    nam = inp.nam_am
    if nam is None:
        nam = lunar.nam_am(config.hom_nay_vn(), tuvi_an_sao.tz_cua(inp.la_so.lich))
    sinh = {"ngay": cal.date(), "ti": tuvi_an_sao.time_index(cal.hour, cal.minute), "gioi_tinh": inp.la_so.gender,
            "tz_lich": dv.tz_lich, **dv.tuy_chon}
    try:
        kq = luan_luu_nguyet.lap_nam(sinh, nam, inp.la_so.luu_nguyet)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    kq = {"engine_version": ENGINE_VERSION, **kq,
          "cac_phai": {k: {"ten": v["ten"], "cach_tinh": v["cach_tinh"], "nguon": v["nguon"]}
                       for k, v in calc_luu_nguyet.PHAI.items()}}
    return kq if ngon_ngu.la_viet() else tuvi_hien.luu_nguyet(kq)


class HoiTVInput(BaseModel):
    """Hỏi đáp Tử vi (HH-2). `la_so` tuỳ chọn: câu hỏi chung (sao × cung, thuật ngữ) không cần."""
    model_config = ConfigDict(extra="forbid")

    cau_hoi: str = Field(min_length=2, max_length=500)
    che_do: Literal["tham_khao", "chi_tiet"] = "tham_khao"
    la_so: TuanTrietInput | None = None
    ngay_xem: _dt.date | None = Field(default=None, description="Ngày xem hạn; mặc định hôm nay (giờ VN)")
    # LG-ĐS: ý định web tìm được ở kho vectơ (tim_y_dinh_gan). Chỉ mã trong Y_DINH_CAU_HINH, chỉ áp khi từ khoá không
    # nhận ra; mã lạ bị bỏ qua (không lỗi). Không bao giờ vượt bộ chặn khủng hoảng / ngoài phạm vi.
    y_dinh_goi_y: str | None = Field(default=None, pattern=r"^[a-z_]{2,40}$")
    # EN-ALL GĐ 4: lá số gửi kèm là của NGƯỜI THÂN (web: đang xem người thân) → lời ngôi thứ ba, dòng mở đầu nói rõ.
    nguoi_than: bool = False


@router.post("/hoi")
def api_hoi(inp: HoiTVInput, background: BackgroundTasks, request: Request) -> dict:
    """Phân loại → (lá số + vận hạn qua iztro) → gói bằng chứng KB → trả lời template."""
    sinh, flags = None, []
    if inp.la_so is not None:
        dv = _DauVao(inp.la_so)
        cal = dv.tb.calendar_dt
        ti = tuvi_an_sao.time_index(cal.hour, cal.minute)
        sinh = {"ngay": cal.date(), "ti": ti, "gioi_tinh": inp.la_so.gender, "tz_lich": dv.tz_lich, **dv.tuy_chon,
                "luu_nguyet": inp.la_so.luu_nguyet,
                "gio_tam": inp.la_so.do_tin_gio is HourConfidence.UNKNOWN}   # SX-H: giờ tạm → không chọn câu sách xưa
        # HC-2d: điều người dùng tự khai — khoá riêng (không vào bài đọc làm gói bằng chứng gửi AI); lá số người thân
        # không mang điều khai của người dùng.
        if inp.la_so.khai() and not inp.nguoi_than:
            sinh["_khai"] = inp.la_so.khai()
        flags = list(dv.flags)
        if ti == 12:
            flags.append({"loai": "ty_conflict", "chi_tiet": L("hoi.tv.co.ty_conflict", (
                "Sinh 23:00–23:59: tử vi (theo iztro) tính là giờ Tý của NGÀY HÔM SAU — "
                "lá số có thể khác trang dùng quy ước khác."))})
    try:
        # EN-AI: câu gõ tự do tiếng Anh — lớp phân loại AI (tắt mặc định; env HOI_PHAN_LOAI_AI + công tắc quản trị
        # qua header x-phan-loai-ai) chỉ gán nhãn an toàn / chủ đề; câu trả lời vẫn do engine dựng.
        with phan_loai_en.ap_dung(inp.cau_hoi.strip(), "tuvi", request.headers.get("x-phan-loai-ai") == "1"):
            kq = hoidap_tv.tra_loi(inp.cau_hoi.strip(), inp.che_do, sinh=sinh, ngay_xem=inp.ngay_xem,
                                   y_dinh_goi_y=inp.y_dinh_goi_y, nguoi_than=inp.nguoi_than)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
    kq["co_canh_bao"] = flags + kq["co_canh_bao"]
    background.add_task(nhat_ky.ghi_huyenhoc, "tuvi", inp.cau_hoi, kq, inp.la_so is not None)
    van_td = (kq.get("cau_tra_loi", "") if ngon_ngu.la_viet()
              else "\n".join([kq.get("cau_tra_loi", ""), *(x for x in (kq.get("can_cu") or []) if isinstance(x, str))]))
    return {"engine_version": ENGINE_VERSION, **kq, "thuat_ngu": tu_dien.nhan_dien(van_td, "tuvi")}


_MaMau = Annotated[str, StringConstraints(pattern=r"^[a-z0-9_.+-]{3,60}$")]


class _Phieu(BaseModel):
    model_config = ConfigDict(extra="forbid")

    dung: int = Field(ge=0, le=10_000_000)
    chua_dung: int = Field(ge=0, le=10_000_000)


class LuanGiaiInput(BaseModel):
    """LG — luận giải toàn bộ theo chương (không lưu)."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    ngay_xem: _dt.date | None = None
    # SAO-2: bản xem trước khi thu Sao — chỉ diễn đạt AI N chương đầu (web cắt phần còn lại).
    dien_dat_toi_da: int | None = Field(default=None, ge=0, le=13)
    # LG-ĐS tầng HỌC: bảng tỉ lệ "thấy đúng" công khai theo mã mẫu (web lấy từ Supabase, ≥ 30 phiếu) và phiếu của
    # chính người đang xem. Chỉ xếp lại / hạ hộp, không sinh câu mới.
    trong_so: dict[_MaMau, _Phieu] | None = Field(default=None, max_length=5000)
    ca_nhan: dict[_MaMau, Literal["dung", "chua_dung"]] | None = Field(default=None, max_length=500)


@router.post("/luan-giai")
def api_luan_giai(inp: LuanGiaiInput) -> dict:
    from app.luangiai import toan_bo
    from app.narrative import luan_giai_van
    dv = _DauVao(inp.la_so)
    cal = dv.tb.calendar_dt
    sinh = {"ngay": cal.date(), "ti": tuvi_an_sao.time_index(cal.hour, cal.minute), "gioi_tinh": inp.la_so.gender,
            "tz_lich": dv.tz_lich, **dv.tuy_chon, "luu_nguyet": inp.la_so.luu_nguyet, **inp.la_so.khai()}
    trong_so = {k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None
    try:
        bc = toan_bo.tuvi(sinh, ngay_xem=inp.ngay_xem, trong_so=trong_so, ca_nhan=inp.ca_nhan)
        if inp.la_so.do_tin_gio is HourConfidence.UNKNOWN:
            bc = toan_bo.gan_gio_tam(bc, "tuvi")
        bc = luan_giai_van.gan_thuat_ngu(luan_giai_van.dien_dat(bc, toi_da=inp.dien_dat_toi_da))
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    cach_doc_tai.thu_gon(bc)          # CD-C: thẻ "Các cách đọc khác" tải khi mở (route bên dưới)
    return {"engine_version": ENGINE_VERSION, **bc, "co_canh_bao": list(dv.flags)}


@router.post("/luan-giai/cach-doc")
def api_luan_giai_cach_doc(inp: LuanGiaiInput) -> dict:
    """CD-C: thẻ đầy đủ của khối "Các cách đọc khác" — cùng đầu vào, cùng bộ tính với /luan-giai (không diễn đạt AI).
    Web lọc chương theo quyền đọc (SAO-2) trước khi trả trình duyệt."""
    from app.luangiai import toan_bo
    dv = _DauVao(inp.la_so)
    cal = dv.tb.calendar_dt
    sinh = {"ngay": cal.date(), "ti": tuvi_an_sao.time_index(cal.hour, cal.minute), "gioi_tinh": inp.la_so.gender,
            "tz_lich": dv.tz_lich, **dv.tuy_chon, "luu_nguyet": inp.la_so.luu_nguyet, **inp.la_so.khai()}
    trong_so = {k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None
    try:
        bc = toan_bo.tuvi(sinh, ngay_xem=inp.ngay_xem, trong_so=trong_so, ca_nhan=inp.ca_nhan)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    return {"engine_version": ENGINE_VERSION, "chuong": cach_doc_tai.chi_the(bc)}


# ------------------------------------------------------------------ MAU6: lá số minh hoạ đọc từng bước
@router.get("/la-so-mau")
def api_la_so_mau() -> dict:
    from app.luangiai import la_so_mau
    return {"engine_version": ENGINE_VERSION, "ds": la_so_mau.danh_sach()}


@router.get("/la-so-mau/{slug}")
def api_la_so_mau_chi_tiet(slug: str) -> dict:
    from app.luangiai import la_so_mau
    try:
        d = la_so_mau.doc(slug)
    except KeyError:
        raise loi_http.loi(404, "khong_co_la_so_mau", "Không có lá số mẫu này")
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    return {"engine_version": ENGINE_VERSION, **d}

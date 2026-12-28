# -*- coding: utf-8 -*-
"""CD-3 — POST /v1/chan-dung: "Chân dung tổng hợp" — bạn là người thế nào qua năm cách xem (Tử vi · Bát tự · Thần số · Chiêm tinh ·
Nhân tướng). Lá số bắt buộc; họ tên (hai con số theo tên) và khảo sát gương mặt tuỳ chọn — thiếu cái nào thì bớt cách xem ấy.
Không lưu gì, họ tên không ra đầu ra;
tiền xử lý thời gian dùng lại `_DauVao` (một bộ tính) như Thời gian tới."""
from __future__ import annotations

import datetime as _dt
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.calc import tuvi_an_sao
from app.config import ENGINE_VERSION
from app.luangiai import chan_dung_tong_hop as CD
from app.nhan_tuong_api import _kiem_tra_loi
from app.tuvi_api import HourConfidence, TuanTrietInput, _DauVao, _loi_an_sao, _MaMau, _Phieu

router = APIRouter(tags=["chan-dung"])
_VN = _dt.timezone(_dt.timedelta(hours=7))


class ChanDungInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    la_so: TuanTrietInput
    tra_loi: dict[str, str] = Field(default_factory=dict)
    ho_ten: str | None = Field(default=None, max_length=80)
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"
    ngay_xem: _dt.date | None = None
    dien_dat_toi_da: int | None = Field(default=None, ge=0, le=13)     # SAO-2 gửi kèm; báo cáo này không diễn đạt AI
    trong_so: dict[_MaMau, _Phieu] | None = Field(default=None, max_length=5000)
    ca_nhan: dict[_MaMau, Literal["dung", "chua_dung"]] | None = Field(default=None, max_length=500)

    @field_validator("tra_loi")
    @classmethod
    def _v(cls, v):
        return _kiem_tra_loi(v)


@router.post("/v1/chan-dung")
def api_chan_dung(inp: ChanDungInput) -> dict:
    hom_nay = inp.ngay_xem or _dt.datetime.now(_VN).date()
    dv = _DauVao(inp.la_so)
    cal = dv.tb.calendar_dt
    khai = inp.la_so.khai()       # HC-2e: điều người dùng tự khai — chỉ đổi lời / gập phần không hợp hoàn cảnh; không lưu
    tv_sinh = {"ngay": cal.date(), "ti": tuvi_an_sao.time_index(cal.hour, cal.minute), "gioi_tinh": inp.la_so.gender,
               "tz_lich": dv.tz_lich, **dv.tuy_chon, "luu_nguyet": inp.la_so.luu_nguyet, **khai}
    bt_sinh = {"lich": cal, "gioi_tinh": inp.la_so.gender, "gio_ty": inp.la_so.gio_ty, "utc_lich": dv.utc_lich, **khai}
    ls, biet_gio = inp.la_so, inp.la_so.do_tin_gio is not HourConfidence.UNKNOWN
    noi_sinh = ls.mui_gio if ls.noi_sinh == "nuoc_ngoai" else ls.noi_sinh
    noi = {"gio_sinh": ls.birth_time, "noi_sinh": noi_sinh, **({"vung_vn": ls.vung.value} if ls.vung and ls.vung.value in ("north", "south") else {})}
    try:
        bc = CD.lap(tv_sinh, bt_sinh, inp.tra_loi, hom_nay, ho_ten=inp.ho_ten, quy_uoc=inp.quy_uoc_duong_doi, ngay_sinh=dv.duong_goc,
                    noi=noi if noi_sinh else None, biet_gio=biet_gio,
                    trong_so={k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None, ca_nhan=inp.ca_nhan)
    except tuvi_an_sao.AnSaoLoi as e:
        raise _loi_an_sao(e)
    except ValueError as e:
        raise HTTPException(422, detail=str(e))
    # KT-2: không biết giờ sinh (hồ sơ gửi giờ tạm) → dải nhắc đầu bài như Luận giải Tử vi / Bát tự; trước đó ma trận hiện như chắc chắn.
    if not biet_gio:
        from app.luangiai import toan_bo  # noqa: PLC0415
        bc = toan_bo.gan_gio_tam(bc, "tuvi")
    return {"engine_version": ENGINE_VERSION, **bc, "co_canh_bao": list(dv.flags)}

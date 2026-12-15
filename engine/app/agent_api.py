# -*- coding: utf-8 -*-
"""ĐO-6 — Cửa cho agent: MỘT đường để bot / agent ngoài hỏi tri thức của engine, thay cho việc tự đọc kho riêng.

Ba route dưới `/v1/agent`, đều cần thêm khoá riêng `x-agent-key` = env `ENGINE_AGENT_KEY` (ngoài khoá dịch vụ chung):

- `POST /v1/agent/hoi`     — trả lời một câu. Engine tự chọn môn theo sổ ý định chung (hoặc agent nêu `mon`), gọi ĐÚNG
                              route hỏi đáp của môn đó (cùng bộ chặn an toàn, cùng gói bằng chứng, cùng nhật ký hỏi ẩn
                              danh như web), trả câu trả lời + đường dẫn trang + gợi mở sang môn khác.
- `GET  /v1/agent/thuc-the` — tra sổ thực thể (môn:loại:mã → nghĩa ngắn, đường dẫn trang).
- `GET  /v1/agent/y-dinh`   — sổ ý định chung (để agent tự chọn môn nếu muốn).

Cửa ĐÓNG khi chưa đặt `ENGINE_AGENT_KEY` (404). Hạn mức riêng theo khoá: `AGENT_LUOT_PHUT` (mặc định 30) — cửa này không
được thành đường lách hạn mức hỏi đáp của web. Không trả chương trả Sao: chỉ hỏi đáp (phần miễn phí) và tri thức công
khai. Engine không lưu câu hỏi ngoài nhật ký hỏi ẩn danh có sẵn của từng môn.
"""
from __future__ import annotations

import hashlib
import hmac
import os
from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field

from app import gioi_han, ngon_ngu
from app.config import ENGINE_VERSION
from app.kb import so_thuc_the, y_dinh_chung

MON_HOI = ("tuvi", "battu", "kinhdich", "thanso", "phongthuy")
# trang trụ của từng môn (đường dẫn trong site)
TRANG_MON = {"tuvi": "/tu-vi", "battu": "/bat-tu", "kinhdich": "/kinh-dich", "thanso": "/than-so", "phongthuy": "/phong-thuy"}
# ý định chung → môn nên trả lời khi có lá số (Tử vi đọc 12 cung đời sống; nhà cửa sang Phong thuỷ nếu có năm sinh)
MON_THEO_Y_DINH = {"nha_cua": "phongthuy"}

_han_muc = gioi_han.HanMuc(gioi_han._so("AGENT_LUOT_PHUT", 30))


def _khoa_agent(request: Request, x_agent_key: str = Header("")) -> None:
    k = os.environ.get("ENGINE_AGENT_KEY", "")
    if not k:
        raise HTTPException(404, detail="Not Found")
    if not hmac.compare_digest(x_agent_key.encode(), k.encode()):
        raise HTTPException(403, detail="Thiếu hoặc sai khoá agent" if ngon_ngu.la_viet() else "Missing or wrong agent key.")
    if not _han_muc.xin(hashlib.sha256(x_agent_key.encode()).hexdigest()[:16]):
        raise HTTPException(429, detail="Quá hạn mức của cửa agent" if ngon_ngu.la_viet() else "Agent rate limit reached.")


router = APIRouter(prefix="/v1/agent", tags=["agent"], dependencies=[Depends(_khoa_agent)])


class SinhThanSo(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ho_ten: str = Field(min_length=1, max_length=80)
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)


class HoiAgentInput(BaseModel):
    """`la_so`: cùng khuôn lá số của Tử vi / Bát tự (ngày giờ sinh, giới tính, nơi sinh). `than_so`: họ tên + ngày sinh.
    Không có cả hai: câu kiến thức trả lời được; câu về chính người hỏi đi Kinh Dịch (gieo quẻ cho việc đang hỏi)."""
    model_config = ConfigDict(extra="forbid")

    cau_hoi: str = Field(min_length=3, max_length=500)
    mon: Literal["tuvi", "battu", "kinhdich", "thanso", "phongthuy"] | None = None
    la_so: dict | None = None
    than_so: SinhThanSo | None = None


def y_dinh_cua_cau(cau: str) -> str | None:
    """Câu hỏi → mã ý định chung, qua danh mục "điều được hỏi" của hỏi đáp (một nguồn, không luật thứ hai)."""
    from app.hoidap import chung, mo_dau   # noqa: PLC0415
    d = mo_dau.dieu_hoi(chung.chuan_hoa_cau(cau), cau if ngon_ngu.la_viet() else None)
    return y_dinh_chung.tu_ma_rieng("hoi_dap", d["mang"]) if d else None


def chon_mon(inp: HoiAgentInput, y_dinh: str | None) -> str:
    if inp.mon:
        return inp.mon
    if inp.la_so is not None:
        return "tuvi" if MON_THEO_Y_DINH.get(y_dinh or "") != "phongthuy" else "phongthuy"
    if inp.than_so is not None:
        return "thanso"
    return "kinhdich"


def _goi(mon: str, inp: HoiAgentInput, bg: BackgroundTasks, request: Request) -> dict:
    """Gọi ĐÚNG route hỏi đáp của môn (một bộ xử lý — cùng an toàn, cùng nhật ký)."""
    if mon == "tuvi":
        from app import tuvi_api as m
        return m.api_hoi(m.HoiTVInput(cau_hoi=inp.cau_hoi, la_so=inp.la_so), bg, request)
    if mon == "battu":
        from app import battu_api as m
        return m.api_hoi(m.HoiBTInput(cau_hoi=inp.cau_hoi, la_so=inp.la_so), bg, request)
    if mon == "phongthuy":
        from app import phongthuy_api as m
        sinh = None
        if inp.la_so:
            sinh = {k: inp.la_so[k] for k in ("birth_date", "gender") if k in inp.la_so}
            sinh = sinh if "gender" in sinh else None
        return m.api_hoi(m.HoiPTInput(cau_hoi=inp.cau_hoi, sinh=sinh), bg, request)
    if mon == "thanso":
        from app import main as m
        ts = inp.than_so
        return m.api_hoi(m.HoiInput(cau_hoi=inp.cau_hoi, ho_ten=[ts.ho_ten], ngay=ts.ngay, thang=ts.thang, nam=ts.nam,
                                    quy_uoc_duong_doi="tung_phan"), bg, request)
    from app import kinhdich_api as m
    return m.api_hoi(m.HoiKDInput(cau_hoi=inp.cau_hoi), bg, request)


@router.post("/hoi")
def api_hoi(inp: HoiAgentInput, background: BackgroundTasks, request: Request) -> dict:
    y = y_dinh_cua_cau(inp.cau_hoi)
    mon = chon_mon(inp, y)
    try:
        kq = _goi(mon, inp, background, request)
    except (ValueError, TypeError) as e:     # khuôn lá số sai → 422 như route gốc
        raise HTTPException(422, detail=str(e)[:200]) from e
    can_them = list(kq.get("can_them") or [])
    gm = y_dinh_chung.goi_mo(y, mon) if y else None
    return {"engine_version": ENGINE_VERSION, "mon": mon, "ten_mon": y_dinh_chung.ten_mo_dun(mon),
            "y_dinh": ({"ma": y, "ten": y_dinh_chung.tat_ca()[y]["ten"]} if y else None),
            "cau_tra_loi": kq.get("cau_tra_loi", ""), "can_them": can_them,
            # agent dùng để biết câu chưa trả lời được thật sự (thiếu dữ kiện) — không phải lỗi
            "chua_tra_loi": bool(can_them) or not kq.get("cau_tra_loi"),
            "duong": TRANG_MON[mon], "goi_mo": (gm or {}).get("lien_ket", [])}


@router.get("/thuc-the")
def api_thuc_the(q: str = Query(min_length=1, max_length=60), mon: str | None = Query(default=None, pattern=r"^[a-z]+$"),
                 toi_da: int = Query(default=5, ge=1, le=20)) -> dict:
    return {"engine_version": ENGINE_VERSION,
            "ket_qua": [{k: t[k] for k in ("id", "mon", "loai", "ten", "nghia", "duong", "do_tin")}
                        for t in so_thuc_the.tim(q, mon, None, toi_da)]}


@router.get("/y-dinh")
def api_y_dinh() -> dict:
    return {"engine_version": ENGINE_VERSION, "y_dinh": y_dinh_chung.so_day_du()}

# -*- coding: utf-8 -*-
"""Endpoint Bát tự — /v1/battu/la-so (tứ trụ, thập thần, ngũ hành, đại vận) và /v1/battu/hoi.

Dùng chung tiền xử lý thời gian với tử vi (âm→dương, múi giờ lịch sử VN, cờ) qua _DauVao.
Giờ Tý bát tự: SWITCH_AT_0000 (chính sách đã chốt) — khác tử vi (iztro); luôn gắn cờ khi 23:xx.
"""
from __future__ import annotations

import datetime as _dt
from typing import Literal

from app import config, loi_http, ngon_ngu
from app.narrative import phan_loai_en
from app.kb.loi import L
from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from app.luangiai import cach_doc_tai, hoan_canh, sach_ghi_mon, sach_xua
from app.calc import battu, battu_mo_rong, huyen_khong
from app.kb import tu_dien
from app import nhat_ky
from app.config import ENGINE_VERSION, HourConfidence
from app.hoidap import battu as hoidap_bt
from app.kb import battu_kb
from app.kb import battu_doi_song_kb
from app.tuvi_api import TuanTrietInput, _DauVao, _MaMau, _Phieu

router = APIRouter(prefix="/v1/battu", tags=["battu"])


def _sinh(inp: TuanTrietInput) -> tuple[dict, list[dict]]:
    dv = _DauVao(inp)
    flags = [f for f in dv.flags if f["loai"] != "tet_edge"]   # bát tự đổi năm tại Lập xuân, không tại Tết
    if dv.nuoc_ngoai and dv.utc_noi_sinh is None:
        flags.append({"loai": "mui_gio_nuoc_ngoai", "chi_tiet": L("co.mui_gio_nuoc_ngoai", (
            "Chưa khai múi giờ nơi sinh: Bát tự đang so mốc giao tiết theo giờ Việt Nam. Người sinh sát ngày giao tiết "
            "(đầu tháng dương lịch) có thể lệch trụ tháng, trụ năm — khai múi giờ nơi sinh trong hồ sơ để tính đúng."))})
    # HTT-2 H1: điều hậu theo mùa thực nơi sinh — chỉ khi người dùng chọn VÀ nơi sinh ngoài chí tuyến Nam.
    if inp.dieu_hau == "noi_sinh" and dv.vi_do is None:
        raise loi_http.loi(422, "dieu_hau_toa_do", "Điều hậu theo mùa nơi sinh cần nơi sinh có toạ độ (chọn đúng thành phố trong danh sách)")
    nam_ban_cau = inp.dieu_hau == "noi_sinh" and nam_ban_cau_kha_dung(dv.vi_do)
    if nam_ban_cau:
        flags.append({"loai": "dieu_hau_nam_ban_cau", "chi_tiet": L("co.dieu_hau_nam_ban_cau", (
            f"Điều hậu đọc theo mùa thực ở {dv.ten_noi} (Nam bán cầu, bạn chọn): tháng theo lịch tiết khí là mùa hè thì nơi "
            "bạn sinh đang giữa đông và ngược lại — chỉ hành cần bù về khí hậu (cách 1) đổi; tứ trụ, cách cục, cách 2 giữ "
            "nguyên. Đây là thuyết hiện đại, không có trong cổ thư."), noi=dv.ten_noi or "")})
    return {"lich": dv.tb.calendar_dt, "gioi_tinh": inp.gender, "gio_ty": inp.gio_ty, "utc_lich": dv.utc_lich,
            "nam_ban_cau": nam_ban_cau, "_vi_do": dv.vi_do}, flags


CHI_TUYEN_NAM = -23.44


def nam_ban_cau_kha_dung(vi_do: float | None) -> bool:
    """Mùa chỉ đảo rõ ngoài chí tuyến; vùng nhiệt đới Nam bán cầu (Jakarta, Darwin…) không có đông – hè theo nghĩa điều hậu."""
    return vi_do is not None and vi_do <= CHI_TUYEN_NAM


@router.post("/la-so")
def api_la_so(inp: TuanTrietInput) -> dict:
    sinh, flags = _sinh(inp)
    ls = battu.la_so(sinh["lich"], sinh["gioi_tinh"], sinh["gio_ty"], sinh["utc_lich"], nam_ban_cau=sinh["nam_ban_cau"])
    ls["co_canh_bao"] = flags + ls["co_canh_bao"]
    ra = {"engine_version": ENGINE_VERSION, "pham_vi": "bat_tu", "gio_lich": sinh["lich"].isoformat(), **ls,
          "tuy_chon": {"dieu_hau": inp.dieu_hau, "nam_ban_cau_kha_dung": nam_ban_cau_kha_dung(sinh["_vi_do"])},
          "mo_rong": {**battu_mo_rong.mo_rong(ls), "dieu_hau_ctbg": dieu_hau(ls), "cach_cuc_tbct": cach_tbct(ls)},
          "loi_thuong": loi_thuong(ls)}
    ra["sach_xua"] = sach_xua.battu(ls, ra["mo_rong"])       # SX-1: câu sách xưa ứng với lá số (chỉ bản Việt)
    # SX-C: lời sách về thần sát, thập thần, hành ngày sinh (đã nói giảm). Không biết giờ sinh → trụ giờ là tạm, thần sát
    # của trụ giờ sai → không hiện (như Tử vi).
    if ngon_ngu.la_viet():
        ra["sach_ghi"] = None if inp.do_tin_gio is HourConfidence.UNKNOWN else sach_ghi_mon.battu(
            ls, ra["mo_rong"], hoan_canh.tuoi_tron(sinh["lich"].date(), config.hom_nay_vn()), sinh["gioi_tinh"])
    if not ngon_ngu.la_viet():
        from app.luangiai import battu_hien  # noqa: PLC0415 — EN-ALL GĐ 3: câu CALC theo ngôn ngữ (bản Việt không qua đây)
        ra = battu_hien.la_so(ra)
    return ra


def loi_thuong(ls: dict) -> dict | None:
    """Trục 2 UX: một câu lời thường về nhật chủ cho đầu trang /bat-tu (KB đời sống — cùng câu mở chương "Con người bạn")."""
    n = battu_doi_song_kb.nhat_chu(ls["nhat_chu"]["can"])
    return {k: n.get(k) for k in ("hinh_tuong", "chan_dung", "cau_tu_soi")} if n and n.get("chan_dung") else None


def cach_tbct(ls: dict) -> dict:
    """KB-3b: CALC định cách (battu.cach_cuc_tbct) + KB nghĩa, hỷ, kỵ."""
    c = ls["dung_than"]["cach_cuc"]
    return {**c, **(battu_kb.cach_cuc_tbct(c["ma"]) or {})}


def dieu_hau(ls: dict) -> dict | None:
    """KB-3: tra bảng Cùng Thông Bảo Giám (KB) → CALC ghép vai trò → kèm lời mùa của nhật chủ (KB)."""
    b = battu_kb.dieu_hau(ls["nhat_chu"]["can"], ls["tru"][1]["chi"])
    if not b:
        return None
    d = battu_mo_rong.dieu_hau_ctbg(ls, b["can"])
    mua = (battu_kb.nhat_chu(ls["nhat_chu"]["can"]) or {}).get("mua", {}).get(d["mua"])
    return {**d, "mua_y": mua, "trich": b.get("trich"), "nguon": b["nguon"], "trang_thai": b["trang_thai"],
            "can_doi_chieu": b["can_doi_chieu"]}


class LuuNienBTInput(BaseModel):
    """VZ-3 — lưu niên + 12 lưu nguyệt đặt cạnh tứ trụ."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    nam_xem: int | None = Field(default=None, ge=1900, le=2100, description="Mặc định: năm đang đi theo Lập xuân")


@router.post("/luu-nien")
def api_luu_nien(inp: LuuNienBTInput) -> dict:
    sinh, _ = _sinh(inp.la_so)
    ls = battu.la_so(sinh["lich"], sinh["gioi_tinh"], sinh["gio_ty"], sinh["utc_lich"], nam_ban_cau=sinh["nam_ban_cau"])
    # GIAO-NAM: cùng mốc với bài luận (`battu_doi_song._nam_bat_tu` — trưa hôm nay giờ Việt Nam).
    trua = _dt.datetime.combine(config.hom_nay_vn(), _dt.time(12)) - _dt.timedelta(hours=7)
    ra = {"engine_version": ENGINE_VERSION, **battu_mo_rong.luu_nien(ls, inp.nam_xem or huyen_khong.nam_theo_lap_xuan(trua))}
    if not ngon_ngu.la_viet() and ra.get("quan_he"):
        from app.luangiai import battu_hien  # noqa: PLC0415
        ra["quan_he"] = battu_hien.quan_he_ds(ra["quan_he"])
    return ra


class HoiBTInput(BaseModel):
    """Hỏi đáp Bát tự (HH-3). `la_so` tuỳ chọn: câu hỏi chung (nhật chủ, thập thần, thuật ngữ) không cần."""
    model_config = ConfigDict(extra="forbid")

    cau_hoi: str = Field(min_length=2, max_length=500)
    la_so: TuanTrietInput | None = None
    ngay_xem: _dt.date | None = None


@router.post("/hoi")
def api_hoi(inp: HoiBTInput, background: BackgroundTasks, request: Request) -> dict:
    sinh, flags = (None, [])
    if inp.la_so is not None:
        sinh, flags = _sinh(inp.la_so)
        sinh["gio_tam"] = inp.la_so.do_tin_gio is HourConfidence.UNKNOWN   # SX-H: giờ tạm → không chọn câu sách xưa
        if inp.la_so.khai():
            sinh["_khai"] = inp.la_so.khai()    # HC-2d: khoá riêng — không vào bài đọc làm gói bằng chứng gửi AI
    try:
        # EN-AI: câu gõ tự do tiếng Anh — lớp phân loại AI (tắt mặc định; env HOI_PHAN_LOAI_AI + công tắc quản trị
        # qua header x-phan-loai-ai) chỉ gán nhãn an toàn / chủ đề; câu trả lời vẫn do engine dựng.
        with phan_loai_en.ap_dung(inp.cau_hoi.strip(), "battu", request.headers.get("x-phan-loai-ai") == "1"):
            kq = hoidap_bt.tra_loi(inp.cau_hoi.strip(), sinh=sinh, ngay_xem=inp.ngay_xem)
    except ValueError as e:
        raise HTTPException(422, detail=loi_http.chi_tiet_loi(e))
    kq["co_canh_bao"] = flags + kq["co_canh_bao"]
    background.add_task(nhat_ky.ghi_huyenhoc, "battu", inp.cau_hoi, kq, inp.la_so is not None)
    van_td = (kq.get("cau_tra_loi", "") if ngon_ngu.la_viet()
              else "\n".join([kq.get("cau_tra_loi", ""), *(x for x in (kq.get("can_cu") or []) if isinstance(x, str))]))
    return {"engine_version": ENGINE_VERSION, **kq, "thuat_ngu": tu_dien.nhan_dien(van_td, "battu")}


class LuanGiaiBTInput(BaseModel):
    """LG / BT-ĐS — luận giải toàn bộ Bát tự "đời sống" theo chương (không lưu)."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    ngay_xem: _dt.date | None = None
    # SAO-2: bản xem trước khi thu Sao — chỉ diễn đạt AI N chương đầu (web cắt phần còn lại).
    dien_dat_toi_da: int | None = Field(default=None, ge=0, le=13)
    # Tầng HỌC (như Tử vi LG-ĐS): bảng tỉ lệ "thấy đúng" công khai theo mã mẫu (≥ 30 phiếu) + phiếu của chính người
    # đang xem. Chỉ xếp lại / hạ hộp, không sinh câu mới.
    trong_so: dict[_MaMau, _Phieu] | None = Field(default=None, max_length=5000)
    ca_nhan: dict[_MaMau, Literal["dung", "chua_dung"]] | None = Field(default=None, max_length=500)
    # NL-1 ý 4: "hop" = câu tóm tắt chương dựng từ hộp của lá số (mặc định); "kb" = câu KB cũ (công tắc quản trị để đo so).
    tom_tat_kieu: Literal["hop", "kb"] = "hop"


class DoiChieuBTInput(BaseModel):
    """BT-DC — "Cách nào đúng với mình?": câu hỏi nhìn lại năm đã qua (không lưu, không trừ Sao)."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    ngay_xem: _dt.date | None = None


@router.post("/doi-chieu-cach")
def api_doi_chieu_cach(inp: DoiChieuBTInput) -> dict:
    from app.luangiai import battu_doi_chieu
    sinh, flags = _sinh(inp.la_so)
    return {"engine_version": ENGINE_VERSION, **battu_doi_chieu.lap(sinh, inp.ngay_xem), "co_canh_bao": flags}


class BanDoBTInput(BaseModel):
    """BD-1 — Bản đồ lá số: 8 chữ chạm được + lớp thời gian (không lưu, không trừ Sao)."""
    model_config = ConfigDict(extra="forbid")

    la_so: TuanTrietInput
    ngay_xem: _dt.date | None = None


@router.post("/ban-do")
def api_ban_do(inp: BanDoBTInput) -> dict:
    from app.luangiai import battu_ban_do
    sinh, flags = _sinh(inp.la_so)
    kq = hoan_canh.doi_chu(battu_ban_do.lap(sinh, inp.ngay_xem), inp.la_so.khai(), sinh["lich"].date(), inp.ngay_xem or config.hom_nay_vn())
    return {"engine_version": ENGINE_VERSION, **kq, "co_canh_bao": flags}


@router.post("/luan-giai")
def api_luan_giai(inp: LuanGiaiBTInput) -> dict:
    from app.luangiai import toan_bo
    from app.narrative import luan_giai_van
    sinh, flags = _sinh(inp.la_so)
    sinh.update(inp.la_so.khai())       # EN-2 mục 5 + HC-2: chỉ báo cáo đời sống đọc
    trong_so = {k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None
    bc = toan_bo.battu(sinh, ngay_xem=inp.ngay_xem, trong_so=trong_so, ca_nhan=inp.ca_nhan,
                          tom_tat_kieu=inp.tom_tat_kieu)
    if inp.la_so.do_tin_gio is HourConfidence.UNKNOWN:
        bc = toan_bo.gan_gio_tam(bc, "battu")
    bc = luan_giai_van.gan_thuat_ngu(luan_giai_van.dien_dat(bc, toi_da=inp.dien_dat_toi_da))
    cach_doc_tai.thu_gon(bc)          # CD-C: thẻ "Các cách đọc khác" tải khi mở (route bên dưới)
    return {"engine_version": ENGINE_VERSION, **bc, "co_canh_bao": flags}


@router.post("/luan-giai/cach-doc")
def api_luan_giai_cach_doc(inp: LuanGiaiBTInput) -> dict:
    """CD-C: thẻ đầy đủ của khối "Các cách đọc khác" — cùng đầu vào, cùng bộ tính với /luan-giai (không diễn đạt AI)."""
    from app.luangiai import toan_bo
    sinh, _ = _sinh(inp.la_so)
    sinh.update(inp.la_so.khai())
    trong_so = {k: v.model_dump() for k, v in inp.trong_so.items()} if inp.trong_so else None
    bc = toan_bo.battu(sinh, ngay_xem=inp.ngay_xem, trong_so=trong_so, ca_nhan=inp.ca_nhan,
                          tom_tat_kieu=inp.tom_tat_kieu)
    return {"engine_version": ENGINE_VERSION, "chuong": cach_doc_tai.chi_the(bc)}

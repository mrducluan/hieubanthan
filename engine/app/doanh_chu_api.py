# -*- coding: utf-8 -*-
"""API Bậc 2 & 3 cho Chủ Doanh Nghiệp: POST /v1/doanh-chu/doi-ngu."""
from __future__ import annotations

import datetime as dt

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.calc import doanh_chu
from app.calc import phongthuy as pt
from app.luangiai import doanh_chu_cam_nang, doanh_chu_gop_von, doanh_chu_lich, doanh_chu_mat_bang, doanh_chu_quan_ly
from app import config, loi_http, ngon_ngu
from app.config import ENGINE_VERSION

router = APIRouter(prefix="/v1/doanh-chu", tags=["doanh-chu"])


class ThanhVienIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten: str = Field(default="", max_length=60)
    vai_tro: str = Field(default="", max_length=60)
    nhom_viec: str = Field(
        default="",
        pattern="^(|kinh_doanh|van_hanh|tai_chinh|san_pham|marketing|doi_ngoai)$",
        description="Nhóm công việc chính tùy chọn (6 nhóm chuẩn) để gợi ý phối hợp sát thực tế hơn",
    )
    ngay: int = Field(..., ge=1, le=31)
    thang: int = Field(..., ge=1, le=12)
    nam: int = Field(..., ge=1930, le=2025)
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    gio: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$", description="Giờ sinh HH:MM tuỳ chọn; thiếu = lập Tam Trụ chuẩn (không gán giả giờ Ngọ)")
    dong_y_tu_nguyen: bool = Field(default=False, description="Bắt buộc true cho mỗi thành viên (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15)")


class DoiNguIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ong_chu: ThanhVienIn
    doi_ngu: list[ThanhVienIn] = Field(..., min_length=1, max_length=8)
    nam_xem: int = Field(..., ge=2020, le=2050)
    cap_quan_ly: str = Field(
        default="chu_dn",
        pattern="^(chu_dn|giam_doc|truong_nhom)$",
        description="Cấp quản lý của người xem: chu_dn (Chủ DN), giam_doc (Giám đốc bộ phận), truong_nhom (Trưởng nhóm)",
    )
    cam_ket_thoa_thuan: bool = Field(
        default=False,
        description="Chủ doanh nghiệp xác nhận đã ký thoả thuận riêng và có đồng ý của từng thành viên trước khi nhập dữ liệu",
    )


def _kiem_ngay(tv: ThanhVienIn) -> None:
    try:
        dt.date(tv.nam, tv.thang, tv.ngay)
    except ValueError as e:
        raise loi_http.loi(422, "ngay_sinh_khong_hop_le_ct", "Ngày sinh không hợp lệ: {ngay}/{thang}/{nam}",
                           ngay=tv.ngay, thang=tv.thang, nam=tv.nam) from e


@router.post("/doi-ngu")
def phan_tich_doi_ngu(inp: DoiNguIn) -> dict:
    """Phân tích Bản Đồ Cân Bằng Ngũ Hành & Ma Trận Giao Tiếp 2 chiều (không lưu dữ liệu, bắt buộc đồng ý tự nguyện)."""
    if not inp.cam_ket_thoa_thuan:
        raise loi_http.loi(
            422,
            "cam_ket_doi_ngu",
            "Chủ doanh nghiệp cần xác nhận đã có thoả thuận riêng và sự đồng ý của từng thành viên (cam_ket_thoa_thuan=true).",
        )
    _kiem_ngay(inp.ong_chu)
    for tv in inp.doi_ngu:
        _kiem_ngay(tv)
        if not tv.dong_y_tu_nguyen:
            raise loi_http.loi(422, "dong_y_thanh_vien", "Mỗi thành viên cần tự nguyện đồng ý (dong_y_tu_nguyen=true) theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15.")
    kq = doanh_chu.ban_do_doi_ngu(
        inp.ong_chu.model_dump(),
        [tv.model_dump() for tv in inp.doi_ngu],
        nam_xem=inp.nam_xem,
        cap_quan_ly=inp.cap_quan_ly,
    )
    doanh_chu_quan_ly.lam_giau(kq)
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}


class CaNhanIn(BaseModel):
    """Thành viên được mời tự xem "Cách làm việc của bạn" — dữ liệu chỉ đi qua lượt tính, không lưu."""
    model_config = ConfigDict(extra="forbid")

    ngay: int = Field(..., ge=1, le=31)
    thang: int = Field(..., ge=1, le=12)
    nam: int = Field(..., ge=1930, le=2025)
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    gio: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$", description="Giờ sinh HH:MM tuỳ chọn; thiếu = lập Tam Trụ chuẩn")
    nam_xem: int = Field(..., ge=2020, le=2050)


@router.post("/ca-nhan")
def api_ca_nhan(inp: CaNhanIn) -> dict:
    try:
        dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError as e:
        raise loi_http.loi(422, "ngay_sinh_khong_hop_le", "Ngày sinh không hợp lệ.") from e
    kq = doanh_chu_quan_ly.ca_nhan(inp.ngay, inp.thang, inp.nam, inp.gioi_tinh, inp.nam_xem, inp.gio)
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}


@router.get("/tinh-huong")
def api_tinh_huong() -> dict:
    """Kho tình huống quản lý + vai trò 5 hành cho trang công khai (một nguồn)."""
    return {"engine_version": ENGINE_VERSION, **doanh_chu_quan_ly.danh_muc()}


class Lich12ThangIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay: int = Field(..., ge=1, le=31)
    thang: int = Field(..., ge=1, le=12)
    nam: int = Field(..., ge=1930, le=2025)
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    gio: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$", description="Giờ sinh HH:MM; thiếu = không đọc lớp Bát tự")
    nam_xem: int | None = Field(default=None, ge=2020, le=2050, description="Bỏ trống = 12 tháng kể từ tháng hiện tại")
    cap_quan_ly: str = Field(default="chu_dn", pattern="^(chu_dn|giam_doc|truong_nhom)$")
    muc_tieu: str = Field(default="tang_truong", pattern="^(tang_truong|ky_ket|giu_tien|ra_mat)$")


@router.post("/lich-12-thang")
def api_lich_12_thang(inp: Lich12ThangIn) -> dict:
    """Lịch Quyết Định 12 Tháng cho Chủ DN / Quản lý (Bát Tự + Thần Số + Hoàng Lịch, không lưu dữ liệu)."""
    try:
        dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError as e:
        raise loi_http.loi(422, "ngay_sinh_khong_hop_le_ct", "Ngày sinh không hợp lệ: {ngay}/{thang}/{nam}",
                           ngay=inp.ngay, thang=inp.thang, nam=inp.nam) from e
    kq = doanh_chu_lich.lich_quyet_dinh_12_thang(
        ngay=inp.ngay,
        thang=inp.thang,
        nam=inp.nam,
        gioi_tinh=inp.gioi_tinh,
        gio=inp.gio,
        nam_xem=inp.nam_xem,
        cap_quan_ly=inp.cap_quan_ly,
        muc_tieu=inp.muc_tieu,
    )
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}


class MatBangIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    do_huong: float = Field(..., ge=0.0, lt=360.0)
    nam_xay: int | None = Field(default=None, ge=1864, le=2043, description="Bỏ trống = không rõ năm xây (không lập bàn)")
    ngay_sinh: int = Field(..., ge=1, le=31)
    thang_sinh: int = Field(..., ge=1, le=12)
    nam_sinh: int = Field(..., ge=1930, le=2025)
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    loai_hinh: str = Field(default="van_phong", pattern="^(van_phong|cua_hang|quan_ca_phe|xuong_kho)$")


@router.post("/mat-bang")
def api_mat_bang(inp: MatBangIn) -> dict:
    """Kiểm tra Mặt Bằng & 5 Ngày Khai Trương (Huyền Không + Mệnh Quái + Hoàng Lịch, không lưu dữ liệu)."""
    try:
        dt.date(inp.nam_sinh, inp.thang_sinh, inp.ngay_sinh)
    except ValueError as e:
        raise HTTPException(422, detail="ngay_sinh_khong_hop_le" if ngon_ngu.la_viet()
                            else loi_http.chi_tiet("ngay_sinh_khong_hop_le", "Ngày sinh không hợp lệ.")) from e
    kq = doanh_chu_mat_bang.kiem_tra_mat_bang(
        do_huong=inp.do_huong,
        nam_xay=inp.nam_xay,
        ngay_sinh=inp.ngay_sinh,
        thang_sinh=inp.thang_sinh,
        nam_sinh=inp.nam_sinh,
        gioi_tinh=inp.gioi_tinh,
        loai_hinh=inp.loai_hinh,
    )
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}


class KhuGiuYenIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay_xem: dt.date | None = None
    do_huong: float | None = Field(default=None, ge=0.0, lt=360.0, description="Hướng cửa (tuỳ chọn) — chỉ để nhắc phía cửa")


@router.post("/khu-giu-yen")
def api_khu_giu_yen(inp: KhuGiuYenIn) -> dict:
    """Khu nên giữ yên (sao năm 5 / 2) năm đang đi và năm tới, mốc Lập xuân — cho thẻ Hôm nay của hồ sơ cửa hàng.
    Không nhận ngày sinh; `do_huong` chỉ để nhắc khi phía cửa rơi vào khu giữ yên năm tới. Không lưu dữ liệu."""
    phuong = pt.huong_tu_do(inp.do_huong) if inp.do_huong is not None else None
    return {"engine_version": ENGINE_VERSION, **doanh_chu_mat_bang.doi_khu_giu_yen(inp.ngay_xem, phuong_cua=phuong)}


# --------------------------------------------------------------------------- GV-1: Khi góp vốn với người khác
class SangLapIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten: str = Field(default="", max_length=40, description="Tên gọi để phân biệt trên kết quả (tuỳ chọn, không lưu)")
    ngay: int = Field(..., ge=1, le=31)
    thang: int = Field(..., ge=1, le=12)
    nam: int = Field(..., ge=1930, le=2025)
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    ty_le_du_kien: float | None = Field(default=None, ge=0, le=100)
    dong_y_tu_nguyen: bool = Field(default=False, description="Bắt buộc true cho mỗi người (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15)")


class GopVonIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sang_lap: list[SangLapIn] = Field(..., min_length=2, max_length=4)
    cam_ket_thoa_thuan: bool = Field(default=False, description="Người nhập cam kết đã có đồng ý của từng người")
    nam_xem: int | None = Field(default=None, ge=2020, le=2050)


@router.post("/gop-von")
def api_gop_von(inp: GopVonIn) -> dict:
    """GV-1 — vai trò thiên hướng của 2–4 người định góp vốn (một bộ tính với Bản đồ quản lý nhân sự), khâu còn trống và
    điều lệ gợi ý; không chấm điểm, không khuyên hợp tác hay không với ai, không lưu."""
    if not inp.cam_ket_thoa_thuan or not all(tv.dong_y_tu_nguyen for tv in inp.sang_lap):
        raise loi_http.loi(422, "dong_y_gop_von", "Cần xác nhận đã có đồng ý của từng người trước khi xem.")
    hom_nay = config.hom_nay_vn()
    for tv in inp.sang_lap:
        try:
            ngay_sinh = dt.date(tv.nam, tv.thang, tv.ngay)
        except ValueError as e:
            raise loi_http.loi(422, "ngay_sinh_khong_hop_le", "Ngày sinh không hợp lệ.") from e
        tuoi = hom_nay.year - ngay_sinh.year - ((hom_nay.month, hom_nay.day) < (ngay_sinh.month, ngay_sinh.day))
        if tuoi < config.TUOI_NGUOI_LON:
            raise loi_http.loi(422, "gop_von_du_16", "Mỗi người góp vốn cần đủ 16 tuổi.")
    if sum(tv.ty_le_du_kien or 0 for tv in inp.sang_lap) > 100 + 1e-9:
        raise loi_http.loi(422, "ty_le_gop_von_100", "Tổng tỉ lệ góp vốn vượt 100%.")
    kq = doanh_chu_gop_von.phan_tich([tv.model_dump() for tv in inp.sang_lap], inp.nam_xem or hom_nay.year)
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}


class MatBangUngVienIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_diem: str = Field(default="", max_length=80)
    loai_hinh: str = Field(default="cua_hang", pattern="^(van_phong|cua_hang|quan_ca_phe|xuong_kho)$")
    do_huong: float = Field(..., ge=0.0, lt=360.0)
    nam_xay: int | None = Field(default=None, ge=1864, le=2043)
    rong: float | None = Field(default=None, ge=1.0, le=200.0, description="Bề ngang mặt tiền (m), tuỳ chọn")
    sau: float | None = Field(default=None, ge=1.0, le=300.0, description="Chiều sâu (m), tuỳ chọn")
    mat_phu: str | None = Field(default=None, pattern="^(trai|phai)$", description="Nhà góc: mặt tiền thứ hai nhìn từ cửa vào")
    mat_phu_cua: bool = False


class CamNangKinhDoanhIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ngay_sinh: dt.date
    gioi_tinh: str = Field(default="nam", pattern="^(nam|nu)$")
    gio_sinh: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    nganh: str = Field(default="dich_vu", pattern="^(dich_vu|thuong_mai|cong_nghe|san_xuat)$")
    mat_bang_ung_vien: list[MatBangUngVienIn] = Field(default_factory=list, max_length=3)
    ngay_xem: dt.date | None = None


@router.post("/cam-nang-kinh-doanh")
def api_cam_nang_kinh_doanh(inp: CamNangKinhDoanhIn) -> dict:
    """Chặng 2 — Cẩm nang Chiến lược Kinh doanh 5 Trụ: Mở rộng thị trường, So sánh 1–3 địa điểm & Thành Môn Quyết,
    Phối hợp nhân sự cốt cán, Bố trí văn phòng chủ & Bài trí cửa hàng buôn bán (không lưu dữ liệu)."""
    if not (1930 <= inp.ngay_sinh.year <= 2025):
        raise loi_http.loi(422, "nam_sinh_1930_2025", "Năm sinh cần nằm trong khoảng 1930–2025.")
    kq = doanh_chu_cam_nang.lap_cam_nang(
        ngay_sinh=inp.ngay_sinh,
        gioi_tinh=inp.gioi_tinh,
        gio_sinh=inp.gio_sinh,
        nganh=inp.nganh,
        mat_bang_ung_vien=[m.model_dump() for m in inp.mat_bang_ung_vien],
        ngay_xem=inp.ngay_xem,
    )
    return {"engine_version": ENGINE_VERSION, "khong_luu_du_lieu": True, **kq}



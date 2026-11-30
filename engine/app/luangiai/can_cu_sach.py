# -*- coding: utf-8 -*-
"""Khuôn chung cho lớp "dòng căn cứ theo sách" (Bát Tự, Tử Vi, Kinh Dịch, Phong Thủy).

Mục tiêu kiến trúc:
1. Một nguồn sự thật: các bộ dò chỉ đọc kết quả đã tính từ tầng CALC (`ls["cach_cuc"]`,
   `luc_hao.tinh_chat_que`, `dong_nam_cua`, `b["cap_huong"]`, `bo_cuc`) và trả sự kiện có cấu trúc.
2. Không nói ngược mức của chương (BD-1b): khi chương hoặc năm đang chấm `thuan`,
   không xuất nhánh lời cảnh báo thuần túy ("giữ biên an toàn", "nên tránh").
3. Song ngữ chuẩn `nap.doc` + bản phủ `kb/data/en/`: không viết cứng câu tiếng Anh trong mã Python.
4. Số trang trung thực: chỉ gắn `(tr. N)` / `(p. N)` khi mục KB có `trang` thật từ bản in;
   tuyệt đối không gắn trang sách cho công thức ghép mức tự suy."""
from __future__ import annotations

from dataclasses import dataclass

from app import ngon_ngu

_MUC_CHAM = {"can_chu_dong", "cham"}


@dataclass(frozen=True)
class SuKienSach:
    """Một sự kiện đã khớp điều kiện tất định từ dữ liệu CALC sẵn có."""

    ma: str
    chuong: str
    su_kien_vi: str
    su_kien_en: str = ""
    mat: tuple[str, ...] = ("tich_cuc",)
    muc_tham_chieu: str | None = None  # mức chương/năm đã chấm sẵn (thuan | can_bang | can_chu_dong | cham)


def chuan_hoa_mat(mat: tuple[str, ...], muc_tham_chieu: str | None = None) -> tuple[str, ...]:
    """Bảo đảm nhánh lời không nói ngược mức chương/năm đã chấm (BD-1b)."""
    if muc_tham_chieu == "thuan":
        if "tich_cuc" in mat:
            return ("tich_cuc",)
        # Năm/chương đang thuận mà sự kiện vốn là lưu ý → chỉ nêu trung tính (nghia_doi_thuong), không gắn lời cảnh báo
        return ()
    if muc_tham_chieu in _MUC_CHAM and "tieu_cuc" in mat:
        return ("tieu_cuc",)
    return mat


def dinh_dang_dong(
    nhan: str,
    muc_kb: dict,
    su_kien: str,
    mat: tuple[str, ...],
    *,
    muc_tham_chieu: str | None = None,
    trang: str | None = None,
    kem_nghia_doi_thuong: bool = True,
) -> str:
    """Dựng 1 dòng căn cứ duy nhất từ bản ghi KB đã đi qua `nap.doc()` (tự động nhận bản phủ `en/`)."""
    if not muc_kb:
        return ""
    mat_dung = chuan_hoa_mat(mat, muc_tham_chieu)
    la_vi = ngon_ngu.la_viet()

    ten = (muc_kb.get("ten") or "").strip()
    trang_hien = ""
    if trang:
        t = trang.strip()
        trang_hien = f" ({t if la_vi else t.replace('tr.', 'p.')})"

    loi: list[str] = []
    if kem_nghia_doi_thuong and muc_kb.get("nghia_doi_thuong"):
        loi.append(str(muc_kb["nghia_doi_thuong"]).strip())
    if "tich_cuc" in mat_dung and muc_kb.get("mat_tich_cuc"):
        loi.append(str(muc_kb["mat_tich_cuc"]).strip())
    if "tieu_cuc" in mat_dung and muc_kb.get("mat_tieu_cuc_can_chu_y"):
        loi.append(str(muc_kb["mat_tieu_cuc_can_chu_y"]).strip())

    phan_dau = f"{nhan}{trang_hien} — {ten}" if ten else f"{nhan}{trang_hien}"
    sk = su_kien.strip()
    if sk:
        phan_dau = f"{phan_dau}: {sk}."
    elif loi:
        phan_dau = f"{phan_dau}:"
    return f"{phan_dau} {' '.join(loi)}".strip() if loi else phan_dau


def ghep_theo_chuong(
    ds_su_kien: list[SuKienSach],
    tao_dong,
    gioi_han: int = 2,
) -> dict[str, list[str]]:
    """Chọn tối đa 1 dòng/chương, tối đa `gioi_han` dòng toàn báo cáo."""
    ra: dict[str, list[str]] = {}
    dem = 0
    for sk in ds_su_kien:
        if sk.chuong in ra:
            continue
        dong = tao_dong(sk)
        if not dong:
            continue
        ra[sk.chuong] = [dong]
        dem += 1
        if dem >= gioi_han:
            break
    return ra

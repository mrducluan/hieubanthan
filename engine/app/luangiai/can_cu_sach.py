# -*- coding: utf-8 -*-
"""Khuôn chung cho lớp "căn cứ theo sách" (Bát tự, Tử vi, Phong thuỷ) — Đợt 2 (PR #405).

1. Một nguồn sự thật: bộ dò chỉ đọc kết quả tầng CALC / báo cáo đã có (`ls["cach_cuc"]`, `dong_nam_cua`, `b["cung"]`,
   `bo_cuc`…) và trả `SuKienSach`; không tính lại, không đổi mức / hộp / `ma_mau` / cốt lõi.
2. Không nói ngược mức (BD-1b): chương / năm chấm `thuan` không nhận vế lưu ý; sự kiện không có vế nào hợp mức →
   chỉ nêu sự kiện, KHÔNG kèm lời dặn (lời dặn chung của quy tắc thường mang ý dè chừng).
3. Đầu ra có cấu trúc — trường `can_cu_sach` của chương, cạnh `can_cu` (chuỗi):
   `{"nguon", "nguon_ngan", "trang", "ten", "su_kien", "loi"}`. Web chỉ vẽ, không tách chuỗi bằng regex.
   Chương khoá SAO-2 bị `catXemTruoc` thay bằng `ChuongKhoa` nên trường này tự bị cắt.
4. Lời theo ngôn ngữ: tên / lời của quy tắc đọc KB qua `nap.doc` (bản phủ `kb/data/en/`); câu sự kiện đi qua
   `kb.loi.L` (mẫu tiếng Anh ở `kb/data/en/loi/can_cu_sach.json`). Không chuỗi tiếng Anh trong mã.
5. Số trang chỉ là số trang KB ghi; không gắn trang cho công thức tự suy."""
from __future__ import annotations

import re

from dataclasses import dataclass

from app import ngon_ngu
from app.kb.loi import L

_MUC_CHAM = {"can_chu_dong", "cham"}


@dataclass(frozen=True)
class SuKienSach:
    """Một sự kiện đã khớp điều kiện tất định (câu `su_kien` đã theo ngôn ngữ của lượt gọi)."""

    ma: str
    chuong: str
    su_kien: str
    mat: tuple[str, ...] = ("tich_cuc",)
    muc_tham_chieu: str | None = None  # mức chương / năm đã chấm (thuan | can_bang | can_chu_dong | cham)


def chuan_hoa_mat(mat: tuple[str, ...], muc_tham_chieu: str | None = None) -> tuple[str, ...]:
    """Bỏ vế nói ngược mức đã chấm (BD-1b): chương thuận chỉ giữ vế tích cực, chương cần lưu ý chỉ giữ vế lưu ý;
    không còn vế nào thì `()` (chỉ nêu sự kiện)."""
    if muc_tham_chieu == "thuan":
        return ("tich_cuc",) if "tich_cuc" in mat else ()
    if muc_tham_chieu in _MUC_CHAM:
        return ("tieu_cuc",) if "tieu_cuc" in mat else ()
    return mat


def trang_hien(trang: str | None) -> str | None:
    """"tr. 120" (bản Việt) / "p. 120" (bản khác)."""
    t = (trang or "").strip()
    if not t:
        return None
    if ngon_ngu.la_viet():
        return t
    return re.sub(r"tr\.\s*([\d–-]+)", lambda m: L("ccs.trang", "p. {n}", n=m.group(1)), t)


def muc_can_cu(
    nguon: str,
    nguon_ngan: str,
    muc_kb: dict,
    su_kien: str,
    mat: tuple[str, ...],
    *,
    muc_tham_chieu: str | None = None,
    trang: str | None = None,
    kem_nghia: bool = True,
) -> dict | None:
    """Một mục `can_cu_sach`. `muc_kb` đã qua `nap.doc` (tự nhận bản phủ `en/`)."""
    if not muc_kb:
        return None
    mat_dung = chuan_hoa_mat(mat, muc_tham_chieu)
    loi: list[str] = []
    if mat_dung:      # không có vế hợp mức → chỉ nêu sự kiện (mục 2 ở đầu tệp)
        if kem_nghia and muc_kb.get("nghia_doi_thuong"):
            loi.append(str(muc_kb["nghia_doi_thuong"]).strip())
        if "tich_cuc" in mat_dung and muc_kb.get("mat_tich_cuc"):
            loi.append(str(muc_kb["mat_tich_cuc"]).strip())
        if "tieu_cuc" in mat_dung and muc_kb.get("mat_tieu_cuc_can_chu_y"):
            loi.append(str(muc_kb["mat_tieu_cuc_can_chu_y"]).strip())
    return {
        "nguon": nguon,
        "nguon_ngan": nguon_ngan,
        "trang": trang_hien(trang),
        "ten": str(muc_kb.get("ten") or "").strip(),
        "su_kien": su_kien.strip().rstrip("."),
        "loi": " ".join(loi),
    }


def ghep_theo_chuong(ds_su_kien: list[SuKienSach], tao_muc, gioi_han: int = 2) -> dict[str, list[dict]]:
    """Tối đa 1 mục / chương, tối đa `gioi_han` mục / báo cáo (theo thứ tự ưu tiên của danh sách)."""
    ra: dict[str, list[dict]] = {}
    for sk in ds_su_kien:
        if len(ra) >= gioi_han:
            break
        if sk.chuong in ra:
            continue
        m = tao_muc(sk)
        if m:
            ra[sk.chuong] = [m]
    return ra


def gan(ds: list[dict], ra: dict[str, list[dict]]) -> None:
    """Gắn `can_cu_sach` vào đúng chương (chương có sẵn mục thì nối thêm)."""
    for c in ds:
        if c.get("ma") in ra:
            c["can_cu_sach"] = list(c.get("can_cu_sach") or []) + ra[c["ma"]]


def chuoi(m: dict) -> str:
    """Một dòng chữ của mục (cho nơi chỉ nhận chuỗi, vd test / bản in)."""
    trang = " (" + m["trang"] + ")" if m.get("trang") else ""
    dau = f"{m['nguon']}{trang} — {m['ten']}: {m['su_kien']}."
    return f"{dau} {m['loi']}".strip()

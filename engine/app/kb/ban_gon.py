# -*- coding: utf-8 -*-
"""ZH-1 — BẢN GỌN: kho lời viết riêng cho bản thử của một ngôn ngữ chưa mở toàn site (`kb/data/ban_gon/<mã>/`).

Khác bản phủ `kb/data/<mã>/` (dịch từng câu của kho Việt): bản gọn là kho ĐỘC LẬP, nhỏ, viết cho người đọc nước đó, nên không có
chỗ nào rơi về chữ Việt. Thêm một ngôn ngữ thử = thêm một thư mục cùng khuôn; không sửa mã (`tests/test_ban_gon.py` kiểm).
"""
from __future__ import annotations

import re

from app.kb import nap

GOC = nap.DATA / "ban_gon"
CUM = ("sao", "cung", "thap_than", "nhat_chu")          # cụm có trang riêng
TEP = CUM + ("sao_cung", "hoa_cung", "ten", "la_so", "chung")


@nap.nho
def cac_ma() -> tuple[str, ...]:
    return tuple(sorted(p.name for p in GOC.iterdir() if (p / "chung.json").is_file()))


def doc(ma: str, tep: str) -> dict:
    # `ma`, `tep` có thể đến từ URL: ghép đường dẫn bằng chính phần tử của danh sách có sẵn, không bằng chuỗi người gọi gửi.
    m = next((x for x in cac_ma() if x == ma), None)
    t = next((x for x in TEP + ("_kiem",) if x == tep), None)
    if m is None or t is None:
        raise KeyError("ban_gon")
    return nap.doc(f"ban_gon/{m}/{t}.json")


def cum(ma: str) -> tuple[str, ...]:
    """Các cụm bản thử này có (bản tiếng Hàn chỉ có Bát tự: thập thần, nhật chủ)."""
    m = next(x for x in cac_ma() if x == ma)
    return tuple(c for c in CUM if (GOC / m / f"{c}.json").is_file())


def muc(ma: str, tep: str) -> dict:
    """Các mục thật của một tệp (bỏ khoá ghi chú `_…`)."""
    return {k: v for k, v in doc(ma, tep).items() if not k.startswith("_")}


def chuoi(x: object, duong: str = ""):
    """(đường, chữ) của mọi chuỗi trong một mục, bỏ khoá kỹ thuật."""
    if isinstance(x, dict):
        for k, v in x.items():
            if k not in ("slug", "nguon", "ma") and not k.startswith("_"):
                yield from chuoi(v, f"{duong}/{k}")
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from chuoi(v, f"{duong}/{i}")
    elif isinstance(x, str):
        yield duong, x


_LATIN = re.compile(r"[A-Za-zÀ-ỹĐđ]+")
_CHO_LATIN = {"Hieuban", "hieuban", "com", "UTC", "Google", "FAQ", "Hieu", "Ban", "Than", "GeoNames", "CC", "BY"}


def kiem_chu(s: str, kiem: dict, nguyen_van: bool = False) -> list[str]:
    """Lỗi của một câu chữ Hán; câu trích nguyên văn chỉ kiểm lối viết (`gian` = chữ của lối viết kia)."""
    loi = [f"chữ sai lối viết «{c}»" for c in sorted(set(s) & set(kiem["gian"]))]
    if nguyen_van:
        return loi
    for nhom in ("cam", "luc_dia", "giong_may"):
        loi += [f"{nhom} «{c}»" for c in kiem[nhom] if c in s]
    loi += [f"chữ Latin «{w}»" for w in _LATIN.findall(s) if w not in _CHO_LATIN]
    if re.search(r"[\u4e00-\u9fff][,;:?!][\u4e00-\u9fff]", s):
        loi.append("dấu câu nửa cỡ giữa chữ Hán")
    return loi

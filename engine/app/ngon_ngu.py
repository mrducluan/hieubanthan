# -*- coding: utf-8 -*-
"""QTE-2 — ngữ cảnh NGÔN NGỮ của một lượt gọi engine (docs/DANH-GIA-KIEN-TRUC-DA-NGON-NGU.md mục 4).

Một biến ngữ cảnh (`contextvars`) đặt ở middleware theo header `x-ngon-ngu` (web gửi) hoặc query `?ngon_ngu=`;
không có / lạ → "vi". Mọi lớp CHỮ (KB qua `kb.nap`, bảng tên `kb.ten`, lời RULES về sau) đọc `hien_tai()`; tầng CALC
không bao giờ đọc (phép tính không phụ thuộc ngôn ngữ). Starlette chạy route đồng bộ trong threadpool có chép ngữ cảnh,
nên giá trị đi theo đúng lượt gọi (cùng cơ chế `ngan_sach.NGUOI_GOI`).
"""
from __future__ import annotations

import json
import os
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path

# NN-1: sổ ngôn ngữ `ngon_ngu.json` là MỘT nguồn (mã BCP-47 chữ thường, thứ tự = thứ tự mở). Mã trong sổ mà `mo: false`
# thì engine hiểu được (test, script soạn bản dịch) nhưng KHÔNG phục vụ người ngoài: thiếu bản dịch sẽ rơi về chữ Việt.
_SO = json.loads((Path(__file__).parent / "ngon_ngu.json").read_text(encoding="utf-8"))
MAC_DINH: str = _SO["mac_dinh"]
SO: dict[str, dict] = _SO["ngon_ngu"]
HO_TRO: tuple[str, ...] = tuple(SO)

HIEN_TAI: ContextVar[str] = ContextVar("ngon_ngu", default=MAC_DINH)
# BA-3: ngôn ngữ của NGƯỜI ĐỌC lượt này. Khác `HIEN_TAI` ở chỗ lượt "bản Việt quyết" (`theo_viet`) chạy lồng bên trong không đổi nó — lựa
# chọn phép đọc theo nơi người đọc sống (bảng độ sáng sao) phải như nhau ở lượt quyết định và lượt viết lời.
NGUOI_DOC: ContextVar[str] = ContextVar("ngon_ngu_nguoi_doc", default=MAC_DINH)
# Ý7 (HTT-2 mục 8, 2026-11-09): biến thể theo thị trường của cùng một ngôn ngữ ("en-us", "en-au"…) — chỉ là LỚP PHỦ MỎNG
# chồng lên bản phủ ngôn ngữ (vài mẫu câu / cách viết), KB đọc vi → en → en-us; phiếu kiểm chứng ghi đúng biến thể để
# `lech_ngon_ngu` so A/B. Chỉ nhận biến thể CÓ thư mục `kb/data/<biến thể>/`; mã lạ → không biến thể (bản gốc của ngôn ngữ).
BIEN_THE: ContextVar[str | None] = ContextVar("ngon_ngu_bien_the", default=None)


def chuan(gia_tri: str | None) -> str:
    """Chuẩn hoá mã ngôn ngữ người gọi gửi: `en`, `EN`, `en-US`, `en_GB` → "en"; `zh-Hant`, `zh-TW`, `zh-HK` → "zh-hant"; `zh-CN`, `zh-SG`, `zh-MY` → "zh-hans";
    rỗng / lạ → "vi" (không bao giờ ném lỗi — ngôn ngữ sai không được làm hỏng lượt gọi)."""
    if not gia_tri:
        return MAC_DINH
    s = gia_tri.strip().lower().replace("_", "-")[:16]
    if s in HO_TRO:
        return s
    goc = s.split("-")[0]
    if goc == "zh":
        return "zh-hans" if s.startswith("zh-hans") or s in ("zh-cn", "zh-sg", "zh-my") else "zh-hant"
    return goc if goc in HO_TRO else MAC_DINH


def dang_mo(ma: str) -> bool:
    """Ngôn ngữ đã mở cho người dùng chưa. Máy thử bật thêm bằng env NGON_NGU_THU="zh-hant" (không đặt ở production)."""
    return bool(SO.get(ma, {}).get("mo")) or ma in {chuan(x) for x in os.environ.get("NGON_NGU_THU", "").split(",") if x.strip()}


def tu_yeu_cau(gia_tri: str | None, duong: str = "") -> str | None:
    """Mã ngôn ngữ do NGƯỜI NGOÀI gửi (header / query): ngôn ngữ chưa mở coi như không gửi gì, trừ mảng đã mở riêng (`duong_mo`)."""
    ma = chuan(gia_tri)
    return gia_tri if dang_mo(ma) or duong.startswith(tuple(SO[ma].get("duong_mo", ()))) else None


def hien_tai() -> str:
    return HIEN_TAI.get()


def so() -> dict:
    """Mục của ngôn ngữ hiện tại trong sổ (cách viết ngày, số, nối danh sách)."""
    return SO[HIEN_TAI.get()]


def _co_thu_muc(ma: str) -> bool:
    return (Path(__file__).parent / "kb" / "data" / ma).is_dir()


def bien_the_cua(gia_tri: str | None) -> str | None:
    """Mã biến thể hợp lệ từ chuỗi người gọi gửi: "en-US" → "en-us" nếu có thư mục bản phủ `kb/data/en-us/`; "en",
    "vi", mã lạ, biến thể chưa có thư mục → None (dùng bản gốc của ngôn ngữ)."""
    if not gia_tri:
        return None
    s = gia_tri.strip().lower().replace("_", "-")[:16]
    if "-" not in s or s in HO_TRO or chuan(s) == MAC_DINH:
        return None
    goc = s.split("-")[0]
    return s if goc == chuan(s) and _co_thu_muc(s) else None


def bien_the() -> str | None:
    """Biến thể đang dùng của lượt gọi ("en-us"…) hoặc None."""
    return BIEN_THE.get()


def ma_phieu() -> str:
    """Mã ghi vào phiếu / nhật ký: biến thể nếu có, không thì ngôn ngữ ("vi", "en", "en-us")."""
    return BIEN_THE.get() or HIEN_TAI.get()


def la_viet() -> bool:
    return HIEN_TAI.get() == MAC_DINH


@contextmanager
def dung(ngon_ngu: str | None):
    """Đặt ngôn ngữ cho một đoạn mã (test, script, lời gọi nội bộ): `with ngon_ngu.dung("en"): …`."""
    ma = chuan(ngon_ngu)
    tok = HIEN_TAI.set(ma)
    tok_nd = NGUOI_DOC.set(ma) if ma != MAC_DINH else None
    tok_bt = BIEN_THE.set(bien_the_cua(ngon_ngu))
    try:
        yield
    finally:
        BIEN_THE.reset(tok_bt)
        if tok_nd:
            NGUOI_DOC.reset(tok_nd)
        HIEN_TAI.reset(tok)


def theo_viet(fn):
    """Decorator: chạy hàm ở ngữ cảnh tiếng Việt bất kể lượt gọi (khoá / slug / mã phải ổn định giữa các ngôn ngữ)."""
    from functools import wraps

    @wraps(fn)
    def boc(*a, **kw):
        with dung(MAC_DINH):
            return fn(*a, **kw)
    return boc


_TP = None


def co_tuc(ma: str) -> bool:
    """Tập quán theo tuổi `ma` (kim_lau, sao_han, tam_tai, lam_nha) có ở nơi người đọc ngôn ngữ này không: `tap_quan` = "khac"
    thì chỉ các mã kê ở `tuc_giu` (người Hàn cũng tính 삼재; Kim lâu, Hoang ốc, bảng sao hạn là tục Việt Nam)."""
    s = so()
    return s.get("tap_quan", "viet") == "viet" or ma in s.get("tuc_giu", ())


def do_sang_trung() -> bool:
    """Bài luận Tử vi đọc độ sáng chính tinh theo bảng phái Trung (sổ `do_sang`) — người Hoa / Hàn quen bảng ấy, và lá số vẽ cũng theo nó."""
    return SO.get(NGUOI_DOC.get(), {}).get("do_sang") == "trung"


def gio_lich() -> float:
    """Múi giờ của âm lịch + tiết khí ở lịch ngày (Xem ngày tốt, lịch năm âm) theo người đọc — sổ `gio_lich`; mặc định giờ Việt Nam."""
    from app.config import CALENDAR_MERIDIAN_TZ  # noqa: PLC0415
    return float(so().get("gio_lich", CALENDAR_MERIDIAN_TZ))


def gio_lich_doc() -> float:
    """Như `gio_lich` nhưng theo NGƯỜI ĐỌC: không đổi khi đang chạy lượt "bản Việt quyết" (năm âm, ngày Tết, con giáp của một người phải
    như nhau ở cả hai lượt)."""
    from app.config import CALENDAR_MERIDIAN_TZ  # noqa: PLC0415
    return float(SO.get(NGUOI_DOC.get(), {}).get("gio_lich", CALENDAR_MERIDIAN_TZ))


def _khoa_truong_phai() -> tuple:
    global _TP
    if _TP is None:
        from app import truong_phai as _m  # noqa: PLC0415 — tránh vòng import (truong_phai → kb.nap → ngon_ngu)
        _TP = _m
    return (*_TP.khoa(), do_sang_trung())


def lru(maxsize: int | None = 128):
    """`functools.lru_cache` có khoá kèm ngôn ngữ + biến thể của lượt gọi (EN-ALL): kết quả có CHỮ theo ngôn ngữ không
    được rò từ lượt bản Anh sang lượt bản Việt trong cùng tiến trình."""
    from functools import lru_cache, wraps

    def deco(fn):
        @lru_cache(maxsize=maxsize)
        def trong(_nn, _bt, _tp, *a, **kw):
            return fn(*a, **kw)

        @wraps(fn)
        def boc(*a, **kw):
            # TP-1: khoá kèm công tắc trường phái của lượt gọi (vd Dương Công theo Hiệp Kỷ) — lượt khác phái không rò.
            return trong(hien_tai(), bien_the(), _khoa_truong_phai(), *a, **kw)
        boc.cache_clear = trong.cache_clear  # type: ignore[attr-defined]
        boc.cache_info = trong.cache_info    # type: ignore[attr-defined]
        return boc
    return deco


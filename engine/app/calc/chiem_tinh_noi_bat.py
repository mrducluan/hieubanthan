# -*- coding: utf-8 -*-
"""CT-NB — "Điều nổi bật nhất của bản đồ sao" (tầng CALC, tất định, không lời).

Chọn ra vài nét làm bản đồ khác người khác, đọc từ bản đồ gốc `chiem_tinh_natal.lap_ban_do_natal` (một bộ tính):
  · Chủ tinh bản đồ: chủ tinh cổ điển của cung Mọc (bảng Vượng địa Ptolemy — `chiem_tinh_du_bao.CHU_TINH_CUNG`), cần giờ sinh.
  · Cụm sao: ≥ 3 trong 10 hành tinh chính cùng một cung, có ít nhất một hành tinh cá nhân (cụm chỉ gồm hành tinh chậm là
    nét của cả lứa sinh, không phải của riêng một người).
  · Nguyên tố trội (≥ 5/10) / thiếu (0/10); phẩm chất trội (≥ 5/10) / thiếu (0/10).
  · Góc chiếu sát (≤ 2°) giữa 10 hành tinh chính + Cung Mọc / Thiên Đỉnh, bỏ cặp hai hành tinh chậm (nét thế hệ).
  · Hành tinh mạnh: phẩm giá tốt (vượng địa / vượng tôn) và — khi biết giờ — ở góc nhà (1, 4, 7, 10).
Tầng RULES `luangiai/chiem_tinh_noi_bat.py` chọn thứ tự và ghép lời từ KB.
"""
from __future__ import annotations

from app.calc import chiem_tinh_du_bao as ctdb, chiem_tinh_lich as ctl

HANH_TINH_10 = ctl.HANH_TINH_THU_TU[:10]
HANH_TINH_CA_NHAN = ("mat_troi", "mat_trang", "thuy_tinh", "kim_tinh", "hoa_tinh")
HANH_TINH_CHAM = ("moc_tinh", "tho_tinh", "thien_vuong", "hai_vuong", "diem_vuong")
NGUONG_TROI = 5
SAI_SO_SAT = 2.0
NHA_GOC = (1, 4, 7, 10)
PHAM_GIA_TOT = ("vuong_dia", "vuong_ton", "vuong_dia_kiem_vuong_ton")
_DIEM_GOC = set(HANH_TINH_10) | {"asc", "mc"}


def chu_tinh_ban_do(natal: dict) -> dict | None:
    truc = natal.get("truc")
    if not truc:
        return None
    cung_moc = truc["asc"]["cung"]
    ma = ctdb.CHU_TINH_CUNG[cung_moc]
    p = natal["thien_the"][ma]
    return {"ma": ma, "cung_moc": cung_moc, "cung": p["cung"], "nha": p["nha"], "pham_gia": p.get("pham_gia_ma")}


def _trang_chua_chac(natal: dict) -> bool:
    """Không giờ sinh: vị trí Mặt Trăng lấy giữa trưa có thể lệch ±6,5° — chỉ dùng khi cả ngày không đổi cung."""
    bd = natal.get("mat_trang_bien_do_ngay")
    return not natal.get("co_gio_sinh") and bool(bd and bd.get("doi_cung_trong_ngay"))


def cum_sao(natal: dict) -> list[dict]:
    theo_cung: dict[str, list[str]] = {}
    bo_trang = _trang_chua_chac(natal)
    for ma in HANH_TINH_10:
        if ma == "mat_trang" and bo_trang:
            continue
        theo_cung.setdefault(natal["thien_the"][ma]["cung"], []).append(ma)
    ra = []
    for cung, ds in theo_cung.items():
        if len(ds) >= 3 and any(m in HANH_TINH_CA_NHAN for m in ds):
            nha = [natal["thien_the"][m]["nha"] for m in ds]
            ra.append({"cung": cung, "hanh_tinh": ds, "nha": max(set(nha), key=nha.count) if nha[0] else None})
    ra.sort(key=lambda x: (-len(x["hanh_tinh"]), HANH_TINH_10.index(x["hanh_tinh"][0])))
    return ra


def _troi_thieu(dem: dict) -> dict:
    return {"troi": [k for k, v in dem.items() if v >= NGUONG_TROI], "thieu": [k for k, v in dem.items() if v == 0]}


def nguyen_to(natal: dict) -> dict:
    return _troi_thieu(natal["phan_bo_nguyen_to"])


def pham_chat(natal: dict) -> dict:
    return _troi_thieu(natal["phan_bo_pham_chat"])


def goc_sat(natal: dict, toi_da: int = 2) -> list[dict]:
    ra = []
    for g in natal["goc_chieu"]:            # đã xếp theo sai số tăng dần
        a, b = g["diem_1"], g["diem_2"]
        if g["sai_so"] > SAI_SO_SAT or a not in _DIEM_GOC or b not in _DIEM_GOC:
            continue
        if a in HANH_TINH_CHAM and b in HANH_TINH_CHAM:
            continue
        if not natal.get("co_gio_sinh") and "mat_trang" in (a, b):   # sai số đo lúc trưa, không phải của giờ sinh
            continue
        ra.append(g)
        if len(ra) >= toi_da:
            break
    return ra


def hanh_tinh_manh(natal: dict) -> list[dict]:
    co_nha = bool(natal.get("nha"))
    ra = []
    for ma in HANH_TINH_10:
        p = natal["thien_the"][ma]
        if p.get("pham_gia_ma") not in PHAM_GIA_TOT:
            continue
        if co_nha and p["nha"] not in NHA_GOC:
            continue
        ra.append({"ma": ma, "cung": p["cung"], "nha": p["nha"], "pham_gia": p["pham_gia_ma"]})
    return ra


def tong_hop(natal: dict) -> dict:
    return {
        "chu_tinh": chu_tinh_ban_do(natal),
        "cum_sao": cum_sao(natal),
        "nguyen_to": nguyen_to(natal),
        "pham_chat": pham_chat(natal),
        "goc_sat": goc_sat(natal),
        "hanh_tinh_manh": hanh_tinh_manh(natal),
    }

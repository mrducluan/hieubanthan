# -*- coding: utf-8 -*-
"""CT-DB — Dự báo chiêm tinh 12 tháng tới + chỉ số bản đồ gốc cho "Báo cáo chiêm tinh" (tầng CALC, tất định).

Chỉ ĐỌC bản đồ gốc của `chiem_tinh_natal.lap_ban_do_natal` và lịch thiên văn `chiem_tinh_lich` (một bộ tính):
  - `chu_tinh_cung`: chủ tinh cổ điển của 12 cung — rút từ bảng Vượng địa của `PHAM_GIA_PTOLEMY` (một nguồn).
  - `phan_bo_nha`, `ban_cau`: đếm 10 hành tinh chính theo nhà / bán cầu (cần giờ sinh).
  - `nam_han` (annual profection — Vettius Valens, Anthology IV): tuổi tròn n → nhà (n mod 12) + 1 tính trọn cung từ
    cung Mọc; chủ tinh của cung đó là "chủ năm". Cần giờ sinh.
  - `diem_phuc` (Lot of Fortune — Ptolemy, Tetrabiblos III.10 / Valens II): sinh ban ngày ASC + Mặt Trăng − Mặt Trời,
    ban đêm ASC + Mặt Trời − Mặt Trăng; "ban ngày" = Mặt Trời ở nửa trên đường chân trời (nhà 7–12 tính theo kinh độ
    hoàng đạo từ ASC). Cần giờ sinh.
  - `hanh_trinh_thang`: vị trí Mộc tinh + Thổ tinh ngày 15 của 12 tháng tới và nhà gốc chúng đi qua.
  - `cham_dinh`: các lần hành tinh chậm chạm ĐÚNG góc chiếu với điểm gốc trong 12 tháng tới — thời điểm thật (đổi dấu
    độ lệch, chia đôi < 1 giờ — dùng lại `chiem_tinh_transit.lan_di_qua`), không lấy mẫu.
Không lời, không mức tốt / xấu: tầng RULES (`luangiai/chiem_tinh_du_bao.py`) ghép lời từ KB.
"""
from __future__ import annotations

import datetime as dt

from app.calc import chiem_tinh_lich as ctl, chiem_tinh_natal as ctn, chiem_tinh_transit as ctt

CHU_TINH_CUNG: dict[str, str] = {
    cung: ht
    for ht, bang in ctn.PHAM_GIA_PTOLEMY.items()
    for cung in bang["vuong_dia"]
}
assert len(CHU_TINH_CUNG) == 12, "mỗi cung đúng một chủ tinh cổ điển"

HANH_TINH_10 = ctl.HANH_TINH_THU_TU[:10]

# Hành tinh chậm và góc chiếu xét khi tìm "chạm đích" 12 tháng tới. Ba hành tinh ngoài chỉ xét ba góc mạnh
# (trùng tụ, vuông, đối xung) — chúng đi chậm, lục hợp / tam hợp của chúng ít tạo mốc rõ trong một năm.
_GOC_TAT_CA = ((0.0, "trung_hop"), (60.0, "luc_hop"), (90.0, "vuong_goc"), (120.0, "tam_hop"), (180.0, "doi_xung"))
_GOC_MANH = ((0.0, "trung_hop"), (90.0, "vuong_goc"), (180.0, "doi_xung"))
HANH_TINH_CHAM: tuple[tuple[str, tuple[tuple[float, str], ...]], ...] = (
    ("moc_tinh", _GOC_TAT_CA),
    ("tho_tinh", _GOC_TAT_CA),
    ("thien_vuong", _GOC_MANH),
    ("hai_vuong", _GOC_MANH),
    ("diem_vuong", _GOC_MANH),
)
# Điểm gốc nhận "chạm": luôn có Mặt Trời, Kim tinh; Mặt Trăng / ASC / MC chỉ khi có giờ sinh (Mặt Trăng đi ~13°/ngày).
_DIEM_LUON = ("mat_troi", "kim_tinh")
_DIEM_CO_GIO = ("mat_trang", "asc", "mc")


def _cung(lon: float) -> str:
    return ctl.CUNG_HOANG_DAO[int((lon % 360.0) // 30.0) % 12]


def _do_cung(lon: float) -> float:
    return round((lon % 360.0) % 30.0, 2)


def _tuoi_tron(ns: dt.date, ngay: dt.date) -> int:
    return ngay.year - ns.year - ((ngay.month, ngay.day) < (ns.month, ns.day))


def _dinh_12(natal: dict) -> list[float] | None:
    return [n["kinh_do"] for n in natal["nha"]] if natal.get("nha") else None


def nha_cua(natal: dict, lon: float) -> int | None:
    d = _dinh_12(natal)
    return ctl.nha_cua_kinh_do(lon, d) if d else None


def chu_tinh_nha(natal: dict, so: int) -> str | None:
    """Chủ tinh của cung nằm trên đỉnh nhà `so` (cần giờ sinh)."""
    if not natal.get("nha"):
        return None
    return CHU_TINH_CUNG[natal["nha"][so - 1]["cung"]]


def phan_bo_nha(natal: dict) -> dict | None:
    """Đếm 10 hành tinh chính theo nhà + bán cầu. Trên chân trời = nhà 7–12; phía Đông (gần ASC) = nhà 10–3."""
    if not natal.get("nha"):
        return None
    theo_nha: dict[int, list[str]] = {i: [] for i in range(1, 13)}
    for ma in HANH_TINH_10:
        theo_nha[natal["thien_the"][ma]["nha"]].append(ma)
    tren = sum(len(theo_nha[i]) for i in range(7, 13))
    dong = sum(len(theo_nha[i]) for i in (10, 11, 12, 1, 2, 3))
    return {
        "theo_nha": [{"so": i, "hanh_tinh": theo_nha[i]} for i in range(1, 13)],
        "tren": tren,
        "duoi": 10 - tren,
        "dong": dong,
        "tay": 10 - dong,
    }


def la_sinh_ban_ngay(natal: dict) -> bool | None:
    if not natal.get("truc"):
        return None
    lech = (natal["thien_the"]["mat_troi"]["kinh_do"] - natal["truc"]["asc"]["kinh_do"]) % 360.0
    return lech >= 180.0          # nhà 7–12 (từ DSC qua MC tới ASC) là nửa trên đường chân trời


def diem_phuc(natal: dict) -> dict | None:
    if not natal.get("truc"):
        return None
    asc = natal["truc"]["asc"]["kinh_do"]
    mt = natal["thien_the"]["mat_troi"]["kinh_do"]
    mn = natal["thien_the"]["mat_trang"]["kinh_do"]
    ngay = la_sinh_ban_ngay(natal)
    lon = (asc + mn - mt) % 360.0 if ngay else (asc + mt - mn) % 360.0
    c = _cung(lon)
    return {
        "kinh_do": round(lon, 4),
        "cung": c,
        "do_cung": _do_cung(lon),
        "nha": nha_cua(natal, lon),
        "ban_ngay": ngay,
        "chu_tinh": CHU_TINH_CUNG[c],
    }


def nam_han(natal: dict, ngay_xem: dt.date) -> dict | None:
    """Năm hạn (profection): tuổi tròn n tại `ngay_xem` → nhà trọn cung thứ (n mod 12) + 1 từ cung Mọc."""
    if not natal.get("truc"):
        return None
    ns = dt.date.fromisoformat(natal["dau_vao_da_chuan"]["ngay_sinh"])
    tuoi = _tuoi_tron(ns, ngay_xem)
    so = tuoi % 12 + 1
    idx_asc = ctl.CUNG_HOANG_DAO.index(natal["truc"]["asc"]["cung"])
    cung = ctl.CUNG_HOANG_DAO[(idx_asc + so - 1) % 12]
    chu = CHU_TINH_CUNG[cung]

    def _sinh_nhat(nam: int) -> dt.date:
        try:
            return dt.date(nam, ns.month, ns.day)
        except ValueError:          # 29/2 ở năm không nhuận
            return dt.date(nam, 2, 28)

    tu = _sinh_nhat(ns.year + tuoi)
    den = _sinh_nhat(ns.year + tuoi + 1) - dt.timedelta(days=1)
    p = natal["thien_the"][chu]
    return {
        "tuoi": tuoi,
        "nha": so,
        "cung": cung,
        "chu_tinh": chu,
        "chu_tinh_cung": p["cung"],
        "chu_tinh_nha": p["nha"],
        "tu_ngay": tu.isoformat(),
        "den_ngay": den.isoformat(),
        "nha_tiep": (tuoi + 1) % 12 + 1,
    }


def _thang_dau(ngay_xem: dt.date, so_thang: int) -> list[dt.date]:
    ds = []
    y, m = ngay_xem.year, ngay_xem.month
    for _ in range(so_thang):
        ds.append(dt.date(y, m, 1))
        m += 1
        if m > 12:
            y, m = y + 1, 1
    return ds


def hanh_trinh_thang(natal: dict, ngay_xem: dt.date, so_thang: int = 12) -> list[dict]:
    """Ngày 15 (12:00 UTC) mỗi tháng: Mộc tinh, Thổ tinh ở cung nào, nhà gốc nào (khi có giờ), có nghịch hành không."""
    ra = []
    for d in _thang_dau(ngay_xem, so_thang):
        t = dt.datetime(d.year, d.month, 15, 12, 0)
        dong = {"thang": d.strftime("%Y-%m")}
        for ma in ("moc_tinh", "tho_tinh"):
            lon, v = ctl.vi_tri_hanh_tinh(ma, t)
            dong[ma] = {
                "kinh_do": round(lon, 4),
                "cung": _cung(lon),
                "do_cung": _do_cung(lon),
                "nha": nha_cua(natal, lon),
                "nghich_hanh": v < 0,
            }
        ra.append(dong)
    return ra


def diem_nhan_cham(natal: dict, them: tuple[str, ...] = ()) -> dict[str, float]:
    """Kinh độ các điểm gốc nhận "chạm" (thêm chủ tinh các nhà chủ đề do tầng RULES truyền vào)."""
    tt = natal["thien_the"]
    ra = {ma: tt[ma]["kinh_do"] for ma in _DIEM_LUON}
    if natal.get("truc"):
        ra["mat_trang"] = tt["mat_trang"]["kinh_do"]
        ra["asc"] = natal["truc"]["asc"]["kinh_do"]
        ra["mc"] = natal["truc"]["mc"]["kinh_do"]
    for ma in them:
        if ma in tt and ma not in ra:
            ra[ma] = tt[ma]["kinh_do"]
    return ra


def cham_dinh(natal: dict, ngay_xem: dt.date, them: tuple[str, ...] = (), so_ngay: int = 365) -> list[dict]:
    """Mọi lần hành tinh chậm đi qua đúng góc chiếu với một điểm gốc trong [ngay_xem, ngay_xem + so_ngay].

    Mỗi mục là MỘT cặp (hành tinh, góc, điểm gốc) với danh sách ngày chạm đúng (nghịch hành có thể 2–3 lần).
    Bỏ hành tinh tự chạm chính nó ở góc trùng tụ (đó là "hồi quy", đã có ở đường thời gian chu kỳ đời)."""
    tu = dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12, 0)
    den = tu + dt.timedelta(days=so_ngay)
    den = min(den, dt.datetime(2049, 12, 31, 12, 0))
    if den <= tu:
        return []
    diem = diem_nhan_cham(natal, them)
    ra: list[dict] = []
    for ma_ht, ds_goc in HANH_TINH_CHAM:
        for ma_diem, lon_goc in diem.items():
            for goc, loai in ds_goc:
                if ma_diem == ma_ht and goc == 0.0:
                    continue
                dich = {(lon_goc + goc) % 360.0, (lon_goc - goc) % 360.0}
                lan: list[dt.datetime] = []
                for lon_dich in dich:
                    lan.extend(ctt.lan_di_qua(ma_ht, lon_dich, tu, den))
                if not lan:
                    continue
                lan.sort()
                ra.append({
                    "transit": ma_ht,
                    "natal": ma_diem,
                    "loai": loai,
                    "goc_chuan": int(goc),
                    "ngay": [t.date().isoformat() for t in lan],
                })
    ra.sort(key=lambda x: x["ngay"][0])
    return ra

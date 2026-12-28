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
                dich = {round((lon_goc + goc) % 360.0, 6), round((lon_goc - goc) % 360.0, 6)}      # 0° / 180°: hai phía là MỘT điểm (không làm tròn thì sai số số thực đếm hai lần)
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


# ---------------------------------------------------------------- CT-NT: tín hiệu riêng của TỪNG THÁNG
# Mộc tinh / Thổ tinh nằm một nhà 1–2,5 năm nên không phân biệt được tháng này với tháng sau. Ba phép dưới đây cho
# mỗi tháng một bộ dữ kiện riêng: hành tinh nhanh đi qua nhà gốc, trăng mới / trăng tròn, và năm hạn chia tháng.

HANH_TINH_NHANH = ("mat_troi", "thuy_tinh", "kim_tinh", "hoa_tinh")


def _cuoi_thang(d: dt.date) -> dt.date:
    return (dt.date(d.year + (d.month == 12), d.month % 12 + 1, 1)) - dt.timedelta(days=1)


def qua_nha_thang(natal: dict, ngay_xem: dt.date, so_thang: int = 12) -> list[dict] | None:
    """Mỗi tháng dương lịch: Mặt Trời, Thuỷ tinh, Kim tinh, Hoả tinh ở nhà gốc nào, từ ngày nào tới ngày nào, bao nhiêu
    ngày, trong đó bao nhiêu ngày đi lùi (lấy mẫu 12:00 UTC từng ngày). Cần giờ sinh; không có → None."""
    dinh = _dinh_12(natal)
    if not dinh:
        return None
    ra = []
    for d0 in _thang_dau(ngay_xem, so_thang):
        dong: dict = {"thang": d0.strftime("%Y-%m")}
        so_ngay = _cuoi_thang(d0).day
        for ma in HANH_TINH_NHANH:
            theo: dict[int, dict] = {}
            for i in range(so_ngay):
                ng = d0 + dt.timedelta(days=i)
                lon, v = ctl.vi_tri_hanh_tinh(ma, dt.datetime(ng.year, ng.month, ng.day, 12, 0))
                nha = ctl.nha_cua_kinh_do(lon, dinh)
                o = theo.setdefault(nha, {"nha": nha, "tu": ng.isoformat(), "den": ng.isoformat(), "so_ngay": 0,
                                          "nghich_ngay": 0, "nghich_tu": None, "nghich_den": None})
                o["den"] = ng.isoformat()
                o["so_ngay"] += 1
                if v < 0:
                    o["nghich_ngay"] += 1
                    o["nghich_tu"] = o["nghich_tu"] or ng.isoformat()
                    o["nghich_den"] = ng.isoformat()
            dong[ma] = sorted(theo.values(), key=lambda x: x["tu"])
        ra.append(dong)
    return ra


def _lech_trang(t: dt.datetime) -> float:
    ms, _ = ctl.vi_tri_hanh_tinh("mat_troi", t)
    mn, _ = ctl.vi_tri_hanh_tinh("mat_trang", t)
    return (mn - ms) % 360.0


def tuan_trang(ngay_xem: dt.date, so_thang: int = 12, gio_lech: float = 7.0) -> list[dict]:
    """Mọi lần trăng mới (Mặt Trăng trùng Mặt Trời) và trăng tròn (đối Mặt Trời) trong `so_thang` tháng dương lịch kể từ
    tháng của `ngay_xem` — thời điểm thật (chia đôi tới < 1 phút). `ngay`, `thang` theo múi giờ `gio_lech` (mặc định giờ Việt Nam)."""
    lech = dt.timedelta(hours=gio_lech)
    ds_thang = _thang_dau(ngay_xem, so_thang)
    tu = dt.datetime(ds_thang[0].year, ds_thang[0].month, 1) - lech
    c = _cuoi_thang(ds_thang[-1])
    den = dt.datetime(c.year, c.month, c.day) + dt.timedelta(days=1) - lech
    ra: list[dict] = []
    t0, e0 = tu, _lech_trang(tu)
    while t0 < den:
        t1 = min(t0 + dt.timedelta(days=1), den)
        e1 = _lech_trang(t1)
        loai = "trang_moi" if e0 > 270.0 and e1 < 90.0 else "trang_tron" if e0 < 180.0 <= e1 else None
        if loai:
            dich = 0.0 if loai == "trang_moi" else 180.0
            f = lambda t: ((_lech_trang(t) - dich + 180.0) % 360.0) - 180.0   # noqa: E731
            a, b = t0, t1
            for _ in range(22):
                m = a + (b - a) / 2
                if f(m) < 0:
                    a = m
                else:
                    b = m
            tm = (a + (b - a) / 2).replace(microsecond=0)
            lon, _ = ctl.vi_tri_hanh_tinh("mat_trang", tm)
            ng_vn = (tm + lech).date()
            ra.append({
                "loai": loai,
                "thoi_diem_utc": tm.isoformat(),
                "ngay": ng_vn.isoformat(),
                "thang": ng_vn.strftime("%Y-%m"),
                "kinh_do": round(lon, 4),
                "cung": _cung(lon),
                "do_cung": _do_cung(lon),
            })
        t0, e0 = t1, e1
    return ra


def thang_han(natal: dict, ngay: dt.date) -> dict | None:
    """Năm hạn chia tháng (monthly profection — Vettius Valens, Anthology IV): từ nhà của năm hạn, mỗi "tháng tuổi"
    (tính từ ngày sinh trong tháng) trọng tâm dời thêm một nhà trọn cung. Cần giờ sinh."""
    nam = nam_han(natal, ngay)
    if not nam:
        return None
    ns = dt.date.fromisoformat(natal["dau_vao_da_chuan"]["ngay_sinh"])
    sn = dt.date.fromisoformat(nam["tu_ngay"])                       # sinh nhật gần nhất

    def _moc(k: int) -> dt.date:                                     # ngày bắt đầu tháng tuổi thứ k kể từ sinh nhật
        y, m = sn.year + (sn.month - 1 + k) // 12, (sn.month - 1 + k) % 12 + 1
        return dt.date(y, m, min(ns.day, _cuoi_thang(dt.date(y, m, 1)).day))

    k = (ngay.year - sn.year) * 12 + ngay.month - sn.month
    if _moc(k) > ngay:
        k -= 1
    so = (nam["nha"] - 1 + k) % 12 + 1
    idx_asc = ctl.CUNG_HOANG_DAO.index(natal["truc"]["asc"]["cung"])
    cung = ctl.CUNG_HOANG_DAO[(idx_asc + so - 1) % 12]
    return {
        "nha": so,
        "cung": cung,
        "thang_tuoi": k + 1,
        "tu_ngay": _moc(k).isoformat(),
        "den_ngay": (_moc(k + 1) - dt.timedelta(days=1)).isoformat(),
    }

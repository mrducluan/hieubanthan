# -*- coding: utf-8 -*-
"""Chặng 4.1 & Chặng 5 — Vận hạn Chiêm tinh phương Tây (Transit Bi-Wheel, Saturn/Jupiter/Solar Return & Đường thời gian Chu kỳ Đời).

Tầng CALC tất định:
  - Vị trí đầy đủ 13 điểm thiên văn lưu niên (`thien_the_transit`) để vẽ vòng ngoài Bi-Wheel Natal × Transit.
  - Góc chiếu của 5 hành tinh ngoài (Mộc tinh, Thổ tinh, Thiên Vương, Hải Vương, Diêm Vương) lên các điểm Natal.
  - Chu kỳ Thổ tinh hồi quy (`Saturn Return`), Mộc tinh hồi quy (`Jupiter Return`), `Solar Return`.
  - Đường thời gian các cột mốc chu kỳ lớn trong phạm vi lịch 1926–2049 (`moc_chu_ky_doi`): Mộc tinh hồi quy (~12, 24, 36, 48),
    Thổ tinh hồi quy lần 1 (~29,5), Thiên Vương đối xung (~42), Chiron hồi quy (~50,5), Thổ tinh hồi quy lần 2 (~58,5).
"""
from __future__ import annotations

import datetime as dt

from app.calc import chiem_tinh_lich as ctl, chiem_tinh_natal as ctn, tietkhi

HANH_TINH_NGOAI = ("moc_tinh", "tho_tinh", "thien_vuong", "hai_vuong", "diem_vuong")
DIEM_NATAL_NHAN_TRANSIT = (
    "mat_troi", "mat_trang", "thuy_tinh", "kim_tinh", "hoa_tinh", "moc_tinh", "tho_tinh",
)

# Cột mốc chu kỳ lớn trong đời: (mã, thiên thể, góc so với vị trí gốc, cửa sổ tuổi tìm [min, max]).
# Cửa sổ rộng hơn chu kỳ trung bình để chứa cả ba lần đi qua khi hành tinh nghịch hành (Mộc tinh 11,86 năm,
# Thổ tinh 29,46 năm; Thiên Vương đối xung rơi ~38–45 tuổi tuỳ thế hệ; Chiron quỹ đạo lệch tâm ~49–52 tuổi).
_KHUNG_CHU_KY_DOI: tuple[tuple[str, str, float, float, float], ...] = (
    ("jupiter_1", "moc_tinh", 0.0, 10.5, 13.5),
    ("jupiter_2", "moc_tinh", 0.0, 22.5, 25.5),
    ("saturn_1", "tho_tinh", 0.0, 27.5, 31.5),
    ("jupiter_3", "moc_tinh", 0.0, 34.5, 37.5),
    ("uranus_doi_xung", "thien_vuong", 180.0, 37.0, 46.0),
    ("jupiter_4", "moc_tinh", 0.0, 46.5, 49.5),
    ("chiron_hoi_quy", "chiron", 0.0, 48.0, 52.5),
    ("saturn_2", "tho_tinh", 0.0, 57.0, 61.0),
)
# Phạm vi lịch thiên văn API nhận (bảng nội suy phủ 1925–2050, chừa một năm hai đầu).
_LICH_TU = dt.datetime(1926, 1, 1, 12, 0)
_LICH_DEN = dt.datetime(2049, 12, 31, 12, 0)
_BUOC_QUET = dt.timedelta(days=4)
# Quanh mỗi lần đi qua đúng điểm, cột mốc được coi là "đang diễn ra" (orb thời gian, không phải lời đoán).
_DANG_DIEN_RA = dt.timedelta(days=180)


def _goc_ngan(a: float, b: float) -> float:
    d = abs((a - b) % 360.0)
    return 360.0 - d if d > 180.0 else d


def thoi_diem_solar_return(kinh_do_mat_troi_goc: float, nam_xem: int, ngay_sinh_mau: dt.date) -> dt.datetime:
    """Tìm thời điểm UTC Mặt Trời đạt lại chính xác `kinh_do_mat_troi_goc` (0–360°) trong năm `nam_xem`."""
    ngay_uoc = min(ngay_sinh_mau.day, 28 if ngay_sinh_mau.month == 2 else ngay_sinh_mau.day)
    t = dt.datetime(nam_xem, ngay_sinh_mau.month, ngay_uoc, 12, 0)
    for _ in range(14):
        lon_now = tietkhi.kinh_do_mat_troi(t)
        diff = ((kinh_do_mat_troi_goc - lon_now + 180.0) % 360.0) - 180.0
        if abs(diff) < 1e-6:
            break
        t += dt.timedelta(days=diff / 0.98564736)
    return t.replace(microsecond=0)


def _lech_co_dau(ma_ht: str, t: dt.datetime, lon_dich: float) -> float:
    lon, _ = ctl.vi_tri_hanh_tinh(ma_ht, t)
    return ((lon - lon_dich + 180.0) % 360.0) - 180.0


def _lan_di_qua(ma_ht: str, lon_dich: float, tu: dt.datetime, den: dt.datetime) -> list[dt.datetime]:
    """Mọi thời điểm thiên thể đi qua đúng `lon_dich` trong [tu, den] (đổi dấu độ lệch, chia đôi tới < 1 giờ).
    Nghịch hành có thể cho 1 hoặc 3 lần đi qua; bỏ chỗ nhảy ±180° (không phải đi qua điểm)."""
    ra: list[dt.datetime] = []
    t0 = tu
    d0 = _lech_co_dau(ma_ht, t0, lon_dich)
    while t0 < den:
        t1 = min(t0 + _BUOC_QUET, den)
        d1 = _lech_co_dau(ma_ht, t1, lon_dich)
        if d0 == 0.0:
            ra.append(t0)
        elif d0 * d1 < 0 and abs(d0) < 20.0 and abs(d1) < 20.0:
            a, b, da = t0, t1, d0
            while b - a > dt.timedelta(hours=1):
                m = a + (b - a) / 2
                dm = _lech_co_dau(ma_ht, m, lon_dich)
                if da * dm <= 0:
                    b = m
                else:
                    a, da = m, dm
            ra.append(a + (b - a) / 2)
        t0, d0 = t1, d1
    return ra


def _tuoi_tron(ns: dt.date, ngay: dt.date) -> int:
    return ngay.year - ns.year - ((ngay.month, ngay.day) < (ns.month, ns.day))


def tinh_moc_chu_ky_doi(natal: dict, ngay_xem: dt.date) -> list[dict]:
    """Các cột mốc chu kỳ lớn: thời điểm THẬT hành tinh đi qua điểm gốc (hoặc điểm đối xung), không lấy mẫu gần nhất.

    Mỗi mốc trả khoảng `tu_ngay` → `den_ngay` (lần đi qua đầu → cuối; nghịch hành thì 3 lần) và `so_lan_di_qua`.
    Mốc không có lần đi qua nào trong phạm vi lịch 1926–2049 thì bỏ (không đoán); cửa sổ tìm bị phạm vi lịch cắt
    một phần thì gắn `cat_pham_vi` (có thể còn lần đi qua ngoài phạm vi)."""
    ns = dt.date.fromisoformat(natal["dau_vao_da_chuan"]["ngay_sinh"])
    goc_sinh = dt.datetime(ns.year, ns.month, ns.day, 12, 0)
    tt_goc = natal["thien_the"]
    ket_qua: list[dict] = []

    for ma_moc, ma_ht, goc_dich, tuoi_min, tuoi_max in _KHUNG_CHU_KY_DOI:
        tu_goc = goc_sinh + dt.timedelta(days=tuoi_min * 365.2425)
        den_goc = goc_sinh + dt.timedelta(days=tuoi_max * 365.2425)
        tu, den = max(tu_goc, _LICH_TU), min(den_goc, _LICH_DEN)
        if tu >= den:
            continue
        lon_dich = (tt_goc[ma_ht]["kinh_do"] + goc_dich) % 360.0
        lan = _lan_di_qua(ma_ht, lon_dich, tu, den)
        if not lan:
            continue
        dau, cuoi = lan[0].date(), lan[-1].date()
        if ngay_xem < dau - _DANG_DIEN_RA:
            trang_thai = "sap_toi"
        elif ngay_xem > cuoi + _DANG_DIEN_RA:
            trang_thai = "da_qua"
        else:
            trang_thai = "dang_dien_ra"
        ket_qua.append({
            "ma": ma_moc,
            "hanh_tinh": ma_ht,
            "nam": dau.year,
            "tuoi": _tuoi_tron(ns, dau),
            "tu_ngay": dau.isoformat(),
            "den_ngay": cuoi.isoformat(),
            "so_lan_di_qua": len(lan),
            "cat_pham_vi": bool(tu > tu_goc or den < den_goc),
            "trang_thai": trang_thai,
        })
    return ket_qua


def tinh_transit(natal: dict, ngay_xem: dt.date) -> dict:
    """Tính trạng thái Transit tại 12:00 UTC ngày `ngay_xem` so với bản đồ `natal`."""
    t_xem = dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12, 0)
    bau_troi_nay = ctl.tat_ca_thien_the(t_xem)
    tt_goc = natal["thien_the"]

    # Góc chiếu Transit (sai số chặt ≤ 3,5° cho chu kỳ vận hạn thực chất)
    ds_transit: list[dict] = []
    diem_goc = list(DIEM_NATAL_NHAN_TRANSIT)
    truc = natal.get("truc") or {}
    for k_truc in ("asc", "mc"):
        if k_truc in truc:
            diem_goc.append(k_truc)

    for m_tr in HANH_TINH_NGOAI:
        lon_tr = bau_troi_nay[m_tr]["kinh_do"]
        v_tr = bau_troi_nay[m_tr]["toc_do_ngay"]
        for m_na in diem_goc:
            lon_na = truc[m_na]["kinh_do"] if m_na in ("asc", "mc") else tt_goc[m_na]["kinh_do"]
            sep = _goc_ngan(lon_tr, lon_na)
            for loai, goc_chuan, _, _ in ctn.GOC_CHIEU_CHINH:
                sai_so = abs(sep - goc_chuan)
                if sai_so <= 3.5:
                    sep_next = _goc_ngan(lon_tr + v_tr * 1.0, lon_na)
                    ds_transit.append({
                        "transit": m_tr,
                        "natal": m_na,
                        "loai": loai,
                        "goc_chuan": int(goc_chuan),
                        "sai_so": round(sai_so, 2),
                        "dang_hoi_vao": abs(sep_next - goc_chuan) < sai_so,
                    })
                    break
    ds_transit.sort(key=lambda x: x["sai_so"])

    # Saturn Return & Jupiter Return
    ns = dt.date.fromisoformat(natal["dau_vao_da_chuan"]["ngay_sinh"])
    tuoi_thuc = (ngay_xem - ns).days / 365.2425
    lech_tho = _goc_ngan(bau_troi_nay["tho_tinh"]["kinh_do"], tt_goc["tho_tinh"]["kinh_do"])
    if lech_tho <= 12.0 and 27.0 <= tuoi_thuc <= 31.5:
        trang_thai_saturn = "lan_1_29_tuoi"
    elif lech_tho <= 12.0 and 56.0 <= tuoi_thuc <= 61.0:
        trang_thai_saturn = "lan_2_58_tuoi"
    else:
        trang_thai_saturn = "ngoai_chu_ky"

    lech_moc = _goc_ngan(bau_troi_nay["moc_tinh"]["kinh_do"], tt_goc["moc_tinh"]["kinh_do"])
    dang_jupiter_return = lech_moc <= 10.0 and tuoi_thuc >= 11.0

    # Solar Return trong năm xem (và mốc năm kế tiếp khi thời điểm thực trong năm xem đã qua)
    def _moc_sr(nam_sr: int) -> tuple[dt.datetime, dict]:
        t = thoi_diem_solar_return(tt_goc["mat_troi"]["kinh_do"], nam_sr, ns)
        nha_sr_so = None
        if natal["co_gio_sinh"]:
            dv = natal["dau_vao_da_chuan"]
            nha_sr = ctl.tinh_nha_va_truc(t, dv["vi_do"], dv["kinh_do"], he_nha=natal["he_nha"])
            nha_sr_so = ctl.nha_cua_kinh_do(
                tt_goc["mat_troi"]["kinh_do"], [n["kinh_do"] for n in nha_sr["nha"]]
            )
        return t, {
            "nam": nam_sr,
            "thoi_diem_utc": t.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "nha_mat_troi_solar_return": nha_sr_so,
        }

    t_sr, sr_nay = _moc_sr(ngay_xem.year)
    da_qua_sr = t_sr < t_xem
    sr_tiep = _moc_sr(ngay_xem.year + 1)[1] if (da_qua_sr and ngay_xem.year + 1 <= 2049) else None
    # CT-VT: vòng tuổi ĐANG ĐI khi sinh nhật năm xem chưa tới = lần Mặt Trời quay về của năm trước.
    sr_truoc = _moc_sr(ngay_xem.year - 1)[1] if (not da_qua_sr and ngay_xem.year - 1 >= max(1926, ns.year + 1)) else None

    return {
        "ngay_xem": ngay_xem.isoformat(),
        "tuoi_nam": round(tuoi_thuc, 1),
        "saturn_return": {
            "giai_doan": trang_thai_saturn,
            "goc_lech_tho_tinh": round(lech_tho, 2),
            "cung_tho_tinh_goc": tt_goc["tho_tinh"]["cung"],
        },
        "jupiter_return": {
            "dang_trong_chu_ky": dang_jupiter_return,
            "goc_lech_moc_tinh": round(lech_moc, 2),
        },
        "solar_return": {
            **sr_nay,
            "da_qua": da_qua_sr,
            "tiep_theo": sr_tiep,
            "truoc": sr_truoc,
        },
        "goc_chieu_transit": ds_transit[:12],
        "thien_the_transit": bau_troi_nay,
        "moc_chu_ky_doi": tinh_moc_chu_ky_doi(natal, ngay_xem),
    }


# Tên công khai cho tầng CALC khác (dự báo 12 tháng) — một hàm tìm lần đi qua, không chép thuật toán.
lan_di_qua = _lan_di_qua


# ---------------------------------------------------------------------------------------------------------------------
# CT-NB đợt 3 — khung thời gian của MỘT góc transit đang có: vào sai số, các lần chạm đúng (nghịch hành 2–3 lần),
# ra sai số. Ý từ PR #495, viết lại: dùng chung `_lan_di_qua` (một phép tìm lần đi qua), ngày theo giờ Việt Nam.
# ---------------------------------------------------------------------------------------------------------------------
ORB_TRANSIT = 3.5                      # cùng ngưỡng `tinh_transit`
# Nửa cửa sổ tìm (ngày) và khoảng hở tối đa giữa hai đoạn trong sai số còn coi là MỘT đợt (vòng nghịch hành).
_NUA_CUA_SO = {"moc_tinh": 300, "tho_tinh": 450, "thien_vuong": 700, "hai_vuong": 1000, "diem_vuong": 1100}
_HO_TOI_DA = {"moc_tinh": 120, "tho_tinh": 160, "thien_vuong": 200, "hai_vuong": 200, "diem_vuong": 200}
_LECH_VN = dt.timedelta(hours=7)


def _ngay_vn(t: dt.datetime) -> dt.date:
    return (t + _LECH_VN).date()


def khung_thoi_gian_transit(natal: dict, ma_tr: str, loai: str, ma_na: str, ngay_xem: dt.date) -> dict | None:
    """Khung thời gian quanh `ngay_xem` của góc (`ma_tr` transit, `loai`, `ma_na` điểm gốc).

    Trả None khi hành tinh không thuộc HANH_TINH_NGOAI / điểm gốc không có / ngày xem ngoài sai số.
    `tu_ngay` / `den_ngay`: ngày vào / ra khỏi sai số ±3,5° (độ chính xác theo ngày); `mo_dau` / `mo_cuoi` khi chạm biên
    cửa sổ tìm hoặc phạm vi lịch (không đoán ngày ngoài đó). `lan_dinh`: mọi lần chạm đúng góc trong đợt (ngày giờ VN);
    rỗng = hành tinh áp sát rồi quay đầu, không chạm đúng (`loai_dinh = "ap_sat_khong_cham"`)."""
    if ma_tr not in _NUA_CUA_SO:
        return None
    truc = natal.get("truc") or {}
    if ma_na in ("asc", "mc"):
        if ma_na not in truc:
            return None
        lon_na = truc[ma_na]["kinh_do"]
    elif ma_na in natal["thien_the"]:
        lon_na = natal["thien_the"][ma_na]["kinh_do"]
    else:
        return None
    goc = next(g for m, g, _, _ in ctn.GOC_CHIEU_CHINH if m == loai)
    t_xem = dt.datetime(ngay_xem.year, ngay_xem.month, ngay_xem.day, 12, 0)
    lon_now, _ = ctl.vi_tri_hanh_tinh(ma_tr, t_xem)
    dich = [(lon_na + goc) % 360.0, (lon_na - goc) % 360.0]
    lon_dich = min(dich, key=lambda d: abs(((lon_now - d + 180.0) % 360.0) - 180.0))

    def lech(t: dt.datetime) -> float:
        return abs(_lech_co_dau(ma_tr, t, lon_dich))

    if lech(t_xem) > ORB_TRANSIT:
        return None
    nua, ho = _NUA_CUA_SO[ma_tr], _HO_TOI_DA[ma_tr]
    tu_cs, den_cs = max(t_xem - dt.timedelta(days=nua), _LICH_TU), min(t_xem + dt.timedelta(days=nua), _LICH_DEN)

    def bien(huong: int) -> tuple[dt.datetime, bool]:
        """Đi từ ngày xem ra một phía; khoảng ra ngoài sai số ngắn hơn `ho` ngày (vòng nghịch hành) vẫn tính cùng đợt."""
        t, cuoi_trong, ngoai = t_xem, t_xem, 0
        while True:
            t2 = t + dt.timedelta(days=huong)
            if t2 < tu_cs or t2 > den_cs:
                return cuoi_trong, ngoai == 0       # tới biên mà vẫn trong sai số: không biết ngày thật
            t = t2
            if lech(t) <= ORB_TRANSIT:
                cuoi_trong, ngoai = t, 0
            else:
                ngoai += 1
                if ngoai > ho:
                    return cuoi_trong, False

    tu, mo_dau = bien(-1)
    den, mo_cuoi = bien(1)
    lan = _lan_di_qua(ma_tr, lon_dich, tu, den)
    return {
        "tu_ngay": _ngay_vn(tu).isoformat(),
        "den_ngay": _ngay_vn(den).isoformat(),
        "mo_dau": mo_dau,
        "mo_cuoi": mo_cuoi,
        "lan_dinh": [_ngay_vn(x).isoformat() for x in lan],
        "loai_dinh": "ap_sat_khong_cham" if not lan else ("mot_lan" if len(lan) == 1 else "nhieu_lan"),
    }

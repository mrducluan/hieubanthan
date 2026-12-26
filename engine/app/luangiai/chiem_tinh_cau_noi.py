# -*- coding: utf-8 -*-
"""CN-2 — "Cầu nối Đông – Tây" theo từng mảng đời (tầng RULES, tất định, không điểm số).

Bản cũ (`chiem_tinh._cau_noi_dong_tay`) chỉ đặt hai dòng tóm tắt và bốn ô giải thích chung — ai cũng nhận cùng chữ.
Bản này đặt hai hệ cạnh nhau theo NĂM mảng người dùng hay hỏi (cốt cách · công việc · tiền bạc · tình cảm · năm nay):

  · Phía Đông: MỨC chương đã chấm của Luận giải Tử vi và Bát tự (`tuvi_doi_song.lap`, `battu_doi_song.lap` — một bộ
    tính, chỉ đọc mức, không chép lời chương trả Sao). Cốt cách đọc mức cung Mệnh (Tử vi `cham_cung`) và chương Năng
    lượng (Bát tự).
  · Phía Tây: ĐẾM dấu hiệu đã tính trên bản đồ sao (`calc.chiem_tinh_*`): hành tinh cát / hung nằm trong nhà của mảng,
    phẩm giá Ptolemy của chủ tinh nhà chính, chủ tinh bản đồ, năm hạn (profection) và các lần hành tinh chậm chạm đúng
    góc vào điểm gốc trong 365 ngày tới. Hiệu số dấu hiệu "mở" − "siết" → Thuận lợi / Cân bằng / Cần lưu ý (luật công
    khai `NGUONG`, test đo phân bố).
  · Đối chiếu: cùng mức → "cùng thấy"; phía Tây dễ hơn / chặt hơn mọi cách phía Đông → lời riêng của chiều lệch; còn lại
    "mỗi cách thấy một mặt". Lời (điểm sáng · nên để ý · việc nên làm) ở KB `astro_east_west_bridge_kb.json → truc`.

Ranh giới CD-1 giữ nguyên: không quy Ngũ hành ↔ bốn nguyên tố, không gộp các hệ thành một mức chung, không chọn hệ nào
đúng; việc nên làm theo mức dè dặt nhất đang có. Dưới 16 tuổi: không đọc (bản đồ sao đã chuyển hướng).
"""
from __future__ import annotations

import datetime as dt

from app import config
from app.calc import chiem_tinh_du_bao as ctdb, tuvi_an_sao as az
from app.calc.chiem_tinh_noi_bat import PHAM_GIA_TOT, chu_tinh_ban_do
from app.kb import ten as _tn
from app.luangiai import doi_song_khuon as kh

TRUC = ("ban_nga", "cong_viec", "tien_bac", "tinh_cam", "nam_nay")
NHA_TRUC = {"cong_viec": (10, 6), "tien_bac": (2, 8), "tinh_cam": (7, 5)}
CHUONG_DONG = {"cong_viec": "su_nghiep", "tien_bac": "tien_bac", "tinh_cam": "tinh_cam", "nam_nay": "nam_nay"}
CAT = ("moc_tinh", "kim_tinh")
HUNG = ("tho_tinh", "hoa_tinh")
PHAM_GIA_KEM = ("tu_dia", "suy_dia")
NHA_GOC = (1, 4, 7, 10)
NHA_KHO = (6, 8, 12)
GOC_EM = ("tam_hop", "trung_hop")
GOC_CANG = ("vuong_goc", "doi_xung", "trung_hop")
HT_SIET_NAM = ("tho_tinh", "thien_vuong", "diem_vuong")
NGUONG = 1              # |mở − siết| ≥ NGUONG → nghiêng hẳn một phía; nhỏ hơn → Cân bằng
_HANG = {"can_chu_dong": 0, "can_bang": 1, "thuan": 2}


# ------------------------------------------------------------------ dấu hiệu phía Tây (chỉ đọc số đã tính)
def _dh(chieu: str, ma: str, **ts) -> dict:
    return {"chieu": chieu, "ma": ma, **ts}


def _pham_gia(p: dict) -> str | None:
    return p.get("pham_gia_ma")


def dau_hieu_nha(natal: dict, truc: str) -> list[dict] | None:
    """Mảng có nhà riêng (cần giờ sinh): cát / hung tinh trong nhà chính hoặc phụ, phẩm giá chủ tinh nhà chính."""
    if not natal.get("nha"):
        return None
    chinh, phu = NHA_TRUC[truc]
    tt = natal["thien_the"]
    ra = []
    for ma in CAT:
        if tt[ma]["nha"] in (chinh, phu):
            ra.append(_dh("mo", "cat_trong_nha", ht=ma, nha=tt[ma]["nha"]))
    for ma in HUNG:
        if tt[ma]["nha"] in (chinh, phu):
            ra.append(_dh("siet", "hung_trong_nha", ht=ma, nha=tt[ma]["nha"]))
    chu = ctdb.chu_tinh_nha(natal, chinh)
    if chu:
        p = tt[chu]
        pg = _pham_gia(p)
        if pg in PHAM_GIA_TOT:
            ra.append(_dh("mo", "chu_manh", ht=chu, nha=chinh, cung=p["cung"], pg=pg))
        elif pg in PHAM_GIA_KEM:
            ra.append(_dh("siet", "chu_kem", ht=chu, nha=chinh, cung=p["cung"], pg=pg))
        if p["nha"] in NHA_GOC:
            ra.append(_dh("mo", "chu_o_goc", ht=chu, nha=chinh, nha_chu=p["nha"]))
        elif p["nha"] in NHA_KHO:
            ra.append(_dh("siet", "chu_o_kho", ht=chu, nha=chinh, nha_chu=p["nha"]))
    return ra


def dau_hieu_ban_nga(natal: dict) -> list[dict]:
    tt = natal["thien_the"]
    ra = []
    for ma in ("mat_troi", "mat_trang"):
        if ma == "mat_trang" and not natal.get("co_gio_sinh") and (natal.get("mat_trang_bien_do_ngay") or {}).get("doi_cung_trong_ngay"):
            continue
        pg = _pham_gia(tt[ma])
        if pg in PHAM_GIA_TOT:
            ra.append(_dh("mo", "sang_manh", ht=ma, cung=tt[ma]["cung"], pg=pg))
        elif pg in PHAM_GIA_KEM:
            ra.append(_dh("siet", "sang_kem", ht=ma, cung=tt[ma]["cung"], pg=pg))
    ct = chu_tinh_ban_do(natal)
    if ct:
        if ct["pham_gia"] in PHAM_GIA_TOT:
            ra.append(_dh("mo", "chu_ban_do_manh", ht=ct["ma"], cung=ct["cung"], pg=ct["pham_gia"]))
        elif ct["pham_gia"] in PHAM_GIA_KEM:
            ra.append(_dh("siet", "chu_ban_do_kem", ht=ct["ma"], cung=ct["cung"], pg=ct["pham_gia"]))
        if ct["nha"] in NHA_GOC:
            ra.append(_dh("mo", "chu_ban_do_goc", ht=ct["ma"], nha_chu=ct["nha"]))
        for ma in CAT:
            if tt[ma]["nha"] == 1:
                ra.append(_dh("mo", "cat_trong_nha", ht=ma, nha=1))
        for ma in HUNG:
            if tt[ma]["nha"] == 1:
                ra.append(_dh("siet", "hung_trong_nha", ht=ma, nha=1))
    return ra


def dau_hieu_nam(natal: dict, ngay_xem: dt.date) -> list[dict]:
    """Năm hạn (cần giờ) + các lần hành tinh chậm chạm đúng góc vào điểm gốc trong 365 ngày tới."""
    tt = natal["thien_the"]
    ra = []
    nh = ctdb.nam_han(natal, ngay_xem)
    if nh:
        p = tt[nh["chu_tinh"]]
        pg = _pham_gia(p)
        if pg in PHAM_GIA_TOT:
            ra.append(_dh("mo", "nam_han_manh", ht=nh["chu_tinh"], nha=nh["nha"], cung=p["cung"], pg=pg))
        elif pg in PHAM_GIA_KEM:
            ra.append(_dh("siet", "nam_han_kem", ht=nh["chu_tinh"], nha=nh["nha"], cung=p["cung"], pg=pg))
    da: set[tuple] = set()
    for c in ctdb.cham_dinh(natal, ngay_xem):
        if c["natal"] not in ("mat_troi", "mat_trang", "asc", "mc"):
            continue
        k = (c["transit"], c["natal"])
        if k in da:
            continue
        if c["transit"] == "moc_tinh" and c["loai"] in GOC_EM:
            da.add(k)
            ra.append(_dh("mo", "moc_cham", ht=c["transit"], diem=c["natal"], loai=c["loai"], ngay=c["ngay"][0]))
        elif c["transit"] in HT_SIET_NAM and c["loai"] in GOC_CANG:
            da.add(k)
            ra.append(_dh("siet", "cham_cang", ht=c["transit"], diem=c["natal"], loai=c["loai"], ngay=c["ngay"][0]))
    return ra


def muc_tay(dh: list[dict] | None) -> str | None:
    if dh is None:
        return None
    d = sum(1 for x in dh if x["chieu"] == "mo") - sum(1 for x in dh if x["chieu"] == "siet")
    return "thuan" if d >= NGUONG else "can_chu_dong" if d <= -NGUONG else "can_bang"


def quan_he(tay: str | None, dong: dict[str, str | None]) -> str:
    co = [m for m in dong.values() if m]
    if tay is None or not co:
        return "mot_phia"
    if all(m == tay for m in co):
        return "cung_" + tay
    if all(_HANG[tay] > _HANG[m] for m in co):
        return "tay_cao"
    if all(_HANG[tay] < _HANG[m] for m in co):
        return "tay_thap"
    return "xen"


# ------------------------------------------------------------------ phía Đông (chỉ đọc mức đã chấm)
def muc_dong(ngay_sinh: dt.date, gio_sinh: str | None, gioi_tinh: str, noi_sinh: str | None, vung_vn: str,
             ngay_xem: dt.date) -> tuple[dict[str, dict[str, str | None]] | None, str | None]:
    """→ ({trục: {"tuvi": mức, "battu": mức}}, lý do thiếu). Mức lấy từ chính báo cáo đời sống (một bộ tính)."""
    from app.hoidap.tuvi import tom_tat  # noqa: PLC0415
    from app.luangiai import battu_doi_song as bds  # noqa: PLC0415
    from app.luangiai import tuvi_doi_song as tds  # noqa: PLC0415
    from app.luangiai.chiem_tinh import _dau_vao_dong  # noqa: PLC0415

    if not gio_sinh:
        return None, "gio"
    gt = gioi_tinh if gioi_tinh in ("nam", "nu") else "nam"
    dv = _dau_vao_dong(ngay_sinh, gio_sinh, gt, noi_sinh, vung_vn)
    if dv is None:
        return None, "noi_sinh"
    cal = dv.tb.calendar_dt
    tv_sinh = az.chuan_sinh({"ngay": cal.date(), "ti": az.time_index(cal.hour, cal.minute), "gioi_tinh": gt,
                             "tz_lich": dv.tz_lich, **dv.tuy_chon})
    kw = tds._sinh_kw(tv_sinh)
    ls = tom_tat(az.an_sao_tho(tv_sinh["ngay"], tv_sinh["ti"], gt, "vi-VN",
                               hoa_linh=tv_sinh.get("hoa_linh", "viet"), **kw))
    menh = tds.cham_cung(ls).get("Mệnh", {}).get("muc")
    tv = tds.lap(tv_sinh, ngay_xem, ls=ls, y_bo_sung=False, cach_doc=False)
    bt = bds.lap({"lich": cal, "gioi_tinh": gt, "utc_lich": dv.utc_lich}, ngay_xem)

    def _m(bc: dict, ma: str) -> str | None:
        c = next((c for c in bc["chuong"] if c["ma"] == ma), None)
        return c.get("muc") if c and c.get("muc") in kh.NHAN_MUC else None

    ra = {"ban_nga": {"tuvi": menh if menh in kh.NHAN_MUC else None, "battu": _m(bt, "ngu_hanh")}}
    for truc, ch in CHUONG_DONG.items():
        ra[truc] = {"tuvi": _m(tv, ch), "battu": _m(bt, ch)}
    return ra, None


# ------------------------------------------------------------------ lời
def _loi_dau_hieu(x: dict, k: dict, kb_ht: dict) -> str:
    ts = {
        "ht": kb_ht["hanh_tinh"][x["ht"]]["ten"] if x.get("ht") else "",
        "nha": x.get("nha", ""), "nha_chu": x.get("nha_chu", ""),
        "cung": kb_ht["cung_hoang_dao"][x["cung"]]["ten"] if x.get("cung") else "",
        "pg": k["pham_gia"].get(x.get("pg", ""), ""),
        "goc": k["goc"].get(x.get("loai", ""), ""),
        "diem": k["diem"].get(x.get("diem", ""), ""),
        "ngay": _ngay(x["ngay"]) if x.get("ngay") else "",
    }
    return k["mau_dau_hieu"][x["ma"]].format(**ts)


def _ngay(iso: str) -> str:
    d = dt.date.fromisoformat(iso)
    from app import ngon_ngu  # noqa: PLC0415
    return f"{d.day}/{d.month}/{d.year}" if ngon_ngu.la_viet() else d.strftime("%b %d, %Y").replace(" 0", " ")


def _theo_ban_do(dh: list[dict] | None, mt: str | None, k: dict, kb_ht: dict) -> str | None:
    """Một câu nêu đúng dấu hiệu của chính bản đồ: dấu hiệu theo chiều đang nghiêng; cân bằng mà có cả hai chiều thì nêu cả hai."""
    if not dh:
        return None
    mo = [x for x in dh if x["chieu"] == "mo"]
    siet = [x for x in dh if x["chieu"] == "siet"]
    if mo and siet and mt == "can_bang":
        return k["ban_do_hai"].format(mo=_loi_dau_hieu(mo[0], k, kb_ht), siet=_loi_dau_hieu(siet[0], k, kb_ht))
    chinh = (siet if mt == "can_chu_dong" else mo) or dh
    return k["ban_do_mot"].format(dh=_loi_dau_hieu(chinh[0], k, kb_ht))


def lap(*, ngay_sinh: dt.date, gio_sinh: str | None, gioi_tinh: str, noi_sinh: str | None, vung_vn: str,
        natal: dict, ngay_xem: dt.date, kb_br: dict, kb_ht: dict) -> dict | None:
    """→ {tieu_de, giai_thich, thieu, truc: [...]} hoặc None (chưa đủ 16 tuổi — bản đồ sao đã chuyển hướng)."""
    tuoi = ngay_xem.year - ngay_sinh.year - ((ngay_xem.month, ngay_xem.day) < (ngay_sinh.month, ngay_sinh.day))
    if tuoi < config.TUOI_NGUOI_LON:
        return None
    k = kb_br["cau_noi_v2"]
    dong, thieu = muc_dong(ngay_sinh, gio_sinh, gioi_tinh, noi_sinh, vung_vn, ngay_xem)
    dh_tay = {
        "ban_nga": dau_hieu_ban_nga(natal),
        "cong_viec": dau_hieu_nha(natal, "cong_viec"),
        "tien_bac": dau_hieu_nha(natal, "tien_bac"),
        "tinh_cam": dau_hieu_nha(natal, "tinh_cam"),
        "nam_nay": dau_hieu_nam(natal, ngay_xem),
    }
    ds = []
    for truc in TRUC:
        kt = k["truc"][truc]
        dh = dh_tay[truc]
        mt = muc_tay(dh)
        md = (dong or {}).get(truc) or {}
        qh = quan_he(mt, md)
        loi = kt["loi"][qh]
        ghep = None
        if qh == "xen":
            from app.kb.loi import danh_sach  # noqa: PLC0415
            cung_he = [k["he"][he] for he in ("tuvi", "battu") if md.get(he) == mt]
            khac = [k["xen_khac"].format(he=k["he"][he], muc=kh.nhan_muc(md[he]).lower())
                    for he in ("tuvi", "battu") if md.get(he) and md.get(he) != mt]
            ghep = k["xen_ghep" if cung_he else "xen_ghep_rieng"].format(muc=kh.nhan_muc(mt).lower(), cung=danh_sach(cung_he), khac=danh_sach(khac))
        ds.append({
            "ma": truc,
            "ten": kt["ten"],
            "cau_hoi": kt["cau_hoi"],
            "dong": [{"he": he, "ten": k["he"][he], "nguon": kt["dong"][he], "muc": md.get(he),
                      "ten_muc": kh.nhan_muc(md.get(he))} for he in ("tuvi", "battu")] if dong else None,
            "tay": None if mt is None else {
                "ten": k["he"]["tay"], "muc": mt, "ten_muc": kh.nhan_muc(mt),
                "dau_hieu": [{"chieu": x["chieu"], "loi": _loi_dau_hieu(x, k, kb_ht)} for x in dh],
                "it_dau_hieu": k["it_dau_hieu"] if not dh else None,
            },
            "quan_he": qh,
            "ghep": ghep,
            "theo_ban_do": _theo_ban_do(dh, mt, k, kb_ht),
            "tieu_de": loi["tieu_de"],
            "diem_sang": loi["diem_sang"],
            "nen_de_y": loi["nen_de_y"],
            "viec": loi["viec"],
        })
    cung = [x["ten"] for x in ds if x["quan_he"].startswith("cung_")]
    return {
        "tieu_de": k["tieu_de"],
        "giai_thich": k["giai_thich"],
        "thieu": thieu,
        "loi_thieu": k["thieu_gio"] if thieu == "gio" else k["thieu_noi_sinh"] if thieu == "noi_sinh" else None,
        "nhan_chieu": k["chieu"],
        "so_cung": len(cung),
        "truc": ds,
    }

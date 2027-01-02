"""NHIP-1 — nhịp cá nhân gọn: ngày, tháng, tháng tới, năm (còn bao nhiêu ngày), năm tới.

Dùng cho thẻ "Chào lại" ở trang chủ, khối nhịp ở /ban-than và thẻ chia sẻ "Hôm nay mình là ngày N".
Cùng phép tính và KB với "Hôm nay của bạn" (mốc năm cá nhân 1/1 dương như trang đọc) nhưng nhẹ hơn: không âm lịch,
không hoàng lịch, không ý định. Không dự báo sự kiện, không gọi LLM.
"""
from __future__ import annotations

import datetime as dt

from app.kb.loi import L

from app import config
from app.calc import thanso, thanso_mo_rong as mr
from app.kb import nap, store, thanso_v2


def _thang(d: int, m: int, nam: int, thang: int) -> dict:
    so = mr.thang_ca_nhan(d, m, nam, thang)
    n = thanso_v2.nghia_phu("thang_ca_nhan", so) or {}
    return {"so": so, "thang": thang, "nam": nam, "chu_de": n.get("chu_de"), "nen": n.get("nen")}


def _nam(d: int, m: int, nam: int) -> dict:
    so = int(thanso.nam_ca_nhan(d, m, nam, "duong_lich"))
    n = store.nghia_nam_ca_nhan(so) or {}
    return {"so": so, "nam": nam, "chu_de": n.get("chu_de"), "nen": n.get("nen")}


def nhip_ca_nhan(ngay: int, thang: int, nam: int, ngay_xem: dt.date) -> dict:
    y, m, d = ngay_xem.year, ngay_xem.month, ngay_xem.day
    so_ngay = mr.ngay_ca_nhan(ngay, thang, y, m, d)
    ty, tm = (y + 1, 1) if m == 12 else (y, m + 1)
    meta = thanso_v2.meta_phu()
    return {
        "ngay_xem": ngay_xem.isoformat(),
        "ngay_ca_nhan": {"so": so_ngay, "nghia": thanso_v2.nghia_phu("ngay_ca_nhan", so_ngay),
                         "tu_soi": thanso_v2.nghia_phu("ngay_ca_nhan_tu_soi", so_ngay)},
        "thang_ca_nhan": _thang(ngay, thang, y, m),
        "thang_toi": _thang(ngay, thang, ty, tm),
        "nam_ca_nhan": {**_nam(ngay, thang, y), "con_ngay": (dt.date(y, 12, 31) - ngay_xem).days,
                        "tong_ngay": (dt.date(y, 12, 31) - dt.date(y, 1, 1)).days + 1},
        "nam_toi": _nam(ngay, thang, y + 1),
        "nguon": meta["nguon"], "source_id": meta["source_id"], "school_id": meta["school_id"],
        "trang_thai": meta["trang_thai"],
        "luu_y": L("nhip.luu_y", "Nhịp theo thần số học để tự soi — gợi chủ đề, không dự báo việc sẽ xảy ra."),
    }


def bang_xem_truoc(nam: int) -> dict:
    """XEM-TRUOC — bảng tra "nhịp 9 năm" cho form nhập: số năm cá nhân của MỌI ngày sinh dương lịch trong năm `nam`.

    Form nhập hứa chưa bấm đồng ý thì không gửi ngày sinh đi đâu. Vì vậy engine tính sẵn cả bảng (không nhận gì của người
    đọc), trình duyệt chỉ tra một ô: `theo_thang[m-1][d-1]` = chữ số 1–9. `chu_ky[so]` = năm thứ 1 … thứ 9 của chu kỳ."""
    theo_thang = ["".join(str(int(thanso.nam_ca_nhan(d, m, nam, "duong_lich"))) for d in range(1, so_ngay + 1))
                  for m, so_ngay in enumerate((31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31), 1)]
    cao = nap.doc("tuoi_cao_kb.json")["nam_ca_nhan"]
    mau: dict[int, tuple[int, int]] = {}
    for m, hang in enumerate(theo_thang, 1):
        for d, so in enumerate(hang, 1):
            mau.setdefault(int(so), (d, m))

    def loi(n: dict) -> dict:
        return {k: n.get(k) for k in ("chu_de", "y_nghia", "nen")}

    def chu_ky(so: int) -> list[int]:
        quanh = {int(thanso.nam_ca_nhan(*mau[so], y, "duong_lich")): y for y in range(nam - so + 1, nam - so + 10)}
        return [quanh[k] for k in range(1, 10)]

    return {
        "nam": nam,
        "theo_thang": theo_thang,
        "theo_so": {str(so): {**loi(store.nghia_nam_ca_nhan(so) or {}), "cao_tuoi": loi(cao[str(so)]), "chu_ky": chu_ky(so)}
                    for so in sorted(mau)},
        "tuoi_cao": config.TUOI_CAO,
    }

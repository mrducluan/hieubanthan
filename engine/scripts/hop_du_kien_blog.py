"""BLOG-HOP (đợt 1 chiến lược blog VI ⇔ EN, chủ dự án duyệt 2026-12-12) — "hộp dữ kiện" cho bài blog.

Mỗi hộp = DỮ KIỆN do engine tính (không có văn), lưu ở `cms/src/bai-khoi-tao/hop/<chủ đề>.json`. Hai bài (tiếng Việt,
tiếng Anh) viết từ cùng một hộp; test CMS (`hop-du-kien.test.ts`) bắt mọi con số trong bài phải có trong hộp, test engine
(`tests/test_hop_du_kien_blog.py`) bắt hộp trong git khớp phép tính hiện tại.

Chạy lại:  python -m scripts.hop_du_kien_blog   (từ thư mục engine)
"""
from __future__ import annotations

import datetime as dt
import json
import sys
from pathlib import Path

from app import config
from app.calc import battu, lunar, mui_gio

GOC = Path(__file__).resolve().parents[2]
THU_MUC = GOC / "cms" / "src" / "bai-khoi-tao" / "hop"
VN, CN = config.CALENDAR_MERIDIAN_TZ, config.TZ_LICH_AM["trung"]


def _ngay(t: tuple[int, int, int]) -> str:
    d, m, y = t
    return f"{y:04d}-{m:02d}-{d:02d}"


def _tet(nam: int, tz: float) -> str:
    return _ngay(lunar.lunar_to_solar(1, 1, nam, 0, tz))


def hop_tet_lech() -> dict:
    """Năm Tết Việt Nam (lịch UTC+7) rơi khác ngày Tết Trung Quốc (UTC+8), 1968–2100 — từ 1968 lịch âm miền Bắc theo
    UTC+7; miền Nam 1960–13/06/1975 vẫn UTC+8 (quyết định đã chốt của engine)."""
    nam = []
    for y in range(1968, 2101):
        vn, cn = _tet(y, VN), _tet(y, CN)
        if vn == cn:
            continue
        nhuan_vn, nhuan_cn = lunar.thang_nhuan(y - 1, VN), lunar.thang_nhuan(y - 1, CN)
        nam.append({"nam": y, "nam_truoc": y - 1, "tet_viet_nam": vn, "tet_trung_quoc": cn,
                    "tet_mien_nam": cn if y <= 1975 else None,
                    "lech_ngay": (dt.date.fromisoformat(cn) - dt.date.fromisoformat(vn)).days,
                    "nhuan_nam_truoc_viet_nam": nhuan_vn, "nhuan_nam_truoc_trung_quoc": nhuan_cn,
                    "nhuan_nam_nay_viet_nam": lunar.thang_nhuan(y, VN), "nhuan_nam_nay_trung_quoc": lunar.thang_nhuan(y, CN)})
    # Ngày âm khác nhau trên mọi ngày 1976–2025 (cả nước UTC+7 so với UTC+8).
    tong = khac = khac_thang = khac_nam = 0
    d, het = dt.date(1976, 1, 1), dt.date(2025, 12, 31)
    while d <= het:
        a = lunar.solar_to_lunar(d.day, d.month, d.year, VN)
        b = lunar.solar_to_lunar(d.day, d.month, d.year, CN)
        tong += 1
        if a != b:
            khac += 1
            if a[1] != b[1] or a[2] != b[2]:   # khác SỐ tháng âm hoặc khác năm âm
                khac_thang += 1
            if a[2] != b[2]:
                khac_nam += 1
        d += dt.timedelta(days=1)
    return {
        "chu_de": "tet-lech", "phuong_phap": "Lịch âm Hồ Ngọc Đức; Việt Nam kinh tuyến UTC+7, Trung Quốc UTC+8; "
        "miền Nam 1960–13/06/1975 dùng UTC+8. Khoảng năm 1968–2100 cho Tết, 1976–2025 cho ngày.",
        "mien_nam_utc8": {"tu": config.LICH_AM_MIEN_NAM_UTC8[0].isoformat(), "den": config.LICH_AM_MIEN_NAM_UTC8[1].isoformat()},
        "nam_lech": nam, "so_nam_lech": len(nam),
        "ngay": {"tu": "1976-01-01", "den": "2025-12-31", "tong": tong, "khac_ngay_am": khac,
                 "khac_thang_hoac_nam_am": khac_thang, "khac_nam_am": khac_nam,
                 "ti_le_khac_pt": round(100 * khac / tong, 1)},
    }


def hop_meo_tho() -> dict:
    """Năm Mão (Việt Nam gọi con Mèo) 1927–2035 kèm ngày Tết Việt Nam mở đầu năm."""
    ds = []
    for y in range(1927, 2036, 12):
        can, chi = lunar.can_chi_nam(y)
        ds.append({"nam": y, "can_chi": f"{can} {chi}", "tet": _tet(y, VN), "tet_sau": _tet(y + 1, VN)})
    return {"chu_de": "meo-tho", "phuong_phap": "Can chi năm theo âm lịch Việt Nam (UTC+7); năm âm bắt đầu ở Tết.",
            "nam_mao": ds, "chu_ky": 12, "chu_ky_can_chi": 60}


def _tru_gio(h: int, m: int, ngay: dt.date) -> str:
    ls = battu.la_so(dt.datetime(ngay.year, ngay.month, ngay.day, h, m), "nam")
    t = ls["tru"][3]   # năm · tháng · ngày · giờ
    return f"{t['can']} {t['chi']}"


def hop_gio_mua_he() -> dict:
    """Giờ mùa hè (DST) và trụ giờ: đồng hồ chạy sớm 60 phút, mỗi canh giờ dài 120 phút → nửa số phút sinh trong mùa hè
    rơi sang canh giờ khác nếu không trừ. Ví dụ một ngày sinh, và lệch giờ mặt trời trung bình của vài thành phố."""
    ngay = dt.date(1990, 7, 15)
    vi_du = []
    for gio in ("09:30", "10:30", "11:30", "12:30"):
        h, m = map(int, gio.split(":"))
        chuan = (dt.datetime(2000, 1, 1, h, m) - dt.timedelta(hours=1)).strftime("%H:%M")
        hc, mc = map(int, chuan.split(":"))
        vi_du.append({"dong_ho": gio, "gio_chuan": chuan, "tru_gio_neu_khong_tru": _tru_gio(h, m, ngay),
                      "tru_gio_dung": _tru_gio(hc, mc, ngay)})
    tp = []
    for ma in ("us-los_angeles", "us-houston", "us-new_york", "ca-toronto", "au-sydney", "gb-london"):
        t = mui_gio.thanh_pho(ma)
        chuan = mui_gio.utc_chuan_nam(t["zone"], 1990)
        tp.append({"ma": ma, "ten_en": t["ten_en"], "kinh_do": t["kinh_do"], "utc_chuan": chuan,
                   "lech_mat_troi_phut": mui_gio.lech_mat_troi_phut(t["kinh_do"], chuan)})
    return {"chu_de": "gio-mua-he", "phuong_phap": "Trụ giờ theo bảng 12 canh của engine Bát tự; giờ mùa hè trừ 60 phút "
            "(ABROAD_LOCAL_TIME); lệch giờ mặt trời = 4 phút mỗi độ kinh so với kinh tuyến múi, chưa tính phương trình thời gian.",
            "phut_moi_canh": 120, "phut_mua_he": 60, "ti_le_doi_canh_pt": 50,
            "ngay_vi_du": ngay.isoformat(), "vi_du": vi_du, "thanh_pho": tp}


def hop_tu_vi_lech() -> dict:
    """Vì sao phần mềm theo lịch Trung Quốc lập lá số Tử vi khác: lá số dựng trên NGÀY + THÁNG âm. Đếm ngày sinh
    1976–2025 có tháng âm khác (Mệnh, Thân dời cung) và ví dụ ngày cụ thể."""
    vi_du = []
    for y, m, d in ((1995, 9, 25), (1984, 5, 30), (2007, 2, 17)):   # khác ngày · khác tháng · khác năm
        a = lunar.solar_to_lunar(d, m, y, VN)
        b = lunar.solar_to_lunar(d, m, y, CN)
        vi_du.append({"duong": f"{y:04d}-{m:02d}-{d:02d}",
                      "am_viet_nam": {"ngay": a[0], "thang": a[1], "nam": a[2], "nhuan": bool(a[3])},
                      "am_trung_quoc": {"ngay": b[0], "thang": b[1], "nam": b[2], "nhuan": bool(b[3])}})
    t = hop_tet_lech()["ngay"]
    return {"chu_de": "tu-vi-lech", "phuong_phap": "Lịch âm Hồ Ngọc Đức, Việt Nam UTC+7, Trung Quốc UTC+8; cung Mệnh an từ "
            "tháng âm + giờ sinh, cục từ can năm + cung Mệnh (quy tắc an sao chung).", "ngay": t, "vi_du": vi_du}


HOP = {"tet-lech": hop_tet_lech, "meo-tho": hop_meo_tho, "gio-mua-he": hop_gio_mua_he, "tu-vi-lech": hop_tu_vi_lech}


def dung(ten: str) -> str:
    return json.dumps(HOP[ten](), ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    THU_MUC.mkdir(parents=True, exist_ok=True)
    for ten in HOP:
        (THU_MUC / f"{ten}.json").write_text(dung(ten), encoding="utf-8")
        print("ghi", ten)
    return 0


if __name__ == "__main__":
    sys.exit(main())

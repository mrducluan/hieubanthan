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


# ---------------------------------------------------------------- đợt 2: các trụ phương Tây (chủ dự án 2026-12-12)
NGUON = GOC / "engine" / "fixtures" / "nguon"


def _cung_ten() -> dict:
    vi = json.loads((GOC / "engine/app/kb/data/chiem_tinh_hanh_tinh_cung_kb.json").read_text(encoding="utf-8"))
    en = json.loads((GOC / "engine/app/kb/data/chiem_tinh_cung_hoang_dao_kb.json").read_text(encoding="utf-8"))
    return {ma: (vi["cung_hoang_dao"][ma]["ten"], en["cung"][ma]["ten_en"]) for ma in en["cung"]}


def hop_cung_giap_ranh() -> dict:
    """Ngày Mặt Trời vào từng cung hoàng đạo xê dịch theo năm và theo múi giờ — một bộ tính với tiết khí
    (`calc.cung_hoang_dao`). Thống kê 1976–2035 theo giờ Việt Nam + bảng mốc năm 2027 theo ba múi giờ."""
    import zoneinfo
    from app.calc import cung_hoang_dao as chd
    ten = _cung_ten()
    ds = []
    for ma in chd.CUNG:
        dem = chd.thong_ke_bat_dau(ma, 1976, 2035)
        ds.append({"ma": ma, "ten": ten[ma][0], "ten_en": ten[ma][1],
                   "ngay_vao": [{"thang": m, "ngay": d, "so_nam": n} for (m, d), n in sorted(dem.items())]})
    ny, la = zoneinfo.ZoneInfo("America/New_York"), zoneinfo.ZoneInfo("America/Los_Angeles")
    moc = []
    for ma in chd.CUNG:
        u = chd.vao_cung_utc(2027, ma)
        uz = u.replace(tzinfo=dt.timezone.utc)
        moc.append({"ma": ma, "utc": u.strftime("%Y-%m-%d %H:%M"),
                    "viet_nam": chd.gio_dia_phuong(u).strftime("%Y-%m-%d %H:%M"),
                    "new_york": uz.astimezone(ny).strftime("%Y-%m-%d %H:%M"),
                    "los_angeles": uz.astimezone(la).strftime("%Y-%m-%d %H:%M")})
    khac = sum(r["viet_nam"][:10] != r["los_angeles"][:10] for r in moc)
    return {"chu_de": "cung-giap-ranh", "phuong_phap": "Mặt Trời vào cung khi kinh độ hoàng đạo biểu kiến đạt 30°·k "
            "(cùng hàm tiết khí của engine, sai số ≤ ~1 phút); giờ Việt Nam UTC+7 (từ 1976), New York / Los Angeles theo tzdata.",
            "mau": "1976–2035", "so_nam": 60, "so_cung": 12, "cung": ds, "nam_moc": 2027, "moc": moc,
            "so_cung_khac_ngay_viet_nam_los_angeles": khac}


def hop_duong_doi_pho_bien() -> dict:
    """Số đường đời nào hay gặp: đếm trên MỌI ngày 01/01/1940–31/12/2010 (mẫu ngày, không phải dân số) theo hai cách cộng."""
    from app.calc import thanso, thanso_ty_le as tl
    bang = {}
    for q in ("tong_het", "tung_phan"):
        tong, dem, _ = tl._dem(q)
        bang[q] = [{"so": k, "so_ngay": v, "pt": round(v * 100 / tong, 2)} for k, v in sorted(dem.items())]
    return {"chu_de": "duong-doi-pho-bien", "phuong_phap": "Đường đời giữ số chủ 11, 22, 33; tong_het = cộng mọi chữ số "
            "ngày sinh rồi rút gọn, tung_phan = rút gọn ngày, tháng, năm trước rồi cộng (engine thần số).",
            "mau": f"{tl.TU.year}–{tl.DEN.year}", "tong_ngay": tl._dem("tong_het")[0], "bang": bang,
            "vi_du": {"ngay": "1988-10-24", "tong_het": thanso.duong_doi(24, 10, 1988, "tong_het"),
                      "tung_phan": thanso.duong_doi(24, 10, 1988, "tung_phan")}}


def hop_tarot_nguoc() -> dict:
    """Lá ngược trong kho Tarot của engine: nghiêng trả lời và sắc thái khi xuôi / ngược, xác suất gặp lá ngược theo
    kích thước trải bài (engine xáo 50 % ngược mỗi lá), lời Waite 1910 (phạm vi công cộng) cho vài lá."""
    from collections import Counter
    kb = json.loads((GOC / "engine/app/kb/data/tarot_kb.json").read_text(encoding="utf-8"))
    la = kb["la"]
    loai = Counter(x["loai"] for x in la.values())
    def dem(k):
        return dict(sorted(Counter(x[k] for x in la.values()).items()))
    xuoi = dict(sorted(Counter(x["nghieng"]["x"] for x in la.values()).items()))
    nguoc = dict(sorted(Counter(x["nghieng"]["n"] for x in la.values()).items()))
    nhe_hon = [{"id": i, "ten": x["ten"], "en": x["en"]} for i, x in la.items()
               if x["sac_thai"] == "nang" and x["sac_thai_nguoc"] != "nang"]
    tien_khi_nguoc = [{"id": i, "ten": x["ten"], "en": x["en"]} for i, x in la.items() if x["nghieng"]["n"] == "tien"]
    trich = []
    for i in ("dai_15", "kiem_10", "dai_18"):
        w = next(t for t in la[i]["trich"] if t["sach"] == "waite_1910")
        trich.append({"id": i, "en": la[i]["en"], "xuoi": w["nguyen_van"], "nguoc": w["nguyen_van_nguoc"]})
    trai = []
    for ma, tb in kb["trai_bai"].items():
        n = len(tb["vi_tri"])
        trai.append({"ma": ma, "so_la": n, "it_nhat_mot_nguoc_pt": round((1 - 0.5 ** n) * 100, 2),
                     "ky_vong_so_nguoc": n / 2})
    return {"chu_de": "tarot-nguoc", "phuong_phap": "Kho tarot_kb của engine (nghiêng: tien = có, dieu_kien = có điều kiện, "
            "cho = chưa nên vội; sắc thái: sang / trung / nang); xác suất = 1 − 0,5^n vì mỗi lá ngược 50 % "
            "(calc.tarot.xao).", "tong_la": len(la), "an_chinh": loai["an_chinh"],
            "an_phu": loai["so"] + loai["hoang_gia"], "la_so": loai["so"], "hoang_gia": loai["hoang_gia"],
            "ti_le_nguoc_moi_la_pt": 50, "nghieng_xuoi": xuoi, "nghieng_nguoc": nguoc,
            "sac_thai_xuoi": dem("sac_thai"), "sac_thai_nguoc": dem("sac_thai_nguoc"),
            "nang_ma_nguoc_nhe_hon": nhe_hon, "nguoc_van_nghieng_co": tien_khi_nguoc,
            "trai_bai": trai, "trich_waite_1910": trich,
            "sach_waite": "A. E. Waite, The Pictorial Key to the Tarot", "nam_sach_waite": 1910}


def _bai_ca_luu_nien() -> str:
    k = json.loads((NGUON / "than_tuong_toan_bien.json").read_text(encoding="utf-8"))
    s = json.dumps(k, ensure_ascii=False)
    cau = "欲識流年運氣行男左女右各分形"
    assert cau in s, "câu mở bài ca lưu niên không còn trong kho nguồn"
    return cau


def hop_luu_nien() -> dict:
    """Bản đồ lưu niên 100 tuổi trên mặt (Thần Tướng Toàn Biên) — kho nhan_tuong_kb của engine, tên tiếng Anh lấy từ
    bản phủ `en/`. Tuổi là tuổi mụ; nữ đổi bên trái / phải ("nam tả nữ hữu", `calc.nhan_tuong.luu_nien`)."""
    vi = json.loads((GOC / "engine/app/kb/data/nhan_tuong_kb.json").read_text(encoding="utf-8"))
    en = json.loads((GOC / "engine/app/kb/data/en/nhan_tuong_kb.json").read_text(encoding="utf-8"))
    ds = []
    for x, y in zip(vi["luu_nien"], en["luu_nien"]):
        ds.append({"tuoi": x["tuoi"], "ten": x["ten"], "ten_en": y["ten"], "bo_vi": x["bo_vi"], "ben": x["ben"]})
    vung = [("tai", 1, 14), ("tran", 15, 30), ("long_may", 31, 34), ("mat", 35, 40), ("mui_go_ma", 41, 50),
            ("nhan_trung_mieng", 51, 60), ("cam_ham", 61, 75), ("vong_12_chi", 76, 100)]
    return {"chu_de": "luu-nien", "phuong_phap": "Tuổi tính theo tuổi mụ (sinh ra đã 1 tuổi); 100 vị trí lặp lại sau "
            "100; nam xét bên trái trước, nữ đổi bên (calc.nhan_tuong.luu_nien).",
            "so_vi_tri": len(ds), "vung": [{"ma": m, "tu": a, "den": b, "so_tuoi": b - a + 1} for m, a, b in vung],
            "luu_nien": ds, "cau_sach": _bai_ca_luu_nien(), "sach": "Thần Tướng Toàn Biên (Cổ Kim Đồ Thư Tập Thành, 1725)",
            "nam_sach": 1725}


_TRICH_TAY = (
    ("chi_tay_cheiro_language_of_the_hand", "Cheiro, Cheiro's Language of the Hand", 1894,
     "The left is the hand we are born with; the right is the hand we make."),
    ("chi_tay_cheiro_language_of_the_hand", "Cheiro, Cheiro's Language of the Hand", 1894,
     "The old idea of reading the left hand simply because it is nearest to the heart belongs to the many superstitions "
     "which degraded the science in the middle ages."),
    ("chi_tay_cheiro_language_of_the_hand", "Cheiro, Cheiro's Language of the Hand", 1894,
     "left-handed people have the lines more clearly marked on the left hand, and vice versa."),
    ("chi_tay_benham_laws_1900", "William G. Benham, The Laws of Scientific Hand Reading", 1900,
     "The left hand is the infallible index to the natural being, the right hand records unmistakably what has been "
     "done with the talents."),
    ("chi_tay_benham_laws_1900", "William G. Benham, The Laws of Scientific Hand Reading", 1900,
     "The left hand is the passive hand, the right the active. There are instances in which the subject is left-handed. "
     "In this case reverse the order and consider the right as passive, the left as active."),
    ("chi_tay_cheiro_palmistry_for_all", "Cheiro, Palmistry for All", 1916,
     "When something is marked on the left hand and not on the right, the tendency will be in the nature, but unless it "
     "is also marked on the right hand it will never bear fruit or come to any result."),
)


def hop_tay_trai_phai() -> dict:
    """Xem chỉ tay tay nào: câu nguyên văn sách chỉ tay phương Tây phạm vi công cộng (kho nguồn của engine), số đường
    máy đo của trang /chi-tay, quy ước hai tay của engine; "nam tả nữ hữu" trong sách tướng là quy ước lưu niên trên MẶT."""
    from app.calc import chi_tay_do
    trich = []
    for tep, sach, nam, cau in _TRICH_TAY:
        s = json.dumps(json.loads((NGUON / f"{tep}.json").read_text(encoding="utf-8")), ensure_ascii=False)
        assert cau in s, f"câu trích không còn trong {tep}"
        trich.append({"source_id": tep, "sach": sach, "nam": nam, "nguyen_van": cau})
    return {"chu_de": "tay-trai-phai", "phuong_phap": "Câu trích là chuỗi con nguyên văn kho nguồn (bản quét OCR / "
            "Gutenberg); engine so hai tay bằng calc.chi_tay_do.chenh_hai_tay, tay trái = Tiên Thiên, tay phải = Hậu Thiên.",
            "trich": trich, "so_duong_may_do": len(chi_tay_do.DUONG_CV), "duong_may_do": list(chi_tay_do.DUONG_CV),
            "cau_sach_luu_nien": _bai_ca_luu_nien(), "nam_sach_tuong": 1725}


# ---------------------------------------------------------------- đợt 3: các mảng phương Đông (chủ dự án duyệt 2026-12-14)
def hop_vo_chinh_dieu() -> dict:
    """Cung Mệnh không có chính tinh (vô chính diệu): đếm trên bảng dựng sẵn của `tuvi_sao_menh` — mọi ngày 1940–2010 × 12
    canh giờ (mẫu thời điểm, không phải dân số), cùng bộ đếm với khối "Cùng sao Mệnh" trên /tu-vi."""
    from app.calc import tuvi_sao_menh as tsm
    b = tsm.bang()
    tong = b["tong"]
    muon, mot, hai = {}, 0, 0
    for k, v in b["dem"].items():
        if k.startswith("vô chính diệu"):
            muon[k.split("mượn ", 1)[1].rstrip(")")] = v
        elif " + " in k:
            hai += v
        else:
            mot += v
    vcd = sum(muon.values())
    return {"chu_de": "vo-chinh-dieu", "phuong_phap": b["_mo_ta"], "mau": b["mau"], "tong": tong,
            "vo_chinh_dieu": vcd, "ti_le_vcd_pt": round(100 * vcd / tong, 1),
            "mot_chinh_tinh": mot, "hai_chinh_tinh": hai,
            "ti_le_mot_pt": round(100 * mot / tong, 1), "ti_le_hai_pt": round(100 * hai / tong, 1),
            "so_cach_muon": len(muon),
            "muon": [{"sao": k, "so": v, "ti_le_pt": round(100 * v / tong, 2)} for k, v in sorted(muon.items(), key=lambda x: -x[1])]}


def hop_than_vuong() -> dict:
    """Thân vượng / trung hoà / nhược theo THANG_DIEM công bố của engine Bát tự, đếm trên mọi ngày 1940–2010 × 12 canh
    giờ (giờ đại diện 00:30, 02:30 … 22:30), nam — giới tính không đổi tứ trụ."""
    dem = {"vượng": 0, "trung hoà": 0, "nhược": 0}
    dac = {"vượng": 0, "trung hoà": 0, "nhược": 0}
    bin_ = [0] * 10
    khuyet = [0] * 5                                   # CMS-13: số hành vắng trên MẶT CHỮ của tám chữ (0…4)
    vang = dict.fromkeys(("Kim", "Mộc", "Thủy", "Hỏa", "Thổ"), 0)
    d, het = dt.date(1940, 1, 1), dt.date(2010, 12, 31)
    while d <= het:
        for h in range(12):
            ls = battu.la_so(dt.datetime(d.year, d.month, d.day, 2 * h, 30), "nam")
            t = ls["than"]
            co = {battu._nh_can(x["can"]) for x in ls["tru"]} | {battu._nh_can(tc[0]) for tc in ls["tang_can"]}
            khuyet[5 - len(co)] += 1
            for hanh in vang:
                vang[hanh] += hanh not in co
            dem[t["ket_luan"]] += 1
            dac[t["ket_luan"]] += t["dac_lenh"]
            bin_[min(int(t["ti_le"] * 10), 9)] += 1
        d += dt.timedelta(days=1)
    tong = sum(dem.values())
    ten_en = {"vượng": "strong", "trung hoà": "balanced", "nhược": "weak"}
    return {"chu_de": "than-vuong", "mau": "1940–2010", "tong": tong,
            "phuong_phap": battu.THANG_DIEM["mo_ta"],
            "nguong": {"vuong_tu": battu.THANG_DIEM["vuong_tu"], "nhuoc_duoi": battu.THANG_DIEM["nhuoc_duoi"],
                       "he_so_nguyet_lenh": battu.THANG_DIEM["he_so_nguyet_lenh"]},
            "ket_luan": [{"ten": k, "ten_en": ten_en[k], "so": v, "ti_le_pt": round(100 * v / tong, 1),
                          "dac_lenh": dac[k], "dac_lenh_pt": round(100 * dac[k] / v, 1)} for k, v in dem.items()],
            "phan_bo_ti_le": [{"tu": i / 10, "den": (i + 1) / 10, "so": n, "ti_le_pt": round(100 * n / tong, 1)}
                              for i, n in enumerate(bin_)],
            "khuyet_hanh": {"so_hanh_vang": [{"vang": i, "so": n, "ti_le_pt": round(100 * n / tong, 1)}
                                              for i, n in enumerate(khuyet)],
                            "tung_hanh": [{"hanh": k, "so": v, "ti_le_pt": round(100 * v / tong, 1)}
                                          for k, v in vang.items()]}}


def hop_ky_mon() -> dict:
    """Kỳ Môn một năm (2027, giờ Việt Nam, phép định cục mặc định): bao nhiêu khung giờ có hướng thuận, bao nhiêu khung
    nên giữ nhịp và vì sao; một ngày ví dụ cho việc đi xa."""
    from app.calc import ky_mon as km
    from app.luangiai import ky_mon
    khung = thuan = 0
    so_huong = 0
    luu = {}
    d = dt.date(2027, 1, 1)
    while d.year == 2027:
        for g in ky_mon.doc_ngay(d)["gio"]:
            khung += 1
            if g["muc"] == "thuan":
                thuan += 1
                so_huong += len(g["huong_thuan"])
            for x in g["luu_y"]:
                luu[x] = luu.get(x, 0) + 1
        d += dt.timedelta(days=1)
    vd = ky_mon.doc_ngay(dt.date(2027, 1, 15), viec="di_xa")
    gio_vd = [{"khung": g["khung"], "chi": g["chi"], "muc": g["muc"], "huong_thuan": g["huong_thuan"]} for g in vd["gio"]]
    return {"chu_de": "ky-mon", "nam": 2027, "phep": "sach_bo", "utc": 7, "so_cuc": 18, "so_ban_mot_cuc": 60,
            "so_ban": 18 * 60, "phut_mot_khung": 120, "so_khung": khung, "khung_thuan": thuan,
            "ti_le_thuan_pt": round(100 * thuan / khung, 1), "huong_thuan_tb": round(so_huong / thuan, 1),
            "khung_giu_nhip": khung - thuan, "ti_le_giu_nhip_pt": round(100 * (khung - thuan) / khung, 1),
            "ly_do_giu_nhip": [{"ten": k, "so": v} for k, v in sorted(luu.items(), key=lambda x: -x[1])],
            "vi_du": {"ngay": "2027-01-15", "viec": vd["viec"]["ten"], "gio": gio_vd,
                      "gio_tot": [{"khung": g["khung"], "phuong": g["phuong"], "cua": g["cua"]} for g in vd["viec"]["gio_tot"]]},
            "tam_mon": len(km.CUA), "cuu_tinh": 9, "bat_than": 8}


def hop_huong_tay() -> dict:
    """Nhà hướng Tây theo Bát trạch: du niên của hướng Tây với từng cung phi, trạch của nhà quay về Tây (toạ Đông), và số
    năm sinh 1960–2005 (nam, nữ) có hướng Tây thuộc bốn hướng tốt (năm theo Lập xuân; chỉ có năm thì lấy nguyên năm)."""
    from app.calc import phongthuy as pt
    cung = []
    for q in ("Khảm", "Khôn", "Chấn", "Tốn", "Càn", "Đoài", "Cấn", "Ly"):
        dn = pt.du_nien(q, "Tây")
        cung.append({"quai": q, "nhom": pt.nhom(q), "du_nien": dn["du_nien"], "cat": dn["cat"]})
    tot = {"nam": 0, "nu": 0}
    nam_tot = {"nam": [], "nu": []}
    for y in range(1960, 2006):
        for g in ("nam", "nu"):
            q = pt.menh_quai(y, g)["quai"]
            if pt.du_nien(q, "Tây")["cat"]:
                tot[g] += 1
                nam_tot[g].append(y)
    so_nam = 2005 - 1960 + 1
    tr = pt.trach("Tây")
    return {"chu_de": "huong-tay", "phuong_phap": "Bát trạch: du niên theo cung phi (mệnh quái); nhà xếp nhóm theo lưng nhà "
            "(toạ). Năm sinh 1960–2005, chưa tính người sinh trước Lập xuân.", "cung": cung,
            "trach": {"huong": tr["huong"], "toa": tr["toa"], "quai": tr["quai"], "nhom": tr["nhom"]},
            "nam_sinh": {"tu": 1960, "den": 2005, "so_nam": so_nam, "tot_nam": tot["nam"], "tot_nu": tot["nu"],
                         "ti_le_nam_pt": round(100 * tot["nam"] / so_nam, 1), "ti_le_nu_pt": round(100 * tot["nu"] / so_nam, 1),
                         "nam_tot_nam": nam_tot["nam"], "nam_tot_nu": nam_tot["nu"]}}


def _ten_que_en(n: int) -> str:
    import re
    d = json.loads((GOC / "engine/app/kb/data/en/bo_sung_que.json").read_text(encoding="utf-8"))["trang"]
    k = next(k for k in d if k.startswith(f"que-{n}-"))
    return re.match(r"Drawing (.+?) when", d[k]["muc"][0]["tieu_de"]).group(1)


def hop_hao_dong() -> dict:
    """Số hào động khi gieo: mỗi hào động với xác suất 1/4 ở cả cách gieo 3 đồng xu và cách chia cỏ thi (phân phối kinh điển
    của engine) → số cách trên 4^6 = 4096. Quy tắc đọc theo Chu Hy (Dịch học khải mông) do engine áp dụng, và một ví dụ."""
    from math import comb
    from app.calc import kinhdich
    from app.calc import kinhdich_vendor as kv
    tong = 4 ** 6
    so = [{"hao_dong": k, "so_cach": comb(6, k) * 3 ** (6 - k)} for k in range(7)]
    for x in so:
        x["ti_le_pt"] = round(100 * x["so_cach"] / tong, 2)
    tu_3 = sum(x["so_cach"] for x in so if x["hao_dong"] >= 3)
    quy_tac = [{"hao_dong": k, "quy_tac": kv.quy_tac_doc(k, (1, 0, 1, 0, 1, 0), None, list(range(1, k + 1)))} for k in range(6)]
    quy_tac.append({"hao_dong": 6, "quy_tac": kv.quy_tac_doc(6, (1, 0, 1, 0, 1, 0), None, list(range(1, 7)))})
    vd = kinhdich.khoi_que([7, 9, 8, 6, 7, 9])
    return {"chu_de": "hao-dong", "so_que": 64, "tong_cach": tong, "xac_suat_dong": "1/4",
            "dong_xu": {"6": "1/8", "7": "3/8", "8": "3/8", "9": "1/8"},
            "co_thi": {"6": "1/16", "7": "5/16", "8": "7/16", "9": "3/16"},
            "so_hao_dong": so, "tu_3_hao": tu_3, "ti_le_tu_3_pt": round(100 * tu_3 / tong, 1),
            "quy_tac": quy_tac,
            "vi_du": {"gia_tri": [7, 9, 8, 6, 7, 9], "hao_dong": vd["hao_dong"],
                      "ban": {"so": vd["quai_ban"]["so_king_wen"], "ten": vd["quai_ban"]["ten"],
                              "ten_en": _ten_que_en(vd["quai_ban"]["so_king_wen"])},
                      "bien": {"so": vd["quai_bien"]["so_king_wen"], "ten": vd["quai_bien"]["ten"],
                               "ten_en": _ten_que_en(vd["quai_bien"]["so_king_wen"])},
                      "quy_tac": vd["quy_tac_doc"]}}


# ---------------------------------------------------------------- BV-2: 13 bài trụ blog tiếng Việt (chủ dự án duyệt 2026-12-14)
# Một người minh hoạ dùng chung cho các bài Tử vi + Bát tự (nữ, 14/9/1992, 8:00, Hà Nội — người đặt ra để minh hoạ, cùng
# ví dụ các bài NF-BT đã đăng), ngày xem cố định để hộp tất định. Gọi đúng route công khai của engine (một bộ tính với /tu-vi).
VI_DU_TV = {"birth_date": "1992-09-14", "birth_time": "08:00", "gender": "nu", "noi_sinh": "ha-noi"}
NGAY_XEM_TRU = "2026-12-14"


def _api():
    from fastapi.testclient import TestClient
    from app.main import app
    return TestClient(app)


def _sao(s: dict) -> dict:
    return {"ten": s["ten"], "do_sang": s.get("do_sang_nam_phai"), "hoa": s.get("tu_hoa")}


def hop_tru_tu_vi() -> dict:
    """Lá số Tử vi minh hoạ: 12 cung (chính tinh, phụ tinh có tứ hoá, đại hạn), cùng ngày ở 12 canh giờ, cách cục, dòng
    giai đoạn 10 năm và dòng 10 năm tới của chương Vận hạn (luận giải đời sống)."""
    c = _api()
    a = c.post("/v1/tuvi/an-sao", json=VI_DU_TV).json()
    cung = [{"cung": g["ten"], "chi": g["chi"], "menh": g["la_menh"], "than": g["la_than"],
             "chinh": [_sao(s) for s in g["chinh_tinh"]], "phu": [_sao(s) for s in g["phu_tinh"]],
             "dai_han": g.get("dai_han")} for g in a["cung"]]
    gio = []
    for h in range(12):
        t = "00:30" if h == 0 else f"{2 * h:02d}:30"
        q = c.post("/v1/tuvi/an-sao", json={**VI_DU_TV, "birth_time": t}).json()
        m = next(g for g in q["cung"] if g["la_menh"])
        gio.append({"gio": t, "ten": q["gio"], "khoang": q["khoang_gio"], "cuc": q["ngu_hanh_cuc"], "menh_chi": m["chi"],
                    "menh_chinh": [_sao(s) for s in m["chinh_tinh"]], "than_chi": q["chi_cung_than"]})
    lg = c.post("/v1/tuvi/luan-giai", json={"la_so": VI_DU_TV, "ngay_xem": NGAY_XEM_TRU}).json()
    vh = next(x for x in lg["chuong"] if x["ma"] == "van_han")
    return {"chu_de": "tru-tu-vi", "nguoi": {**VI_DU_TV, "ghi_chu": "người đặt ra để minh hoạ"}, "ngay_xem": NGAY_XEM_TRU,
            "am_lich": a["am_lich"], "tu_tru": a["tu_tru"], "cuc": a["ngu_hanh_cuc"], "menh_chu": a["menh_chu"],
            "than_chu": a["than_chu"], "menh_nap_am": a["menh_nap_am"]["ten"], "am_duong": a["am_duong"]["nhan"],
            "tuan_triet": a["tuan_triet"], "cung": cung, "cach_cuc": [{"ten": k["ten"], "nhom": k["nhom"]} for k in a["cach_cuc"]],
            "sach_xua": [{"ve": s["ve"], "sach": s["sach"], "han": s["han"], "y": s["y"]} for s in a.get("sach_xua") or []],
            "mot_ngay_12_gio": gio, "so_cung_menh_khac": len({g["menh_chi"] for g in gio}),
            "giai_doan": [{"tu_tuoi": d["tu_tuoi"], "den_tuoi": d["den_tuoi"], "tu_nam": d["nam_tu"], "den_nam": d["nam_den"],
                           "cung": d["cung"], "muc": d["muc"], "dang_di": d["hien_tai"]} for d in lg["thoi_gian_bieu"]],
            "muoi_nam": [{"nam": d["nam"], "tuoi_mu": d["tuoi"], "muc": d["nhan_muc"], "sao_han": d["sao_han"],
                          "mang": d["mang"], "can_cu": d["can_cu"][0]} for d in vh["dong_nam"]],
            "muc_chuong": {x["ma"]: x.get("nhan_muc") for x in lg["chuong"] if x.get("nhan_muc")}}


def hop_tru_bat_tu() -> dict:
    """Tứ trụ của cùng người minh hoạ: nhật chủ, điểm ngũ hành, thân vượng / nhược, dụng thần hai cách, đại vận."""
    from app.calc import battu as bt
    c = _api()
    b = c.post("/v1/battu/la-so", json=VI_DU_TV).json()
    tong = sum(b["ngu_hanh"]["diem"].values())
    dt_ = b["dung_than"]
    return {"chu_de": "tru-bat-tu", "nguoi": {**VI_DU_TV, "ghi_chu": "người đặt ra để minh hoạ"},
            "tru": [f"{t['can']} {t['chi']}" for t in b["tru"]], "nhat_chu": b["nhat_chu"],
            "ngu_hanh": [{"hanh": h, "diem": d, "pt": round(100 * d / tong)} for h, d in
                         sorted(b["ngu_hanh"]["diem"].items(), key=lambda x: -x[1])], "tong_diem": round(tong, 1),
            "than": {"ti_le": b["than"]["ti_le"], "ket_luan": b["than"]["ket_luan"], "dac_lenh": b["than"]["dac_lenh"]},
            "nguong": {"vuong_tu": bt.THANG_DIEM["vuong_tu"], "nhuoc_duoi": bt.THANG_DIEM["nhuoc_duoi"],
                       "he_so_nguyet_lenh": bt.THANG_DIEM["he_so_nguyet_lenh"]},
            "cach_1_can_suc": dt_["phu_uc"]["hanh"], "dieu_hau": dt_["dieu_hau"]["giai_thich"],
            "cach_cuc": dt_["cach_cuc"]["ten"], "thap_than_can": b["thap_than_can"],
            "dai_van": [{"tru": f"{v['can']} {v['chi']}", "tu_nam": v["tu_nam"], "den_nam": v["den_nam"],
                         "tu_tuoi": v["tu_tuoi_thuc"]} for v in b["dai_van"]["ds"]],
            "khoi_van": b["dai_van"]["ngay_khoi"],
            "sach_xua": [{"ve": s["ve"], "sach": s["sach"], "han": s["han"], "y": s["y"]} for s in b.get("sach_xua") or []][:3]}


def hop_tru_than_so() -> dict:
    """Ví dụ Nguyễn Minh Anh, 24/10/1988 (người đặt ra để minh hoạ, cùng ví dụ bài NF-BT): các con số theo hai cách cộng
    Đường đời, cách tính từng chữ cái, cộng với bảng phân bố Đường đời của hộp duong-doi-pho-bien."""
    c = _api()
    ra = {}
    for q in ("tong_het", "tung_phan"):
        r = c.post("/v1/thanso/luan-giai", json={"ho_ten": ["Nguyễn Minh Anh"], "ngay": 24, "thang": 10, "nam": 1988,
                                                 "quy_uoc_duong_doi": q}).json()
        ra[q] = {v["vi_tri"]: {"so": v["gia_tri"], "cach": (v.get("cach_tinh") or {}).get("dien_giai")} for v in r["cac_vi_tri"]}
        mr = r["mo_rong"]
    cs = r["chi_so_ten"]
    from app.calc import thanso
    chu = {ch: thanso.gia_tri(ch) for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ"}
    d = hop_duong_doi_pho_bien()
    lech = tong = 0
    ngay = dt.date(1940, 1, 1)
    while ngay <= dt.date(2010, 12, 31):
        tong += 1
        lech += thanso.duong_doi(ngay.day, ngay.month, ngay.year, "tong_het") != thanso.duong_doi(
            ngay.day, ngay.month, ngay.year, "tung_phan")
        ngay += dt.timedelta(days=1)
    return {"chu_de": "tru-than-so", "hai_cach_lech": {"so_ngay": lech, "tong": tong, "pt": round(100 * lech / tong, 1)}, "nguoi": {"ten": "Nguyễn Minh Anh", "ngay_sinh": "1988-10-24", "ghi_chu": "người đặt ra để minh hoạ"},
            "hai_cach": ra, "so_ngay_sinh": mr["so_ngay_sinh"]["so"], "so_thai_do": mr["so_thai_do"]["so"],
            "so_truong_thanh": mr["so_truong_thanh"]["so"], "so_thieu": mr["bieu_do"]["so_thieu"],
            "dam_me_an": cs["dam_me_an"]["so"], "bang_cuong_do": cs["bang_cuong_do"],
            "bang_chu": chu, "duong_doi_pho_bien": {"tong_ngay": d["tong_ngay"], "bang": d["bang"],
                                                     **{k: v for k, v in d.items() if k not in ("bang", "chu_de", "phuong_phap", "mau", "tong_ngay")}}}


def hop_tru_phong_thuy() -> dict:
    """Độ lệch từ (WMM2025) ở 5 thành phố, ngày cố định; 8 cung phi và bảng du niên; ví dụ năm 1992 nam / nữ; bảng đổi độ."""
    import datetime as dt_mod
    from app.calc import phongthuy as pt, tu_truong as tt
    nam = tt.nam_thap_phan(dt_mod.date.fromisoformat(NGAY_XEM_TRU))
    tp = {"Hà Nội": (21.03, 105.85), "Huế": (16.46, 107.59), "Đà Nẵng": (16.05, 108.20), "TP HCM": (10.78, 106.70),
          "Cần Thơ": (10.03, 105.78)}
    lech = [{"noi": k, "lech_tu": round(tt.tu_truong(a, b, nam)["lech_tu"], 1), "tu_khuynh": round(tt.tu_truong(a, b, nam)["tu_khuynh"])}
            for k, (a, b) in tp.items()]
    cung = [{"quai": q, "nhom": pt.nhom(q), "huong": pt.bang_huong(q)} for q in ("Khảm", "Ly", "Chấn", "Tốn", "Càn", "Khôn", "Cấn", "Đoài")]
    vd = {g: {"quai": pt.menh_quai(1992, g)["quai"]} for g in ("nam", "nu")}
    ranh = [pt.do_huong(x) for x in (195, 202.5)]
    return {"chu_de": "tru-phong-thuy", "ngay": NGAY_XEM_TRU, "mo_hinh": "WMM2025", "lech_tu": lech, "cung_phi": cung,
            "vi_du_1992": vd, "do_huong": [{k: r[k] for k in ("do_huong", "huong", "son_huong", "toa", "son_toa", "canh_bao")}
                                           for r in ranh]}


def hop_tru_gieo_que() -> dict:
    """Lượt gieo minh hoạ của bài (sáu giá trị 9, 7, 7, 8, 7, 8 — cùng ví dụ ảnh BLOG-6) đọc bằng engine: quẻ chủ, hào
    động, quẻ biến, quy tắc đọc; lời hào chủ + lời quẻ biến lấy nguyên văn và bản dịch Ngô Tất Tố trong kho tri thức."""
    from app.calc import kinhdich
    vals = [9, 7, 7, 8, 7, 8]
    vd = kinhdich.khoi_que(vals)
    kb = json.loads((GOC / "engine/app/kb/data/kinhdich_truyen_nghia.json").read_text(encoding="utf-8"))["que"]
    hd = vd["hao_dong"][0]
    hao = kb[str(vd["quai_ban"]["so_king_wen"])]["hao"][str(hd)]["tu"]
    bien = kb[str(vd["quai_bien"]["so_king_wen"])]["quai_tu"]
    hd_ = hop_hao_dong()
    return {"chu_de": "tru-gieo-que", "gia_tri": vals, "hao_dong": vd["hao_dong"],
            "ban": {"so": vd["quai_ban"]["so_king_wen"], "ten": vd["quai_ban"]["ten"]},
            "bien": {"so": vd["quai_bien"]["so_king_wen"], "ten": vd["quai_bien"]["ten"]}, "quy_tac": vd["quy_tac_doc"],
            "loi_hao": {"han": hao["han"], "am": hao["am"], "dich": hao["dich"]},
            "loi_que_bien": {"han": bien["han"], "am": bien["am"], "dich": bien["dich"]},
            "dich_gia": "Ngô Tất Tố", "xac_suat": hd_["dong_xu"], "so_hao_dong": hd_["so_hao_dong"], "tong_cach": hd_["tong_cach"]}

HOP = {"tet-lech": hop_tet_lech, "meo-tho": hop_meo_tho, "gio-mua-he": hop_gio_mua_he, "tu-vi-lech": hop_tu_vi_lech,
       "cung-giap-ranh": hop_cung_giap_ranh, "duong-doi-pho-bien": hop_duong_doi_pho_bien,
       "tarot-nguoc": hop_tarot_nguoc, "luu-nien": hop_luu_nien, "tay-trai-phai": hop_tay_trai_phai,
       "vo-chinh-dieu": hop_vo_chinh_dieu, "than-vuong": hop_than_vuong, "ky-mon": hop_ky_mon,
       "huong-tay": hop_huong_tay, "hao-dong": hop_hao_dong,
       "tru-tu-vi": hop_tru_tu_vi, "tru-bat-tu": hop_tru_bat_tu, "tru-than-so": hop_tru_than_so,
       "tru-phong-thuy": hop_tru_phong_thuy, "tru-gieo-que": hop_tru_gieo_que}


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

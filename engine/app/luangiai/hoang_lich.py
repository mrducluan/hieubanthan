# -*- coding: utf-8 -*-
"""HL-1 — "Xem ngày tốt": ghép hoàng lịch (CALC `calc/hoang_lich`) với tên Hán Việt + nghĩa đời thường (KB
`hoang_lich_kb.json`, nháp AI có nhãn). Không LLM, không dự báo sự kiện; lời lẽ theo kiểu "sách lịch cổ khuyên…",
không doạ. Tuổi người xem theo NĂM ÂM LỊCH VIỆT (mốc Tết) — cách người Việt hay nói "tuổi Dần, tuổi Mão".
"""
from __future__ import annotations

from app import ngon_ngu, truong_phai

import datetime as dt
import json
from functools import lru_cache
from pathlib import Path

from app.calc import hoang_lich as hl, lunar
from app.kb import dinh_dang

KB = json.loads((Path(__file__).parents[1] / "kb" / "data" / "hoang_lich_kb.json").read_text(encoding="utf-8"))
_CAN = dict(zip(hl.GAN, lunar.CAN))
_CHI = dict(zip(hl.ZHI, lunar.CHI))
_KHUNG = ["00:00–00:59", "01:00–02:59", "03:00–04:59", "05:00–06:59", "07:00–08:59", "09:00–10:59",
          "11:00–12:59", "13:00–14:59", "15:00–16:59", "17:00–18:59", "19:00–20:59", "21:00–22:59"]
TRUC_TOT = {"成", "开", "定", "满", "除"}
_VIEC = {v["ma"]: v for v in KB["viec"]}
GHI_CHU_GIO_TY = ("Giờ Tý của một ngày tính từ 23:00 đêm hôm trước đến 00:59; khung 23:00–23:59 tối nay đã thuộc giờ Tý "
                  "của ngày mai (xem ở trang ngày mai).")
LUU_Y = ("Hoàng lịch là tri thức văn hoá cổ để tham khảo khi chọn ngày, không phải lời tiên đoán. "
         "Việc quan trọng vẫn nên dựa trên chuẩn bị thực tế của bạn.")


def _gz(s: str) -> str:
    return f"{_CAN[s[0]]} {_CHI[s[1]]}"


def _nk(ma: str) -> dict:
    """Tên việc theo lối ngày nay (chip); cách sách xưa gọi (`ten_goc`) chỉ để giải nghĩa; `luu_y` cho việc y tế / pháp lý."""
    m = KB["nghi_ky"][ma]
    return {"ma": ma, "ten": m["ten"], "nghia": m["nghia"], **{k: m[k] for k in ("ten_goc", "luu_y") if k in m}}


def _ts(ma: str) -> dict:
    m = KB["than_sat"][ma]
    return {"ma": ma, "ten": m["ten"], **({"nghia": m["nghia"]} if "nghia" in m else {})}


HOAN_KHAC, HOAN_HET = "馀事勿取", "诸事不宜"     # «việc khác nên hoãn» · «mọi việc nên hoãn» — lời dặn, không phải một việc


def nghi_ky_hien(c: dict) -> tuple[list[str], list[str]]:
    """Mã việc để HIỂN THỊ (nghi, ky): hai lời dặn hoãn nằm ở mục Kiêng (chỉ một, lời rộng hơn thắng), không bao giờ ở mục
    Nên. Luật chọn ngày vẫn đọc `c["nghi"]` / `c["ky"]` gốc của sách."""
    nghi = [x for x in c["nghi"] if x not in (HOAN_KHAC, HOAN_HET)]
    ky = [x for x in c["ky"] if x not in (HOAN_KHAC, HOAN_HET)]
    ca = c["nghi"] + c["ky"]
    if HOAN_HET in ca or (HOAN_KHAC in ca and not nghi):
        ky.append(HOAN_HET)
    elif HOAN_KHAC in ca:
        ky.append(HOAN_KHAC)
    return nghi, ky


def hoan_het(c: dict) -> bool:
    """Sách ghi «mọi việc không nên» — bảng gốc có ngày để lời này ở cột Nên (vd ngày Bính Tý tháng Thìn: 20 mục Nên lẫn lời
    hoãn). Hai lời trái nhau trong cùng một ngày thì theo lời dè dặt: không gọi ngày ấy là tốt cho việc nào."""
    return HOAN_HET in c["nghi"] or HOAN_HET in c["ky"]


def chi_lam_muc_nen(c: dict) -> bool:
    """Sách chỉ khuyên làm các việc ghi ở mục Nên (để câu trả lời nhanh nói thành câu riêng)."""
    return HOAN_KHAC in c["nghi"] and not hoan_het(c) and bool(nghi_ky_hien(c)[0])


def _phuong(ma: str) -> str:
    return KB["phuong"].get(ma, ma)


def _thai(s: str) -> str:
    """'占门碓 外东南' → 'cửa, cối giã · phía ngoài Đông Nam'; '仓库厕 房内东' → 'kho, nhà vệ sinh · trong buồng, phía Đông'."""
    vi, huong = (s.split(" ") + [""])[:2]
    vi = vi.replace("占", "")
    cho, i = [], 0
    while i < len(vi):
        for n in (2, 1):
            t = vi[i:i + n]
            if t in KB["thai_chu"]:
                if KB["thai_chu"][t] and KB["thai_chu"][t] not in cho:
                    cho.append(KB["thai_chu"][t])
                i += n
                break
        else:
            i += 1
    if huong == "房内中":                                    # giữa buồng — không phải một phương
        return ", ".join(cho) + " · ở giữa buồng"
    for tien, chu in (("房内", "trong buồng, phía"), ("外", "phía ngoài"), ("内", "trong nhà, phía")):
        if huong.startswith(tien):
            p = huong[len(tien):]
            p = KB["phuong"].get(p, p) if p else ""
            vi_tri = f"{chu} {p}".strip().rstrip(",")
            return ", ".join(cho) + f" · {vi_tri}"
    return ", ".join(cho)


def tuoi(nam_sinh: int | None, thang_sinh: int | None = None, ngay_sinh: int | None = None,
         *, tz_lich: float | None = None) -> dict | None:
    if not nam_sinh:
        return None
    nam_am = nam_sinh
    if thang_sinh and ngay_sinh:
        nam_am = lunar.solar_to_lunar(ngay_sinh, thang_sinh, nam_sinh, tz_lich or ngon_ngu.gio_lich())[2]
    can, chi = lunar.can_chi_nam(nam_am)
    return {"nam_am": nam_am, "can_chi": f"{can} {chi}", "han": hl.ZHI[lunar.CHI.index(chi)],
            "uoc_luong": not (thang_sinh and ngay_sinh)}


def _quan_he(chi_ngay: str, t: dict | None) -> dict | None:
    if not t:
        return None
    q = hl.quan_he_tuoi(chi_ngay, t["han"])
    return {"ma": q, **KB["quan_he_tuoi"][q]} if q else {"ma": None, "ten": "Bình thường",
                                                          "nghia": "ngày không xung không hợp với tuổi bạn"}


def _danh_gia_viec(c: dict, viec: dict) -> str:
    """tot / binh / tranh — chỉ dựa trên bảng nghi/kỵ + trực sách lịch khuyên tránh."""
    ma = set(viec["nghi"])
    if ma & set(c["ky"]) or c["truc"] in viec["tranh_truc"] or set(c["ky_dan_gian"]) & set(viec["tranh_dan_gian"]):
        return "tranh"
    # 诸事不宜: sách khuyên hoãn mọi việc lớn · 馀事勿取: chỉ làm việc ghi ở mục Nên, việc khác để ngày khác.
    if hoan_het(c) or ("馀事勿取" in c["nghi"] and not (ma & set(c["nghi"]))):
        return "tranh"
    if ma & set(c["nghi"]):
        return "tot"
    return "binh"


@ngon_ngu.lru(maxsize=2048)
def _calc(d: dt.date) -> dict:
    # TP-1: phái Dương Công của lượt gọi (ngữ cảnh — query / header); bộ nhớ đệm khoá kèm phái (`ngon_ngu.lru`).
    c = hl.ngay(d, tz=ngon_ngu.gio_lich(), duong_cong=truong_phai.hien_tai("duong_cong"))
    # Tam nương, Nguyệt kỵ, Dương Công: tục Việt – Hoa; người Hàn không kiêng (họ xem "손 없는 날") → không tính là ngày vướng.
    return c if ngon_ngu.co_tuc("ky_dan_gian") else {**c, "ky_dan_gian": []}


# ---- TP-1 đợt 3: `diem_khac` — chỗ cách kia (phái Dương Công còn lại) làm khác kết quả này --------------------------
def _khac(ma: str) -> str:
    hien = truong_phai.hien_tai(ma)
    return next(x for x in truong_phai.gia_tri(ma) if x != hien)


def _loi_dc(khoa: str, **slot) -> str:
    return truong_phai.diem("duong_cong")["loi_khac"][khoa].format(**slot)


def _dc_khac(c: dict) -> bool:
    """Ngày `c` có là Dương Công kỵ theo phái CÒN LẠI không (chỉ đọc ngày âm đã tính — không tính lại cả ngày)."""
    am = c["am"]
    return hl.la_duong_cong(am["ngay"], am["thang"], am["nhuan"], _khac("duong_cong"))


def diem_khac_ngay(d: dt.date) -> list[dict]:
    """[] khi hai phái cùng kết luận cho ngày này; ngược lại một mục {ma, hien, khac, loi, nut} để web hiện một dòng."""
    if not ngon_ngu.co_tuc("ky_dan_gian"):
        return []
    c = _calc(d)
    co = "duong_cong" in c["ky_dan_gian"]
    if co == _dc_khac(c):
        return []
    hien, khac = truong_phai.hien_tai("duong_cong"), _khac("duong_cong")
    return [{"ma": "duong_cong", "hien": hien, "khac": khac, "co_kieng": co,
             "loi": _loi_dc(f"{hien}.{'co' if co else 'khong'}"), "nut": _loi_dc(f"nut.{khac}")}]


def _c_khac(c: dict) -> dict:
    am = c["am"]
    return {**c, "ky_dan_gian": hl.ky_dan_gian(am["ngay"], am["thang"], am["nhuan"], _khac("duong_cong"))}


def diem_khac_khoang(ngay_dat: list[str], viec: str, tu: dt.date, den: dt.date, loai=None) -> list[dict]:
    """Danh sách ngày tốt cho `viec` trong [tu, den] (`ngay_dat` = ISO các ngày đang đạt) đổi thế nào theo phái kia.
    Chỉ xét những ngày hai phái nói khác nhau về Dương Công (vài ngày mỗi năm) — `loai(c)` = điều kiện loại thêm (xung tuổi)."""
    v = _VIEC[viec]
    dat = set(ngay_dat)
    them, bot = [], []
    d = tu
    while d <= den:
        c = _calc(d)
        if ("duong_cong" in c["ky_dan_gian"]) != _dc_khac(c) and not (loai and loai(c)):
            ok = _danh_gia_viec(_c_khac(c), v) == "tot"
            if ok and d.isoformat() not in dat:
                them.append(d.isoformat())
            elif not ok and d.isoformat() in dat:
                bot.append(d.isoformat())
        d += dt.timedelta(days=1)
    if not them and not bot:
        return []
    dmy = lambda x: "/".join(reversed(x.split("-")))  # noqa: E731
    doi = [_loi_dc("them", ngay=", ".join(map(dmy, them)))] if them else []
    doi += [_loi_dc("bot", ngay=", ".join(map(dmy, bot)))] if bot else []
    khac = _khac("duong_cong")
    return [{"ma": "duong_cong", "hien": truong_phai.hien_tai("duong_cong"), "khac": khac, "them": them, "bot": bot,
             "loi": _loi_dc(f"khoang.{khac}", doi="; ".join(doi)), "nut": _loi_dc(f"nut.{khac}")}]


def tom_tat(d: dt.date) -> dict:
    c = _calc(d)
    dk = diem_khac_ngay(d)
    return {**({"diem_khac": dk} if dk else {}), **_tom_tat(d, c)}


def _tom_tat(d: dt.date, c: dict) -> dict:
    return {"ngay": d.isoformat(), "am": f"{c['am']['ngay']}/{c['am']['thang']}", "can_chi": _gz(c["ngay_gz"]),
            "truc": KB["truc"][c["truc"]]["ten"], "than": KB["than"][c["than"]]["ten"], "hoang_dao": c["hoang_dao"],
            "ky_dan_gian": [KB["ky_dan_gian"][k]["ten"] for k in c["ky_dan_gian"]],
            "nhan_tap_quan": [KB["nhan_tap_quan"][k]["ten"] for k in c.get("nhan_tap_quan", [])],
            # "Ngày đẹp" chung (RULES ở engine, web chỉ hiển thị): hoàng đạo + trực tốt + không rơi ngày kỵ dân gian.
            "dep": bool(c["hoang_dao"] and c["truc"] in TRUC_TOT and not c["ky_dan_gian"]
                        and "馀事勿取" not in c["nghi"] and not hoan_het(c))}


def ngay_tot_gan(d: dt.date, viec: str | None = None, t: dict | None = None, so_ngay: int = 30) -> dict | None:
    """Ngày tốt gần nhất SAU `d`: ưu tiên ngày hoàng đạo; có việc thì phải "tot" cho việc đó; không xung tuổi."""
    v = _VIEC.get(viec) if viec else None
    for can_hoang_dao in (True, False):
        for i in range(1, so_ngay + 1):
            x = d + dt.timedelta(days=i)
            c = _calc(x)
            if t and hl.quan_he_tuoi(c["ngay_gz"][1], t["han"]) == "xung":
                continue
            if can_hoang_dao and not c["hoang_dao"]:
                continue
            ok = _danh_gia_viec(c, v) == "tot" if v else (c["truc"] in TRUC_TOT and not c["ky_dan_gian"]
                                                         and "馀事勿取" not in c["nghi"] and not hoan_het(c))
            if ok:
                return {**tom_tat(x), "con_ngay": i, **({"viec": v["ten"]} if v else {})}
        if not v:
            break
    return None


def _ly_do(c: dict, v: dict) -> list[str]:
    ma = set(v["nghi"])
    ra = []
    # Mua xe: bảng ngày chỉ có mục mua nhà đất, tài sản lớn (置产) — nói đúng điều sách ghi.
    rieng = v.get("ma") == "mua_xe"
    if ma & set(c["nghi"]):
        ra.append("sách lịch ghi ngày này nên mua nhà đất, tài sản lớn (bảng ngày không có mục riêng cho mua xe)" if rieng else
                  "sách lịch ghi việc này trong mục Nên")
    if ma & set(c["ky"]):
        ra.append("sách lịch ghi ngày này kiêng mua nhà đất, tài sản lớn (bảng ngày không có mục riêng cho mua xe)" if rieng else
                  "sách lịch ghi việc này trong mục Kiêng")
    if c["truc"] in v["tranh_truc"]:
        ra.append(f"trực {KB['truc'][c['truc']]['ten']} — sách lịch khuyên tránh việc này")
    for k in (k for k in c["ky_dan_gian"] if k in v["tranh_dan_gian"]):    # theo thứ tự của ngày — không lặp qua set
        ra.append(f"ngày {KB['ky_dan_gian'][k]['ten']} — dân gian thường tránh")
    if hoan_het(c):
        ra.append("sách lịch khuyên hoãn mọi việc lớn trong ngày này")
    elif "馀事勿取" in c["nghi"] and not (ma & set(c["nghi"])):
        ra.append("sách lịch khuyên chỉ làm các việc ghi ở mục Nên, việc này nên hoãn sang ngày khác")
    if not ra:
        ra.append("sách lịch không ghi riêng việc này hôm nay")
    return ra


def _ten_nk(ds) -> str:
    return ", ".join(KB["nghi_ky"][x]["ten"] if x in KB["nghi_ky"] else x for x in ds)


def _viec_lon(c: dict) -> list[dict]:
    """6b-1: 6 việc lớn theo ĐÚNG luật chọn ngày của trang "ngày tốt {việc} tháng" (`_danh_gia_viec`), kèm câu ngắn vì sao —
    để trang ngày không nói "hợp cưới hỏi" (sách ghi Nên) trong khi trang việc-tháng bỏ ngày đó (vướng mục Kiêng)."""
    ra = []
    for sv in VIEC_SEO:
        v = _VIEC[sv["ma"]]
        dg = _danh_gia_viec(c, v)
        nen = [x for x in v["nghi"] if x in c["nghi"]]
        ky = [x for x in v["nghi"] if x in c["ky"]]
        if dg == "tot":
            chu = f"sách lịch ghi nên {_ten_nk(nen)}, không vướng mục Kiêng"
        elif dg == "binh":
            chu = "sách lịch không ghi riêng việc này"
        else:
            ly = []
            if ky:
                ly.append((f"sách ghi nên {_ten_nk(nen)} nhưng kiêng {_ten_nk(ky)}" if nen else f"sách ghi kiêng {_ten_nk(ky)}"))
            if c["truc"] in v["tranh_truc"]:
                ly.append(f"trực {KB['truc'][c['truc']]['ten']} sách khuyên tránh việc này")
            ly += [f"ngày {KB['ky_dan_gian'][k]['ten']}" for k in c["ky_dan_gian"] if k in v["tranh_dan_gian"]]
            if hoan_het(c):
                ly.append("sách khuyên hoãn mọi việc lớn")
            elif not ly and "馀事勿取" in c["nghi"]:
                ly.append("sách chỉ khuyên làm các việc ghi ở mục Nên")
            chu = "; ".join(ly)
        ra.append({"ma": sv["ma"], "slug": sv["slug"], "ten": sv["ten"], "danh_gia": dg, "chu": chu})
    return ra


def _cau_viec_lon(ds: list[dict]) -> str:
    th = lambda x: x["ten"][:1].lower() + x["ten"][1:]  # noqa: E731
    tot = [th(x) for x in ds if x["danh_gia"] == "tot"]
    tr = [f"{th(x)} ({x['chu']})" for x in ds if x["danh_gia"] == "tranh"]
    if not tot and not tr:
        return ""
    return (" Xét riêng ngày này, theo cách chọn ngày của trang (việc có trong mục Nên, không vướng mục Kiêng, trực và ngày kiêng dân gian): "
            + (f"hợp {', '.join(tot)}" if tot else "chưa có việc lớn nào đủ điều kiện")
            + (f"; chưa xếp vào ngày tốt {'; '.join(tr)}" if tr else "") + ".")


def ngay_xem(d: dt.date, nam_sinh: int | None = None, thang_sinh: int | None = None, ngay_sinh: int | None = None,
             gioi_tinh: str | None = None, viec: str | None = None) -> dict:
    c = _calc(d)
    t = tuoi(nam_sinh, thang_sinh, ngay_sinh)
    truc = KB["truc"][c["truc"]]
    gio = []
    for i, g in enumerate(c["gio"]):
        ltp = KB["ly_thuan_phong"][g["ly_thuan_phong"]]
        gio.append({"chi": _CHI[g["chi"]], "can_chi": f"{_CAN[g['can']]} {_CHI[g['chi']]}", "khung": _KHUNG[i],
                    "than": KB["than"][g["than"]]["ten"], "hoang_dao": g["hoang_dao"],
                    "xuat_hanh": {"ten": ltp["ten"], "tot": ltp["tot"], "nghia": ltp["nghia"]}})
    mai = d + dt.timedelta(days=1)
    viec_kq = None
    if viec in _VIEC:
        v = _VIEC[viec]
        viec_kq = {"ma_viec": viec, "ten": v["ten"], "danh_gia": _danh_gia_viec(c, v), "ly_do": _ly_do(c, v),
                   "ngay_tot_gan": ngay_tot_gan(d, viec, t, 60)}
    xc = c["xung"]
    thu = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"][d.weekday()]
    am_chu = f"{c['am']['ngay']}/{c['am']['thang']}{' nhuận' if c['am']['nhuan'] else ''}"
    am_dai = dinh_dang.ngay_am(c["am"]["ngay"], c["am"]["thang"], bool(c["am"]["nhuan"]))   # RS-BA2: "農曆正月十五" — chỉ ngôn ngữ có lối viết riêng trong sổ
    # SEO-M: trả lời trước — chỉ ghép trường đã tính ở trên.
    nghi_hien, ky_hien = nghi_ky_hien(c)
    nghi3 = [KB["nghi_ky"][x]["ten"].lower() for x in nghi_hien if x in KB["nghi_ky"]][:3]
    ky_dg = [KB["ky_dan_gian"][k]["ten"] for k in c["ky_dan_gian"]]
    gio_hd = [_CHI[g["chi"]] for g in c["gio"] if g["hoang_dao"]]
    viec_lon = _viec_lon(c)
    # SEO-P: 12 con giáp trong ngày — ĐÚNG hàm quan hệ tuổi của hồ sơ (`hl.quan_he_tuoi`), lời ở KB `quan_he_tuoi`.
    con_giap = []
    for i, ten_chi in enumerate(lunar.CHI):
        q = hl.quan_he_tuoi(c["ngay_gz"][1], hl.ZHI[i])
        kb_q = KB["quan_he_tuoi"][q] if q else {"ten": "Bình thường", "nghia": "ngày không xung không hợp với tuổi bạn"}
        con_giap.append({"chi": ten_chi, "ma": q, "ten": kb_q["ten"], "nghia": kb_q["nghia"]})
    tra_loi = (f"{thu}, {d.day}/{d.month}/{d.year} (âm lịch {am_chu}, ngày {_gz(c['ngay_gz'])}) là ngày "
               f"{'hoàng đạo' if c['hoang_dao'] else 'hắc đạo'} ({KB['than'][c['than']]['ten']}), trực {truc['ten']}. "
               f"Trực này nói chung hợp {truc['hop']}."
               + (f" Sách lịch ghi nên: {', '.join(nghi3)}." if nghi3 else "")
               + (" Sách khuyên chỉ làm các việc ở mục Nên, việc khác để ngày khác." if chi_lam_muc_nen(c) else "")
               + _cau_viec_lon(viec_lon)
               + (f" Dân gian thường tránh việc lớn vì là ngày {', '.join(ky_dg)}." if ky_dg else "")
               + f" Xung tuổi {_CAN[xc['can']]} {_CHI[xc['chi']]}.")
    tra_loi += f" Giờ hoàng đạo: {', '.join(gio_hd)}."
    dk = diem_khac_ngay(d)
    return {
        **({"diem_khac": dk} if dk else {}),
        "tra_loi_nhanh": tra_loi,
        "ngay": d.isoformat(), "thu": thu,
        "am": {**c["am"], "chu": am_chu, **({"dai": am_dai} if am_dai else {})},
        "can_chi": {"nam": _gz(c["nam_gz"]), "thang": _gz(c["thang_gz"]), "ngay": _gz(c["ngay_gz"])},
        "hoang_dao": c["hoang_dao"],
        "than": {"han": c["than"], **KB["than"][c["than"]]},
        "truc": {"han": c["truc"], "ten": truc["ten"], "y": truc["y"], "hop": truc["hop"]},
        "tu": {"han": c["tu"], "ten": KB["tu"][c["tu"]], "tot": c["tu_cat"]},
        "nghi": [_nk(x) for x in nghi_hien], "ky": [_nk(x) for x in ky_hien],
        "cat_than": [_ts(x) for x in c["cat_than"]], "hung_sat": [_ts(x) for x in c["hung_sat"]],
        "xung_tuoi": {"ten": f"{_CAN[xc['can']]} {_CHI[xc['chi']]}", "chi": _CHI[xc["chi"]]},
        "con_giap": con_giap,
        "sat": _phuong(c["sat_phuong"]),
        "banh_to": [KB["banh_to"][c["ngay_gz"][0]], KB["banh_to"][c["ngay_gz"][1]]],
        "huong": {"hy_than": _phuong(c["huong"]["hy_than"]), "tai_than": _phuong(c["huong"]["tai_than"]),
                  "phuc_than": _phuong(c["huong"]["phuc_than"])},
        "thai_than": _thai(c["thai_than"]),
        "gio": gio, "gio_hoang_dao": [g for g in gio if g["hoang_dao"]], "ghi_chu_gio_ty": GHI_CHU_GIO_TY,
        "ky_dan_gian": [{"ma": k, **KB["ky_dan_gian"][k]} for k in c["ky_dan_gian"]],
        "nhan_tap_quan": [{"ma": k, **KB["nhan_tap_quan"][k]} for k in c.get("nhan_tap_quan", [])],
        "tuoi": ({**t, "quan_he": _quan_he(c["ngay_gz"][1], t)} if t else None),
        "viec": viec_kq,
        "viec_lon": viec_lon,
        "ngay_mai": tom_tat(mai),
        "ngay_tot_gan": ngay_tot_gan(d, None, t),
        "danh_sach_viec": [{"ma": v["ma"], "ten": v["ten"]} for v in KB["viec"]],
        "nguon": KB["source"]["ten"], "source_id": KB["source_id"], "school_id": KB["school_id"],
        "trang_thai": KB["trang_thai"], "luu_y": LUU_Y,
    }


def _thang_am(nam: int, thang_: int, den: dt.date) -> str:
    l0 = lunar.solar_to_lunar(1, thang_, nam, ngon_ngu.gio_lich())
    l1 = lunar.solar_to_lunar(den.day, thang_, nam, ngon_ngu.gio_lich())
    return f"từ {l0[0]}/{l0[1]}{' nhuận' if l0[3] else ''} đến {l1[0]}/{l1[1]}{' nhuận' if l1[3] else ''} âm lịch"


def _dmy(iso: str) -> str:
    return "/".join(reversed(iso.split("-")))


def thang(nam: int, thang_: int) -> dict:
    d = dt.date(nam, thang_, 1)
    ra = []
    while d.month == thang_:
        ra.append(tom_tat(d))
        d += dt.timedelta(days=1)
    den = d - dt.timedelta(days=1)
    # SEO-M: tóm tắt tháng + ngày tốt theo 6 việc (đúng chon_ngay như trang việc) + hỏi đáp — chỉ ghép số đã tính.
    dep = [n for n in ra if n["dep"]]
    ky: dict[str, list[str]] = {}
    for n in ra:
        for k in n["ky_dan_gian"]:
            ky.setdefault(k, []).append(n["ngay"])
    theo_viec = []
    for v in VIEC_SEO:
        ds = chon_ngay(v["ma"], dt.date(nam, thang_, 1), den)["ngay"]
        theo_viec.append({"viec": {"ma": v["ma"], "ten": v["ten"]}, "slug": v["slug"], "so_ngay": len(ds),
                          "dep_nhat": next((x for x in ds if not x["ky_dan_gian"]), None)})
    thang_am = _thang_am(nam, thang_, den)
    tra_loi = (f"Tháng {thang_}/{nam} ({thang_am}) có {sum(n['hoang_dao'] for n in ra)} ngày hoàng đạo, trong đó "
               f"{len(dep)} ngày hoàng đạo có trực tốt và không vướng kiêng dân gian"
               + (f": {', '.join(_dmy(n['ngay']) for n in dep[:8])}{'…' if len(dep) > 8 else ''}." if dep else ".")
               + (" Ngày dân gian thường tránh việc lớn: " + "; ".join(
                   f"{k} {', '.join(str(int(x[8:])) for x in v)}" for k, v in ky.items()) + "." if ky else ""))
    hd = [
        {"hoi": f"Tháng {thang_} năm {nam} có những ngày nào đẹp?", "dap": tra_loi},
        {"hoi": f"Tháng {thang_}/{nam} ứng với tháng mấy âm lịch?",
         "dap": f"Tháng {thang_}/{nam} dương lịch kéo dài {thang_am}."},
        {"hoi": f"Tháng {thang_}/{nam} nên chọn ngày nào cho việc lớn?",
         "dap": " ".join(f"{v['viec']['ten']}: {v['so_ngay']} ngày" + (f", đẹp nhất {_dmy(v['dep_nhat']['ngay'])}."
                                                                      if v["dep_nhat"] else ".") for v in theo_viec)},
        {"hoi": "Ngày đẹp trong bảng này đã xét tuổi chưa?",
         "dap": "Chưa. Bảng chọn theo hoàng đạo, trực và kiêng dân gian chung cho mọi người. Mở một ngày hoặc nhập năm "
                "sinh ở công cụ Xem ngày tốt để bỏ các ngày xung tuổi bạn."},
    ]
    return {"nam": nam, "thang": thang_, "ngay": ra, "thang_am": thang_am, "tra_loi_nhanh": tra_loi,
            "tom_tat": {"so_hoang_dao": sum(n["hoang_dao"] for n in ra), "so_dep": len(dep),
                        "ky_dan_gian": [{"ten": k, "ngay": v} for k, v in ky.items()]},
            "theo_viec": theo_viec, "hoi_dap": hd}


def chon_ngay(viec: str, tu: dt.date, den: dt.date, nam_sinh: int | None = None, thang_sinh: int | None = None,
              ngay_sinh: int | None = None, *, tz_lich: float | None = None) -> dict:
    v = _VIEC[viec]
    t = tuoi(nam_sinh, thang_sinh, ngay_sinh, tz_lich=tz_lich)
    ra = []
    d = tu
    while d <= den:
        c = _calc(d)
        q = hl.quan_he_tuoi(c["ngay_gz"][1], t["han"]) if t else None
        if _danh_gia_viec(c, v) == "tot" and q != "xung":
            ra.append({**tom_tat(d), "quan_he_tuoi": q, "diem_cong": [x for x in (
                "hoàng đạo" if c["hoang_dao"] else None,
                f"trực {KB['truc'][c['truc']]['ten']}" if c["truc"] in TRUC_TOT else None,
                KB["quan_he_tuoi"][q]["ten"].lower() if q in ("tam_hop", "luc_hop") else None) if x]})
        d += dt.timedelta(days=1)
    ra.sort(key=lambda x: (-len(x["diem_cong"]), x["ngay"]))
    dk = diem_khac_khoang([x["ngay"] for x in ra], viec, tu, den,
                          (lambda c: hl.quan_he_tuoi(c["ngay_gz"][1], t["han"]) == "xung") if t else None)
    return {**({"diem_khac": dk} if dk else {}),
            "viec": {"ma": viec, "ten": v["ten"]}, "tu": tu.isoformat(), "den": den.isoformat(),
            "tuoi": t, "ngay": ra, "luu_y": LUU_Y,
            "cach_chon": "Ngày có việc này trong mục Nên của sách lịch, không nằm trong mục Kiêng, trực không thuộc "
                         "nhóm sách khuyên tránh cho việc này" + (", không xung tuổi bạn" if t else "") + "."}


# ---- SEO-L2 (chủ dự án duyệt 2026-10-22): "ngày tốt {việc} tháng M/YYYY" — dùng đúng chon_ngay, không dữ liệu cá nhân --
VIEC_SEO = [{"ma": m, "slug": m.replace("_", "-"), "ten": _VIEC[m]["ten"]}
            for m in ("cuoi_hoi", "khai_truong", "nhap_trach", "dong_tho", "xuat_hanh", "mua_xe")]
_THEO_SLUG = {v["slug"]: v["ma"] for v in VIEC_SEO}


def viec_tu_slug(slug: str) -> str | None:
    return _THEO_SLUG.get(slug)


def dem_viec_thang(nam: int, thang_: int, so: int) -> list[dict]:
    """AUD-Q3: số ngày tốt của 6 việc SEO cho `so` tháng liên tiếp từ (nam, thang_) — đúng `chon_ngay` như trang việc,
    để web dựng sitemap + robots một lần (trang 0 ngày tốt → noindex, không vào sitemap)."""
    ra = []
    for i in range(so):
        n, t = nam + (thang_ - 1 + i) // 12, (thang_ - 1 + i) % 12 + 1
        tu = dt.date(n, t, 1)
        den = dt.date(n + (t == 12), t % 12 + 1, 1) - dt.timedelta(days=1)
        for v in VIEC_SEO:
            ra.append({"nam": n, "thang": t, "ma": v["ma"], "slug": v["slug"], "so_ngay": len(chon_ngay(v["ma"], tu, den)["ngay"])})
    return ra


def viec_thang(viec: str, nam: int, thang_: int) -> dict:
    tu = dt.date(nam, thang_, 1)
    den = (dt.date(nam + (thang_ == 12), thang_ % 12 + 1, 1) - dt.timedelta(days=1))
    kq = chon_ngay(viec, tu, den)
    v = next(x for x in VIEC_SEO if x["ma"] == viec) if viec in _THEO_SLUG.values() else \
        {"ma": viec, "slug": viec.replace("_", "-"), "ten": _VIEC[viec]["ten"]}
    ten = v["ten"][:1].lower() + v["ten"][1:]
    ds = sorted(kq["ngay"], key=lambda x: x["ngay"])
    dmy = lambda iso: "/".join(reversed(iso.split("-")))  # noqa: E731
    am = lambda x: f"{dmy(x['ngay'])} (âm {x['am']}, {x['can_chi']})"  # noqa: E731
    thang_am = _thang_am(nam, thang_, den)
    # "Đẹp nhất" = ngày đầu bảng xếp hạng KHÔNG vướng kiêng dân gian (Tam nương, Nguyệt kỵ…); cả tháng đều vướng thì không nêu.
    dep = next((x for x in kq["ngay"] if not x.get("ky_dan_gian")), None)
    so_hd = sum(x["hoang_dao"] for x in ds)
    # 6b-1: nêu số ngày hoàng đạo; "Đẹp nhất" gắn sau danh sách (trước chỉ nối vào nhánh "không có ngày" nên không bao giờ hiện).
    tra_loi = ((f"Tháng {thang_}/{nam} ({thang_am}) có {len(ds)} ngày tốt cho {ten} theo hoàng lịch"
                + (f", trong đó {so_hd} ngày hoàng đạo" if so_hd else ", đều là ngày hắc đạo") + ": "
                + ", ".join(am(x) for x in ds) + "."
                + (f" Đẹp nhất: {am(dep)} — {', '.join(dep['diem_cong'])}." if dep and dep["diem_cong"] else ""))
               if ds else
               f"Tháng {thang_}/{nam} ({thang_am}) chưa có ngày nào đủ điều kiện tốt cho {ten} theo hoàng lịch — nên xem tháng kế tiếp.")
    hd = [
        {"hoi": f"Tháng {thang_} năm {nam} ngày nào tốt để {ten}?", "dap": tra_loi},
        {"hoi": f"Chọn ngày {ten} dựa vào đâu?", "dap": kq["cach_chon"] + " Ngày nào cũng nên xem thêm có xung tuổi người chủ việc không."},
        {"hoi": f"Ngày tốt {ten} tháng {thang_}/{nam} có hợp với tuổi tôi không?",
         "dap": "Bảng này chưa xét tuổi. Nhập năm sinh trong công cụ Xem ngày tốt để bỏ các ngày xung tuổi bạn."},
    ]
    return {**({"diem_khac": kq["diem_khac"]} if kq.get("diem_khac") else {}),
            "viec": v, "nam": nam, "thang": thang_, "tieu_de": f"Ngày tốt {ten} tháng {thang_} năm {nam}",
            "thang_am": thang_am, "ngay": ds, "so_ngay": len(ds), "dep_nhat": dep,
            "tra_loi_nhanh": tra_loi, "hoi_dap": hd, "cach_chon": kq["cach_chon"], "luu_y": LUU_Y,
            "trang_thai": KB["trang_thai"]}

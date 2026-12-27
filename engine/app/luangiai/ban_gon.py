# -*- coding: utf-8 -*-
"""ZH-1 — bài đọc GỌN của bản thử một ngôn ngữ (RULES, tất định).

Chỉ ĐỌC kết quả của đúng bộ tính đang chạy (`tuvi_api.api_an_sao`, `calc.battu.la_so` — một bộ tính), rồi đổi mã Việt sang tên và lời
của kho `kb/data/ban_gon/<mã>/`. Không chấm mức tốt xấu, không điểm số. Thiếu tên trong kho → bỏ mục đó, không để lọt chữ Việt.

Theo tuổi: chưa đủ 16 tuổi (TUOI-16) không có lời tình cảm / con cái / tiền / công việc và không có lời đại vận, năm; từ 60 tuổi
(RIÊNG-1) không có lời cung công việc.
"""
from __future__ import annotations

import datetime as dt
from collections import Counter

from app import config, ngon_ngu
from app.calc import battu, lunar
from app.kb import ban_gon as kho

_NHO_BO = {"Phu Thê", "Tử Nữ", "Tài Bạch", "Quan Lộc", "Nô Bộc"}
_CAO_BO = {"Quan Lộc"}
_CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]
_CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]


def _tuoi(sinh: dt.date, nay: dt.date) -> int:
    return nay.year - sinh.year - ((nay.month, nay.day) < (sinh.month, sinh.day))


def _nguoi(sinh: dt.date, nay: dt.date) -> str:
    t = _tuoi(sinh, nay)
    return "cha_me" if t < config.TUOI_NGUOI_LON else "cao_tuoi" if t >= config.TUOI_CAO else "ban_than"


def _noi(ma: str, ds: list[str]) -> str:
    dau, cuoi = ngon_ngu.SO[ma]["noi"]
    return ds[0] if len(ds) == 1 else dau.join(ds[:-1]) + cuoi + ds[-1] if ds else ""


def _luu_y(c: dict, dv) -> list[str]:
    ra = []
    if dv.gio_mua_he:
        ra.append(c["luu_y"]["gio_mua_he"])
    g = dv.tb.calendar_dt
    if g.hour == 23:
        ra.append(c["luu_y"]["gio_ty"])
    # Canh giờ đổi ở giờ LẺ: khoảng cách tới ranh giới gần nhất.
    trong = ((g.hour + 1) % 2) * 60 + g.minute
    gan = min(trong, 120 - trong)
    if gan < 15:
        ra.append(c["luu_y"]["khong_giac"].format(phut=15))
    return ra


def _nguoi_doc(c: dict, sinh: dt.date, nay: dt.date) -> tuple[str, dict]:
    ai = _nguoi(sinh, nay)
    return ai, {"ma": ai, "loi": c["nguoi"].get(ai)}


def bat_tu(ma: str, sinh: dict, dv, ngay_sinh: dt.date, nay: dt.date | None = None) -> dict:
    """`sinh` = đầu vào của `battu.la_so` (từ `battu_api._sinh`), `dv` = `_DauVao`."""
    nay = nay or config.hom_nay_vn()
    c, T = kho.doc(ma, "chung"), kho.doc(ma, "ten")
    TT, NC = kho.doc(ma, "thap_than"), kho.doc(ma, "nhat_chu")
    ls = battu.la_so(**{k: v for k, v in sinh.items() if not k.startswith("_")})
    ai, nguoi = _nguoi_doc(c, ngay_sinh, nay)

    def cc(x: dict) -> str:
        return T["can"][x["can"]] + T["chi"][x["chi"]]

    tru = [{"vi_tri": c["tru"][i], "can": T["can"][t["can"]], "chi": T["chi"][t["chi"]],
            "hanh_can": battu._nh_can(t["can"]), "thap_than": T["thap_than"][ls["thap_than_can"][i]],
            "tang": [{"can": T["can"][x], "thap_than": T["thap_than"][y]}
                     for x, y in zip(ls["tang_can"][i], ls["thap_than_chi"][i])]} for i, t in enumerate(ls["tru"])]
    can = ls["nhat_chu"]["can"]
    nc, kl = NC[can], ls["than"]["ket_luan"]
    suc = {"ten": c["suc"][kl]["ten"], "loi": c["suc"][kl]["loi"],
           "rieng": nc["tom"].get({"vượng": "vuong", "nhược": "nhuoc"}.get(kl, "")),
           "can_cu": c["suc_can_cu"].format(pt=round(ls["than"]["ti_le"] * 100))}
    tong = sum(ls["ngu_hanh"]["diem"].values()) or 1
    hanh = [{"ma": h, "ten": T["hanh"][h], "pt": round(d * 100 / tong)} for h, d in ls["ngu_hanh"]["diem"].items()]

    def _hanh(ds: list[str]) -> str:
        return _noi(ma, [f"「{T['hanh'][h]}」" for h in ds])
    pu, dh = ls["dung_than"]["phu_uc"]["hanh"], ls["dung_than"]["dieu_hau"]["hanh"]
    can_bu = [{"ten": c["can"]["phu_uc"]["ten"], "loi": c["can"]["phu_uc"][kl].format(hanh=_hanh(pu)) if pu else c["suc"][kl]["loi"]},
              {"ten": c["can"]["dieu_hau"]["ten"], "loi": c["can"]["dieu_hau"]["co"].format(hanh=_hanh(dh)) if dh else c["can"]["dieu_hau"]["khong"]}]
    viec = [{"hanh": T["hanh"][h], "loi": c["hanh_viec"][h]} for h in dict.fromkeys(list(dh) + list(pu))][:3]

    thang = ls["thap_than_chi"][1][0]
    dem = Counter(x for x in ls["thap_than_can"] if x in TT) + Counter(x for ds in ls["thap_than_chi"] for x in ds)
    nhieu, so = min(dem.items(), key=lambda kv: (-kv[1], list(TT).index(kv[0])))
    noi_bat = [{"tieu_de": c["noi_bat"]["thang"].format(ten=TT[thang]["ten"]), "loi": TT[thang]["tom"]["thang"], "slug": TT[thang]["slug"], "ten": TT[thang]["ten"]}]
    if so >= 3:
        noi_bat.append({"tieu_de": c["noi_bat"]["nhieu"].format(ten=TT[nhieu]["ten"], so=so), "loi": TT[nhieu]["tom"]["nhieu"],
                        "slug": TT[nhieu]["slug"], "ten": TT[nhieu]["ten"]})
    if ai == "cha_me":
        noi_bat = []

    dang = battu.dai_van_theo_ngay(ls, nay)

    def _tt(x: str) -> str:
        return battu.thap_than(can, x)
    van = {"ds": [{"can_chi": cc(v), "thap_than": T["thap_than"][_tt(v["can"])], "tu": v["tu_nam"], "den": v["den_nam"],
                   "tuoi": v["tu_tuoi_thuc"], "dang": bool(dang) and v["tu_nam"] == dang["tu_nam"]} for v in ls["dai_van"]["ds"]]}
    if dang:
        t = _tt(dang["can"])
        van["cau"] = c["van"]["dang"].format(can_chi=cc(dang), ten=T["thap_than"][t], tu=dang["tu_nam"], den=dang["den_nam"])
        van["loi"] = None if ai == "cha_me" else TT[t]["tom"]["van"]
        van["slug"] = TT[t]["slug"]
    elif nay.isoformat() < ls["dai_van"]["ngay_khoi"]:
        van["cau"] = c["van"]["chua"].format(tu=ls["dai_van"]["ds"][0]["tu_nam"])

    nam0 = nay.year if (nay.month, nay.day) >= (2, 4) else nay.year - 1
    nam = []
    if ai != "cha_me":
        for n in (nam0, nam0 + 1):
            ln = battu.luu_nien(ls, n)
            t = ln["thap_than"]
            nam.append({"nam": n, "tieu_de": c["van"]["nam"].format(nam=n, can_chi=cc(ln), ten=T["thap_than"][t]), "loi": TT[t]["tom"]["nam"], "slug": TT[t]["slug"]})
    ghi = ([c["van"]["ghi_nam"]] if nam else []) + _luu_y(c, dv)
    return {"tru": tru, "nhat_chu": {"ten": nc["ten"], "slug": nc["slug"], **{k: nc["tom"][k] for k in ("net", "manh", "luu_y", "viec")}},
            "suc": suc, "hanh": hanh, "can_bu": can_bu, "can_bu_chung": c["can"]["loi_chung"], "viec": viec, "noi_bat": noi_bat,
            "van": van, "nam": nam, "nguoi": nguoi, "ghi_chu": ghi}


def tu_vi(ma: str, ls: dict, dv, ngay_sinh: dt.date, nay: dt.date | None = None) -> dict:
    """`ls` = lá số của `tuvi_api.api_an_sao` (chữ Việt làm mã)."""
    nay = nay or config.hom_nay_vn()
    c, T = kho.doc(ma, "chung"), kho.doc(ma, "ten")
    SAO, CUNG, SC, HC = (kho.doc(ma, t) for t in ("sao", "cung", "sao_cung", "hoa_cung"))
    V = c["tuvi"]
    ai, nguoi = _nguoi_doc(c, ngay_sinh, nay)
    bo = _NHO_BO if ai == "cha_me" else _CAO_BO if ai == "cao_tuoi" else set()
    theo_chi = {x["chi"]: x for x in ls["cung"]}
    nam_am = lunar.solar_to_lunar(nay.day, nay.month, nay.year, 8.0)[2]

    def _doi(chi: str) -> dict:
        return theo_chi[_CHI[(_CHI.index(chi) + 6) % 12]]

    def _ds_sao(x: dict) -> list[dict]:
        ra = []
        for s in x["chinh_tinh"]:
            if s["ten"] in SAO:
                ra.append({"ten": T["chinh_tinh"][s["ten"]], "slug": SAO[s["ten"]]["slug"], "sang": T["do_sang"].get(s["do_sang"]),
                           "hoa": T["hoa"].get(s["tu_hoa"]), **{k: SC[f"{s['ten']}|{x['ten']}"][k] for k in ("hay", "luu", "viec")}})
        return ra
    cung = []
    for x in ls["cung"]:
        cn = CUNG[x["ten"]]
        o = {"ma": x["ten"], "ten": cn["ten"], "slug": cn["slug"], "can_chi": T["can"][x["can"]] + T["chi"][x["chi"]], "chi": x["chi"],
             "la_menh": x["la_menh"], "la_than": x["la_than"], "noi": cn["tom"]["noi"], "an": x["ten"] in bo, "muon": None, "nhac": V["suc_khoe"] if x["ten"] == "Tật Ách" else None,
             "phu_tinh": [{"ten": T["phu_tinh"][s["ten"]], "hoa": T["hoa"].get(s["tu_hoa"])} for s in x["phu_tinh"] if s["ten"] in T["phu_tinh"]],
             "han": [x["dai_han"]["tu_tuoi"], x["dai_han"]["den_tuoi"]], "sao": _ds_sao(x), "hoa": []}
        if not o["sao"]:
            d = _doi(x["chi"])
            # Mượn sao cung đối diện: lời đọc theo chính cung đang xem.
            o["muon"] = V["muon"].format(cung=CUNG[d["ten"]]["ten"])
            o["sao"] = _ds_sao({"chinh_tinh": d["chinh_tinh"], "ten": x["ten"]})
        for s in x["chinh_tinh"] + x["phu_tinh"]:
            ten = T["chinh_tinh"].get(s["ten"]) or T["phu_tinh"].get(s["ten"])
            if s["tu_hoa"] and ten:
                o["hoa"].append({"tieu_de": V["hoa"].format(sao=ten, hoa=T["hoa"][s["tu_hoa"]], cung=cn["ten"]), "loi": HC[f"{s['tu_hoa']}|{x['ten']}"]["y"]})
        if o["an"]:
            for s in o["sao"]:
                for k in ("hay", "luu", "viec"):
                    s.pop(k, None)
            o["hoa"] = []
        cung.append(o)

    menh = next(x for x in cung if x["la_menh"])
    menh_vi = [s["ten"] for s in next(x for x in ls["cung"] if x["la_menh"])["chinh_tinh"]] \
        or [s["ten"] for s in _doi(ls["chi_cung_menh"])["chinh_tinh"]]
    chinh = [{"ten": T["chinh_tinh"][s], "slug": SAO[s]["slug"], **SAO[s]["tom"]} for s in menh_vi if s in SAO]

    han, nam = [], None
    if ai != "cha_me":
        # Đại hạn đang đi; sang năm đổi đại hạn thì nêu luôn chặng kế.
        for khoa, n in (("han", nam_am), ("han_toi", nam_am + 1)):
            x = next((x for x in ls["cung"] if x["dai_han"]["tu_nam"] <= n <= x["dai_han"]["den_nam"]), None)
            if x and all(x["chi"] != y["chi"] for y in han):
                h, cn = x["dai_han"], CUNG[x["ten"]]
                han.append({"tieu_de": V[khoa].format(cung=cn["ten"], tu=h["tu_nam"], den=h["den_nam"], a=h["tu_tuoi"], b=h["den_tuoi"]),
                            "loi": None if x["ten"] in bo else cn["tom"]["van"], "slug": cn["slug"], "chi": x["chi"]})
        nam = []
        for n in (nam_am, nam_am + 1):
            x = theo_chi[_CHI[(n - 4) % 12]]
            cn = CUNG[x["ten"]]
            nam.append({"nam": n, "can_chi": T["can"][_CAN[(n - 4) % 10]] + T["chi"][x["chi"]], "tieu_de": V["nam"].format(nam=n, cung=cn["ten"]),
                        "loi": None if x["ten"] in bo else cn["tom"]["nam"], "slug": cn["slug"], "chi": x["chi"]})
    am = ls["am_lich"]
    return {"am_lich": {"nam": am["nam"], "thang": am["thang"], "ngay": am["ngay"], "nhuan": bool(am["nhuan"])},
            "can_chi_nam": T["can"][ls["can_chi_nam"]["can"]] + T["chi"][ls["can_chi_nam"]["chi"]], "gioi_tinh": T["gioi_tinh"][ls["gioi_tinh"]],
            "gio": T["chi"][_CHI[ls["gio_chi_so"] % 12]], "cuc": T["cuc"].get(ls["ngu_hanh_cuc"]), "cung": cung, "menh": menh["chi"], "chinh": chinh,
            "han": han, "nam": nam or [], "nguoi": nguoi, "ghi_chu": ([V["ghi_nam"]] if nam else []) + _luu_y(c, dv)}

# -*- coding: utf-8 -*-
"""ZH-1 — bài đọc GỌN của bản thử một ngôn ngữ (RULES, tất định).

Chỉ ĐỌC kết quả của đúng bộ tính đang chạy (`tuvi_api.api_an_sao`, `calc.battu.la_so` — một bộ tính), rồi đổi mã Việt sang tên và lời
của kho `kb/data/ban_gon/<mã>/`. Không chấm mức tốt xấu, không điểm số. Thiếu tên trong kho → bỏ mục đó, không để lọt chữ Việt.

Theo tuổi: chưa đủ 16 tuổi (TUOI-16) không có lời tình cảm / con cái / tiền / công việc và không có lời đại vận, năm; từ 60 tuổi
(RIÊNG-1) không có lời cung công việc.
"""
from __future__ import annotations

import datetime as dt
import re
from collections import Counter

from app import config, ngon_ngu
from app.calc import battu, lunar
from app.kb import ban_gon as kho
from app.luangiai import ban_gon_la_so

_NHO_BO = {"Phu Thê", "Tử Nữ", "Tài Bạch", "Quan Lộc", "Nô Bộc", "Điền Trạch"}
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


# Một câu: tới dấu chấm câu (Hán hoặc Latin theo sau bởi khoảng trắng / hết chuỗi), kèm dấu đóng ngoặc.
_CAU = re.compile(r"(?:[^。！？.!?]|[.!?](?![\s」）”’\"]|$))*(?:[。！？][」）”]?|[.!?][”’\"]?(?:\s+|$))|(?:[^。！？])+$")
_JOSA = re.compile(r"(.)([)”’」]*)\((이|은|을|과|와|으로|이에요|이고)/(가|는|를|와|과|로|예요|고)\)")


def josa(s: str) -> str:
    """Trợ từ tiếng Hàn theo âm cuối của chữ đứng trước: `정재(이/가)` → 정재가, `식신(이/가)` → 식신이."""
    def chon(m: re.Match) -> str:
        cuoi = (ord(m[1]) - 0xAC00) % 28 if "가" <= m[1] <= "힣" else 0
        co = cuoi != 0 and not (m[3] == "으로" and cuoi == 8)          # ㄹ + 로
        a, b = (m[4], m[3]) if m[3] == "와" else (m[3], m[4])
        return m[1] + m[2] + (a if co else b)
    return _JOSA.sub(chon, s)


def _josa_het(x):
    if isinstance(x, dict):
        return {k: _josa_het(v) for k, v in x.items()}
    if isinstance(x, list):
        return [_josa_het(v) for v in x]
    return josa(x) if isinstance(x, str) else x


class _Bo(list):
    """Chữ của những câu phải bỏ theo tuổi, kèm các câu nói lại cho đúng tuổi (`chung.noi_lai`: [câu người lớn, câu thay])."""
    thay: tuple = ()


def _noi_lai(loi: str, chu: list[str]) -> str:
    for a, b in getattr(chu, "thay", ()):
        loi = loi.replace(a, b)
    return loi


def _tach(loi: str | None, chu: list[str]) -> str | None:
    """Nói lại câu có trong `chu.thay`, rồi bỏ những câu có chữ trong `chu`; câu khác giữ nguyên. Không còn câu nào → None."""
    if not loi or not chu:
        return loi
    loi = _noi_lai(loi, chu)
    return "".join(x for x in _CAU.findall(loi) if not any(w in x for w in chu)).strip() or None


def _loc(o: dict, khoa: tuple[str, ...], chu: list[str]) -> dict:
    """Lọc lời theo tuổi ở các khoá đã cho; khoá không còn câu nào thì bỏ hẳn."""
    moi = {k: _tach(v, chu) if k in khoa else v for k, v in o.items()}
    return {k: v for k, v in moi.items() if k not in khoa or v}


def _chu_bo(c: dict, ai: str) -> list[str]:
    bo = _Bo(c["nguoi_lon"] if ai == "cha_me" else c["viec_lam"] if ai == "cao_tuoi" else [])
    bo.thay = c["noi_lai"].get(ai, ())
    return bo


def _luu_y(c: dict, dv, g: dt.datetime | None = None) -> list[str]:
    ra = []
    if dv.gio_mua_he:
        ra.append(c["luu_y"]["gio_mua_he"])
    g = g or dv.tb.calendar_dt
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


def _gio_noi_sinh(sinh: dict, dv) -> int:
    """Chỉnh giờ chuẩn về giờ trung bình tại kinh độ nơi sinh (thói quen ở Hàn: Seoul chậm khoảng 32 phút so với UTC+9). Dời cả giờ lẫn
    múi giờ lịch cùng số phút → thời điểm tuyệt đối giữ nguyên, trụ tháng và ngày khởi vận không đổi."""
    if dv.kinh_do is None:
        return 0
    phut = round(dv.kinh_do * 4 - dv.utc_lich * 60)
    sinh["lich"] += dt.timedelta(minutes=phut)
    sinh["utc_lich"] += phut / 60
    return phut


def tinh_bat_tu(ma: str, sinh: dict, dv, chinh_gio: bool = True) -> tuple[dict, int]:
    """Lá số Bát tự của bản gọn (+ số phút đã chỉnh theo kinh độ nơi sinh) — một chỗ, dùng cho cả bài đọc lẫn bảng theo năm."""
    phut = _gio_noi_sinh(sinh, dv) if kho.doc(ma, "chung").get("gio_dia_phuong") and chinh_gio else 0
    return battu.la_so(**{k: v for k, v in sinh.items() if not k.startswith("_")}), phut


def bat_tu(ma: str, sinh: dict, dv, ngay_sinh: dt.date, nay: dt.date | None = None, chinh_gio: bool = True) -> dict:
    """`sinh` = đầu vào của `battu.la_so` (từ `battu_api._sinh`), `dv` = `_DauVao`."""
    nay = nay or config.hom_nay_vn()
    c, T = kho.doc(ma, "chung"), kho.doc(ma, "ten")
    TT, NC = kho.doc(ma, "thap_than"), kho.doc(ma, "nhat_chu")
    ls, phut = tinh_bat_tu(ma, sinh, dv, chinh_gio)
    ai, nguoi = _nguoi_doc(c, ngay_sinh, nay)

    def cc(x: dict) -> str:
        return T["can"][x["can"]] + T["chi"][x["chi"]]

    tru = [{"vi_tri": c["tru"][i], "can": T["can"][t["can"]], "chi": T["chi"][t["chi"]],
            "hanh_can": battu._nh_can(t["can"]), **({"can_han": T["can_han"][t["can"]], "chi_han": T["chi_han"][t["chi"]]} if "can_han" in T else {}), "thap_than": T["thap_than"][ls["thap_than_can"][i]],
            "tang": [{"can": T["can"][x], "thap_than": T["thap_than"][y]}
                     for x, y in zip(ls["tang_can"][i], ls["thap_than_chi"][i])]} for i, t in enumerate(ls["tru"])]
    can = ls["nhat_chu"]["can"]
    nc, kl = NC[can], ls["than"]["ket_luan"]
    suc = {"ten": c["suc"][kl]["ten"], "loi": c["suc"][kl]["loi"],
           "rieng": c["suc_rieng"].format(nc=T["can"][can] + T["hanh"][battu._nh_can(can)], loi=r) if (r := nc["tom"].get({"vượng": "vuong", "nhược": "nhuoc"}.get(kl, ""))) else None,
           "can_cu": c["suc_can_cu"].format(pt=round(ls["than"]["ti_le"] * 100))}
    tong = sum(ls["ngu_hanh"]["diem"].values()) or 1
    hanh = [{"ma": h, "ten": T["hanh"][h], "pt": round(d * 100 / tong)} for h, d in ls["ngu_hanh"]["diem"].items()]

    def _hanh(ds: list[str]) -> str:
        return _noi(ma, [c["trich"].format(x=T["hanh"][h]) for h in ds])
    pu, dh = ls["dung_than"]["phu_uc"]["hanh"], ls["dung_than"]["dieu_hau"]["hanh"]
    can_bu = [{"ten": c["can"]["phu_uc"]["ten"], "loi": c["can"]["phu_uc"][kl if pu else "trung hoà"].format(hanh=_hanh(pu))},
              {"ten": c["can"]["dieu_hau"]["ten"], "loi": c["can"]["dieu_hau"]["co"].format(hanh=_hanh(dh), khi=c["can"]["dieu_hau"]["khi"][dh[0]]) if dh else c["can"]["dieu_hau"]["khong"]}]
    bo = _chu_bo(c, ai)
    # Mỗi cách nêu hành đầu của mình (tối đa hai việc), ghi rõ việc đến từ cách nào.
    viec = [{"hanh": T["hanh"][h], "loi": _noi_lai(c["hanh_viec"][h], bo),
             "tu": c["viec_tu"]["ca_hai" if h in dh and h in pu else "dieu_hau" if h in dh else "phu_uc"]} for h in dict.fromkeys(list(dh[:1]) + list(pu[:1]))]

    thang = ls["thap_than_chi"][1][0]
    dem = Counter(x for x in ls["thap_than_can"] if x in TT) + Counter(x for ds in ls["thap_than_chi"] for x in ds)
    so = max(dem.values())
    dau = [k for k in TT if dem[k] == so] if so >= 3 else []        # nhiều nhất; đồng hạng thì nêu đủ, không chọn thay
    hoa = "_hoa" if len(dau) > 1 else ""

    def _the(khoa: str, k: str) -> dict:
        return {"tieu_de": c["noi_bat"][khoa].format(ten=TT[k]["ten"], so=so), "loi": TT[k]["tom"]["nhieu" if khoa.startswith("nhieu") else "thang"],
                "slug": TT[k]["slug"], "ten": TT[k]["ten"]}
    noi_bat = [_the("gop" + hoa if thang in dau else "thang", thang)] + [_the("nhieu" + hoa, k) for k in dau if k != thang]
    nc_tom = {k: nc["tom"][k] for k in ("net", "manh", "luu_y", "viec")}
    nc_tom, suc = _loc(nc_tom, tuple(nc_tom), bo), _loc(suc, ("rieng",), bo)
    noi_bat = [] if ai == "cha_me" else [x for x in (_loc(o, ("loi",), bo) for o in noi_bat) if "loi" in x]

    dang = battu.dai_van_theo_ngay(ls, nay)

    def _tt(x: str) -> str:
        return battu.thap_than(can, x)
    van = {"ds": [{"can_chi": cc(v), "thap_than": T["thap_than"][_tt(v["can"])], "tu": v["tu_nam"], "den": v["den_nam"],
                   "tuoi": v["tu_tuoi_thuc"], "dang": bool(dang) and v["tu_nam"] == dang["tu_nam"]} for v in ls["dai_van"]["ds"]]}
    if dang:
        t = _tt(dang["can"])
        van["cau"] = c["van"]["dang"].format(can_chi=cc(dang), ten=T["thap_than"][t], tu=dang["tu_nam"], den=dang["den_nam"])
        van["loi"] = None if ai == "cha_me" else _tach(TT[t]["tom"]["van"], bo)
        van["slug"] = TT[t]["slug"]
    elif nay.isoformat() < ls["dai_van"]["ngay_khoi"]:
        van["cau"] = c["van"]["chua"].format(tu=ls["dai_van"]["ds"][0]["tu_nam"])

    nam0 = nay.year if (nay.month, nay.day) >= (2, 4) else nay.year - 1
    nam = []
    if ai != "cha_me":
        for n in (nam0, nam0 + 1):
            ln = battu.luu_nien(ls, n)
            t = ln["thap_than"]
            nam.append({"nam": n, "tieu_de": c["van"]["nam"].format(nam=n, can_chi=cc(ln), ten=T["thap_than"][t]), "loi": _tach(TT[t]["tom"]["nam"], bo), "slug": TT[t]["slug"]})
    ghi = ([c["van"]["ghi_nam"]] if nam else []) + _luu_y(c, dv, sinh["lich"])
    if phut:                                                        # sau câu giờ mùa hè: trừ giờ mùa hè trước, chỉnh kinh độ sau
        ghi.append(c["luu_y"]["gio_noi_sinh"].format(phut=abs(phut), huong=c["luu_y"]["muon" if phut > 0 else "som"], gio=sinh["lich"].strftime("%H:%M")))
    ra = {"tru": tru, "nhat_chu": {"ten": nc["ten"], "slug": nc["slug"], **nc_tom},
            "suc": suc, "hanh": hanh, "can_bu": can_bu, "can_bu_chung": c["can"]["loi_chung"], "viec": viec, "noi_bat": noi_bat,
            "van": van, "nam": nam, "nguoi": nguoi, "ghi_chu": ghi,
            "la_so": ban_gon_la_so.bat_tu(ma, ls), "luu_nien": ban_gon_la_so.luu_nien(ma, ls, nam0)}
    return _josa_het(ra) if ma == "ko" else ra


def tu_vi(ma: str, ls: dict, dv, ngay_sinh: dt.date, nay: dt.date | None = None) -> dict:
    """`ls` = lá số của `tuvi_api.api_an_sao` (chữ Việt làm mã)."""
    nay = nay or config.hom_nay_vn()
    c, T = kho.doc(ma, "chung"), kho.doc(ma, "ten")
    SAO, CUNG, SC, HC = (kho.doc(ma, t) for t in ("sao", "cung", "sao_cung", "hoa_cung"))
    V = c["tuvi"]
    ai, nguoi = _nguoi_doc(c, ngay_sinh, nay)
    chu = _chu_bo(c, ai)
    bo = _NHO_BO if ai == "cha_me" else _CAO_BO if ai == "cao_tuoi" else set()
    theo_chi = {x["chi"]: x for x in ls["cung"]}
    nam_am = lunar.solar_to_lunar(nay.day, nay.month, nay.year, 8.0)[2]

    def _doi(chi: str) -> dict:
        return theo_chi[_CHI[(_CHI.index(chi) + 6) % 12]]

    def _sang(s: dict, muon: bool) -> str | None:
        k = {"Miếu": "sang_cao", "Vượng": "sang_cao", "Bất": "sang_thap", "Hạn": "sang_thap"}.get(s["do_sang"])
        return V[k].format(sao=T["chinh_tinh"][s["ten"]], sang=T["do_sang"][s["do_sang"]]) if k and not muon else None

    def _ds_sao(x: dict, muon: bool = False) -> list[dict]:
        ra = []
        for s in x["chinh_tinh"]:
            if s["ten"] in SAO:
                ra.append({"ten": T["chinh_tinh"][s["ten"]], "slug": SAO[s["ten"]]["slug"], "sang": T["do_sang"].get(s["do_sang"]),
                           "hoa": T["hoa"].get(s["tu_hoa"]), "sang_loi": _sang(s, muon),
                           **{k: SC[f"{s['ten']}|{x['ten']}"][k] for k in ("hay", "luu", "viec")}})
        return ra
    cung, da_noi, cao = [], set(), {T["do_sang"][k] for k in ("Miếu", "Vượng")}
    for x in ls["cung"]:
        cn = CUNG[x["ten"]]
        o = {"ma": x["ten"], "ten": cn["ten"], "slug": cn["slug"], "can_chi": T["can"][x["can"]] + T["chi"][x["chi"]], "chi": x["chi"],
             "la_menh": x["la_menh"], "la_than": x["la_than"], "noi": None if ai == "cha_me" and x["ten"] in bo else _noi_lai(cn["tom"]["noi"], chu),
             "an": x["ten"] in bo, "than": V["than"] if x["la_than"] and ai != "cha_me" and x["ten"] not in bo else None, "muon": None, "nhac": V["suc_khoe"] if x["ten"] == "Tật Ách" else None,
             "phu_tinh": [{"ten": T["phu_tinh"][s["ten"]], "hoa": T["hoa"].get(s["tu_hoa"]), "loi": None if x["ten"] in bo else _noi_lai(V["phu"][s["ten"]], chu)} for s in x["phu_tinh"] if s["ten"] in T["phu_tinh"]],
             "han": [x["dai_han"]["tu_tuoi"], x["dai_han"]["den_tuoi"]], "sao": _ds_sao(x), "hoa": []}
        if not o["sao"]:
            d = _doi(x["chi"])
            # Mượn sao cung đối diện: lời đọc theo chính cung đang xem.
            o["muon"] = V["muon"].format(cung=CUNG[d["ten"]]["ten"])
            o["sao"] = _ds_sao({"chinh_tinh": d["chinh_tinh"], "ten": x["ten"]}, muon=True)
        for s in x["chinh_tinh"] + x["phu_tinh"]:
            ten = T["chinh_tinh"].get(s["ten"]) or T["phu_tinh"].get(s["ten"])
            if s["tu_hoa"] and ten:
                o["hoa"].append({"tieu_de": V["hoa"].format(sao=ten, hoa=T["hoa"][s["tu_hoa"]], cung=cn["ten"]), "loi": HC[f"{s['tu_hoa']}|{x['ten']}"]["y"]})
        if o["an"]:
            o["sao"] = [{k: v for k, v in s.items() if k not in ("hay", "luu", "viec", "sang_loi")} for s in o["sao"]]
            o["hoa"] = []
        else:
            o["sao"] = [_loc(s, ("hay", "luu", "viec"), chu) for s in o["sao"]]
            for s in o["sao"]:
                # Câu khung độ sáng nói về vế khen / vế lưu ý: vế ấy đã lọc theo tuổi thì bỏ luôn câu khung.
                if s["sang_loi"] and ("hay" not in s or "luu" not in s):
                    s["sang_loi"] = None
            o["hoa"] = [h for h in (_loc(h, ("loi",), chu) for h in o["hoa"]) if "loi" in h]
        kh = "hai_sao_muon" if o["muon"] else "hai_sao"
        o["hai_sao"] = V[kh] if len(o["sao"]) == 2 and all("hay" in s and "luu" in s for s in o["sao"]) and kh not in da_noi else None
        if o["hai_sao"]:
            da_noi.add(kh)
        for s in o["sao"]:   # câu giải thích độ sáng: mỗi loại nói đủ MỘT lần cả lá số (nhãn 廟/陷 cạnh tên sao vẫn còn)
            if s.get("sang_loi"):
                kh = "cao" if s["sang"] in cao else "thap"
                s["sang_loi"] = None if kh in da_noi else s["sang_loi"]
                da_noi.add(kh)
        cung.append(o)

    menh = next(x for x in cung if x["la_menh"])
    menh_vi = [s["ten"] for s in next(x for x in ls["cung"] if x["la_menh"])["chinh_tinh"]] \
        or [s["ten"] for s in _doi(ls["chi_cung_menh"])["chinh_tinh"]]
    chinh = [{"ten": T["chinh_tinh"][s], "slug": SAO[s]["slug"], **SAO[s]["tom"]} for s in menh_vi if s in SAO]
    chinh = [_loc(s, ("net", "manh", "luu_y", "viec"), chu) for s in chinh]

    han, nam = [], None
    if ai != "cha_me":
        # Đại hạn đang đi; sang năm đổi đại hạn thì nêu luôn chặng kế.
        for khoa, n in (("han", nam_am), ("han_toi", nam_am + 1)):
            x = next((x for x in ls["cung"] if x["dai_han"]["tu_nam"] <= n <= x["dai_han"]["den_nam"]), None)
            if x and all(x["chi"] != y["chi"] for y in han):
                h, cn = x["dai_han"], CUNG[x["ten"]]
                han.append({"tieu_de": V[khoa].format(cung=cn["ten"], tu=h["tu_nam"], den=h["den_nam"], a=h["tu_tuoi"], b=h["den_tuoi"]),
                            "loi": None if x["ten"] in bo else _tach(cn["tom"]["van"], chu), "slug": cn["slug"], "chi": x["chi"]})
        nam = []
        for n in (nam_am, nam_am + 1):
            x = theo_chi[_CHI[(n - 4) % 12]]
            cn = CUNG[x["ten"]]
            nam.append({"nam": n, "can_chi": T["can"][_CAN[(n - 4) % 10]] + T["chi"][x["chi"]], "tieu_de": V["nam"].format(nam=n, cung=cn["ten"]),
                        "trung": next((V["trung"].format(nam=n, cung=cn["ten"]) for y in ls["cung"]
                                       if y["chi"] == x["chi"] and y["dai_han"]["tu_nam"] <= n <= y["dai_han"]["den_nam"]), None),
                        "loi": None if x["ten"] in bo else _tach(cn["tom"]["nam"], chu), "slug": cn["slug"], "chi": x["chi"]})
    am = ls["am_lich"]
    return {"am_lich": {"nam": am["nam"], "thang": am["thang"], "ngay": am["ngay"], "nhuan": bool(am["nhuan"])},
            "can_chi_nam": T["can"][ls["can_chi_nam"]["can"]] + T["chi"][ls["can_chi_nam"]["chi"]], "gioi_tinh": T["gioi_tinh"][ls["gioi_tinh"]],
            "gio": T["chi"][_CHI[ls["gio_chi_so"] % 12]], "cuc": T["cuc"].get(ls["ngu_hanh_cuc"]), "cung": cung, "menh": menh["chi"], "chinh": chinh,
            "la_so": ban_gon_la_so.tu_vi(ma, ls), "han": han, "nam": nam or [], "nguoi": nguoi, "ghi_chu": ([V["ghi_nam"]] if nam else []) + _luu_y(c, dv)}

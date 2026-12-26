# -*- coding: utf-8 -*-
"""CT-DB — Báo cáo chiêm tinh: chủ đề đời sống theo nhà + 12 tháng tới + năm hạn + Điểm Phúc (tầng RULES).

Chỉ ĐỌC số của `calc.chiem_tinh_du_bao` (một bộ tính) và ghép lời từ KB `chiem_tinh_du_bao_kb.json` (+ tên hành tinh,
cung, nhà, góc chiếu từ các KB chiêm tinh đã có). Không điểm số. Nhịp tháng theo CY-1: "Mở rộng" / "Sắp xếp lại"
("nên chú ý") / "Hai mặt" / "Bình thường" — không phán sự kiện, không hứa tiền; mảng tiền bạc kèm câu ranh giới.
Luật nhịp tháng CT-NT (công khai, tất định) cho mỗi mảng — thay luật CT-DB "Mộc / Thổ tinh đang ở nhà của mảng" (hành
tinh chậm nằm một nhà 1–2,5 năm nên 12 ô ra cùng một lời). Mộc / Thổ tinh ĐANG Ở nhà của mảng nay là NỀN (`nen`), không
vào nhịp tháng. Tín hiệu của từng tháng:
  - "mở": Kim tinh đi qua nhà của mảng (≥ 10 ngày, không đi lùi); Mộc tinh bước VÀO nhà của mảng trong tháng; Mộc tinh
    chạm một điểm của mảng bằng góc êm / trùng tụ;
  - "siết": Hoả tinh đi qua nhà của mảng; Thuỷ / Kim / Hoả tinh đi lùi ≥ 7 ngày trong nhà của mảng; Thổ tinh bước VÀO
    nhà của mảng; Thổ tinh / ba hành tinh ngoài chạm điểm của mảng bằng góc căng (hoặc Thổ tinh trùng tụ);
  - "trọng tâm" (không nghiêng bên nào): Mặt Trời, Thuỷ tinh đi qua nhà của mảng; trăng mới, trăng tròn rơi vào nhà
    của mảng; năm hạn chia tháng trỏ vào nhà của mảng; mốc chạm khác;
  - có mở và siết → "hai mặt"; chỉ mở → "mở rộng"; chỉ siết → "sắp xếp lại"; chỉ trọng tâm → "trọng tâm"; không có →
    "bình thường". Mỗi tín hiệu mang đủ Điểm tốt · Cần lưu ý · Việc nên làm (KB `chiem_tinh_nhip_thang_kb.json`).
Điểm của mảng = hành tinh chủ đề + chủ tinh các nhà của mảng (khi có giờ) + Thiên Đỉnh (công việc).
"""
from __future__ import annotations

import datetime as dt

from app import config, ngon_ngu
from app.calc import chiem_tinh_du_bao as cdb, chiem_tinh_natal as ctn
from app.kb import nap

THU_TU_CHU_DE = ("tien_bac", "cong_viec", "tinh_cam", "gia_dinh", "hoc_xa", "suc_khoe")
# Hành tinh nhanh đi qua nhà của mảng → (mã tín hiệu, loại). Kim tinh là "mở", Hoả tinh là "nên chú ý"; Mặt Trời và
# Thuỷ tinh chỉ đánh dấu mảng đang được soi tới ("trọng tâm"), không nghiêng thuận hay khó.
_TIN_HIEU_NHANH = {"mat_troi": ("mat_troi_qua", "tieu_diem"), "thuy_tinh": ("thuy_qua", "tieu_diem"),
                   "kim_tinh": ("kim_qua", "mo"), "hoa_tinh": ("hoa_qua", "siet")}
NGAY_QUA_NHA_TOI_THIEU = 10      # hành tinh phải ở trong nhà ít nhất 10 ngày của tháng mới tính là "đi qua"
NGAY_NGHICH_TOI_THIEU = 7        # đi lùi ít nhất 7 ngày trong nhà mới tính là "đi lùi"


def _kb() -> dict:
    return nap.doc("chiem_tinh_du_bao_kb.json")


def _kb_nt() -> dict:
    return nap.doc("chiem_tinh_nhip_thang_kb.json")


def _ten_diem(ma: str, kb_ht: dict) -> str:
    if ma in kb_ht["hanh_tinh"]:
        return kb_ht["hanh_tinh"][ma]["ten"]
    return kb_ht["loi"]["ten_asc"] if ma == "asc" else kb_ht["loi"]["ten_mc"]


def _ky(ma: str, kb_ht: dict) -> str:
    if ma in kb_ht["hanh_tinh"]:
        return kb_ht["hanh_tinh"][ma]["ky_hieu"]
    return "AC" if ma == "asc" else "MC"


def _diem_chu_de(ma_cd: str, natal: dict, cdm: dict) -> list[str]:
    cd = cdm[ma_cd]
    ds = [d for d in cd["diem"] if d not in ("mc", "asc", "mat_trang") or natal.get("truc")]
    if natal.get("nha"):
        for so in cd["nha"]:
            chu = cdb.chu_tinh_nha(natal, so)
            if chu and chu not in ds:
                ds.append(chu)
    return ds


def _ngay(iso: str) -> str:
    d = dt.date.fromisoformat(iso)
    return f"{d.day}/{d.month}/{d.year}" if ngon_ngu.la_viet() else d.strftime("%b %-d, %Y")


def _so(x: float) -> str:
    return str(x).replace(".", ",") if ngon_ngu.la_viet() else str(x)


def _ngay_ngan(iso: str) -> str:
    d = dt.date.fromisoformat(iso)
    return f"{d.day}/{d.month}" if ngon_ngu.la_viet() else d.strftime("%b %-d")


def _thang_nhan(ym: str) -> str:
    d = dt.date.fromisoformat(ym + "-01")
    return f"{d.month}/{d.year}" if ngon_ngu.la_viet() else d.strftime("%b %Y")


def _nhip(mo: bool, siet: bool, tieu_diem: bool = False) -> str:
    return "hai_mat" if mo and siet else "mo_rong" if mo else "sap_xep" if siet else "tieu_diem" if tieu_diem else "binh"


def doc_du_bao(
    *,
    ngay_sinh: dt.date,
    gio_sinh: str | None = None,
    noi_sinh: str | None = None,
    vung_vn: str = "north",
    vi_do: float | None = None,
    kinh_do: float | None = None,
    utc_lech: float | None = None,
    he_nha: str = "whole_sign",
    ngay_xem: dt.date | None = None,
) -> dict:
    hn = ngay_xem or config.hom_nay_vn()
    tuoi = hn.year - ngay_sinh.year - ((hn.month, hn.day) < (ngay_sinh.month, ngay_sinh.day))
    kb = _kb()
    kb_ht = nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")
    if tuoi < config.TUOI_NGUOI_LON:
        return {
            "mo_dun": "chiem_tinh",
            "chuyen_huong_tuoi": {"tuoi": tuoi, "thong_bao": kb_ht["loi"]["tuoi_chua_du"].format(tuoi=config.TUOI_NGUOI_LON)},
        }
    knt = _kb_nt()
    cdm = {**kb["chu_de"], **knt["chu_de_them"]}
    vai_tro = {**kb["vai_tro"], **knt["vai_tro_them"]}
    kb_nha = nap.doc("chiem_tinh_nha_kb.json")
    kb_gc = nap.doc("chiem_tinh_goc_chieu_kb.json")
    loi = kb["loi"]
    ten_cung = lambda c: kb_ht["cung_hoang_dao"][c]["ten"]  # noqa: E731
    linh_vuc = lambda n: kb_nha["nha"][str(n)]["linh_vuc"]  # noqa: E731

    natal = ctn.lap_ban_do_natal(
        ngay_sinh=ngay_sinh, gio_sinh=gio_sinh, noi_sinh=noi_sinh, vung_vn=vung_vn,
        vi_do=vi_do, kinh_do=kinh_do, utc_lech=utc_lech, he_nha=he_nha,
    )
    co_gio = bool(natal.get("nha"))
    tt = natal["thien_the"]

    # ---- 12 tháng tới (CT-NT): NỀN cả giai đoạn (Mộc tinh / Thổ tinh nằm lâu một nhà) tách khỏi NHỊP từng tháng
    # (hành tinh nhanh qua nhà, trăng mới / tròn, đi lùi, năm hạn chia tháng, Mộc / Thổ tinh đổi nhà, mốc chạm đúng).
    khuon = knt["khuon"]
    nha_ngan = knt["nha_ngan"]
    diem_moi_cd = {cd: _diem_chu_de(cd, natal, cdm) for cd in THU_TU_CHU_DE}
    them = tuple({d for ds in diem_moi_cd.values() for d in ds})
    cham_raw = cdb.cham_dinh(natal, hn, them=them)
    dau = dt.date(hn.year, hn.month, 1)
    truoc_dau = (dau - dt.timedelta(days=1)).replace(day=1)
    ht13 = cdb.hanh_trinh_thang(natal, truoc_dau, 13)
    hanh_trinh = ht13[1:]
    qua_theo = {x["thang"]: x for x in (cdb.qua_nha_thang(natal, hn) or [])}
    trang = [{**x, "nha": cdb.nha_cua(natal, x["kinh_do"])} for x in cdb.tuan_trang(hn)] if co_gio else []
    cham = []
    for c in cham_raw:
        tc = kb_gc["loai_goc"][c["loai"]]["tinh_chat"]
        y_diem = kb["diem_y"].get(c["natal"], "")
        cd_lien = [cd for cd in THU_TU_CHU_DE if c["natal"] in diem_moi_cd[cd]]
        cham.append({
            **c,
            "thang": sorted({n[:7] for n in c["ngay"]}),
            "tinh_chat": tc,
            "ten_transit": _ten_diem(c["transit"], kb_ht),
            "ky_transit": _ky(c["transit"], kb_ht),
            "ten_natal": _ten_diem(c["natal"], kb_ht),
            "ky_natal": _ky(c["natal"], kb_ht),
            "ten_loai": kb_gc["loai_goc"][c["loai"]]["ten"],
            "chu_de": cd_lien,
            "y_diem": y_diem,
            "loi": kb["cham_tinh_chat"][c["transit"]][tc],
        })

    def _loai_cham(c: dict) -> str:
        if c["transit"] == "moc_tinh" and c["tinh_chat"] in ("thuan_nhip", "hoi_tu"):
            return "mo"
        if (c["transit"] != "moc_tinh" and c["tinh_chat"] == "co_xat_truong_thanh") or (
                c["transit"] == "tho_tinh" and c["tinh_chat"] == "hoi_tu"):
            return "siet"
        return "tieu_diem"

    def _muc(ma: str, loai: str, cd: str, nhan: str, mo_dau: str) -> dict:
        k = knt["tin_hieu"][ma][cd]
        return {"ma": ma, "loai": loai, "nhan": nhan, "mo_dau": mo_dau, "tot": k["tot"], "luu_y": k["luu_y"],
                "viec": k["viec"], "y": f"{mo_dau}: {k['tot']} {k['luu_y']}"}

    def _tin_hieu(cd: str, h: dict, h_truoc: dict) -> list[dict]:
        th = h["thang"]
        nha_cd = cdm[cd]["nha"]
        ra: list[dict] = []
        for c in cham:                                     # 1. mốc chạm đúng của hành tinh chậm
            if cd in c["chu_de"] and th in c["thang"]:
                loai = _loai_cham(c)
                ngay = ", ".join(dict.fromkeys(_ngay_ngan(n) for n in c["ngay"] if n.startswith(th)))
                ten_loai = c["ten_loai"].split(" (")[0].lower()
                mo_dau = (khuon["cham"] if c["y_diem"] else khuon["cham_tron"]).format(
                    tr=c["ten_transit"], loai=ten_loai, na=c["ten_natal"], ngay=ngay, y_diem=c["y_diem"])
                ra.append({"ma": "cham", "loai": loai,
                           "nhan": loi["cham"].format(tr=c["ten_transit"], loai=ten_loai, na=c["ten_natal"]),
                           "mo_dau": mo_dau, "tot": None if loai == "siet" else c["loi"],
                           "luu_y": c["loi"] if loai == "siet" else None, "viec": None, "y": f"{mo_dau}: {c['loi']}"})
        if not co_gio:
            return ra
        for ma, ma_th, loai in (("moc_tinh", "moc_vao", "mo"), ("tho_tinh", "tho_vao", "siet")):   # 2. đổi nhà
            n = h[ma]["nha"]
            if n in nha_cd and n != h_truoc[ma]["nha"]:
                ten = _ten_diem(ma, kb_ht)
                ra.append(_muc(ma_th, loai, cd, khuon["nhan_vao"].format(ht=ten, nha=n),
                               khuon["vao"].format(ht=ten, nha=n, nha_ngan=nha_ngan[str(n)])))
        q = qua_theo.get(th, {})
        so_ngay_thang = sum(x["so_ngay"] for x in q.get("mat_troi", []))
        for ma in cdb.HANH_TINH_NHANH:                     # 3. hành tinh nhanh qua nhà / đi lùi trong nhà
            ten = _ten_diem(ma, kb_ht)
            for x in q.get(ma, []):
                n = x["nha"]
                if n not in nha_cd:
                    continue
                kw = {"ht": ten, "nha": n, "nha_ngan": nha_ngan[str(n)]}
                if x["nghich_ngay"] >= NGAY_NGHICH_TOI_THIEU:
                    ra.append(_muc(f"nghich_{ma}", "siet", cd, khuon["nhan_nghich"].format(**kw), khuon["nghich"].format(
                        **kw, tu=_ngay_ngan(x["nghich_tu"]), den=_ngay_ngan(x["nghich_den"]))))
                elif x["so_ngay"] >= NGAY_QUA_NHA_TOI_THIEU:
                    ma_th, loai = _TIN_HIEU_NHANH[ma]
                    mo_dau = (khuon["qua_mot"].format(**kw) if x["so_ngay"] == so_ngay_thang else
                              khuon["qua"].format(**kw, tu=_ngay_ngan(x["tu"]), den=_ngay_ngan(x["den"])))
                    ra.append(_muc(ma_th, loai, cd, khuon["nhan_qua"].format(**kw), mo_dau))
        for x in trang:                                    # 4. trăng mới / trăng tròn rơi vào nhà của mảng
            if x["thang"] == th and x["nha"] in nha_cd:
                kw = {"ngay": _ngay_ngan(x["ngay"]), "cung": ten_cung(x["cung"]), "nha": x["nha"],
                      "nha_ngan": nha_ngan[str(x["nha"])]}
                ra.append(_muc(x["loai"], "tieu_diem", cd, khuon["nhan_" + x["loai"]].format(**kw),
                               khuon[x["loai"]].format(**kw)))
        y_, m_ = map(int, th.split("-"))
        hthang = cdb.thang_han(natal, dt.date(y_, m_, 15))  # 5. năm hạn chia tháng (xét ngày 15)
        if hthang and hthang["nha"] in nha_cd:
            kw = {"nha": hthang["nha"], "nha_ngan": nha_ngan[str(hthang["nha"])]}
            ra.append(_muc("thang_han", "tieu_diem", cd, khuon["nhan_thang_han"].format(**kw), khuon["thang_han"].format(
                **kw, tu=_ngay_ngan(hthang["tu_ngay"]), den=_ngay_ngan(hthang["den_ngay"]))))
        return ra

    thang_ra = []
    for i, h in enumerate(hanh_trinh):
        nhip_cd = {}
        ly_do_cd: dict[str, list[str]] = {}
        tin_hieu_cd: dict[str, list[dict]] = {}
        for cd in THU_TU_CHU_DE:
            ds = _tin_hieu(cd, h, ht13[i])
            loai = {x["loai"] for x in ds}
            nhip_cd[cd] = _nhip("mo" in loai, "siet" in loai, "tieu_diem" in loai)
            ly_do_cd[cd] = [x["nhan"] for x in ds]
            tin_hieu_cd[cd] = ds
        thang_ra.append({
            "thang": h["thang"],
            "moc_tinh": {**h["moc_tinh"], "cung_ten": ten_cung(h["moc_tinh"]["cung"]),
                         "y": kb["moc_nha"][str(h["moc_tinh"]["nha"])] if h["moc_tinh"]["nha"] else None},
            "tho_tinh": {**h["tho_tinh"], "cung_ten": ten_cung(h["tho_tinh"]["cung"]),
                         "y": kb["tho_nha"][str(h["tho_tinh"]["nha"])] if h["tho_tinh"]["nha"] else None},
            "nhip": nhip_cd,
            "ly_do": ly_do_cd,
            "tin_hieu": tin_hieu_cd,
        })

    def _nen(cd: str) -> list[dict]:
        """Mộc tinh / Thổ tinh nằm trong một nhà của mảng: gộp các tháng liền nhau thành MỘT dải nền."""
        ra: list[dict] = []
        if not co_gio:
            return ra
        for ma, loai, bang in (("moc_tinh", "mo", kb["moc_nha"]), ("tho_tinh", "siet", kb["tho_nha"])):
            dai: dict | None = None
            for h in hanh_trinh:
                n = h[ma]["nha"]
                if n in cdm[cd]["nha"] and dai and dai["nha"] == n:
                    dai["den_thang"], dai["so_thang"] = h["thang"], dai["so_thang"] + 1
                elif n in cdm[cd]["nha"]:
                    dai = {"hanh_tinh": ma, "ten": _ten_diem(ma, kb_ht), "ky_hieu": _ky(ma, kb_ht), "nha": n, "loai": loai,
                           "tu_thang": h["thang"], "den_thang": h["thang"], "so_thang": 1, "y": bang[str(n)]}
                    ra.append(dai)
                else:
                    dai = None
        for d in ra:
            d["ca_giai_doan"] = d["so_thang"] == len(hanh_trinh)
            d["tieu_de"] = khuon["nen_tieu_de"].format(ht=d["ten"], nha=d["nha"], nha_ngan=nha_ngan[str(d["nha"])])
            d["khoang"] = khuon["nen_ca"] if d["ca_giai_doan"] else khuon["nen_khoang"].format(
                tu=_thang_nhan(d["tu_thang"]), den=_thang_nhan(d["den_thang"]))
        return ra

    # ---- Chủ đề đời sống
    chu_de = []
    for cd in THU_TU_CHU_DE:
        k = cdm[cd]
        goc = []
        trong = []
        if co_gio:
            for so in k["nha"]:
                c_nha = natal["nha"][so - 1]["cung"]
                chu = cdb.CHU_TINH_CUNG[c_nha]
                p = tt[chu]
                goc.append({
                    "nha": so,
                    "ten_nha": kb_nha["nha"][str(so)]["ten"],
                    "cung": c_nha,
                    "cung_ten": ten_cung(c_nha),
                    "chu_tinh": chu,
                    "chu_tinh_ten": _ten_diem(chu, kb_ht),
                    "chu_tinh_ky": _ky(chu, kb_ht),
                    "chu_tinh_cung_ten": ten_cung(p["cung"]),
                    "chu_tinh_nha": p["nha"],
                    "loi": (loi["chu_nha_tai_cho"] if p["nha"] == so else loi["chu_nha"]).format(
                        so=so, cung=ten_cung(c_nha), ht=_ten_diem(chu, kb_ht), cung_ht=ten_cung(p["cung"]),
                        nha_ht=p["nha"], linh_vuc_goc=linh_vuc(so), linh_vuc_ht=linh_vuc(p["nha"])),
                })
                o_nha = [m for m in cdb.HANH_TINH_10 if tt[m]["nha"] == so]
                trong.append({
                    "nha": so,
                    "hanh_tinh": [{"ma": m, "ten": _ten_diem(m, kb_ht), "ky_hieu": _ky(m, kb_ht)} for m in o_nha],
                    "loi": (loi["trong_nha"].format(so=so, ds=", ".join(_ten_diem(m, kb_ht) for m in o_nha))
                            if o_nha else loi["trong_nha_trong"].format(so=so)),
                })
        sao = []
        for ma in k["hanh_tinh"]:
            p = tt[ma]
            sao.append({
                "ma": ma, "ten": _ten_diem(ma, kb_ht), "ky_hieu": _ky(ma, kb_ht),
                "cung_ten": ten_cung(p["cung"]), "nha": p["nha"],
                "loi": loi["sao"].format(
                    vai_tro=vai_tro[cd][ma], ht=_ten_diem(ma, kb_ht), cung=ten_cung(p["cung"]),
                    nha=loi["sao_nha"].format(nha=p["nha"]) if p["nha"] else ""),
            })
        thang_mo = [t["thang"] for t in thang_ra if t["nhip"][cd] in ("mo_rong", "hai_mat")]
        thang_siet = [t["thang"] for t in thang_ra if t["nhip"][cd] in ("sap_xep", "hai_mat")]
        chu_de.append({
            "ma": cd,
            "ten": k["ten"],
            "mo_ta": k["mo_ta"],
            "nha": k["nha"],
            "goc": goc,
            "trong_nha": trong,
            "sao": sao,
            "thang_mo_rong": thang_mo,
            "thang_sap_xep": thang_siet,
            "thang_tieu_diem": [t["thang"] for t in thang_ra if t["nhip"][cd] == "tieu_diem"],
            "nen": _nen(cd),
            "viec": k["viec"],
            "ranh_gioi": k["ranh_gioi"],
            "can_gio": None if co_gio else loi["can_gio"],
        })

    # ---- Tổng quan bản đồ gốc: bán cầu + cân bằng góc chiếu
    pb = cdb.phan_bo_nha(natal)
    tq_kb = kb["tong_quan"]
    ban_cau = None
    if pb:
        nhan = [x for x, ok in (("tren", pb["tren"] >= 7), ("duoi", pb["duoi"] >= 7),
                                ("dong", pb["dong"] >= 7), ("tay", pb["tay"] >= 7)) if ok]
        ban_cau = {
            **{k_: pb[k_] for k_ in ("tren", "duoi", "dong", "tay")},
            "theo_nha": [
                {"so": x["so"], "ten_nha": kb_nha["nha"][str(x["so"])]["ten"],
                 "hanh_tinh": [{"ma": m, "ky_hieu": _ky(m, kb_ht), "ten": _ten_diem(m, kb_ht)} for m in x["hanh_tinh"]]}
                for x in pb["theo_nha"]
            ],
            "loi": [tq_kb[x] for x in nhan] or [tq_kb["can_bang"]],
        }
    dem = {"thuan_nhip": 0, "co_xat_truong_thanh": 0, "hoi_tu": 0}
    for g in natal["goc_chieu"]:
        if g["diem_1"] in cdb.HANH_TINH_10 and g["diem_2"] in cdb.HANH_TINH_10:
            dem[kb_gc["loai_goc"][g["loai"]]["tinh_chat"]] += 1
    tong = sum(dem.values()) or 1
    if dem["thuan_nhip"] / tong >= 0.5:
        loi_goc = tq_kb["goc_hai_hoa"]
    elif dem["co_xat_truong_thanh"] / tong >= 0.5:
        loi_goc = tq_kb["goc_thu_thach"]
    elif dem["hoi_tu"] / tong >= 0.4:
        loi_goc = tq_kb["goc_hoi_tu"]
    else:
        loi_goc = tq_kb["goc_can_bang"]

    # ---- Năm hạn + Điểm Phúc
    nh_kb = kb["nam_han"]
    nh = cdb.nam_han(natal, hn)
    nam_han = {"gioi_thieu": nh_kb["gioi_thieu"], "can_gio": nh_kb["can_gio"]} if not nh else {
        **nh,
        "gioi_thieu": nh_kb["gioi_thieu"],
        "cung_ten": ten_cung(nh["cung"]),
        "chu_tinh_ten": _ten_diem(nh["chu_tinh"], kb_ht),
        "chu_tinh_ky": _ky(nh["chu_tinh"], kb_ht),
        "chu_tinh_cung_ten": ten_cung(nh["chu_tinh_cung"]),
        "ten_nha": kb_nha["nha"][str(nh["nha"])]["ten"],
        "loi": nh_kb["loi"].format(
            tu=_ngay(nh["tu_ngay"]), den=_ngay(nh["den_ngay"]), tuoi=nh["tuoi"], nha=nh["nha"], cung=ten_cung(nh["cung"]),
            linh_vuc=linh_vuc(nh["nha"]), ht=_ten_diem(nh["chu_tinh"], kb_ht), cung_ht=ten_cung(nh["chu_tinh_cung"]),
            nha_ht=nh_kb["nha_ht"].format(n=nh["chu_tinh_nha"]) if nh["chu_tinh_nha"] else ""),
        "chu_nam": nh_kb["chu_nam"][nh["chu_tinh"]],
        "tiep": nh_kb["tiep"].format(n=nh["nha_tiep"], linh_vuc=linh_vuc(nh["nha_tiep"])),
    }
    dp_kb = kb["diem_phuc"]
    dp = cdb.diem_phuc(natal)
    diem_phuc = {"gioi_thieu": dp_kb["gioi_thieu"], "can_gio": dp_kb["can_gio"]} if not dp else {
        **dp,
        "gioi_thieu": dp_kb["gioi_thieu"],
        "cung_ten": ten_cung(dp["cung"]),
        "chu_tinh_ten": _ten_diem(dp["chu_tinh"], kb_ht),
        "loi": dp_kb["loi"].format(
            cung=ten_cung(dp["cung"]), do=_so(dp["do_cung"]), nha=dp_kb["nha"].format(n=dp["nha"]) if dp["nha"] else "",
            linh_vuc=linh_vuc(dp["nha"]) if dp["nha"] else "", ht=_ten_diem(dp["chu_tinh"], kb_ht)),
        "cach_tinh": dp_kb["ngay"] if dp["ban_ngay"] else dp_kb["dem"],
        "ranh_gioi": dp_kb["ranh_gioi"],
    }

    return {
        "mo_dun": "chiem_tinh",
        "ngay_xem": hn.isoformat(),
        "co_gio_sinh": co_gio,
        "nhip": knt["nhip"],
        "nhan": {k_: khuon[k_] for k_ in ("nhan_tot", "nhan_luu_y", "nhan_viec", "nen_giai_thich")},
        "tong_quan": {
            "ban_cau": ban_cau,
            "goc_chieu": {**dem, "loi": loi_goc},
        },
        "chu_de": chu_de,
        "nam_toi": {"thang": thang_ra, "cham": cham},
        "nam_han": nam_han,
        "diem_phuc": diem_phuc,
    }

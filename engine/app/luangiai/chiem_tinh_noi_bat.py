# -*- coding: utf-8 -*-
"""CT-NB — tầng RULES "Điều nổi bật nhất của bản đồ sao".

Đọc kết quả CALC `calc/chiem_tinh_noi_bat.tong_hop` (một bộ tính) và ghép lời từ KB `chiem_tinh_noi_bat_kb.json`
(+ bản phủ `en/`). Thứ tự cố định, tối đa 6 mục: chủ tinh bản đồ → cụm sao → nguyên tố → phẩm chất → góc chiếu sát
→ hành tinh mạnh. Không điểm số, không đoán việc sẽ xảy ra; thuật ngữ chỉ ở `can_cu` ("Vì sao nói vậy").
"""
from __future__ import annotations

from app import ngon_ngu
from app.calc import chiem_tinh_noi_bat as cnb  # noqa: F401  (chiem_tinh dùng lại)
from app.kb import dinh_dang, nap
from app.kb.loi import cau
from app.luangiai import chiem_tinh_cap_goc

TOI_DA = 6


def _kb() -> dict:
    return nap.doc("chiem_tinh_noi_bat_kb.json")


def _so(x: float) -> str:
    s = f"{x:.2f}" if x < 0.1 else f"{x:.1f}"
    return s.replace(".", ",") if ngon_ngu.la_viet() else s


def _ten_ht(ma: str, kb_ht: dict) -> str:
    if ma in ("asc", "mc"):
        return kb_ht["loi"]["ten_" + ma]
    return kb_ht["hanh_tinh"][ma]["ten"]


def _vai(ma: str, kb_ht: dict, kb: dict) -> str:
    return kb["vai_truc"][ma] if ma in ("asc", "mc") else kb_ht["hanh_tinh"][ma]["vai_tro"]


PHAI = "chiem_tinh_tay"


def _muc(loai: str, tieu_de: str, loi: str, viec: str, can_cu: str, hanh_tinh: list[str], *ma: str,
         sang: str | None = None, y: str | None = None) -> dict:
    """`ma_mau` (đợt 4, kiểm chứng "Đúng với mình"): `ds.chiem_tinh.noi_bat.<loại>.<…>` — chỉ mã đã tính (hành tinh,
    nguyên tố, nhóm góc), không ngày sinh; đi qua regex `doi_song` của 0017, không cần migration."""
    # Hai vế (quy tắc chủ dự án: lời không chung chung, luôn rõ điểm tốt và điều nên để ý): `loi` là ý chính, vế còn
    # lại ở `diem_sang` / `nen_de_y` (viết riêng trong KB).
    return {"loai": loai, "tieu_de": tieu_de, "loi": loi, "viec": viec, "can_cu": can_cu, "hanh_tinh": hanh_tinh,
            "diem_sang": sang, "nen_de_y": y,
            "ma_mau": ".".join(("ds", "chiem_tinh", "noi_bat", loai, *ma)), "phai": PHAI}


def doc(natal: dict, kb_ht: dict, kb_nha: dict, kb_gc: dict) -> dict:
    kb = _kb()
    th = cnb.tong_hop(natal)
    cung = kb_ht["cung_hoang_dao"]
    pg_kb = kb_ht.get("pham_gia_ptolemy", {}).get("muc", {})
    ds: list[dict] = []

    ct = th["chu_tinh"]
    if ct:
        k = kb["chu_tinh"]
        ht = _ten_ht(ct["ma"], kb_ht)
        o = k["theo_ht"][ct["ma"]]
        f = {"ht": ht, "cung_moc": cung[ct["cung_moc"]]["ten"], "cung": cung[ct["cung"]]["ten"], "y": o["y"]}
        if ct["nha"]:
            loi = k["loi"].format(**f, nha=ct["nha"], linh_vuc=kb_nha["nha"][str(ct["nha"])]["linh_vuc"])
        else:
            loi = k["loi_khong_nha"].format(**f)
        pg = f" — {pg_kb[ct['pham_gia']]['ten']}" if ct["pham_gia"] in pg_kb else ""
        ds.append(_muc("chu_tinh", k["tieu_de"].format(ht=ht), loi, o["viec"],
                       k["can_cu"].format(**f, pg=pg), [ct["ma"]], ct["ma"], y=o.get("nen_de_y")))

    if th["cum_sao"]:
        cs = th["cum_sao"][0]
        k = kb["cum_sao"]
        ten_c = cung[cs["cung"]]["ten"]
        o = k["theo_nguyen_to"][cung[cs["cung"]]["nguyen_to"]]
        # Chủ tinh đã nói lĩnh vực của nhà này thì không nhắc lại.
        if not cs["nha"]:
            o_nha = ""
        elif ct and ct["nha"] == cs["nha"]:
            o_nha = k["o_nha_ngan"].format(nha=cs["nha"])
        else:
            o_nha = k["o_nha"].format(nha=cs["nha"], linh_vuc=kb_nha["nha"][str(cs["nha"])]["linh_vuc"])
        ten_ds = dinh_dang.ke(_ten_ht(m, kb_ht) for m in cs["hanh_tinh"])
        so = len(cs["hanh_tinh"])
        ds.append(_muc("cum_sao", k["tieu_de"].format(cung=ten_c),
                       k["loi"].format(so=so, ds=ten_ds, cung=ten_c, o_nha=o_nha, y=o["y"]), o["viec"],
                       k["can_cu"].format(so=so, cung=ten_c), list(cs["hanh_tinh"]), cung[cs["cung"]]["nguyen_to"],
                       y=o.get("nen_de_y")))

    for khoa, dem in (("nguyen_to", natal["phan_bo_nguyen_to"]),):
        tt = th[khoa]
        if not tt["troi"] and not tt["thieu"]:
            continue
        k = kb[khoa]
        cc = k["can_cu"].format(**dem)
        if khoa == "nguyen_to" and tt["troi"] and tt["thieu"]:
            a, b = tt["troi"][0], tt["thieu"][0]
            ds.append(_muc(khoa, k["tieu_de_ca_hai"].format(troi=k["ten"][a], thieu=k["ten"][b]),
                           f"{k['troi'][a]['y']} {k['thieu'][b]['y']}", k["thieu"][b]["viec"], cc, [], a, b,
                           sang=k["thieu"][b].get("diem_sang"), y=k["troi"][a].get("nen_de_y")))
        elif tt["troi"]:
            a = tt["troi"][0]
            ds.append(_muc(khoa, k["tieu_de_troi"].format(ten=k["ten"][a]), k["troi"][a]["y"],
                           k["troi"][a]["viec"], cc, [], a, "-", y=k["troi"][a].get("nen_de_y")))
        else:
            b = tt["thieu"][0]
            ds.append(_muc(khoa, k["tieu_de_thieu"].format(ten=k["ten"][b]), k["thieu"][b]["y"],
                           k["thieu"][b]["viec"], cc, [], "-", b, sang=k["thieu"][b].get("diem_sang")))

    k = kb["goc_sat"]
    da_goc: set[str] = set()
    for g in th["goc_sat"]:
        if {g["diem_1"], g["diem_2"]} & da_goc:      # góc thứ hai cùng một điểm với góc đầu: nói lặp, bỏ
            continue
        da_goc |= {g["diem_1"], g["diem_2"]}
        a, b = _ten_ht(g["diem_1"], kb_ht), _ten_ht(g["diem_2"], kb_ht)
        lg = kb_gc["loai_goc"][g["loai"]]
        rieng = chiem_tinh_cap_goc.loi_cap(g["diem_1"], g["diem_2"], g["loai"])   # đợt 2: lời của đúng cặp
        f = {"a": a, "b": b, "loai": lg["ten"], "orb": _so(g["sai_so"])}
        ds.append(_muc("goc_sat", k["tieu_de"].format(a=a, b=b),
                       k["loi"].format(**f, vai_a=_vai(g["diem_1"], kb_ht, kb), vai_b=_vai(g["diem_2"], kb_ht, kb),
                                       cach_doc=rieng["y"] if rieng else lg["cach_doc"]),
                       rieng["viec"] if rieng else k["viec"][lg["tinh_chat"]], k["can_cu"].format(**f),
                       [g["diem_1"], g["diem_2"]], g["diem_1"], g["diem_2"], g["loai"],
                       sang=(lg.get("diem_sang") if not rieng else
                             None if rieng["diem_sang"] == rieng["y"] else rieng["diem_sang"]),
                       y=(lg.get("nen_de_y") if not rieng else
                          None if rieng["nen_de_y"] == rieng["y"] else rieng["nen_de_y"])))

    k = kb["hanh_tinh_manh"]
    da_co = {m for x in ds for m in x["hanh_tinh"]}
    for hm in th["hanh_tinh_manh"]:
        if hm["ma"] in da_co:
            continue
        ht = _ten_ht(hm["ma"], kb_ht)
        pg = pg_kb[hm["pham_gia"]]["ten"]
        f = {"ht": ht, "cung": cung[hm["cung"]]["ten"], "pg": pg}
        o_nha = k["o_nha"].format(nha=hm["nha"]) if hm["nha"] else ""
        nha = f", nhà {hm['nha']}" if hm["nha"] and ngon_ngu.la_viet() else (cau(", house {n}").format(n=hm["nha"]) if hm["nha"] else "")
        ds.append(_muc("hanh_tinh_manh", k["tieu_de"].format(ht=ht),
                       k["loi"].format(**f, o_nha=o_nha, vai=kb_ht["hanh_tinh"][hm["ma"]]["vai_tro"]),
                       k["viec"], k["can_cu"].format(**f, nha=nha), [hm["ma"]], hm["ma"], y=k.get("nen_de_y")))
        break

    pc = th["pham_chat"]
    if pc["troi"] or pc["thieu"]:
        k = kb["pham_chat"]
        cc = k["can_cu"].format(**natal["phan_bo_pham_chat"])
        if pc["troi"]:
            a = pc["troi"][0]
            ds.append(_muc("pham_chat", k["tieu_de_troi"].format(ten=k["ten"][a]), k["troi"][a]["y"],
                           k["troi"][a]["viec"], cc, [], a, "-", y=k["troi"][a].get("nen_de_y")))
        else:
            b = pc["thieu"][0]
            ds.append(_muc("pham_chat", k["tieu_de_thieu"].format(ten=k["ten"][b]), k["thieu"][b]["y"],
                           k["thieu"][b]["viec"], cc, [], "-", b, sang=k["thieu"][b].get("diem_sang")))

    return {"tieu_de": kb["tieu_de_khoi"], "dan": kb["dan_khoi"], "muc": ds[:TOI_DA]}

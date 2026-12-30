# -*- coding: utf-8 -*-
"""Tầng RULES — đọc một bàn Kỳ Môn theo giờ thành lời dùng được: giờ này hướng nào thuận, hợp việc gì, nên chậm ở đâu.

Tất định, không LLM, không điểm số. Chỉ ĐỌC bàn của `calc.ky_mon` + cách cục của `calc.ky_mon_cach` rồi tra KB.

Luật mức của một hướng (công khai, `ky_mon_1`):
  cửa Khai / Hưu / Sinh, hướng không vướng cách nào      → thuan   (có thêm «kỳ» hoặc thế tốt → nổi bật)
  cửa Khai / Hưu / Sinh mà hướng vướng                    → binh
  cửa Đỗ / Cảnh, không vướng                              → binh    (vướng → cham)
  cửa Thương / Kinh / Tử                                  → cham
  giờ có thế «bàn đứng yên», «bàn lật ngược», «giờ can khắc ngày» → cả giờ tối đa "binh" (sách: dù có kỳ, có cửa tốt
  cũng chưa nên làm việc lớn).
Sao và thần chỉ là lời tả thêm — không đổi mức (sách xét cửa trước, rồi kỳ; «得門不得奇亦可用»)."""
from __future__ import annotations

import datetime as dt

from app.calc import ky_mon as km
from app.calc import ky_mon_cach as kc
from app.kb import chuyen_nghia as cn
from app.kb import dinh_dang
from app.kb import ky_mon_kb as kb
from app.kb import ten as tn
from app.kb.loi import L

LUAT = "ky_mon_1"
THU_TU_HUONG = (1, 8, 3, 4, 9, 2, 7, 6)          # Bắc → Đông Bắc → … theo chiều kim đồng hồ
GIO_CHAM = ("ngu_bat_ngo", "phuc_ngam", "phan_ngam")
# Cửa đứng yên / lật ngược: cả giờ đều có, sách chỉ gọi tên (không bảo tránh) → nhắc ở "lưu ý giờ", KHÔNG hạ mức giờ.
GIO_NHAC = ("cua_phuc_ngam", "cua_phan_ngam")
# KM-KV: việc sách có câu riêng về Không Vong (cầu tiền «空亡終不得», mời người «所請方不落空亡») — hướng trống xếp sau.
VIEC_TRONG = ("ky_ket", "thu_no", "gap_go", "hoa_giai")
HIEM = ("thien_don", "dia_don", "nhan_don")
_XEP = {"thuan": 0, "binh": 1, "cham": 2}


def _h(p: str) -> str:
    """Tên HIỂN THỊ của một hướng (mã vẫn là tên Việt — web dùng làm khoá)."""
    return tn.ten("huong", p)


def _g(chi: str) -> str:
    return tn.ten("chi", chi)


def _ds_h(ds) -> str:
    return dinh_dang.ke([_h(p) for p in ds])


def _ds_can(ds) -> str:
    return dinh_dang.ke([tn.ten("can", c) for c in ds])


def khung_gio(chi: int) -> str:
    """Khung giờ đồng hồ của một canh (0 = Tý)."""
    dau = (chi * 2 - 1) % 24
    return f"{dau:02d}:00–{(dau + 2) % 24:02d}:00"


def _muc_huong(loai_cua: str, vuong: bool) -> str:
    if loai_cua == "cat":
        return "binh" if vuong else "thuan"
    if loai_cua == "binh":
        return "cham" if vuong else "binh"
    return "cham"


def _cach_ra(c: dict) -> dict:
    m = kb.phan("cach")[c["ma"]]
    return {"ma": c["ma"], "ten": m["ten"], "loai": c["loai"], "dieu_kien": m["dieu_kien"], "loi": m["loi"], "nen": m["nen"],
            **({"ky": c["ky"]} if c.get("ky") else {}), "sach": kb.loi_sach(m.get("sach")), "han": m.get("han")}


def _vuong(cach: list[dict], cach_gio: list[dict]) -> tuple[str, str] | None:
    """Vì sao một hướng bị hạ mức: ("vuong", tên) = thế vướng của chính hướng ấy; ("gio", tên) = thế của cả giờ; None = không vướng."""
    for pham_vi, ds in (("vuong", [c for c in cach if c["loai"] == "hung"]), ("gio", [c for c in cach_gio if c["ma"] in GIO_CHAM])):
        if ds:
            return pham_vi, kb.phan("cach")[ds[0]["ma"]]["ten"]
    return None


def _ha_loi_khen(vuong: tuple[str, str] | None, cua: str) -> dict:
    """Lời của một thế tốt nằm ở hướng KHÔNG thuận: nói đúng nguyên nhân, không giữ câu khen / việc nên làm của thế."""
    if vuong:
        return {"loi": kb.mau(f"the_tot_{vuong[0]}").format(vuong=vuong[1]), "nen": kb.mau("the_tot_nen")}
    return {"loi": kb.mau("the_tot_cua").format(cua=cua), "nen": kb.mau("the_tot_nen_cua")}


PHUONG = tuple(km.QUE[k][1] for k in THU_TU_HUONG)


def _kiem_huong_hop(huong_hop: list[str] | None) -> set[str]:
    hop = set(huong_hop or [])
    if hop - set(PHUONG):
        raise ValueError("Hướng hợp chỉ nhận tên tám hướng.")
    return hop


def doc_gio(ban: dict, viec: str | None = None, huong_hop: list[str] | None = None) -> dict:
    """Bài đọc của MỘT giờ. `ban` = kết quả `ky_mon.lap_ban` (hoặc `ban_gio` kèm `can_chi`).

    `huong_hop` (KM-3): các hướng hợp mệnh của người xem theo Bát trạch (web lấy từ trang Phong thuỷ, chỉ TÊN hướng —
    không năm sinh). Chỉ đánh dấu + nói hướng nào vừa hợp mệnh vừa thuận giờ này; không đổi mức nào."""
    hop = _kiem_huong_hop(huong_hop)
    can_ngay = (ban.get("can_chi") or {}).get("ngay", "").split(" ")[0] or None
    cach = kc.nhan_dien(ban, can_ngay=can_ngay)
    cach_gio = [c for c in cach if c["pham_vi"] == "gio"]
    tran = any(c["ma"] in GIO_CHAM for c in cach_gio)
    chi_gio = ban["gio"] % 12
    ten_gio, khung = km.CHI[chi_gio], khung_gio(chi_gio)
    cua_so, sao_so, than_kb, muc_kb = kb.cua_theo_so(), kb.sao_theo_so(), kb.phan("than"), kb.phan("muc")

    trong = kc.cung_khong(ban["tuan_khong"])
    huong = []
    for k in THU_TU_HUONG:
        o = ban["cung"][k]
        ma_cua, cua = cua_so[o["cua_so"]]
        ma_sao, sao = sao_so[o["sao_so"]]
        than = than_kb[o["than_ma"]]
        tai = [c for c in cach if c.get("cung") == k]
        cat, hung = [c for c in tai if c["loai"] == "cat"], [c for c in tai if c["loai"] == "hung"]
        muc = _muc_huong(cua["loai"], bool(hung))
        if tran and muc == "thuan":
            muc = "binh"
        noi_bat = muc == "thuan" and bool(cat)
        vuong = _vuong(tai, cach_gio)
        # cửa không phải cửa tốt thì chính cửa giữ hướng ở mức thấp — chỉ nói tới thế của cả giờ khi cửa tốt
        vi = vuong if vuong and (vuong[0] == "vuong" or cua["loai"] == "cat") else None
        ha = {} if muc == "thuan" else _ha_loi_khen(vi, cua["ten"])
        # Ngôn ngữ chữ Hán: tên hiển thị đã là chữ Hán của sách → câu gọn, không in lại trong ngoặc.
        trung_han = cua["ten"] == cua["han"] and sao["ten"] == sao["han"]
        can_cu = [L("ky_mon.can_cu_cua_gon", "Cửa {cua} (hành {hanh}) · sao {sao} · thần {than}",
                    cua=cua["ten"], hanh=tn.ten("hanh", cua["hanh"]), sao=sao["ten"], than=than["ten"]) if trung_han else
                  L("ky_mon.can_cu_cua", "Cửa {cua} ({cua_han}, hành {hanh}) · sao {sao} ({sao_han}) · thần {than} ({than_han})",
                    cua=cua["ten"], cua_han=cua["han"], hanh=tn.ten("hanh", cua["hanh"]), sao=sao["ten"], sao_han=sao["han"],
                    than=than["ten"], than_han=than["han"]),
                  L("ky_mon.can_cu_can", "Can trên {tren}{kem}, can dưới {duoi}", tren=tn.ten("can", o["thien_ban"]),
                    kem=L("ky_mon.can_cu_kem", " (kèm {can})", can=tn.ten("can", o["thien_ban_ky"])) if o.get("thien_ban_ky") else "",
                    duoi=tn.ten("can", o["dia_ban"]))]
        if than.get("ten_khac") and ban.get("am_duong") == "am":     # tên khác chỉ dùng khi âm độn
            can_cu.append(L("ky_mon.can_cu_ten_khac", "Có sách gọi thần này là {ten} khi âm độn.", ten=than["ten_khac"]))
        muc_huong = {
            "cung": k, "que": o["que"], "phuong": o["phuong"], "muc": muc, "muc_nhan": muc_kb[muc], "noi_bat": noi_bat,
            "cua": {"ma": ma_cua, "ten": cua["ten"], "tom": cua["tom"], "loai": cua["loai"], "loi": cua["loi"], "nen": cua["nen"],
                    "tranh": cua["tranh"], "sach": kb.loi_sach(cua.get("sach"))},
            "sao": {"ma": ma_sao, "ten": sao["ten"], "tom": sao["tom"], "loi": sao["loi"], "bac": kb.phan("bac_sao")[sao["bac"]],
                    "kem_cam": bool(o.get("kem_cam")), "sach": kb.loi_sach(sao.get("sach"))},
            "than": {"ma": o["than_ma"], "ten": than["ten"], "tom": than["tom"], "loi": than["loi"], "sach": kb.loi_sach(than.get("sach"))},
            "ky": [x for x in (o["thien_ban"], o.get("thien_ban_ky")) if x in kc.KY],
            "cach": [_cach_ra(c) | ha for c in cat] + [_cach_ra(c) for c in hung],
            "hop_viec": [] if muc == "cham" else [ma for ma, v in kb.phan("viec").items() if ma_cua in v["cua"]
                                                      and not (k in trong and ma in VIEC_TRONG)],
            "tom": kb.mau("huong_thuan").format(phuong=_h(o["phuong"]), cua=cua["ten"], tom=cua["tom"].lower()),
            "can_cu": can_cu,
        }
        if k in trong:                                    # KM-KV: chỉ đánh dấu — mức của hướng không đổi
            muc_huong["khong_vong"] = True
        from app.ngon_ngu import la_viet  # noqa: PLC0415
        if la_viet():
            from app.kb import tuong_hoc_dot4_kb  # noqa: PLC0415
            cd = tuong_hoc_dot4_kb.tra_cuu_don_cung(
                o["thien_ban"], o["dia_ban"], cua["ten"].replace(" Môn", ""), than["ten"], k
            )
            # Vân / Phong Độn đã nằm trong danh sách cách của hướng (calc/ky_mon_cach, cùng điều kiện) → không hiện hai lần.
            da_co = {c["ma"] for c in muc_huong["cach"]}
            cd = [x for x in cd if x["ma"] not in da_co]
            if vuong:         # cửa đã nằm trong điều kiện của từng độn → chỉ hạ lời khi hướng hoặc cả giờ đang vướng
                thay = " ".join(_ha_loi_khen(vuong, cua["ten"]).values())
                cd = [{**x, "nghia_doi_thuong": thay, "mat_tich_cuc": thay} for x in cd]    # web cũ còn in mat_tich_cuc
            if cd:
                muc_huong["cuu_don"] = cd
        huong.append(muc_huong)

    thuan = sorted((h for h in huong if h["muc"] == "thuan"), key=lambda h: not h["noi_bat"])
    hiem = [{"ma": c["ma"], "ten": kb.phan("cach")[c["ma"]]["ten"], "phuong": km.QUE[c["cung"]][1],
             "loi": kb.mau("hiem").format(cach=kb.phan("cach")[c["ma"]]["ten"], phuong=_h(km.QUE[c["cung"]][1]))}
            for c in cach if c["ma"] in HIEM]
    if thuan:
        tom = kb.mau("tom_thuan").format(gio=_g(ten_gio), ds=_ds_h(h["phuong"] for h in thuan))
    else:
        tom = kb.mau("tom_khong").format(gio=_g(ten_gio))
    luu_y = [kb.mau("gio_cham").format(gio=_g(ten_gio), cach=kb.phan("cach")[c["ma"]]["ten"], loi=kb.phan("cach")[c["ma"]]["loi"])
             for c in cach_gio if c["ma"] in GIO_CHAM + GIO_NHAC and not _trung_ban(c["ma"], cach_gio)]
    kq = {
        "luat": LUAT,
        "gio": {"chi": ten_gio, "khung": khung, "can_chi": (ban.get("can_chi") or {}).get("gio"),
                "muc": "cham" if tran else ("thuan" if thuan else "binh")},
        "tom_tat": tom, "luu_y_gio": luu_y, "cach_gio": [_cach_ra(c) for c in cach_gio],
        "huong": huong, "huong_thuan": [h["phuong"] for h in thuan], "hiem": hiem,
        "cach_dung": kb.mau("cach_dung"), "ranh_gioi": kb.mau("ranh_gioi"),
    }
    kq["gio"]["muc_nhan"] = kb.phan("muc_gio")[kq["gio"]["muc"]]
    # KM-KV: việc sách ghi hợp giờ «Bàn đứng yên / lật ngược» (mức giờ vẫn «nên chậm») + hướng trống của giờ.
    pc = kb.phan("cach")
    hop_sach = [{"ma": c["ma"], "ten": pc[c["ma"]]["ten"], "loi": pc[c["ma"]]["hop"]["loi"], "viec": pc[c["ma"]]["hop"]["viec"]}
                for c in cach_gio if pc[c["ma"]].get("hop")]
    if hop_sach:
        kq["gio"]["hop_sach"] = hop_sach
    kv, ds = kb.phan("khong_vong"), _ds_h(km.QUE[k][1] for k in trong)
    kq["khong_vong"] = {
        "ten": kv["ten"], "chi": list(ban["tuan_khong"]), "phuong": [km.QUE[k][1] for k in trong],
        "loi": kv["loi"].format(gio=_g(ten_gio), ds=ds), "nen": kv["nen"], "sach": kb.loi_sach(kv["sach"]),
        "can_cu": kv["can_cu"].format(tuan=tn.ten("giap_tu", ban["tuan_thu"]), chi=dinh_dang.ke([_g(c) for c in ban["tuan_khong"]]), ds=ds)}
    kq["cau_ket"] = kb.cau_ket([kv["sach"]]) if not _cau_ket_ban(huong, cach_gio) else _cau_ket_ban(huong, cach_gio)
    if huong_hop is not None:
        for h in huong:
            h["hop_menh"] = h["phuong"] in hop
        chung = [h["phuong"] for h in huong if h["hop_menh"] and h["muc"] == "thuan"]
        kq["hop_menh"] = {"chung": chung, "loi": kb.mau("hop_co").format(gio=_g(ten_gio), ds=_ds_h(chung)) if chung
                          else kb.mau("hop_khong").format(gio=_g(ten_gio))}
    if viec:
        kq["viec"] = _doc_viec(kq, viec)
    return kq


def _trung_ban(ma: str, cach_gio: list[dict]) -> bool:
    """Cửa đứng yên / lật ngược trùng ý thế cả bàn cùng loại (Bàn đứng yên / lật ngược) → chỉ nhắc một lần."""
    cung = {"cua_phuc_ngam": "phuc_ngam", "cua_phan_ngam": "phan_ngam"}.get(ma)
    return bool(cung) and any(c["ma"] == cung for c in cach_gio)


def _cau_ket_ban(huong: list[dict], cach_gio: list[dict]) -> str:
    """SX-C3: câu kết trích dẫn MỘT lần cho mọi câu sách trên bàn (cửa, sao, thần, cách của tám hướng + cách của giờ)."""
    pc = kb.phan("cach")
    cac = [kb.phan(n)[h[n]["ma"]].get("sach") for h in huong for n in ("cua", "sao", "than")]
    cac += [pc[c["ma"]].get("sach") for h in huong for c in h["cach"]] + [pc[c["ma"]].get("sach") for c in cach_gio]
    return kb.cau_ket(cac)


def _chon_huong(doc: dict, viec: str) -> dict | None:
    """Hướng hợp nhất cho một việc trong bài đọc một giờ: theo thứ tự cửa ưu tiên của việc, rồi mức, rồi nổi bật."""
    uu_tien = kb.phan("viec")[viec]["cua"]
    ung = [h for h in doc["huong"] if h["cua"]["ma"] in uu_tien and h["muc"] != "cham"]
    if not ung:
        return None
    ne = viec in VIEC_TRONG                               # KM-KV: cùng mức thì hướng không trống trước
    return min(ung, key=lambda h: (_XEP[h["muc"]], ne and bool(h.get("khong_vong")), not h["noi_bat"],
                                   uu_tien.index(h["cua"]["ma"])))


def _viec_trong(viec: str, phuong: str) -> dict | None:
    """Lời nhắc + câu sách khi hướng gợi cho một việc cầu tiền / hẹn người là hướng trống của giờ."""
    for nhom in kb.phan("khong_vong")["viec"].values():
        if viec in nhom["ap"]:
            return {"loi": nhom["loi"].format(phuong=_h(phuong)), "sach": kb.sach_cau(nhom["sach"])}
    return None


def _gio_sach(doc: dict, viec: str) -> str | None:
    """Giờ «Bàn đứng yên» mà sách ghi đúng việc này («惟宜斂財貨» ↔ Thu hồi): lời riêng, không tính là giờ thuận."""
    g = doc["gio"]
    for hs in g.get("hop_sach") or []:
        if viec in hs["viec"]:
            return kb.mau("viec_gio_sach").format(gio=_g(g["chi"]), khung=g["khung"], cach=hs["ten"], loi=hs["loi"])
    return None


def _huong_vua(doc: dict, viec: str) -> dict | None:
    """Hướng có cửa mức vừa (Đỗ / Cảnh) mà sách ghi đúng việc này. Không lấy khi hướng vướng hoặc cả giờ ở thế nên chậm."""
    if any(c["ma"] in GIO_CHAM for c in doc["cach_gio"]):
        return None
    uu_tien = kb.phan("viec")[viec]["cua"]
    return next((h for h in doc["huong"] if h["cua"]["ma"] in uu_tien and h["cua"]["loai"] == "binh" and h["muc"] == "binh"), None)


def _chuyen_nghia(v: dict) -> dict:
    """Lời sách xưa của việc đọc cho ngày nay (kho chuyển nghĩa dùng chung): khái niệm cổ → việc đời nay của lĩnh vực."""
    lv = v.get("linh_vuc")
    ra: dict = {"chuyen_nghia": [cn.doc(ma, lv) for ma in v.get("khai_niem") or []]}
    if v.get("nguyen_tac"):
        ra["nguyen_tac"] = cn.nguyen_tac()
    return ra


def _doc_viec(doc: dict, viec: str) -> dict:
    v = kb.phan("viec")[viec]
    h = _chon_huong(doc, viec)
    g = doc["gio"]
    ra = {"ma": viec, "ten": v["ten"], "mo_ta": v["mo_ta"], "ranh_gioi": v.get("ranh_gioi"),
          **({"ghi_chu": v["ghi_chu"]} if v.get("ghi_chu") else {}),
          **({"sach": kb.sach_cau(v.get("sach"))} if v.get("sach") else {}), **_chuyen_nghia(v)}
    if (gs := _gio_sach(doc, viec)):                      # lời riêng của giờ; hướng (nếu có) vẫn trả để web tô la bàn
        ra |= {"gio_sach": gs}
        return {**ra, "co": False, "loi": gs, **({"phuong": h["phuong"], "cung": h["cung"], "muc": h["muc"]} if h else {})}
    if h is None:
        return {**ra, "co": False, "loi": kb.mau("viec_khong").format(gio=_g(g["chi"]), khung=g["khung"])}
    if h.get("khong_vong") and viec in VIEC_TRONG:
        ra["khong_vong"] = _viec_trong(viec, h["phuong"])
    kem = kb.mau("kem_ky").format(ky=_ds_can(h["ky"])) if h["ky"] and h["noi_bat"] else ""
    if h["muc"] == "thuan":
        # Hướng đang trống mà việc là cầu tiền / hẹn người: không nói "hợp nhất" ngay trên lời nhắc hướng trống.
        loi = kb.mau("viec_co_trong" if ra.get("khong_vong") else "viec_co").format(dong_tu=v["dong_tu"], gio=_g(g["chi"]), khung=g["khung"], phuong=_h(h["phuong"]),
                                       cua=h["cua"]["ten"], kem=kem)
    else:
        vuong = _vuong(h["cach"], doc["cach_gio"])
        mau = {"vuong": "viec_binh", "gio": "viec_binh_gio"}[vuong[0]] if vuong else "viec_vua"
        loi = kb.mau(mau).format(gio=_g(g["chi"]), khung=g["khung"], cua=h["cua"]["ten"], phuong=_h(h["phuong"]),
                                 vuong=vuong[1] if vuong else "")
    return {**ra, "co": h["muc"] == "thuan", "phuong": h["phuong"], "cung": h["cung"], "muc": h["muc"], "loi": loi}


def moc_gio(ngay: dt.date) -> list[tuple[dt.datetime, str]]:
    """13 khung giờ của một ngày đồng hồ kèm thời điểm đại diện: Tý sớm (00:00–01:00), Sửu … Hợi, Tý muộn (23:00–24:00)."""
    moc = [(dt.time(0, 30), "00:00–01:00")] + [(dt.time(h, 30), f"{h:02d}:00–{h + 2:02d}:00") for h in range(1, 23, 2)] \
        + [(dt.time(23, 30), "23:00–24:00")]
    return [(dt.datetime.combine(ngay, t), khung) for t, khung in moc]


def doc_ngay(ngay: dt.date, utc: float = 7, phep: str = "sach_bo", gio_ty: str = "da_ty", viec: str | None = None,
             huong_hop: list[str] | None = None) -> dict:
    """Mười ba khung giờ của một ngày: mức của giờ, hướng thuận, thế hiếm; có `viec` thì thêm các giờ hợp việc ấy."""
    hop = _kiem_huong_hop(huong_hop)
    gio, tot, vua, sach = [], [], [], []
    for t, khung in moc_gio(ngay):
        ban = km.lap_ban(t, utc=utc, phep=phep, gio_ty=gio_ty)
        d = doc_gio(ban)
        muc = {"luc": f"{t.hour:02d}:{t.minute:02d}", "chi": d["gio"]["chi"], "khung": khung,
               "can_chi": d["gio"]["can_chi"], "muc": d["gio"]["muc"], "muc_nhan": d["gio"]["muc_nhan"],
               "huong_thuan": d["huong_thuan"], "noi_bat": [h["phuong"] for h in d["huong"] if h["noi_bat"]],
               "hiem": d["hiem"], "luu_y": [c["ten"] for c in d["cach_gio"] if c["ma"] in GIO_CHAM],
               "cuc": {"am_duong": ban["am_duong"], "cuc": ban["cuc"]}, "khong_vong": d["khong_vong"]["phuong"],
               # KM-LUOI: mức + cửa của cả tám hướng trong giờ (thứ tự Bắc → Tây Bắc) — web vẽ bảng "hướng này, giờ nào"
               # mà không phải gọi 13 lượt `/ban`. Cùng mức với bài đọc từng giờ (một bộ tính).
               "huong_muc": [{"phuong": h["phuong"], "muc": h["muc"], "cua": h["cua"]["ten"], "noi_bat": h["noi_bat"]}
                             for h in d["huong"]]}
        if viec:
            h = _chon_huong(d, viec)
            if (gs := _gio_sach(d, viec)):
                if "05" <= muc["luc"][:2] < "23":
                    sach.append({"chi": muc["chi"], "khung": khung, "luc": muc["luc"], "loi": gs})
            elif h is not None and h["muc"] == "thuan":
                muc["viec"] = {"phuong": h["phuong"], "cua": h["cua"]["ten"], "noi_bat": h["noi_bat"], "ky": h["ky"],
                               **({"khong_vong": True} if h.get("khong_vong") and viec in VIEC_TRONG else {})}
                tot.append(muc)
            elif "05" <= muc["luc"][:2] < "23" and (hv := _huong_vua(d, viec)):
                vua.append({"chi": muc["chi"], "khung": khung, "luc": muc["luc"], "phuong": hv["phuong"], "cua": hv["cua"]["ten"],
                            "loi": kb.mau("viec_gio").format(gio=_g(muc["chi"]), khung=khung, phuong=_h(hv["phuong"]),
                                                             cua=hv["cua"]["ten"], kem="")})
        if huong_hop is not None:
            muc["hop_menh"] = [p for p in d["huong_thuan"] if p in hop]
        gio.append(muc)
    kq = {"luat": LUAT, "ngay": ngay.isoformat(), "gio": gio, "cach_dung": kb.mau("cach_dung"), "ranh_gioi": kb.mau("ranh_gioi"),
          # KM-LUOI: mỗi hướng thuận ở những khung giờ nào trong ngày (đếm từ đúng `huong_muc` ở trên).
          "huong_ngay": [{"phuong": p, "gio_thuan": [g["luc"] for g in gio if g["huong_muc"][i]["muc"] == "thuan"]}
                         for i, p in enumerate(PHUONG)]}
    if huong_hop is not None:
        co = [g for g in gio if g["hop_menh"]]
        kq["hop_menh"] = {"gio": [g["chi"] for g in co], "loi": kb.mau("hop_ngay_co" if co else "hop_ngay_khong")}
    if viec:
        v = kb.phan("viec")[viec]
        # giờ thức (05:00–23:00) trước, trong đó giờ có «kỳ» đi cùng cửa đứng đầu; giờ đêm xếp sau
        # (KM-KV: giờ mà hướng ấy đang trống đứng sau giờ không trống)
        tot.sort(key=lambda m: (not "05" <= m["luc"][:2] < "23", bool(m["viec"].get("khong_vong")), not m["viec"]["noi_bat"], m["luc"]))
        kq["viec"] = {"ma": viec, "ten": v["ten"], "mo_ta": v["mo_ta"], "ranh_gioi": v.get("ranh_gioi"),
                      "gio_tot": [{"chi": m["chi"], "khung": m["khung"], "luc": m["luc"], **m["viec"],
                                   "ban_dem": not "05" <= m["luc"][:2] < "23",
                                   "loi": kb.mau("viec_gio").format(
                                       gio=_g(m["chi"]), khung=m["khung"], phuong=_h(m["viec"]["phuong"]), cua=m["viec"]["cua"],
                                       kem=kb.mau("kem_ky").format(ky=_ds_can(m["viec"]["ky"])) if m["viec"]["noi_bat"] and m["viec"]["ky"] else "")
                                   + (kb.mau("gio_trong") if m["viec"].get("khong_vong") else "")}
                                  for m in tot[:4]]}
        # Danh sách RIÊNG (không trộn vào `gio_tot`): Cẩm nang khai trương, Cố vấn, thông báo chỉ lấy giờ thật thuận.
        kq["viec"]["gio_vua"] = vua[:2]
        # KM-KV: giờ «Bàn đứng yên» sách ghi đúng việc này — danh sách riêng thứ hai, cũng không trộn vào `gio_tot`.
        kq["viec"]["gio_sach"] = sach[:2]
        if sach:
            kq["viec"]["loi_sach_gio"] = kb.mau("viec_gio_sach_dau")
        if vua:
            kq["viec"]["loi_vua"] = kb.mau("viec_gio_vua").format(cua=vua[0]["cua"])
        if not tot:
            kq["viec"]["loi"] = kb.mau("viec_ngay_khong")
    return kq


def danh_muc() -> dict:
    """Danh mục cho trang giải nghĩa: cửa, sao, thần, cách cục, việc — kèm câu sách theo khuôn SX-C."""
    def _ra(d: dict, khoa: tuple[str, ...]) -> list[dict]:
        return [{"ma": ma, **{k: m[k] for k in khoa if k in m}, "sach": kb.loi_sach(m.get("sach"))} for ma, m in d.items()]
    return {
        "cua": _ra(kb.phan("cua"), ("ten", "han", "hanh", "loai", "tom", "loi", "nen", "tranh")),
        "sao": _ra(kb.phan("sao"), ("ten", "han", "hanh", "tom", "loi")),
        "than": _ra(kb.phan("than"), ("ten", "han", "ten_khac", "tom", "loi")),
        "cach": [{**x, "loai": kc.CACH[x["ma"]]["loai"]} for x in _ra(kb.phan("cach"), ("ten", "han", "dieu_kien", "loi", "nen"))],
        "viec": [{"ma": ma, "ten": v["ten"], "mo_ta": v["mo_ta"], "linh_vuc": v.get("linh_vuc")} for ma, v in kb.phan("viec").items()],
        # Lời sách xưa (ra quân, giữ thành, săn bắt, dâng thư…) đọc cho đời sống ngày nay — trang giải nghĩa dựng ở máy chủ.
        "chuyen_nghia": [cn.doc(ma) for ma in cn.khai_niem()], "linh_vuc": cn.linh_vuc(),
        "ranh_gioi_suc_khoe": cn.ranh_gioi("suc_khoe"),          # SK-1: danh mục có dòng "Sức khoẻ: …"
        "sao_chung": kb.loi_sach(kb.phan("sao_chung")), "cach_dung": kb.mau("cach_dung"), "ranh_gioi": kb.mau("ranh_gioi"),
        "cau_ket": kb.cau_ket([m.get("sach") for n in ("cua", "sao", "than", "cach") for m in kb.phan(n).values()]
                              + [kb.phan("sao_chung")] + [m.get("sach") for m in cn.khai_niem().values()]),
    }


def _khung_gon(khung: str) -> str:
    """'07:00–09:00' → '7–9h' (dòng thông báo ngắn)."""
    a, b = khung.split("–")
    return L("ky_mon.khung_gon", "{a}–{b}h", a=int(a[:2]), b=int(b[:2]))


def gio_thuan_ngan(kq: dict, toi_da: int = 2) -> dict | None:
    """PUSH-3 Ý4: ≤ `toi_da` khung giờ ban ngày (05:00–23:00) có hướng thuận của MỘT ngày, rút từ đúng kết quả `doc_ngay`
    (một bộ tính) — giờ có thế nổi bật trước, rồi giờ sớm trước. Không có giờ thuận ban ngày → None (thông báo không nối dòng)."""
    co = [g for g in kq.get("gio", []) if g.get("muc") == "thuan" and g.get("huong_thuan") and "05" <= g["luc"][:2] < "23"]
    co.sort(key=lambda g: (not g.get("noi_bat"), g["luc"]))
    chon = []
    for g in co[:toi_da]:
        nb = [p for p in g.get("noi_bat") or [] if p in g["huong_thuan"]]
        chon.append({"chi": g["chi"], "luc": g["luc"], "khung": g["khung"], "phuong": (nb or g["huong_thuan"])[0]})
    if not chon:
        return None
    chon.sort(key=lambda g: g["luc"])
    ds = "; ".join(kb.mau("push_muc").format(gio=_g(g["chi"]), khung=_khung_gon(g["khung"]), phuong=_h(g["phuong"])) for g in chon)
    return {"gio": chon, "loi": kb.mau("push_gio").format(ds=ds)}

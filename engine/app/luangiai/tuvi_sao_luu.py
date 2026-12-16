# -*- coding: utf-8 -*-
"""EN-5.2 — đọc sao lưu năm Tử vi thành lời đời thường (RULES, tất định). Vị trí do CALC (`tuvi_an_sao.sao_luu_nam`,
đọc từ iztro) đưa vào; lời ở KB `tuvi_sao_luu_kb.json` (nháp AI). Sao lưu KHÔNG đổi mức của năm (ưu tiên đại hạn >
lưu niên > tiểu hạn giữ nguyên) — chỉ nói thêm mảng nào năm nay có Lộc, có va chạm, có chậm, có chuyển động."""
from __future__ import annotations

from pathlib import Path
from app.kb import nap
from app.kb.loi import L

CUNG_CHU_Y = ("Mệnh", "Tài Bạch", "Quan Lộc", "Phu Thê", "Điền Trạch")      # = tuvi_doi_song.CUNG_VAN_HAN
_THU_TU = ("thai_tue", "loc", "kinh", "da", "ma", "khoi_viet", "xuong_khuc", "tang_mon", "bach_ho")
_CHU_Y = ("kinh", "da", "tang_mon", "bach_ho")
_CHINH = ("thai_tue", "loc", "kinh", "da", "ma")          # câu hỏi chung "sao lưu năm nay" → đọc đủ các sao này
# câu hỏi nêu tên sao → mã (chữ đã bỏ dấu, như hoidap.chung.chuan_hoa_cau)
HOI_SAO = ((r"kinh da", ("kinh", "da")), (r"kinh duong", ("kinh",)), (r"(?<!\w)da la", ("da",)),
           (r"loc ton|luu loc", ("loc",)), (r"thien ma|luu ma", ("ma",)), (r"tang mon", ("tang_mon",)),
           (r"bach ho", ("bach_ho",)), (r"thai tue", ("thai_tue",)), (r"khoi viet|thien khoi|thien viet", ("khoi_viet",)),
           (r"xuong khuc|van xuong|van khuc", ("xuong_khuc",)))


def ma_hoi(cau_chuan_hoa: str, cau_goc: str | None = None) -> list[str]:
    """Các sao lưu được nêu trong câu hỏi (theo thứ tự đọc). Gõ có dấu thì "đã là" không bị nhận là Đà La."""
    import re  # noqa: PLC0415
    from app.hoidap import chung  # noqa: PLC0415
    ra = []
    for rx, ds in HOI_SAO:
        if "da la" in rx:
            if chung.khop_dau(cau_goc, cau_chuan_hoa, [r"đà la|kình đà"], [r"(?<!\w)da la|kinh da"]):
                ra += ds
        elif re.search(rx, cau_chuan_hoa):
            ra += ds
    return sorted(set(ra), key=_THU_TU.index)


@nap.nho
def KB() -> dict:  # noqa: N802
    return nap.doc("tuvi_sao_luu_kb.json")


def _vi_tri(sl: dict) -> dict[str, list[str]]:
    s, v = sl["sao"], sl["vong"]
    ra = {k: [s[k]] for k in ("loc", "kinh", "da", "ma") if k in s}
    ra["khoi_viet"] = [s[k] for k in ("khoi", "viet") if k in s]
    ra["xuong_khuc"] = [s[k] for k in ("xuong", "khuc") if k in s]
    ra.update({k: [v[k]] for k in ("thai_tue", "tang_mon", "bach_ho") if k in v})
    return {k: x for k, x in ra.items() if x}


def cau_chu_y(chu_y: list[dict], nam_s: str) -> str:
    from app.luangiai.tuvi_doi_song import _vat   # noqa: PLC0415
    if not chu_y:
        return ""
    # DUYET-7: thân câu chỉ gọi tên MẢNG (tên sao nằm ở "Vì sao nói vậy").
    return KB()["chu_y"].format(nam=nam_s, ds=", ".join(dict.fromkeys(_vat(m["cung"]) for m in chu_y)))


# DUYET-7: bài cho trẻ chưa đủ 16 tuổi (cha mẹ đọc hộ) không đọc sao lưu ở mảng người lớn; Quan Lộc của trẻ là việc học.
CUNG_NGUOI_LON = ("Phu Thê", "Tử Nữ", "Tài Bạch")
_TAM_PHUONG_MENH = ("Mệnh", "Tài Bạch", "Quan Lộc", "Thiên Di")


def _co(ls: dict, cung: str, sao: str) -> bool:
    c = next((x for x in ls["cung"] if x["ten"] == cung), None)
    return bool(c) and (sao in c["phu_tinh"] or any(t["ten"] == sao for t in c["chinh_tinh"]))


def _ket_hop(ls: dict, muc: list[dict], nho: bool) -> list[dict]:
    """DUYET-7 — ba thế Toàn Thư nói về sao lưu GẶP sao gốc của lá số (câu sách ở `sach`, khớp kho nguồn):
    · 羊陀迭并 — Mệnh / Thiên Di đã có Kình Dương hay Đà La gốc, năm nay Kình / Đà lưu rơi đúng cung ấy;
    · 禄马交驰 — Thiên Mã lưu cùng cung với Lộc Tồn (lưu hoặc gốc);
    · 七杀重逢 — Thất Sát gốc ở tam phương tứ chính của Mệnh, năm nay Kình / Đà lưu vào Mệnh hoặc chiếu thẳng Mệnh
      (nhóm C — người chưa đủ 16 tuổi không nhận; có Tử Vi / Thiên Tướng / Lộc Tồn chiếu hoặc Thất Sát Miếu, Vượng thì
      ghi thêm câu sách "nhẹ đi").
    Chỉ đọc thêm cho năm: không đổi mức nào."""
    kh = KB().get("ket_hop") or {}
    vt = {m["ma"]: m["cac_cung"] for m in muc}
    ra = []
    kd = [c for ma in ("kinh", "da") for c in vt.get(ma, []) if c in ("Mệnh", "Thiên Di")
          and (_co(ls, c, "Kình Dương") or _co(ls, c, "Đà La"))]
    if kd and "diep" in kh:
        ra.append({"ma": "diep", "cung": kd[0]})
    ma_c = vt.get("ma", [])
    # sách nói thế này khi Mã "lâm thân mệnh" / gặp ở hạn — chỉ đọc ở mảng chính (Mệnh, tiền, việc, ra ngoài)
    lm = [c for c in ma_c if c in ("Mệnh", "Tài Bạch", "Quan Lộc", "Thiên Di")
          and (c in vt.get("loc", []) or _co(ls, c, "Lộc Tồn"))]
    if lm and "loc_ma" in kh:
        ra.append({"ma": "loc_ma", "cung": lm[0]})
    if not nho and "that_sat" in kh:
        ts = [c for c in _TAM_PHUONG_MENH if _co(ls, c, "Thất Sát")]
        cham = [c for ma in ("kinh", "da") for c in vt.get(ma, []) if c in ("Mệnh", "Thiên Di")]
        if ts and cham:
            c = next(x for x in ls["cung"] if x["ten"] == ts[0])
            sang = next((t.get("do_sang") for t in c["chinh_tinh"] if t["ten"] == "Thất Sát"), None)
            do = sang in ("Miếu", "Vượng") or any(_co(ls, cc, s) for cc in _TAM_PHUONG_MENH
                                                 for s in ("Tử Vi", "Thiên Tướng", "Lộc Tồn"))
            ra.append({"ma": "that_sat", "cung": "Mệnh", "nhe": do})
    from app.luangiai.tuvi_doi_song import _vat   # noqa: PLC0415
    out = []
    for x in ra:
        o = kh[x["ma"]]
        nen = (o.get("nen_lam_nho") if nho else None) or o["nen_lam"]
        cu = o["can_cu"] + (" " + kh["that_sat_nhe"] if x.get("nhe") else "")
        out.append({"ma": x["ma"], "cung": x["cung"], "loi": o["loi"].format(vat=_vat(x["cung"]), nam="{nam}"),
                    "nen_lam": nen, "can_cu": cu, "sach": o["sach"],
                    "ma_mau": f"ds.van_han.sao_luu.kh.{x['ma']}" + (".nho" if nho else "")})
    return out


def doc(ls: dict, sl: dict, nam: int | None = None, nho: bool = False) -> dict:
    """`ls` = lá số tóm tắt (hoidap.tuvi.tom_tat), `sl` = `sao_luu_nam(...)`. → {"muc", "kep_loc", "chu_y", "can_cu", "ket_hop"}.
    `nho` (DUYET-7): người được xem chưa đủ 16 tuổi tròn — bỏ sao ở mảng người lớn, Quan Lộc đọc là việc học, việc nên
    làm theo lời cho cha mẹ (`nen_lam_nho`)."""
    from app.luangiai.tuvi_doi_song import _chu, _vat   # noqa: PLC0415 — tránh vòng import

    k = KB()
    theo_chi = {c["chi"]: c["ten"] for c in ls["cung"]}
    nam_s = str(nam) if nam else L("tvsl.nam_nay", "này")
    ten_nho = k.get("ten_nho") or {}

    def chu_(c: str) -> str:
        if nho and c in ten_nho:
            t = ten_nho[c]
            return L("tvds.chu", f"Chuyện {t}", T=t[:1].upper() + t[1:])
        return _chu(c)

    def vat_(c: str) -> str:
        if nho and c in ten_nho:
            return L("tvds.vat", f"chuyện {ten_nho[c]}", t=ten_nho[c])
        return _vat(c)

    muc = []
    for ma, chi_ds in sorted(_vi_tri(sl).items(), key=lambda x: _THU_TU.index(x[0])):
        o = k["sao"][ma]
        chi_ds = list(dict.fromkeys(chi_ds))
        cac = [theo_chi[c] for c in chi_ds]          # cặp sao (Khôi Việt, Xương Khúc) ở hai cung → một dòng
        if "Mệnh" in cac[1:]:                         # "Bản thân bạn và chuyện …" (không "chuyện … và chính bạn")
            i = cac.index("Mệnh")
            chi_ds, cac = [chi_ds[i]] + chi_ds[:i] + chi_ds[i + 1:], ["Mệnh"] + cac[:i] + cac[i + 1:]
        if nho:
            giu = [i for i, c in enumerate(cac) if c not in CUNG_NGUOI_LON]
            if not giu:
                continue
            chi_ds, cac = [chi_ds[i] for i in giu], [cac[i] for i in giu]
        tc = (o.get("theo_cung") or {}).get(cac[0]) if len(cac) == 1 and not nho else None
        chu = chu_(cac[0]) + "".join(L("tvsl.va_vat", f" và {vat_(c)}", vat=vat_(c)) for c in cac[1:])
        vat = vat_(cac[0]) + "".join(L("tvsl.va_vat", f" và {vat_(c)}", vat=vat_(c)) for c in cac[1:])
        if tc:                                         # DUYET-7: lời riêng theo mảng (KB `theo_cung`)
            loi, nen = tc["loi"].format(nam=nam_s), tc["nen_lam"]
        else:
            loi = ((o.get("loi_nho") if nho else None) or o["loi"]).format(Chu=chu, nam=nam_s, vat=vat)
            nen = (o.get("nen_lam_nho") if nho else None) or o["nen_lam"]
        if ma in _CHU_Y and cac == ["Tật Ách"] and not tc:          # sao khó ở cung sức khoẻ → lời nhắc phòng ngừa, không đoán bệnh
            loi = ((k["tat_ach"].get("loi_nho") if nho else None) or k["tat_ach"]["loi"]).format(nam=nam_s)
            nen = (k["tat_ach"].get("nen_lam_nho") if nho else None) or k["tat_ach"]["nen_lam"]
        muc.append({"ma": ma, "ten": o["ten"], "chi": chi_ds[0], "cung": cac[0], "cac_cung": cac,
                    "loi": loi, "nen_lam": nen,
                    "source_id": o["source_id"], "school_id": k["school_id"]})
    loc = next((m for m in muc if m["ma"] == "loc"), None)
    kep = k["kep_loc"].format(vat=vat_(loc["cung"]), nam=nam_s) if loc else ""
    chu_y = [m for m in muc if m["ma"] in _CHU_Y and m["cung"] in CUNG_CHU_Y]
    cy = cau_chu_y(chu_y, nam_s)
    kh = [{**x, "loi": x["loi"].format(nam=nam_s)} for x in _ket_hop(ls, muc, nho)]
    return {"can": sl["can"], "chi": sl["chi"], "muc": muc, "kep_loc": kep, "chu_y": chu_y, "loi_chu_y": cy,
            "ket_hop": kh, "can_cu": k["can_cu"], "trang_thai": k["trang_thai"]}

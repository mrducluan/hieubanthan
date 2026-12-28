# -*- coding: utf-8 -*-
"""CD-3 — RULES "Chân dung theo nét": năm cách xem cùng tả MỘT con người (tất định, không LLM, không điểm số).

Câu hỏi của trang là "tôi là người thế nào", không phải "các môn có chấm giống nhau không". Cách làm:
1. TIẾNG NÓI — mỗi cách xem góp câu ĐÃ CÓ trong kho của nó về con người (sao ở Mệnh / Thiên Di / Phúc Đức, can ngày, cách cục,
   số đường đời / linh hồn / nhân cách, Mặt Trời / Mặt Trăng / Cung Mọc, dáng mặt), xếp theo ba LỚP: người ngoài thấy · cốt
   lõi · bên trong cần.
2. NÉT — mười hai nét, sáu cặp đối nhau. Câu nào mang nét nào ghi ở KB `chan_dung_net_kb._the` kèm CỤM TỪ có thật trong câu ấy
   (test `tests/test_chan_dung_net.py` so từng cụm) — không gán nghĩa mới cho sao, can, con số hay cung hoàng đạo.
3. ĐẾM số CÁCH XEM (không đếm số câu) cùng nhắc một nét. Nét nhiều cách cùng nhắc và ít người có thì đứng trước; tỉ lệ đo sẵn
   trên ngày giờ sinh ngẫu nhiên (`chan_dung_net_ty_le.json`, scripts/chan_dung_net_ty_le.py), nói thẳng ra cho người đọc.
4. HAI MẶT — cặp nét mà cách xem này nói một đằng, cách xem kia nói một nẻo.
Dáng mặt do người dùng tự chọn nên không vào phép đo tỉ lệ, chỉ ghi thêm khi nói cùng ý."""
from __future__ import annotations

import datetime as dt
import re

from app.calc import thanso
from app.kb import dinh_dang as dd
from app.kb import nap
from app.kb import ten as _tn
from app.kb.loi import danh_sach

TEP = "chan_dung_net_kb.json"
TEP_TY_LE = "chan_dung_net_ty_le.json"
LOP = ("ngoai", "loi", "trong")
MON = ("tuvi", "battu", "thanso", "chiemtinh", "nhantuong")
MON_DO = MON[:4]                       # cách xem tính từ ngày giờ sinh — vào phép đo tỉ lệ
LOP_CUA = {"tuvi.menh": "loi", "tuvi.thien_di": "ngoai", "tuvi.phuc_duc": "trong", "battu.nhat_chu": "loi", "battu.cach": "loi",
           "thanso.duong_doi": "loi", "thanso.linh_hon": "trong", "thanso.nhan_cach": "ngoai", "chiemtinh.mat_troi": "loi",
           "chiemtinh.mat_trang": "trong", "chiemtinh.cung_moc": "ngoai", "nhantuong.ngu_hinh": "ngoai"}
_CUNG_TUVI = {"tuvi.menh": "Mệnh", "tuvi.thien_di": "Thiên Di", "tuvi.phuc_duc": "Phúc Đức"}
TOI_DA_NET, TOI_DA_HAI_MAT = 3, 2
HIEM, NHIEU = 0.15, 0.40               # dưới: "khá riêng" · trên: "nhiều người có"


@nap.nho
def kb() -> dict:
    return nap.doc(TEP)


def ty_le() -> dict:
    return nap.doc(TEP_TY_LE)


@nap.nho
def doi() -> dict[str, str]:
    """nét → nét đối."""
    return {x: y for a, b in kb()["truc"].values() for x, y in ((a, b), (b, a))}


@nap.nho
def truc_cua() -> dict[str, str]:
    return {x: ma for ma, cap in kb()["truc"].items() for x in cap}


# ------------------------------------------------------------------ 1. tiếng nói
def nguon_cau(goc: str, khoa: str) -> dict[str, str]:
    """Các trường câu của MỘT nguồn trong kho gốc (theo ngôn ngữ của lượt gọi)."""
    if goc in _CUNG_TUVI:
        sao, nhom = khoa.split(".")
        return nap.doc("tuvi_doi_song_kb.json")["sao_linh_vuc"][sao][_CUNG_TUVI[goc]][nhom]
    if goc == "battu.nhat_chu":
        return nap.doc("battu_doi_song_kb.json")["nhat_chu"][khoa]
    if goc == "battu.cach":
        return nap.doc("battu_doi_song_kb.json")["cach"][khoa]
    if goc.startswith("thanso."):
        o = nap.doc("thanso_chan_dung.json")["so"][khoa]["tong_quan"]
        return {k: v if isinstance(v, str) else "; ".join(v) for k, v in o.items()}
    if goc == "chiemtinh.cung_moc":
        return {"asc": nap.doc("chiem_tinh_nha_kb.json")["truc_goc"]["asc"][khoa]}
    if goc.startswith("chiemtinh."):
        return nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")["hanh_tinh"][goc.split(".")[1]]["theo_cung"][khoa]
    return nap.doc("nhan_tuong_kb.json")["ngu_hinh"][khoa]


def _cau_dau(s: str) -> str:
    return re.split(r"(?<=[.!?])\s+", s.strip(), maxsplit=1)[0]


def _hoa(s: str) -> str:
    return s[:1].upper() + s[1:]


def _thuong(s: str) -> str:
    return s[:1].lower() + s[1:]


def _cau_hien(goc: str, khoa: str) -> str:
    """Câu cho người đọc thấy — chép từ kho gốc, không dựng câu mới (số linh hồn / nhân cách có vế dẫn)."""
    o = nguon_cau(goc, khoa)
    if goc in _CUNG_TUVI:
        return o["manh"]
    if goc == "battu.nhat_chu":
        return _cau_dau(o["chan_dung"])
    if goc == "battu.cach":
        return o["y"]
    if goc == "thanso.linh_hon":
        return kb()["cau_nguon"][goc].format(x=_thuong(o["dong_luc"]))
    if goc == "thanso.nhan_cach":
        return kb()["cau_nguon"][goc].format(x="; ".join(_thuong(x) for x in o["diem_manh"].split("; ")[:2]))
    if goc == "thanso.duong_doi":
        return _cau_dau(o["chan_dung"])
    if goc == "chiemtinh.cung_moc":                    # bỏ nhãn "Cung Mọc X: " — nhãn đã ở cột tên
        return _hoa(re.sub(r"^[^:]{3,40}:\s*", "", o["asc"]))
    if goc.startswith("chiemtinh."):
        return o["diem_sang"]
    return _cau_dau(o["loi"])


def _ten_khoa(goc: str, khoa: str) -> str:
    if goc in _CUNG_TUVI:
        return _tn.ten("sao", khoa.split(".")[0])
    if goc == "battu.nhat_chu":
        return _tn.ten("can", khoa)
    if goc == "battu.cach":
        return nguon_cau(goc, khoa)["ten"]
    if goc.startswith("thanso."):
        return khoa
    if goc.startswith("chiemtinh."):
        return nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")["cung_hoang_dao"][khoa]["ten"]
    return nguon_cau(goc, khoa)["ten"]


def khoa_tu_la_so(*, cung_tuvi: dict | None = None, can_ngay: str | None = None, cach: str | None = None, sinh: dt.date | None = None,
                  natal: dict | None = None, ho_ten: str | None = None, quy_uoc: str = "tong_het", hinh: str | None = None) -> list[tuple[str, str]]:
    """Dữ kiện ĐÃ TÍNH → [(nguồn, khoá trong kho)]. `cung_tuvi` = `tuvi_doi_song.cham_cung(ls)` (None khi chưa biết giờ sinh)."""
    ra: list[tuple[str, str]] = []
    if cung_tuvi:
        for goc, cung in _CUNG_TUVI.items():
            ra += [(goc, f"{s['ten']}.{'ham' if s.get('do_sang') == 'Hãm' else 'sang'}") for s in (cung_tuvi.get(cung) or {}).get("chinh", [])]
    if can_ngay:
        ra.append(("battu.nhat_chu", can_ngay))
    if cach:
        ra.append(("battu.cach", cach))
    if sinh:
        ra.append(("thanso.duong_doi", str(thanso.duong_doi(sinh.day, sinh.month, sinh.year, quy_uoc))))
        if ho_ten and any(c.isalpha() for c in thanso.bo_dau(ho_ten)):
            ra += [(f"thanso.{x}", str(thanso.gia_tri_xac_dinh(ho_ten, x))) for x in ("linh_hon", "nhan_cach")]
    if natal:
        ra.append(("chiemtinh.mat_troi", natal["thien_the"]["mat_troi"]["cung"]))
        bd = natal.get("mat_trang_bien_do_ngay")
        if not (bd and bd["doi_cung_trong_ngay"]):     # chưa biết giờ mà Mặt Trăng đổi cung trong ngày → không đoán
            ra.append(("chiemtinh.mat_trang", natal["thien_the"]["mat_trang"]["cung"]))
        if natal.get("truc"):
            ra.append(("chiemtinh.cung_moc", natal["truc"]["asc"]["cung"]))
    if hinh:
        ra.append(("nhantuong.ngu_hinh", hinh))
    the = kb()["_the"]
    return [(g, k) for g, k in ra if k in the[g]]


def tieng_noi(khoa: list[tuple[str, str]]) -> list[dict]:
    k = kb()
    return [{"mon": g.split(".")[0], "goc": g, "lop": LOP_CUA[g], "khoa": kh, "ten_mon": k["mon"][g.split(".")[0]], "ten_goc": k["goc"][g],
             "ten": _ten_khoa(g, kh), "cau": _cau_hien(g, kh), "net": list(k["_the"][g][kh])} for g, kh in khoa]


# ------------------------------------------------------------------ 2–3. đếm cách xem
def dem_mon(khoa: list[tuple[str, str]], *, mon: tuple[str, ...] = MON) -> dict[str, list[str]]:
    """nét → các CÁCH XEM (theo thứ tự MON) có ít nhất một câu mang nét ấy."""
    the = kb()["_the"]
    ra: dict[str, set[str]] = {}
    for g, kh in khoa:
        m = g.split(".")[0]
        if m in mon:
            for x in the[g][kh]:
                ra.setdefault(x, set()).add(m)
    return {x: [m for m in MON if m in ra[x]] for x in truc_cua() if x in ra}


def cau_hinh(khoa: list[tuple[str, str]]) -> str:
    """Ô của bảng tỉ lệ: số tiếng nói có được phụ thuộc có giờ sinh / có họ tên hay không."""
    g = {x for x, _ in khoa}
    return ("co_gio" if "tuvi.menh" in g else "khong_gio") + "." + ("co_ten" if "thanso.linh_hon" in g else "khong_ten")


def ti_le_net(net: str, so_mon: int, ch: str) -> float | None:
    """Phần người (trên mẫu ngày giờ sinh ngẫu nhiên) được ít nhất `so_mon` cách xem cùng nhắc nét này."""
    o = (ty_le()["bang"].get(ch) or {}).get(net)
    return None if not o or so_mon < 1 else (o[so_mon - 1] if so_mon <= len(o) else 0.0)


def chon(khoa: list[tuple[str, str]]) -> dict:
    """→ {net: [{ma, mon, ti_le}], hai_mat: [{truc, kieu, a, b, mon_a, mon_b}]} — hai nhóm không dùng chung cặp nét nào."""
    dm, dm_do, d, tc = dem_mon(khoa), dem_mon(khoa, mon=MON_DO), doi(), truc_cua()
    ch, thu_tu = cau_hinh(khoa), list(tc)
    n = lambda x: len(dm_do.get(x, ()))  # noqa: E731
    lop: dict[str, set[str]] = {lp: set() for lp in LOP}
    for g, kh in khoa:
        lop[LOP_CUA[g]] |= set(kb()["_the"][g][kh])
    # nét nổi: ≥ 2 cách cùng nhắc và nét đối yếu hẳn hơn
    ro = [x for x in thu_tu if n(x) >= 2 and (n(d[x]) == 0 or n(x) - n(d[x]) >= 2)]
    ro.sort(key=lambda x: (ti_le_net(x, n(x), ch) if ti_le_net(x, n(x), ch) is not None else 1.0, -len(dm[x]), thu_tu.index(x)))
    if not ro:
        ro = sorted((x for x in thu_tu if x in dm and len(dm[x]) > len(dm.get(d[x], ()))), key=lambda x: (-len(dm[x]), thu_tu.index(x)))[:1]
    net = ro[:TOI_DA_NET]
    # hai mặt: cặp nét cả hai đầu đều có cách xem nhắc
    hm = []
    for ma, (a, b) in kb()["truc"].items():
        if a in net or b in net or a not in dm or b not in dm:
            continue
        kieu = None
        for x, y in ((a, b), (b, a)):
            if x in lop["ngoai"] and y not in lop["ngoai"] and y in lop["trong"] and x not in lop["trong"]:
                kieu = f"{x}>{y}"
        diem = (min(len(dm[a]), len(dm[b])), len(set(dm[a]) | set(dm[b])), 1 if kieu else 0)
        if len(set(dm[a]) | set(dm[b])) >= 2:             # một cách xem tự nói hai bên chưa đủ
            hm.append((diem, ma, kieu, a, b))
    hm.sort(key=lambda x: (tuple(-v for v in x[0]), list(kb()["truc"]).index(x[1])))
    return {"net": [{"ma": x, "mon": dm[x], "ti_le": ti_le_net(x, n(x), ch)} for x in net],
            "hai_mat": [{"truc": ma, "kieu": kieu, "a": a, "b": b, "mon_a": dm[a], "mon_b": dm[b]} for _, ma, kieu, a, b in hm[:TOI_DA_HAI_MAT]]}


def net_cua_lop(khoa: list[tuple[str, str]], lop: str) -> str | None:
    """Nét tiêu biểu của một lớp: nhiều cách nhắc nhất TRONG lớp, hoà thì theo cả bài, rồi theo thứ tự KB. Hai nét đối nhau ngang
    phiếu trong lớp thì không chọn bên nào."""
    trong = [(g, kh) for g, kh in khoa if LOP_CUA[g] == lop]
    dl, dm, d, thu_tu = dem_mon(trong), dem_mon(khoa), doi(), list(truc_cua())
    ung = [x for x in dl if len(dl[x]) > len(dl.get(d[x], ()))]
    return min(ung, key=lambda x: (-len(dl[x]), -len(dm[x]), thu_tu.index(x)), default=None)


# ------------------------------------------------------------------ 4. lời
def ten_mon(ds: list[str]) -> str:
    return danh_sach([kb()["mon"][m] for m in ds])


def _phan_tram(p: float) -> str:
    return str(max(1, round(p * 100)))


def cau_do_hiem(o: dict) -> str:
    """Câu nói thật: mấy cách xem cùng nhắc, và trong 100 người thì khoảng mấy người được như vậy."""
    k = kb()["hiem"]
    do = [m for m in o["mon"] if m in MON_DO]
    if len(do) < 2 or o["ti_le"] is None:
        s = k["mot"].format(mon=ten_mon(do or o["mon"]))
    else:
        muc = "hiem" if o["ti_le"] < HIEM else "nhieu" if o["ti_le"] >= NHIEU else "vua"
        s = k[muc].format(mon=ten_mon(do), n=dd.so(ty_le()["n"], ","), p=_phan_tram(o["ti_le"]))
    return s + (" " + kb()["tuong"] if "nhantuong" in o["mon"] and do else "")


def can_cu_net(tn: list[dict], net: str) -> list[str]:
    """Căn cứ của một nét: từng câu thật đã mang nét ấy."""
    k = kb()
    return [k["can_cu"].format(mon=t["ten_mon"], goc=t["ten_goc"], ten=t["ten"]) + f" — “{_cau_bang_chung(t, net)}”" for t in tn if net in t["net"]]


def _cau_bang_chung(t: dict, net: str) -> str:
    """Câu của kho gốc chứa nét — đúng trường ghi trong thẻ (nét có khi nằm ở câu "dễ vấp" chứ không ở câu khen)."""
    truong = kb()["_the"][t["goc"]][t["khoa"]][net][0]
    s = nguon_cau(t["goc"], t["khoa"])[truong].strip()
    return s.rstrip(".") if truong in ("diem_manh", "diem_mu") else s

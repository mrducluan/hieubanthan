# -*- coding: utf-8 -*-
"""Hợp đôi có cấu trúc (UI-5, docs/THIET-KE-UI.md §6.2) — RULES ghép CALC + KB, không gọi LLM.

Cặp số theo từng vị trí có ở cả hai người (chỉ ngày sinh → chỉ đường đời; có tên cả hai → thêm
linh hồn, nhân cách, sứ mệnh). Mỗi cặp: điểm hoà · điểm va · việc cùng làm (thanso_cap_so.json).
CỐ Ý không chấm điểm hợp/khắc: không có căn cứ công bố cho một thang điểm như vậy.

TS-SAU: thêm LOẠI quan hệ (người yêu · bạn bè · đồng nghiệp · sếp · gia đình) — mỗi người được đọc
"trong vai" của mình (thanso_quan_he.json), cặp số giữ phần động lực chung; có ngày sinh hai người
thì thêm nhịp năm cá nhân của cả hai năm đang xem.
"""
from __future__ import annotations

import datetime

from app.config import hom_nay_vn as _hom_nay_vn  # EN-1: ngày mặc định theo giờ VN
from app.calc import thanso, thanso_mo_rong as mr
from app.config import ENGINE_VERSION
from app.kb import store, thanso_v2 as kb
from app.kb.loi import L
from app.luangiai.thanso import _nghia_cua

THU_TU = ("duong_doi", "linh_hon", "nhan_cach", "su_menh")
TEN_VI_TRI = {"duong_doi": "Đường đời", "linh_hon": "Linh hồn", "nhan_cach": "Nhân cách", "su_menh": "Sứ mệnh"}


def _chi_so(nguoi: dict, quy_uoc: str = "tong_het") -> dict[str, int]:
    d, m, y = nguoi["ngay"], nguoi["thang"], nguoi["nam"]
    ten = (nguoi.get("ho_ten") or [None])[0]
    if ten:
        return thanso.chi_so_xac_dinh(ten, d, m, y, quy_uoc)
    return {"duong_doi": thanso.duong_doi(d, m, y, quy_uoc)}


QUAN_HE_MAC_DINH = "nguoi_yeu"


def _nhip(n: dict, nam: int) -> dict:
    so = thanso.nam_ca_nhan(n["ngay"], n["thang"], nam, "duong_lich")
    ng = store.nghia_nam_ca_nhan(so) or {}
    return {"so": so, "chu_de": ng.get("chu_de"), "y_nghia": ng.get("y_nghia")}


def luan_hop_doi(a: dict, b: dict, quan_he: str = QUAN_HE_MAC_DINH, nam_xem: int | None = None,
                 quy_uoc: str = "tong_het") -> dict:
    """Từ ngày sinh (+ tên nếu có) của hai người. `quy_uoc`: cách cộng Đường đời (TS-V3), cùng một cách cho cả hai."""
    kq = luan_hop_doi_tu_chi_so(_chi_so(a, quy_uoc), _chi_so(b, quy_uoc), quan_he)
    nam = nam_xem or _hom_nay_vn().year
    na, nb = _nhip(a, nam), _nhip(b, nam)
    # KT-2: hai người CÙNG số năm cá nhân thì không nói "hai nhịp khác nhau" (trước: câu ấy in cho mọi cặp).
    cach_doc = (L("tshd.nhip_cung", "Năm nay hai người cùng một nhịp năm cá nhân: dễ đồng lòng về việc nên ưu tiên, nhưng cũng dễ cùng bỏ sót một phía — hỏi thêm ý một người ngoài cuộc khi quyết việc lớn.")
                if na["so"] == nb["so"] else
                L("tshd.nhip_cach_doc", "Năm cá nhân của mỗi người năm nay — hai nhịp khác nhau thì một người muốn tiến, người kia "
                  "muốn chậm; biết trước để không trách nhau."))
    kq["nhip_nam"] = {"nam": nam, "a": na, "b": nb, "cung_nhip": na["so"] == nb["so"], "cach_doc": cach_doc}
    tt = theo_tuoi(a, b, quan_he, _hom_nay_vn())
    if tt:
        kq["theo_tuoi"] = tt
    # Hai tháng cuối năm: người xem cần cả nhịp của năm sắp tới (cùng phép tính, mốc 1/1 dương lịch).
    hom_nay = _hom_nay_vn()
    if nam == hom_nay.year and hom_nay.month >= 11:
        kq["nhip_nam"]["nam_toi"] = {"nam": nam + 1, "a": _nhip(a, nam + 1), "b": _nhip(b, nam + 1)}
    return kq


_QH_TUOI = {"nguoi_yeu": "nguoi_yeu", "ban_be": "ban_be", "dong_nghiep": "dong_nghiep", "sep": "sep", "gia_dinh": "gia_dinh"}
_MUC_TUOI = {"hop": "thuan", "binh_hoa": "binh", "can_dung_hoa": "de_y"}


def theo_tuoi(a: dict, b: dict, quan_he: str = QUAN_HE_MAC_DINH, hom_nay: datetime.date | None = None) -> dict | None:
    """KT-2 — "Hai người theo tuổi": ba lớp năm sinh (con giáp · bản mệnh nạp âm · can năm) của hai ngày sinh đã nhập.
    Chỉ GHÉP phép tính và lời có sẵn của "Xem lá số 2 người" (mức theo đúng ngưỡng của nó, lời ở kho `tuvi_hai_nguoi_kb` theo
    đúng loại quan hệ) — như "Nhà Tôi" (GD-2): KHÔNG lấy điểm, không gộp thành một mức. Năm sinh theo âm lịch Việt (Tết).
    Cặp người yêu có người chưa đủ 16 tuổi tròn thì không có khối này (TUOI-16). Ngôn ngữ chỉ đổi chữ (EN-1A)."""
    from app import config, ngon_ngu  # noqa: PLC0415
    from app.calc import lunar, tuoi_dan_gian as tdg  # noqa: PLC0415
    from app.calc import can_chi as cc  # noqa: PLC0415
    from app.luangiai import hoan_canh as hc, tuvi_hai_nguoi as hn  # noqa: PLC0415
    if quan_he not in _QH_TUOI:
        return None
    from app.kb import ten as ten_kb  # noqa: PLC0415
    hom_nay = hom_nay or _hom_nay_vn()
    ns = [datetime.date(x["nam"], x["thang"], x["ngay"]) for x in (a, b)]
    if quan_he == "nguoi_yeu" and min(hc.tuoi_tron(d, hom_nay) for d in ns) < config.TUOI_NGUOI_LON:
        return None
    nam_am = [lunar.solar_to_lunar(d.day, d.month, d.year, 7.0)[2] for d in ns]
    (can_a, chi_a), (can_b, chi_b) = (tdg.can_chi_nam(y) for y in nam_am)
    na_a, na_b = cc.nap_am(can_a, chi_a), cc.nap_am(can_b, chi_b)
    qh_hn = _QH_TUOI[quan_he]
    ten = {"chi": L("tshd.tuoi.chi", "Con giáp"), "menh": L("tshd.tuoi.menh", "Bản mệnh năm sinh"), "can": L("tshd.tuoi.can", "Can năm")}

    def lop(ma: str, ty: int, can_cu: str) -> dict:
        ket = hn._ket_luan(ty)
        y, nen = hn._loi(ma, ket, qh_hn)
        return {"ma": ma, "ten": ten[ma], "muc": _MUC_TUOI[ket], "y": y, "nen": nen, "can_cu": can_cu}

    tc, tch, th_ = (lambda x: ten_kb.ten("can", x)), (lambda x: ten_kb.ten("chi", x)), (lambda x: ten_kb.ten("hanh", x))
    tuoi = [f"{tc(can_a)} {tch(chi_a)}", f"{tc(can_b)} {tch(chi_b)}"]
    ds = [lop("chi", hn._chi(chi_a, chi_b)["ty"], L("tshd.tuoi.cc_chi", "Tuổi {a} ({na}) – {b} ({nb}), năm sinh theo âm lịch",
                                                  a=tuoi[0], na=nam_am[0], b=tuoi[1], nb=nam_am[1])),
          lop("menh", hn._menh(can_a, chi_a, can_b, chi_b)["ty"], L("tshd.tuoi.cc_menh", "Nạp âm {a} ({ha}) – {b} ({hb})",
                                                                    a=ten_kb.ten("nap_am", na_a["ten"]), ha=th_(na_a["hanh"]),
                                                                    b=ten_kb.ten("nap_am", na_b["ten"]), hb=th_(na_b["hanh"]))),
          lop("can", hn._can(can_a, can_b)["ty"], L("tshd.tuoi.cc_can", "Can năm {a} – {b}", a=tc(can_a), b=tc(can_b)))]
    th, dy = sum(x["muc"] == "thuan" for x in ds), sum(x["muc"] == "de_y" for x in ds)
    return {"lop": ds, "dem": {"thuan": th, "de_y": dy, "tong": len(ds)},
            "tuoi": tuoi, "quan_he_hn": qh_hn,
            "nguon": L("tshd.tuoi.nguon", "Cách xem tuổi cổ truyền: con giáp, nạp âm, can năm — cùng phép so của Xem lá số 2 người, ở đây không chấm điểm")}


def _trong_vai(so: int, vai: str) -> dict:
    return {"so": so, "vai_cua_ban": vai, **(kb.nguoi_trong_vai(so, vai) or {})}


def luan_hop_doi_tu_chi_so(cs_a: dict[str, int], cs_b: dict[str, int], quan_he: str = QUAN_HE_MAC_DINH) -> dict:
    """Từ các CON SỐ đã tính (dùng cho lời mời: link chỉ mang số, không mang ngày sinh)."""
    qh = kb.quan_he(quan_he)
    if qh is None:
        raise ValueError(f"quan_he không hợp lệ: {quan_he!r}")
    # Với sếp: người ấy (b) trong vai sếp, bạn (a) trong vai người cùng làm việc.
    vai_a = "dong_nghiep" if quan_he == "sep" else quan_he
    cap = mr.hop_doi(cs_a, cs_b)
    cac_cap = []
    for vt in THU_TU:
        if vt not in cap:
            continue
        n = kb.nghia_cap(cap[vt])
        cac_cap.append({
            "vi_tri": vt, "ten_vi_tri": L(f"thanso.vi_tri.{vt}", TEN_VI_TRI[vt]), "so_a": cs_a[vt], "so_b": cs_b[vt], "cap": cap[vt],
            "nghia": {"hoa": n["hoa"], "va": n["va"], "cung_lam": n["cung_lam"]} if n else None,
        })
    meta = kb.nghia_cap(cap["duong_doi"]) or {}

    def _nguoi(cs: dict) -> dict:
        ng = _nghia_cua(cs["duong_doi"])
        return {"duong_doi": cs["duong_doi"], "tu_khoa": ng["tu_khoa"] if ng else None}

    return {
        "engine_version": ENGINE_VERSION,
        "a": _nguoi(cs_a),
        "b": _nguoi(cs_b),
        "cac_cap": cac_cap,
        "quan_he": qh,
        "trong_vai": {"a": _trong_vai(cs_a["duong_doi"], vai_a), "b": _trong_vai(cs_b["duong_doi"], quan_he)},
        "cach_doc": L("tshd.cach_doc", "Không có điểm số hợp hay khắc. Mỗi cặp số cho thấy chỗ hai người dễ hoà, chỗ dễ va, "
                      "và một việc cụ thể nên cùng làm — để hai người tự nhìn lại cách mình đối xử với nhau."),
        "nguon": {k: meta.get(k) for k in ("source_id", "school_id", "trang_thai", "nguon")},
    }

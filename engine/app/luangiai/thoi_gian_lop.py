# -*- coding: utf-8 -*-
"""TG-V2 — các lớp của mỗi tháng trong "Thời gian tới của bạn" (RULES, tất định, không LLM).

Chỉ ghép CALC đã có (một bộ tính):
- con giáp: chi tháng theo tiết chứa ngày 15 (`huyen_khong.luu_nguyet_tai`) ↔ chi năm sinh âm lịch (`quan_he_chi`);
- phong thuỷ: sao bay của tháng × bốn hướng cát của mệnh quái (Bát trạch `bang_huong`) — góc hợp mệnh có sao tốt
  (vận 9: Cửu Tử vượng, Nhất Bạch sinh khí, Bát Bạch còn khá) và góc có Ngũ Hoàng / Nhị Hắc nên giữ yên;
- ngày đẹp: `hoang_lich.chon_ngay("khai_truong")` trong tháng dương, không xung tuổi, bỏ ngày kiêng dân gian;
- tháng nổi bật: ĐẾM lớp cùng thuận / cùng nhắc chậm (không điểm số).
Lời ở KB `thoi_gian_lop_kb.json` (nháp). Lớp tập quán / phong thuỷ KHÔNG đổi mức của tháng (mức chỉ từ Tử vi + Bát tự)."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

from app import ngon_ngu
from app.calc import huyen_khong as HK
from app.kb import dinh_dang, nap
from app.kb import ten as _tn
from app.kb.loi import L
from app.calc import phongthuy as P
from app.calc import tuoi_dan_gian as t
from app.luangiai.doi_song_chung import slug  # noqa: F401  (dùng lại ở thoi_gian_toi)

KB = json.loads((Path(__file__).parents[1] / "kb" / "data" / "thoi_gian_lop_kb.json").read_text(encoding="utf-8"))
SAO_TOT = (9, 1, 8)            # thứ tự ưu tiên ở vận 9
SAO_YEN = (5, 2)
PHUONG = {k: v[1] for k, v in HK.QUAI.items()}
TEN_LOP = KB["ten_lop"]          # bản Việt (giữ cho mã cũ); chữ theo ngôn ngữ: `ten_lop()`


def _kb() -> dict:
    """EN-ALL GĐ 8: KB theo ngôn ngữ lượt gọi (bản phủ `kb/data/<nn>/thoi_gian_lop_kb.json`); bản Việt = `KB`."""
    return KB if ngon_ngu.la_viet() else nap.doc("thoi_gian_lop_kb.json")


def ten_lop(ma: str) -> str:
    return _kb()["ten_lop"][ma]


def _h(ph: str) -> str:
    return _tn.ten("huong", ph)


def _c(chi: str) -> str:
    return _tn.ten("chi", chi)


def ten_tuoi(chi: str) -> str:
    """Con giáp của người đọc theo cách gọi của ngôn ngữ ("원숭이띠", "猴"); ngôn ngữ chưa khai bảng riêng → tên chi."""
    return ((nap.rieng("lich_rieng.json") or {}).get("tuoi") or {}).get(chi) or _c(chi)


def _s(ten_sao: str) -> str:
    return _tn.ten("sao_bay", ten_sao)


def con_giap_thang(chi_tuoi: str, chi_thang: str) -> dict:
    q = t.quan_he_chi(chi_tuoi, chi_thang) or "binh"
    o = _kb()["con_giap"][q]
    return {"quan_he": q, "loai": o["loai"], "nhan": o["nhan"].format(chi_thang=_c(chi_thang), chi_tuoi=ten_tuoi(chi_tuoi)),
            "loi": o["loi"]}


def _goc(cung: dict, quai: str | None, tranh: tuple | set = ()) -> tuple[dict | None, dict | None, list[str]]:
    """(góc hợp mệnh có sao tốt, góc sao tốt nhất bất kể mệnh, các phương nên giữ yên). `tranh` = phương cả năm đã dặn giữ yên: sao
    tháng có tốt cũng không gợi dùng góc ấy (xem năm trước, tháng sau)."""
    o = {PHUONG[k]: s for k, s in cung.items() if k != "Trung cung"}
    yen = [ph for ph, s in o.items() if s in SAO_YEN]
    bang = P.bang_huong(quai) if quai else {}
    hop = tot = None
    for s in SAO_TOT:
        ph = next((p for p, x in o.items() if x == s), None)
        if ph is None or ph in tranh:
            continue
        tot = tot or {"phuong": ph, "sao": s, "ten_sao": HK.SAO[s]}
        if quai and hop is None and P.du_nien(quai, ph)["cat"]:
            hop = {"phuong": ph, "sao": s, "ten_sao": HK.SAO[s], "du_nien": bang[ph]}
    return hop, tot, yen


def _loi_goc(hop, tot, khoa_hop="goc_hop", khoa_tot="goc_tot", **them) -> str:
    pt = _kb()["phong_thuy"]
    if hop:
        cau = pt[khoa_hop].format(phuong=_h(hop["phuong"]), y=pt["sao_tot"][str(hop["sao"])], **them)
    elif tot:
        cau = pt[khoa_tot].format(phuong=_h(tot["phuong"]), y=pt["sao_tot"][str(tot["sao"])], **them)
    else:
        cau = ""
    return cau


def phong_thuy_thang(giua: dt.date, quai: str | None) -> dict:
    ln = HK.luu_nguyet_tai(giua)
    from app.luangiai.nam_tong_quan import _lap_xuan  # noqa: PLC0415
    sao_nam = HK.luu_nien(giua.year if giua >= _lap_xuan(giua.year) else giua.year - 1)["cung"]
    hop, tot, yen = _goc(ln["cung"], quai, {PHUONG[k] for k, s in sao_nam.items() if k != "Trung cung" and s in SAO_YEN})
    pt = _kb()["phong_thuy"]
    chinh = _loi_goc(hop, tot)
    ten_yen = {PHUONG[k]: HK.SAO[s] for k, s in ln["cung"].items() if k != "Trung cung" and s in SAO_YEN}
    loi_yen = (pt["goc_yen"].format(phuong=_h(yen[0])) if len(yen) == 1 else
               pt["goc_yen_hai"].format(a=_h(yen[0]), b=_h(yen[1])) if len(yen) >= 2 else "")
    thieu = "" if quai else pt["thieu_gioi"]
    return {"chi_thang": ln["chi_thang"], "goc_hop": hop, "goc_tot": tot, "yen": yen,
            "loi_chinh": chinh, "loi_yen": loi_yen, "loi_thieu": thieu,
            "loi": " ".join(x for x in (chinh, loi_yen, thieu) if x),
            "can_cu": L("tgl.can_cu_thang", "Sao tháng {chi} (Huyền Không, trung cung {tam})", chi=_c(ln['chi_thang']), tam=_s(HK.SAO[ln['tam']]))
                      + _chi_tiet(hop, tot, ten_yen) + (L("tgl.quai", "; mệnh quái {quai} (Bát trạch)", quai=_tn.ten("quai", quai)) if quai else "")}


def _chi_tiet(hop, tot, ten_yen: dict) -> str:
    g = hop or tot
    ra = [L("tgl.toi", "{sao} tới {phuong}", sao=_s(g['ten_sao']), phuong=_h(g['phuong']))
          + (L("tgl.du_nien", " — {du_nien} của mệnh", du_nien=_tn.ten("du_nien", hop['du_nien'])) if hop else "")] if g else []
    ra += [L("tgl.toi", "{sao} tới {phuong}", sao=_s(s), phuong=_h(ph)) for ph, s in ten_yen.items()]
    return ": " + dinh_dang.ke(ra) if ra else ""


def phong_thuy_nam(nam: int, quai: str | None) -> dict | None:
    if not quai:
        return None
    ln = HK.luu_nien(nam)
    hop, tot, yen = _goc(ln["cung"], quai)
    loi = _loi_goc(hop, tot, "nam_goc_hop", "nam_goc_tot", nam=nam)
    if not loi:
        return None
    ten_yen = {PHUONG[k]: HK.SAO[s] for k, s in ln["cung"].items() if k != "Trung cung" and s in SAO_YEN}
    return {"goc_hop": hop, "goc_tot": tot, "yen": yen, "loi": loi,
            "can_cu": _kb()["phong_thuy"]["nam_can_cu"].format(nam=nam, tam=_s(HK.SAO[ln["tam"]]), quai=_tn.ten("quai", quai),
                                                            chi_tiet=_chi_tiet(hop, tot, ten_yen))}


def ngay_dep_thang(nam: int, thang: int, ngay_sinh: dt.date, so: int = 3, tu_ngay: dt.date | None = None,
                   *, tz_lich: float | None = None, viec: str = "khai_truong") -> list[dict]:
    from app.luangiai import hoang_lich as hl  # noqa: PLC0415

    tu = max(dt.date(nam, thang, 1), tu_ngay or dt.date.min)          # tháng đang đi: bỏ ngày đã qua
    den = dt.date(nam + (thang == 12), thang % 12 + 1, 1) - dt.timedelta(days=1)
    if tu > den:
        return []
    kq = hl.chon_ngay(viec, tu, den, ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, tz_lich=tz_lich)
    tot = [x for x in kq["ngay"] if not x.get("ky_dan_gian") and x.get("quan_he_tuoi") != "xung"
           and (x.get("hoang_dao") or len(x.get("diem_cong", [])) >= 2)]
    if len(tot) < so:                          # tháng ít ngày hoàng đạo → bổ sung ngày đủ điều kiện còn lại
        tot += [x for x in kq["ngay"] if x not in tot and not x.get("ky_dan_gian") and x.get("quan_he_tuoi") != "xung"]
    return sorted(tot[:so], key=lambda x: x["ngay"])


def _dm(iso: str) -> str:
    if not ngon_ngu.la_viet():
        from app.luangiai import lich_hien  # noqa: PLC0415
        return lich_hien.dm(dt.date.fromisoformat(iso))
    y, m, d = iso.split("-")
    return f"{int(d)}/{int(m)}"


def lop_thang(thang: int, nam: int, ngay_sinh: dt.date, quai: str | None, tu_ngay: dt.date | None = None,
              *, tz_lich: float | None = None, cao: bool = False) -> dict:
    """`cao` (RIÊNG-1): người từ 60 tuổi — ngày đẹp chọn cho đi xa, họp mặt (xuất hành) thay khai trương."""
    from app.luangiai import tuoi_dan_gian as tdg  # noqa: PLC0415

    giua = dt.date(nam, thang, 15)
    chi_tuoi = t.can_chi_nam(tdg.nam_am_sinh(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, tz_lich=tz_lich))[1]
    pt = phong_thuy_thang(giua, quai)
    # DUYET-13: tháng đang đi (đã qua một phần) → hàng "ngày đẹp" nói "từ nay tới hết tháng không còn…", không nói cả tháng.
    dang_di = bool(tu_ngay and tu_ngay > dt.date(nam, thang, 1) and (tu_ngay.year, tu_ngay.month) == (nam, thang))
    return {"thang": f"{thang}/{nam}", "chi_thang": pt["chi_thang"], "chi_tuoi": chi_tuoi, "dang_di": dang_di, "cao": cao,
            "con_giap": con_giap_thang(chi_tuoi, pt["chi_thang"]), "phong_thuy": pt,
            "ngay_dep": ngay_dep_thang(nam, thang, ngay_sinh, tu_ngay=tu_ngay, tz_lich=tz_lich,
                                      viec="xuat_hanh" if cao else "khai_truong")}


def _kn(o: dict) -> dict:
    if o.get("cao"):
        from app.luangiai import loi_cao_tuoi  # noqa: PLC0415
        return loi_cao_tuoi.ngay_dep()
    return _kb()["ngay_dep"]


def hang_lop(o: dict, truoc: dict | None = None, da_noi: set | None = None) -> list[dict]:
    """Ba hàng lớp (con giáp · phong thuỷ · ngày đẹp) cho hộp tháng; mỗi hàng {ma, nhan, loi, loai?}. `truoc` = lớp
    của tháng trước — EN-2 (ND-8): câu "góc … nên giữ yên" chỉ nói khi khác tháng trước (trước lặp 150 lần/10 hồ sơ);
    thiếu giới tính thì lời mời bổ sung chỉ nói ở tháng đầu. DUYET-13: `da_noi` (tập dùng chung cho cả bài) → con giáp "bình
    thường" từ lần hai chỉ giữ nhãn; câu góc hợp chỉ giải thích đủ một lần (khỏi khuyên dời bàn mỗi tháng)."""
    cg, pt, nd = o["con_giap"], o["phong_thuy"], o["ngay_dep"]
    kn = _kn(o)
    if ngon_ngu.la_viet():
        ds = dinh_dang.ke(L("tgl.ngay_am", "{ngay} (âm {am})", ngay=_dm(x['ngay']), am=x['am']) for x in nd)
    else:
        from app.luangiai import lich_hien as _lh  # noqa: PLC0415
        ds = dinh_dang.ke(L("tgl.ngay_am", "{ngay} (âm {am})", ngay=_dm(x['ngay']), am=_lh.am_chu(x['am'], co_tien_to=False)) for x in nd)
    yen = pt.get("yen") or []
    if not truoc:
        cau_yen = pt.get("loi_yen") or ""
    elif set(yen) == set(((truoc or {}).get("phong_thuy") or {}).get("yen") or []):
        cau_yen = L("tgl.yen_nhu_truoc", "Các góc nên giữ yên như tháng trước.") if yen else ""
    else:                     # đã giải thích "giữ yên" ở tháng đầu → các tháng sau chỉ nêu góc
        cau_yen = L("tgl.yen", "Góc nên giữ yên: {ds}.", ds=L("tgl.va", " và ").join(_h(x) for x in yen)) if yen else ""
    loi_cg, loi_goc = cg["loi"], pt.get("loi_chinh", pt["loi"])
    if da_noi is not None:
        if cg["quan_he"] == "binh":
            loi_cg = "" if "cg_binh" in da_noi else loi_cg
            da_noi.add("cg_binh")
        loai_goc = "goc_hop" if pt["goc_hop"] else "goc_tot" if pt["goc_tot"] else None
        if loai_goc and loai_goc in da_noi:
            loi_goc = _kb()["phong_thuy"][loai_goc + "_ngan"].format(phuong=_h(pt[loai_goc]["phuong"]))
        da_noi.add(loai_goc)
    loi_pt = " ".join(x for x in (loi_goc, cau_yen,
                                   pt.get("loi_thieu") if not truoc else "") if x)
    return [
        {"ma": "con_giap", "nhan": ten_lop("con_giap"), "tieu": cg["nhan"], "loi": loi_cg, "loai": cg["loai"]},
        {"ma": "phong_thuy", "nhan": ten_lop("phong_thuy"), "loi": loi_pt or pt["loi"],
         "loai": "thuan" if pt["goc_hop"] else "trung"},
        {"ma": "ngay_dep", "nhan": ten_lop("ngay_dep"), "loi": kn["loi"].format(ds=ds) if nd else kn["khong_con" if o.get("dang_di") else "khong_co"],
         "loai": "trung"},
    ]


def _han_chi(chi: str) -> str:
    """Chữ Hán của một chi — tháng chi tiếng Hàn đọc trùng tháng dương ("유월" = tháng Dậu lẫn tháng 6)."""
    return (_tn.muc("chi", chi) or {}).get("han") or ""


def can_cu_lop(o: dict) -> list[str]:
    return [L("tgl.can_cu_cg", "Con giáp: tháng {chi} (tháng theo tiết chứa ngày 15) – tuổi {tuoi}", chi=_c(o['chi_thang']), han=_han_chi(o['chi_thang']), tuoi=ten_tuoi(o['chi_tuoi'])),
            o["phong_thuy"]["can_cu"], _kn(o)["can_cu"]]


def tin_hieu(o: dict, muc_tv: str | None, muc_bt: str | None) -> dict:
    """Lớp nói thuận / lớp nhắc chậm của một tháng (để đếm, không chấm điểm)."""
    dau, cham = [], []
    if o["con_giap"]["loai"] == "thuan":
        dau.append(L("tgl.th.cg_hop", "con giáp hợp tuổi"))
    elif o["con_giap"]["quan_he"] == "xung":
        cham.append(L("tgl.th.xung", "tháng xung tuổi"))
    if o["phong_thuy"]["goc_hop"] and o["phong_thuy"]["goc_hop"]["sao"] == 9:
        dau.append(L("tgl.th.goc", "góc nhà hợp bạn đón sao tốt"))
    for ma, m in (("tuvi", muc_tv), ("battu", muc_bt)):
        if m == "thuan":
            dau.append(L(f"tgl.th.{ma}.thuan", {"tuvi": "Tử vi", "battu": "Bát tự"}[ma] + " thuận"))
        elif m == "can_chu_dong":
            cham.append(L(f"tgl.th.{ma}.cham", {"tuvi": "Tử vi", "battu": "Bát tự"}[ma] + " cần lưu ý"))
    return {"thang": o["thang"], "dau": dau, "cham": cham, "va_cham": o["con_giap"]["quan_he"] in ("hinh", "hai")}


def _ngay_hop(o: dict) -> str:
    """Ngày đẹp để hẹn việc của tháng: ưu tiên ngày nằm TRONG tháng tiết đã chấm (tháng tiết chứa ngày 15) — ngày 1–5 dương lịch thường
    còn thuộc tháng tiết trước, mức của nó là của tháng trước."""
    chi = o["chi_thang"]
    trong = [x for x in o["ngay_dep"] if HK.luu_nguyet_tai(dt.date.fromisoformat(x["ngay"]))["chi_thang"] == chi]
    return _dm((trong or o["ngay_dep"])[0]["ngay"])


def viec_chinh(o: dict, hop_de: str | None = None, th: dict | None = None, chon_ngay: bool = True) -> str:
    """MỘT việc nên làm của tháng (EN-2 ND-8): tháng xung tuổi → giấy tờ, chưa vội ký; có ngày đẹp → việc quan trọng đặt
    vào ngày ấy; không thì việc tháng cá nhân gợi ý. Chỉ ghép dữ kiện đã tính. DUYET-13: `th` = `tin_hieu` của tháng —
    từ hai lớp nhắc chậm (kể cả khi có lớp thuận, vì hộp "hai lá số cùng nhắc đi chậm" nói cùng tháng) thì không giục đặt
    việc quan trọng nhất vào tháng ấy."""
    if o["con_giap"]["quan_he"] == "xung":
        return L("tgl.viec.xung", "Việc lớn trong tháng: đọc kỹ giấy tờ, chưa vội ký, hẹn thêm một ngày suy nghĩ.")
    if th and len(th["cham"]) >= 2:
        if o["ngay_dep"]:
            return L("tgl.viec.cham_ngay", "Việc lớn dời được thì để sang tháng khác; buộc làm trong tháng thì chọn ngày {ngay}, "
                     "chuẩn bị kỹ giấy tờ và nhờ sẵn người hỗ trợ.", ngay=_ngay_hop(o))
        return L("tgl.viec.cham", "Việc lớn dời được thì để sang tháng khác; buộc làm trong tháng thì chuẩn bị kỹ giấy tờ và "
                 "nhờ sẵn người hỗ trợ.")
    if o["ngay_dep"] and (chon_ngay or not hop_de):       # nghỉ ngơi, khép việc cũ là việc của cả tháng, không đặt vào một ngày
        return (L("tgl.viec.ngay_de", "Việc quan trọng nhất tháng ({de}) nên đặt vào ngày {ngay}.", de=hop_de, ngay=_ngay_hop(o)) if hop_de
                else L("tgl.viec.ngay", "Việc quan trọng nhất tháng nên đặt vào ngày {ngay}.", ngay=_ngay_hop(o)))
    return L("tgl.viec.danh", "Dành tháng này cho: {de}.", de=hop_de) if hop_de else ""


def di_cham(th: dict) -> bool:
    """Tháng được tóm là "nên đi chậm": ≥ 2 lớp nhắc chậm, không lớp nào thuận (cùng luật `tom_lai`, `xep_thang`)."""
    return len(th["cham"]) >= 2 and not th["dau"]


def tom_lai(th: dict) -> str:
    """Một câu tóm các lớp của tháng (chỉ nêu lớp đã tính, không chấm điểm). EN-2: "tháng thuận" / "nên đi chậm" chỉ khi
    ≥ 2 lớp cùng chiều và không lớp nào ngược — một lớp thì nói đúng là một điểm."""
    dau, cham = th["dau"], th["cham"]
    if len(dau) >= 2 and not cham:
        return L("tgl.tom.thuan", "Tóm lại: tháng thuận — {ds}.", ds=dinh_dang.ke(dau))
    if di_cham(th):
        return L("tgl.tom.cham", "Tóm lại: tháng nên đi chậm một nhịp — {ds}.", ds=dinh_dang.ke(cham))
    if dau and not cham:
        return L("tgl.tom.mot_thuan", "Tóm lại: tháng đều nhịp, có một điểm thuận ({x}).", x=dau[0])
    if cham and not dau:
        return L("tgl.tom.mot_cham", "Tóm lại: tháng đều nhịp, có một điều nên để ý ({x}).", x=cham[0])
    if dau and cham:
        return L("tgl.tom.ca_hai", "Tóm lại: có điểm thuận ({a}) lẫn điều nhắc chậm ({b}) — việc lớn nên chuẩn bị kỹ.",
                 a=dinh_dang.ke(dau), b=dinh_dang.ke(cham))
    if th.get("va_cham"):       # tháng hình / hại với tuổi: không đếm là lớp nhắc chậm, nhưng hàng con giáp đang nhắc lời nói
        return L("tgl.tom.va_cham", "Tóm lại: tháng đều nhịp, chỉ cần để ý lời ăn tiếng nói.")
    return L("tgl.tom.deu", "Tóm lại: tháng đều nhịp, không cách xem nào lệch hẳn — cứ theo việc tháng cá nhân gợi ý.")


def xep_thang(ds: list[dict], toi_da: int = 3) -> tuple[list[dict], list[dict]]:
    """Tháng hội ≥ 2 lớp thuận và không lớp nào nhắc chậm; tháng ≥ 2 lớp nhắc chậm và không lớp nào thuận."""
    thuan = sorted((x for x in ds if len(x["dau"]) >= 2 and not x["cham"]), key=lambda x: -len(x["dau"]))
    cham = sorted((x for x in ds if len(x["cham"]) >= 2 and not x["dau"]), key=lambda x: -len(x["cham"]))
    return thuan[:toi_da], cham[:toi_da]

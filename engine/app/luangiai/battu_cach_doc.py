# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — khối "Các cách đọc" của báo cáo Bát tự đời sống, chương "Năng lượng của bạn" (phương án C, 2026-11-30).

Bát tự vốn đã chấm theo HAI cách lấy dụng thần (cân sức · theo tháng sinh) và không tự chọn. Khối này đặt ba trường phái
cạnh nhau, mỗi thẻ ghi rõ sách, và thêm cách thứ ba mà bài luận chưa dùng:

  · `can_suc`    — Trích Thiên Tủy (phép phù ức, thang điểm của hệ thống) — chính là "cách 1" của báo cáo;
  · `thang_sinh` — Tử Bình Chân Thuyên (cách cục theo tháng sinh, tóm ý) + câu Uyên Hải Tử Bình về thập thần của cách
                   (nguyên văn, đã khớp kho nguồn) — chính là "cách 2";
  · `theo_mua`   — Cùng Thông Bảo Giám (bảng điều hậu 120 ô, nguyên văn đã đối chiếu): can sách chọn cho đúng nhật chủ ×
                   tháng sinh. Trước đây chỉ hiện ở lá số, chưa vào bài luận.

`gap_nhau` chỉ so các HÀNH mỗi cách gọi tên (giao / khác) — không tự chọn cách, không đổi mức, không đổi hộp hay mã.
Mỗi thẻ có `ma_mau` `ds.bt.ngu_hanh.cd.<cs|ts|tm>.<…>`; người dùng đã chọn "cách chính" (BT-DC) thì web đưa thẻ ấy lên
trước. Chỉ bản Việt (lời mùa, tóm ý cách cục chưa có bản Anh đủ).
"""
from __future__ import annotations

import re

from app import ngon_ngu
from app.calc import battu_mo_rong
from app.kb import battu_kb, ten as _ten
from app.kb.loi import L
from app.luangiai import tuvi_cach_doc as tcd
from app.luangiai.doi_song_chung import slug

NHAN = {"can_suc": "Cân sức", "thang_sinh": "Theo tháng sinh", "theo_mua": "Theo mùa sinh"}
PHAI_PHIEU = {"can_suc": "trich_thien_tuy", "thang_sinh": "tu_binh_chan_thuyen", "theo_mua": "cung_thong_bao_giam"}
_VIET_TAT = {"can_suc": "cs", "thang_sinh": "ts", "theo_mua": "tm"}
CACH_PHAI = {"cach_1": "can_suc", "cach_2": "thang_sinh"}      # "cách chính" BT-DC → thẻ đưa lên trước
_SUC = {"vượng": "manh", "nhược": "yeu", "trung hoà": "can_bang"}
_MUA = {"xuan": "mùa xuân", "ha": "mùa hạ", "thu": "mùa thu", "dong": "mùa đông"}
_VIET_RX = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)


def _ma(phai: str, *phan: str) -> str:
    return (".".join(["ds", "bt", "ngu_hanh", "cd", _VIET_TAT[phai], *(slug(p) or "x" for p in phan)]))[:60].rstrip("._")


def _ds(ds: list[str]) -> str:
    return ", ".join(_ten.ten("hanh", x) for x in ds)


def _nhan(phai: str) -> str:
    return L(f"bt.cd.nhan.{phai}", NHAN[phai])


def _mua(ma: str) -> str:
    return L(f"bt.cd.mua.{ma}", _MUA[ma])


def _hop_ngon_ngu(s: str | None) -> str | None:
    """Giữ chuỗi KB nếu ở bản Việt hoặc bản ngôn ngữ khác đã có bản dịch sạch (không rơi về chữ Việt)."""
    if not s:
        return None
    if ngon_ngu.la_viet() or not _VIET_RX.search(s):
        return s
    return None


_SUC_LOI = {"manh": "khá vững", "yeu": "khá mỏng", "can_bang": "vừa phải"}


def the_can_suc(ls: dict, pt: dict) -> dict:
    """CHỈ phần phù ức của Trích Thiên Tủy (cân mạnh yếu) — "cách 1" của báo cáo còn gộp điều hậu, phần ấy đã có thẻ
    "Theo mùa sinh" riêng nên không đếm hai lần. Lời không thuật ngữ; số đo + tên phép ở `can_cu`."""
    th = ls["than"]
    pu = ls["dung_than"]["phu_uc"]
    h = list(pu["hanh"])
    suc = _SUC.get(th["ket_luan"], "can_bang")
    suc_loi = L(f"bt.cd.suc.{suc}", _SUC_LOI[suc])
    # "Sức tự thân" — không viết "ngày sinh có sức yếu" (dễ đọc thành sức khoẻ yếu).
    if h:
        loi = L("bt.cd.cs.loi_co", "Sức tự thân trong lá số của bạn {suc}. Cân theo sức ấy, nên dựa thêm vào {hanh}.",
                suc=suc_loi, hanh=_ds(h))
    else:
        loi = L("bt.cd.cs.loi_khong", "Sức tự thân trong lá số của bạn {suc}. Cân theo sức ấy, chưa cần bù hành nào rõ.",
                suc=suc_loi)
    if ngon_ngu.la_viet():
        can_cu = [f"Thân {th['ket_luan']}: tỉ lệ trợ lực {th['ti_le']:.2f}".replace(".", ","),
                  f"Phù ức: {pu.get('giai_thich') or ''}".rstrip(": ")]
    else:
        can_cu = [
            L("bt.cd.cs.cu_than", "Thân {ket_luan}: tỉ lệ trợ lực {ti_le}",
              ket_luan=_ten.ten("than_vuong", th["ket_luan"]), ti_le=f"{th['ti_le']:.2f}"),
            (L("bt.cd.cs.cu_pu_co", "Phù ức: dựa thêm vào {hanh}", hanh=_ds(h)) if h
             else L("bt.cd.cs.cu_pu_khong", "Phù ức: phân bổ tương đối cân bằng")),
        ]
    ra = {"phai": "can_suc", "tieu_de": L("bt.cd.cs.tieu_de", "Cân sức mạnh yếu của ngày sinh"), "loi": loi, "hanh": h,
          "nguon": L("bt.cd.cs.nguon", "Trích Thiên Tủy — phép phù ức"), "trang": None,
          "can_cu": can_cu,
          "ma_mau": _ma("can_suc", "+".join(h) or "can")}
    # Câu nguyên văn Trích Thiên Tủy theo sức thân (KB `battu_kb.co_van_phu_uc.<manh|yeu|can_bang>`, chờ nạp —
    # docs/YEU-CAU-NAP-SACH-CACH-DOC.md việc C2). Chưa có → thẻ không có dòng trích.
    cv = (battu_kb._d().get("co_van_phu_uc") or {}).get(suc)
    if cv and cv.get("han"):
        y_cv = _hop_ngon_ngu(cv.get("y"))
        if ngon_ngu.la_viet() or (y_cv and str(y_cv).strip()):
            ra["trich"] = {"han": cv["han"], "sach": L("bt.cd.sach.ttt", "Trích Thiên Tủy"),
                           "y": cv.get("y") if (ngon_ngu.la_viet() and y_cv is None) else y_cv}
    return ra


def the_thang_sinh(ls: dict, pt: dict) -> dict | None:
    cc = ls["dung_than"]["cach_cuc"]
    kbc = battu_kb.cach_cuc_tbct(cc["ma"]) or {}
    h2 = pt["cach_2"]["hanh"]
    ten_cc = _ten.ten("cach_cuc_bt", cc["ten"])
    dt_loi = _hop_ngon_ngu(kbc.get("doi_thuong"))
    y_loi = _hop_ngon_ngu(kbc.get("y"))
    hy_loi = _hop_ngon_ngu(kbc.get("hy"))
    ky_loi = _hop_ngon_ngu(kbc.get("ky"))
    # Câu đầu thẻ là lời đời thường (`doi_thuong`); câu tóm có thuật ngữ (`y`) chỉ ở "Vì sao nói vậy".
    dau = dt_loi or y_loi or (None if ngon_ngu.la_viet() else L("bt.cd.ts.du_phong", "Theo tháng sinh, lá số thuộc {ten}.", ten=ten_cc))
    goi_y = L("bt.cd.ts.goi_y", "Với lá số của bạn, cách này gợi ý dựa vào {hanh}.", hanh=_ds(h2)) if h2 else None
    phan = [x for x in (dau, goi_y) if x]
    if not phan:
        return None
    can_cu = [x for x in (y_loi if dt_loi else None,
                          L("bt.cd.ts.hy", "Sách dặn nên có: {hy}", hy=hy_loi.rstrip(".")) if hy_loi else None,
                          L("bt.cd.ts.ky", "Nên tránh: {ky}", ky=ky_loi.rstrip(".")) if ky_loi else None) if x]
    ra = {"phai": "thang_sinh", "tieu_de": L("bt.cd.ts.tieu_de", "Lá số thuộc {ten}", ten=ten_cc), "loi": " ".join(phan), "hanh": list(h2),
          "can_cu": can_cu,
          "nguon": L("bt.cd.ts.nguon", "Tử Bình Chân Thuyên — ban biên tập tóm ý"), "trang": None, "ma_mau": _ma("thang_sinh", cc["ma"])}
    # Ưu tiên câu Tử Bình Chân Thuyên của đúng cách (KB `cach_cuc_tbct.<ma>.trich`, chờ nạp — việc C1); chưa có thì câu
    # Uyên Hải Tử Bình về thập thần của cách (đã khớp kho nguồn).
    tr = (kbc.get("trich") or [None])[0]
    cv = (battu_kb._d().get("co_van_thap_than") or {}).get(cc.get("thap_than") or "")
    if tr and tr.get("han"):
        y_tr = _hop_ngon_ngu(tr.get("y"))
        if ngon_ngu.la_viet() or (y_tr and str(y_tr).strip()):
            ra["trich"] = {"han": tr["han"], "sach": L("bt.cd.sach.tbct", "Tử Bình Chân Thuyên"),
                           "y": tr.get("y") if (ngon_ngu.la_viet() and y_tr is None) else y_tr}
    elif cv and cv.get("han"):
        y_cv = _hop_ngon_ngu(cv.get("y"))
        if ngon_ngu.la_viet() or (y_cv and str(y_cv).strip()):
            ra["trich"] = {"han": cv["han"][0], "sach": L("bt.cd.sach.uhtb", "Uyên Hải Tử Bình"),
                           "y": cv["y"] if (ngon_ngu.la_viet() and y_cv is None) else y_cv}
    return ra


def the_theo_mua(ls: dict) -> dict | None:
    nc, chi = ls["nhat_chu"]["can"], ls["tru"][1]["chi"]
    b = battu_kb.dieu_hau(nc, chi)
    if not b or not b.get("can"):
        return None
    d = battu_mo_rong.dieu_hau_ctbg(ls, b["can"])
    # Lời chỉ dựng từ THỨ TỰ can của chính ô sách (không mượn câu mùa chung của nhật chủ — có ô sách chọn khác câu ấy).
    hanh = list(dict.fromkeys(x["hanh"] for x in d["chi_tiet"]))
    co = [x["hanh"] for x in d["chi_tiet"] if x["thau"] or x["tang"]]
    mua = _mua(d["mua"])
    chuoi_h = L("bt.cd.tm.roi", ", rồi ").join(_ten.ten("hanh", x) for x in hanh)
    # Ô sách tra theo can ngày × tháng sinh (mùa), không phải "đúng ngày tháng" — lời nói theo mùa cho khỏi hiểu lầm.
    loi = (L("bt.cd.tm.loi_dau", "Theo {mua} bạn sinh, sách chọn trước hết {chuoi}.", mua=mua, chuoi=chuoi_h) + " "
           + (L("bt.cd.tm.co", "Lá số của bạn đã có sẵn {hanh}.", hanh=_ds(list(dict.fromkeys(co)))) if co
              else L("bt.cd.tm.khong", "Lá số của bạn chưa có hành nào trong số ấy.")))
    can_cu = [
        L("bt.cd.tm.cu_thau", "{can} ({hanh}, {tt}): lộ ra thiên can",
          can=_ten.ten("can", x["can"]), hanh=_ten.ten("hanh", x["hanh"]), tt=_ten.ten("thap_than", x["thap_than"]))
        if x["thau"] else
        L("bt.cd.tm.cu_tang", "{can} ({hanh}, {tt}): tàng trong địa chi",
          can=_ten.ten("can", x["can"]), hanh=_ten.ten("hanh", x["hanh"]), tt=_ten.ten("thap_than", x["thap_than"]))
        if x["tang"] else
        L("bt.cd.tm.cu_khong", "{can} ({hanh}, {tt}): không có",
          can=_ten.ten("can", x["can"]), hanh=_ten.ten("hanh", x["hanh"]), tt=_ten.ten("thap_than", x["thap_than"]))
        for x in d["chi_tiet"]
    ]
    y_dh = _hop_ngon_ngu(b.get("y"))
    return {"phai": "theo_mua", "tieu_de": L("bt.cd.tm.tieu_de", "Sinh tháng {chi}, {mua}", chi=_ten.ten("chi", chi), mua=mua),
            "loi": loi, "hanh": hanh,
            "nguon": L("bt.cd.tm.nguon", "Cùng Thông Bảo Giám"), "trang": None, "can_cu": can_cu,
            # `y` = nghĩa của chính ô sách (KB `battu_dieu_hau.y.<can>.<chi>`, chờ nạp — việc C3).
            "trich": ({"han": b["trich"], "sach": L("bt.cd.sach.ctbg", "Cùng Thông Bảo Giám"), **({"y": y_dh} if y_dh else {})}
                      if b.get("trich") and (ngon_ngu.la_viet() or (y_dh and str(y_dh).strip())) else None),
            "ma_mau": _ma("theo_mua", nc, chi)}


def gap_nhau(the: list[dict]) -> str | None:
    """So các hành từng cách gọi tên: chung → nói chung; không chung → nêu từng cách. < 2 cách có hành → None."""
    co = [t for t in the if t.get("hanh")]
    if len(co) < 2:
        return None
    chung = [h for h in co[0]["hanh"] if all(h in t["hanh"] for t in co[1:])]
    if chung:
        return L("bt.cd.gap.chung", "Các cách đọc cùng nhắc tới {hanh}.", hanh=_ds(chung))
    hai = []
    for i, a in enumerate(co):
        for b in co[i + 1:]:
            g = [h for h in a["hanh"] if h in b["hanh"]]
            if g:
                hai.append(L("bt.cd.gap.mot_phan_muc", "{a} và {b} cùng nhắc {hanh}",
                             a=_nhan(a["phai"]).lower(), b=_nhan(b["phai"]).lower(), hanh=_ds(g)))
    if hai:
        return L("bt.cd.gap.mot_phan", "Các cách đọc không trùng hết: {ds}. Hệ thống không chọn thay.", ds="; ".join(hai))
    return L(
        "bt.cd.gap.khac",
        "Mỗi cách đọc gợi ý một hướng khác: {ds}. Hệ thống không chọn thay; thử từng hướng trong vài tuần và giữ hướng bạn thấy hợp.",
        ds="; ".join(f"{_nhan(t['phai']).lower()} — {_ds(t['hanh'])}" for t in co),
    )


def ap(ds: list[dict], ls: dict, pt: dict, trong_so: dict | None = None, ca_nhan: dict | None = None) -> bool:
    """Gắn `cach_doc` vào chương "ngu_hanh". → có gắn hay không."""
    c = next((x for x in ds if x.get("ma") == "ngu_hanh"), None)
    if not c:
        return False
    the = [t for t in (the_can_suc(ls, pt), the_thang_sinh(ls, pt), the_theo_mua(ls)) if t]
    for t in the:
        t["nhan"] = _nhan(t["phai"])
        t["phai_phieu"] = PHAI_PHIEU[t["phai"]]
        if t.get("trich") is None:
            t.pop("trich", None)
    c["cach_doc"] = {"the": tcd._hoc(the, trong_so, ca_nhan), "gap_nhau": gap_nhau(the),
                     "cach_phai": dict(CACH_PHAI)}
    return True

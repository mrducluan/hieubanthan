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

from app import ngon_ngu
from app.calc import battu_mo_rong
from app.kb import battu_kb
from app.luangiai import tuvi_cach_doc as tcd
from app.luangiai.doi_song_chung import slug

NHAN = {"can_suc": "Cân sức", "thang_sinh": "Theo tháng sinh", "theo_mua": "Theo mùa sinh"}
PHAI_PHIEU = {"can_suc": "trich_thien_tuy", "thang_sinh": "tu_binh_chan_thuyen", "theo_mua": "cung_thong_bao_giam"}
_VIET_TAT = {"can_suc": "cs", "thang_sinh": "ts", "theo_mua": "tm"}
CACH_PHAI = {"cach_1": "can_suc", "cach_2": "thang_sinh"}      # "cách chính" BT-DC → thẻ đưa lên trước
_SUC = {"vượng": "manh", "nhược": "yeu", "trung hoà": "can_bang"}
_MUA = {"xuan": "mùa xuân", "ha": "mùa hạ", "thu": "mùa thu", "dong": "mùa đông"}


def _ma(phai: str, *phan: str) -> str:
    return (".".join(["ds", "bt", "ngu_hanh", "cd", _VIET_TAT[phai], *(slug(p) or "x" for p in phan)]))[:60].rstrip("._")


def _ds(ds: list[str]) -> str:
    return ", ".join(ds)


def the_can_suc(ls: dict, pt: dict) -> dict:
    th = ls["than"]
    h1 = pt["cach_1"]["hanh"]
    loi = (f"Sức tự thân của bạn {th['ket_luan']} (tỉ lệ trợ lực {th['ti_le']:.2f}). ".replace("0.", "0,")
           + (f"Theo cách này, nên dựa thêm vào {_ds(h1)}." if h1 else "Theo cách này, sức đã khá cân, chưa cần bù hành nào rõ."))
    ra = {"phai": "can_suc", "tieu_de": "Cân sức mạnh yếu của ngày sinh", "loi": loi, "hanh": list(h1),
          "nguon": "Trích Thiên Tủy — phép phù ức (thang điểm của hệ thống)", "trang": None,
          "ma_mau": _ma("can_suc", "+".join(h1) or "can")}
    # Câu nguyên văn Trích Thiên Tủy theo sức thân (KB `battu_kb.co_van_phu_uc.<manh|yeu|can_bang>`, chờ nạp —
    # docs/YEU-CAU-NAP-SACH-CACH-DOC.md việc C2). Chưa có → thẻ không có dòng trích.
    cv = (battu_kb._d().get("co_van_phu_uc") or {}).get(_SUC.get(th["ket_luan"], ""))
    if cv and cv.get("han"):
        ra["trich"] = {"han": cv["han"], "sach": "Trích Thiên Tủy", "y": cv.get("y")}
    return ra


def the_thang_sinh(ls: dict, pt: dict) -> dict | None:
    cc = ls["dung_than"]["cach_cuc"]
    kbc = battu_kb.cach_cuc_tbct(cc["ma"]) or {}
    h2 = pt["cach_2"]["hanh"]
    phan = [x for x in (kbc.get("y"),
                        f"Sách dặn nên có: {kbc['hy'].rstrip('.')}." if kbc.get("hy") else None,
                        f"Nên tránh: {kbc['ky'].rstrip('.')}." if kbc.get("ky") else None,
                        f"Với lá số của bạn, cách này gợi ý dựa vào {_ds(h2)}." if h2 else None) if x]
    if not phan:
        return None
    ra = {"phai": "thang_sinh", "tieu_de": f"Lá số thuộc {cc['ten']}", "loi": " ".join(phan), "hanh": list(h2),
          "nguon": "Tử Bình Chân Thuyên — ban biên tập tóm ý", "trang": None, "ma_mau": _ma("thang_sinh", cc["ma"])}
    # Ưu tiên câu Tử Bình Chân Thuyên của đúng cách (KB `cach_cuc_tbct.<ma>.trich`, chờ nạp — việc C1); chưa có thì câu
    # Uyên Hải Tử Bình về thập thần của cách (đã khớp kho nguồn).
    tr = (kbc.get("trich") or [None])[0]
    cv = (battu_kb._d().get("co_van_thap_than") or {}).get(cc.get("thap_than") or "")
    if tr and tr.get("han"):
        ra["trich"] = {"han": tr["han"], "sach": "Tử Bình Chân Thuyên", "y": tr.get("y")}
    elif cv and cv.get("han"):
        ra["trich"] = {"han": cv["han"][0], "sach": "Uyên Hải Tử Bình", "y": cv["y"]}
    return ra


def the_theo_mua(ls: dict) -> dict | None:
    nc, chi = ls["nhat_chu"]["can"], ls["tru"][1]["chi"]
    b = battu_kb.dieu_hau(nc, chi)
    if not b or not b.get("can"):
        return None
    d = battu_mo_rong.dieu_hau_ctbg(ls, b["can"])
    # Lời chỉ dựng từ THỨ TỰ can của chính ô sách (không mượn câu mùa chung của nhật chủ — có ô sách chọn khác câu ấy).
    can = [f"{x['can']} ({x['hanh']}, {x['thap_than']}; lá số của bạn "
           + ("đã lộ ra" if x["thau"] else "có ẩn trong địa chi" if x["tang"] else "chưa có") + ")" for x in d["chi_tiet"]]
    hanh = list(dict.fromkeys(x["hanh"] for x in d["chi_tiet"]))
    loi = ("Sách điều hậu chọn cho đúng ngày và tháng sinh của bạn, theo thứ tự: " + "; rồi ".join(can) + ". "
           + "Can đứng trước là can sách coi trọng nhất.")
    return {"phai": "theo_mua", "tieu_de": f"Sinh tháng {chi}, {_MUA[d['mua']]}", "loi": loi, "hanh": hanh,
            "nguon": "Cùng Thông Bảo Giám", "trang": None,
            # `y` = nghĩa Việt của chính ô sách (KB `battu_dieu_hau.y.<can>.<chi>`, chờ nạp — việc C3).
            "trich": ({"han": b["trich"], "sach": "Cùng Thông Bảo Giám", **({"y": b["y"]} if b.get("y") else {})}
                      if b.get("trich") else None),
            "ma_mau": _ma("theo_mua", nc, chi)}


def gap_nhau(the: list[dict]) -> str | None:
    """So các hành từng cách gọi tên: chung → nói chung; không chung → nêu từng cách. < 2 cách có hành → None."""
    co = [t for t in the if t.get("hanh")]
    if len(co) < 2:
        return None
    chung = [h for h in co[0]["hanh"] if all(h in t["hanh"] for t in co[1:])]
    if chung:
        return f"Các cách đọc cùng nhắc tới {_ds(chung)}: đây là phần nên ưu tiên trước."
    hai = []
    for i, a in enumerate(co):
        for b in co[i + 1:]:
            g = [h for h in a["hanh"] if h in b["hanh"]]
            if g:
                hai.append(f"{NHAN[a['phai']].lower()} và {NHAN[b['phai']].lower()} cùng nhắc {_ds(g)}")
    if hai:
        return "Các cách đọc không trùng hết: " + "; ".join(hai) + ". Phần hai cách cùng nhắc nên thử trước."
    return ("Mỗi cách đọc gợi ý một hướng khác: " + "; ".join(f"{NHAN[t['phai']].lower()} — {_ds(t['hanh'])}" for t in co)
            + ". Hệ thống không chọn thay; thử từng hướng trong vài tuần và giữ hướng bạn thấy hợp.")


def ap(ds: list[dict], ls: dict, pt: dict, trong_so: dict | None = None, ca_nhan: dict | None = None) -> bool:
    """Gắn `cach_doc` vào chương "ngu_hanh". → có gắn hay không."""
    if not ngon_ngu.la_viet():
        return False
    c = next((x for x in ds if x.get("ma") == "ngu_hanh"), None)
    if not c:
        return False
    the = [t for t in (the_can_suc(ls, pt), the_thang_sinh(ls, pt), the_theo_mua(ls)) if t]
    for t in the:
        t["nhan"] = NHAN[t["phai"]]
        t["phai_phieu"] = PHAI_PHIEU[t["phai"]]
        if t.get("trich") is None:
            t.pop("trich", None)
    c["cach_doc"] = {"the": tcd._hoc(the, trong_so, ca_nhan), "gap_nhau": gap_nhau(the),
                     "cach_phai": dict(CACH_PHAI)}
    return True

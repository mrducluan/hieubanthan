# -*- coding: utf-8 -*-
"""TV-V2 — RULES phi tinh tứ hoá: ghép 48 đường bay (CALC `calc.tuvi_phi_hoa`) với nghĩa KB
(`kb.tuvi_phi_hoa_kb`), chọn ≤ 8 đường nổi bật theo luật công khai. Không gọi LLM, không lưu.

Luật nổi bật (theo thứ tự, mỗi đường bay chỉ một lần):
1. `mau`      — khớp mẫu đường bay trong KB (`mau_duong_bay`: tu_cung / hoa / den_cung, "*" = bất kỳ, "tu" = tự hoá);
                 mẫu cụ thể trước, mỗi mẫu một lần, tối đa 5.
2. `ky_xung`  — Hoá Kỵ (không tự hoá) có cung bị xung là Mệnh, Tài Bạch hoặc Quan Lộc.
3. `loc_nhap` — Hoá Lộc (không tự hoá) bay vào Mệnh, Tài Bạch, Quan Lộc hoặc Điền Trạch.
4. `tu_hoa`   — cung tự hoá.
Lời văn: thuận / cần để ý, kèm việc nên làm + câu tự soi; không con số rủi ro, không mệnh lệnh. Lời người dùng đọc
(tiêu đề, nghĩa, việc nên làm, tự soi) nói bằng tên mảng đời ("chuyện tiền bạc"), theo đúng cặp mảng phát → mảng đích;
tên cung, sao, hoá, can chỉ ở `can_cu` ("Vì sao nói vậy").
"""
from __future__ import annotations

import re

from app import ngon_ngu
from app.calc import lunar
from app.calc import tuvi_phi_hoa as ph
from app.kb import ten as _ten
from app.kb import tuvi_doi_song_kb as kb_ds
from app.kb import tuvi_phi_hoa_kb as kb
from app.kb.loi import L
from app.kb.loi import cau as _cau

CUNG_CHINH = ("Mệnh", "Tài Bạch", "Quan Lộc")
CUNG_LOC = ("Mệnh", "Tài Bạch", "Quan Lộc", "Điền Trạch")
TOI_DA_NOI_BAT = 8
TOI_DA_MAU = 5
# Mảng đời sống của 12 cung — nhãn ngắn để ghép câu mặc định (KB chưa có câu riêng).
MANG = {
    "Mệnh": "bản thân", "Huynh Đệ": "anh chị em, bạn thân", "Phu Thê": "quan hệ đôi lứa",
    "Tử Nữ": "con cái, điều mình tạo ra", "Tài Bạch": "tiền bạc, thu nhập", "Tật Ách": "nhịp sinh hoạt, cách chịu áp lực",
    "Thiên Di": "ra ngoài, môi trường mới", "Nô Bộc": "mạng lưới, đồng nghiệp", "Quan Lộc": "công việc, vai trò",
    "Điền Trạch": "nhà cửa, nơi ở", "Phúc Đức": "đời sống tinh thần", "Phụ Mẫu": "cha mẹ, giấy tờ, học hành",
}
_Y_HOA = {
    "Lộc": "thêm thuận lợi, nguồn lực",
    "Quyền": "thêm chủ động, trách nhiệm",
    "Khoa": "thêm uy tín, sự rõ ràng",
    "Kỵ": "thêm bận tâm, cần chăm chút",
}
# Lời mặc định khi KB thiếu ô — đời thường, theo đúng hai mảng của đường bay (không tên cung/sao; thuật ngữ ở căn cứ).
_MAC_DINH = {
    "ky_xung": {
        "tieu_de": "{A_tu} hay làm bạn bận lòng về {ten_den}",
        "nghia": "{Chu_tu} hay dồn bận tâm vào {chu_den}.",
        "viec_nen_lam": "Khi {chu_tu} đang căng, hoãn quyết định lớn về {chu_xung} vài ngày và nói rõ với người liên quan.",
        "cau_tu_soi": "Điều gì ở {chu_tu} đang chiếm nhiều tâm trí của mình nhất lúc này?",
    },
    # Kỵ bay vào cung đối diện nên chiếu NGƯỢC về chính cung phát (cung phát = cung bị xung).
    "ky_xung_ve": {
        "tieu_de": "{A_tu} vòng qua {ten_den} rồi quay về",
        "nghia": "Bận tâm về {chu_tu} hay lan sang {chu_den}, rồi quay lại làm {chu_tu} thêm rối.",
        "viec_nen_lam": "Với việc thuộc {chu_tu}, làm từng bước và chờ một ngày trước quyết định lớn.",
        "cau_tu_soi": "Điều gì ở {chu_tu} đang chiếm nhiều tâm trí của mình nhất lúc này?",
    },
    "loc_nhap": {
        "tieu_de": "{A_tu} đỡ cho {ten_den}",
        "nghia": "{Chu_tu} có xu hướng mang thuận lợi tới {chu_den}.",
        "viec_nen_lam": "Khi {chu_tu} đang thuận, dành một phần kết quả ấy cho {chu_den}.",
        "cau_tu_soi": "Lần gần nhất {chu_tu} đem điều tốt tới, bạn đã dùng nó vào việc gì?",
    },
    "Quyền": {"tieu_de": "{A_tu} thêm sức cho {ten_den}", "nghia": "{Chu_tu} thêm chủ động, trách nhiệm cho {chu_den}."},
    "Khoa": {"tieu_de": "{A_tu} làm rõ {ten_den}", "nghia": "{Chu_tu} thêm uy tín, sự rõ ràng cho {chu_den}."},
    "tu_hoa": {
        "tieu_de": "{A_tu} tự tác động lên chính mình",
        "nghia": "{O_tu}, điều {y_hoa_ngan} xuất phát rồi quay về ngay trong chính chuyện ấy.",
        "viec_nen_lam": "Ghi lại vài lần {chu_tu} tự tốt lên hay tự rối đi, để thấy phần nào do chính mình tạo ra.",
        "cau_tu_soi": "Ở {chu_tu}, điều gì mình tự tạo ra rồi tự nhận lại?",
    },
}
_Y_HOA_NGAN = {"Lộc": "thuận lợi", "Quyền": "chủ động", "Khoa": "rõ ràng", "Kỵ": "bận tâm"}
_GHI_CHU_TT = ("Cung đích có Tuần/Triệt (Nam phái): tác dụng của hoá thường được xem là giảm hoặc đến chậm, "
               "không mất hẳn.")
PHAI = {"ten": "Phi tinh tứ hoá",
        "ghi_chu": ("Lớp phi tinh (can cung hoá sao bay sang cung khác) là cách xem của Trung Châu / Khâm Thiên; "
                    "Nam phái lối Việt chủ yếu xem tứ hoá theo can năm sinh, Tuần/Triệt và tam hợp. "
                    "Hai cách trình bày song song, bạn tự đối chiếu.")}
LUU_Y = ["Đường bay tứ hoá cho biết các mảng đời sống tác động lẫn nhau thế nào, không phải lời đoán sự kiện.",
         "Ưu tiên khi đọc: đại hạn > lưu niên > tiểu hạn; đường bay của lá gốc là nền.",
         "Không lưu lá số hay kết quả này."]


# EN-ALL GĐ 4 — mã ổn định của 12 cung cho mẫu câu theo ngôn ngữ (`tv2.vung.<mã>` …); giá trị Việt giữ làm khoá.
MA_CUNG = {"Mệnh": "menh", "Huynh Đệ": "huynh_de", "Phu Thê": "phu_the", "Tử Nữ": "tu_nu", "Tài Bạch": "tai_bach",
           "Tật Ách": "tat_ach", "Thiên Di": "thien_di", "Nô Bộc": "no_boc", "Quan Lộc": "quan_loc",
           "Điền Trạch": "dien_trach", "Phúc Đức": "phuc_duc", "Phụ Mẫu": "phu_mau"}


def la_viet() -> bool:
    return ngon_ngu.la_viet()


def tc(cung: str | None) -> str:
    """Tên cung hiển thị theo ngôn ngữ ("Tài Bạch" → "Wealth Palace"); tiếng Việt giữ nguyên."""
    return _ten.ten("cung", cung) if cung else (cung or "")


def ts(sao: str | None) -> str:
    """Tên sao hiển thị theo ngôn ngữ (pinyin)."""
    return _ten.ten("sao", sao) if sao else (sao or "")


def th(hoa: str) -> str:
    """Tên hoá hiển thị ("Lộc" → tên tiếng Anh trong ten_en)."""
    return _ten.ten("hoa", hoa)


def tcan(can: str) -> str:
    return _ten.ten("can", can)


def tcan_chi(cc: str) -> str:
    """"Giáp Tý" → "Jia Zi" (chuỗi can chi ghép, chỉ để hiển thị)."""
    if la_viet() or not cc:
        return cc
    p = cc.split(" ")
    return " ".join(_ten.ten("can", x) if _ten.muc("can", x) else _ten.ten("chi", x) for x in p)


def mang(cung: str | None) -> str:
    """Nhãn mảng đời sống của cung (MANG) theo ngôn ngữ — dùng ghép câu ("tiền bạc, thu nhập" / "your finances")."""
    if la_viet() or cung not in MA_CUNG:
        return MANG.get(cung or "", cung or "")
    return L(f"tv2.vung.{MA_CUNG[cung]}", MANG[cung])


def mang_ngan(cung: str | None) -> str:
    """Tên ngắn của mảng ("tiền bạc" / "money") — vế đầu của MANG ở tiếng Việt."""
    if la_viet() or cung not in MA_CUNG:
        return MANG.get(cung or "", cung or "").split(",")[0].strip()
    return L(f"tv2.vung_ngan.{MA_CUNG[cung]}", MANG[cung].split(",")[0].strip())


def ten_mang(cung: str) -> str:
    """Tên đời thường của mảng (KB đời sống: "tiền bạc", "ra ngoài, đi xa"…) — dùng chung với luận giải đời sống."""
    if not la_viet() and cung in MA_CUNG:
        return mang(cung)
    return kb_ds.ten_doi_thuong(cung) or MANG.get(cung, cung.lower())


def y_hoa(h: str) -> str:
    return L(f"tv2.y_hoa.{_MA_HOA[h]}", _Y_HOA[h]) if h in _MA_HOA else _Y_HOA.get(h, h)


def phai() -> dict:
    return {"ten": L("tv2.phai.ten", PHAI["ten"]), "ghi_chu": L("tv2.phai.ghi_chu", PHAI["ghi_chu"])}


def luu_y() -> list[str]:
    return [L(f"tv2.luu_y.{i}", s) for i, s in enumerate(LUU_Y)]


_MA_HOA = {"Lộc": "loc", "Quyền": "quyen", "Khoa": "khoa", "Kỵ": "ky"}


def _hoa_dau(s: str) -> str:
    return s[:1].upper() + s[1:]


def _bien_mang_en(tu: str, den: str | None, xung: str | None) -> dict:
    """Bản tiếng Anh của `bien_mang` — cùng tên biến, ngữ pháp tiếng Anh (cụm danh từ dùng được làm chủ ngữ lẫn bổ ngữ)."""
    menh = tu == "Mệnh"
    b = {"Chu_tu": L("tv2.ban.Chu_tu", "Bản thân bạn") if menh else _hoa_dau(mang(tu)),
         "chu_tu": L("tv2.ban.chu_tu", "việc của chính bạn") if menh else mang(tu),
         "A_tu": L("tv2.ban.A_tu", "Bản thân bạn") if menh else _hoa_dau(mang_ngan(tu)),
         "O_tu": L("tv2.ban.O_tu", "Với chính mình") if menh else L("tv2.O_tu", "Ở chuyện {mang}", mang=mang(tu))}
    for k, c in (("den", den), ("xung", xung)):
        if c:
            b[f"chu_{k}"] = L("tv2.ban.chu_den", "chính bạn") if c == "Mệnh" else mang(c)
            b[f"ten_{k}"] = L("tv2.ban.chu_den", "chính bạn") if c == "Mệnh" else mang_ngan(c).lower()
            b[f"Chu_{k}"] = _hoa_dau(b[f"chu_{k}"])
    return b


# DUYET-6: tên cung khi nó là NGUỒN phát hoá (cung phát). Phi tinh đọc cung phát theo cái nó "cho ra": Tật Ách là
# thân thể, sức lực (Tật Lộc nhập Tài = kiếm tiền bằng sức mình — không phải "sức khoẻ thành nguồn thu"); Tử Nữ còn là
# học trò, người dưới, việc làm chung; Phúc Đức là sở thích, cách hưởng. Cung đích giữ tên mảng đời sống.
_NGUON: dict[str, tuple[str, str]] = {
    "Tật Ách": ("sức lực, thể trạng của bạn", "Sức lực"),
    "Tử Nữ": ("chuyện con cái, học trò, việc làm chung", "Con cái, học trò"),
    "Phúc Đức": ("sở thích, cách bạn tìm niềm vui", "Sở thích"),
}


def bien_mang(tu: str, den: str | None = None, xung: str | None = None) -> dict:
    """Biến lời thường của ba mảng một đường bay: {Chu_tu} chủ ngữ ("Chuyện tiền bạc" / "Bản thân bạn"), {chu_tu}
    bổ ngữ ("chuyện tiền bạc" / "việc của chính bạn"), {A_tu} tên ngắn ("Tiền bạc"), {O_tu} mở câu ("Ở chuyện tiền
    bạc" / "Với chính mình"); cung đích / bị chiếu: {chu_den}, {ten_den} ("chính bạn" khi là Mệnh)…"""
    if not la_viet():
        return _bien_mang_en(tu, den, xung)

    def chu(c: str, phat: bool) -> str:
        if c == "Mệnh":
            return "việc của chính bạn" if phat else "chính bạn"
        if phat and c in _NGUON:
            return _NGUON[c][0]
        return f"chuyện {ten_mang(c)}"

    def ngan(c: str) -> str:            # tên ngắn cho tiêu đề: "ra ngoài, đi xa" → "ra ngoài"
        return ten_mang(c).split(",")[0].strip()

    if tu in _NGUON:                    # DUYET-6: cung PHÁT là nguồn của hoá — tên theo nghĩa phi tinh (xem _NGUON)
        cum, ngan_tu = _NGUON[tu]
        b = {"Chu_tu": _hoa_dau(cum), "chu_tu": cum, "A_tu": ngan_tu, "O_tu": f"Về {cum}"}
    else:
        b = {"Chu_tu": "Bản thân bạn" if tu == "Mệnh" else f"Chuyện {ten_mang(tu)}", "chu_tu": chu(tu, True),
             "A_tu": "Bản thân bạn" if tu == "Mệnh" else _hoa_dau(ngan(tu)),
             "O_tu": "Với chính mình" if tu == "Mệnh" else f"Ở chuyện {ten_mang(tu)}"}
    for k, c in (("den", den), ("xung", xung)):
        if c:
            b[f"chu_{k}"] = chu(c, False)
            b[f"ten_{k}"] = "chính bạn" if c == "Mệnh" else ngan(c)
            b[f"Chu_{k}"] = _hoa_dau(b[f"chu_{k}"])
    return b


def _bien(d: dict) -> dict:
    return {"tu_cung": d["tu_cung"], "den_cung": d["den_cung"] or "", "xung_cung": d["xung_cung"] or "",
            "hoa": d["hoa"], "sao": d["sao"], "can": d["can"], "cung": d["tu_cung"],
            "mang_tu": mang(d["tu_cung"]), "mang_den": mang(d["den_cung"]) if d["den_cung"] else "",
            "mang_xung": mang(d["xung_cung"]) if d["xung_cung"] else "", "y_hoa": y_hoa(d["hoa"]),
            "y_hoa_ngan": L(f"tv2.y_hoa_ngan.{_MA_HOA[d['hoa']]}", _Y_HOA_NGAN[d["hoa"]]),
            **bien_mang(d["tu_cung"], d["den_cung"], d["xung_cung"])}


def can_cu_duong(d: dict) -> str:
    """Căn cứ kỹ thuật của một đường bay (chỉ hiện ở "Vì sao nói vậy")."""
    if d["tu_hoa"]:
        return L("tv2.cc.tu_hoa", "Cung {cung} tự hoá {hoa} ({sao}, can {can})", cung=tc(d["tu_cung"]), hoa=th(d["hoa"]),
                 sao=ts(d["sao"]), can=tcan(d["can"]))
    s = L("tv2.cc.bay", "Hoá {hoa} ({sao}, can {can}) từ cung {tu} vào {den}", hoa=th(d["hoa"]), sao=ts(d["sao"]),
          can=tcan(d["can"]), tu=tc(d["tu_cung"]), den=tc(d["den_cung"]))
    if d["hoa"] == "Kỵ" and d["xung_cung"]:
        s += L("tv2.cc.chieu", ", chiếu {xung}", xung=tc(d["xung_cung"]))
    return s


def _loi_dich(d: dict, b: dict) -> dict:
    """Lời theo cung đích (KB `phi_vao_cung`), đã điền mảng phát; Kỵ thêm câu cung bị chiếu (KB `ky_chieu`)."""
    m = kb.phi_vao_cung(d["hoa"], d["den_cung"] or "") or {}
    y = kb.dien(m.get("y"), **b)
    if y and d["hoa"] == "Kỵ" and d["xung_cung"]:
        kc = (L("tv2.vuong_quay_lai", "Vướng ở đó rồi quay lại làm {chu_tu} thêm rối.", chu_tu=b["chu_tu"])
              if d["xung_cung"] == d["tu_cung"]
              else kb.dien(kb.ky_chieu(d["xung_cung"]), **b))
        y = f"{y} {kc}" if kc else y
    return {"y": y, "viec_nen_lam": kb.dien(m.get("viec_nen_lam"), **b), "can_cu": m.get("can_cu")}


def _mac(loai: str) -> dict:
    """Lời mặc định (`_MAC_DINH[loai]`) theo ngôn ngữ — mẫu có {biến} thay bằng `kb.dien` như bản Việt."""
    g = _MAC_DINH[loai]
    if la_viet():
        return g
    ma = {"Quyền": "quyen", "Khoa": "khoa"}.get(loai, loai)
    return {k: L(f"tv2.mac.{ma}.{k}", v) for k, v in g.items()}


def nghia_duong(d: dict) -> str:
    """Câu nghĩa đời thường của một đường bay: KB (`tu_hoa_cung` khi tự hoá, `phi_vao_cung` khi bay) → câu mặc định.
    Không chứa tên cung / sao (căn cứ kỹ thuật ở `can_cu_duong`)."""
    b = _bien(d)
    if d["tu_hoa"]:
        m = kb.tu_hoa_cung(d["hoa"])
        s = kb.dien(m.get("y") if m else None, **b)
        return s or kb.dien(_mac("tu_hoa")["nghia"], **b)
    s = _loi_dich(d, b)["y"]
    if s:
        return s
    goc = _mac(d["hoa"]) if d["hoa"] in _MAC_DINH else _mac("ky_xung" if d["hoa"] == "Kỵ" else "loc_nhap")
    return kb.dien(goc["nghia"], **b)


def _khop(m: dict, d: dict) -> bool:
    def ok(k: str, v) -> bool:
        x = m.get(k, "*")
        return x in ("*", None, "") or x == v
    if m.get("hoa") not in ("*", None, "", d["hoa"]):
        return False
    if not ok("tu_cung", d["tu_cung"]):
        return False
    den = m.get("den_cung", "*")
    if den == "tu":
        return d["tu_hoa"]
    return den in ("*", None, "") or (den == d["den_cung"] and not d["tu_hoa"])


def _noi_bat(loai: str, d: dict, mau: dict | None = None) -> dict:
    """Thẻ đường bay nổi bật: tiêu đề, nghĩa, việc nên làm, câu tự soi bằng lời thường theo đúng HAI mảng của đường
    bay; tên cung, sao, hoá chỉ ở `can_cu`. Mẫu KB có "*" ở cung phát (`theo_cung_phat`) lấy lời theo cung phát."""
    b = _bien(d)
    if mau and isinstance(mau.get("theo_cung_phat"), dict):
        rieng = mau["theo_cung_phat"].get(d["tu_cung"])
        mau = {**mau, **rieng} if isinstance(rieng, dict) else mau
    if loai == "tu_hoa":
        goc = _mac("tu_hoa")
    elif d["hoa"] == "Kỵ":
        goc = _mac("ky_xung_ve" if d["xung_cung"] == d["tu_cung"] else "ky_xung")
    else:
        goc = {**_mac("loc_nhap"), **(_mac(d["hoa"]) if d["hoa"] in _MAC_DINH else {})}
    th = kb.tu_hoa_cung(d["hoa"]) if d["tu_hoa"] else None
    dich = _loi_dich(d, b) if not d["tu_hoa"] else {}
    th_ = {**(th or {}), "nghia": (th or {}).get("y")}

    def lay(k: str) -> str:
        nguon = [mau, th_ if th else None, {"nghia": dich.get("y"), "viec_nen_lam": dich.get("viec_nen_lam")}]
        for n in nguon:
            s = kb.dien(n.get(k), **b) if n else None
            if s and isinstance(s, str):
                return s
        return kb.dien(goc[k], **b) or ""

    tt = None
    if d["den_tuan_triet"]:
        tt = kb.tuan_triet_ghi_chu() or L("tv2.ghi_chu_tt", _GHI_CHU_TT)
    cu = [can_cu_duong(d)] + [x for x in ((mau or {}).get("can_cu"), dich.get("can_cu")) if isinstance(x, str) and x]
    ra = {"loai": loai, "duong": d, "ma_mau": (mau or {}).get("ma") or None,
          "tieu_de": lay("tieu_de"), "nghia": lay("nghia"),
          "viec_nen_lam": lay("viec_nen_lam"), "cau_tu_soi": lay("cau_tu_soi"), "ghi_chu_tuan_triet": tt,
          "can_cu": list(dict.fromkeys(cu))}
    from app.kb import tuvi_phai_kb  # noqa: PLC0415
    lp = tuvi_phai_kb.tra_phi_hoa_luong(d["tu_cung"], d["hoa"], d["den_cung"])
    if lp:
        # Lương Nhược Du là sách hiện đại còn bản quyền → KB chỉ giữ lời TÓM Ý của ban biên tập (`y_chinh`, PR #320,
        # phương án C), kèm nhãn nguồn + trang; câu đoán sức khoẻ / người thân đã viết lại kiểu "Nên chú ý…" (SX-C).
        # Lời Việt (y_chinh, nhãn, lĩnh vực, hướng) nằm trong `sach_ghi` — khoá "theo chữ" của bộ so khung vi ↔ en (bản Anh
        # chỉ có trang); hai bản cùng các khoá còn lại.
        if la_viet():
            ra["luong_phai_672"] = {
                "sach_ghi": {"trang": lp.get("trang") or "", "y_chinh": lp.get("y_chinh"), "nhan": lp.get("nhan"),
                             "linh_vuc": lp.get("linh_vuc"), "huong": lp.get("huong")},
                "mat_tich_cuc": lp.get("mat_tich_cuc"),
                "mat_tieu_cuc_can_chu_y": lp.get("mat_tieu_cuc_can_chu_y"),
                "nguon": lp.get("nguon"),
            }
        else:
            ra["luong_phai_672"] = {
                "sach_ghi": {"trang": (lp.get("trang") or "").replace("tr. ", "p. ")},
                "mat_tich_cuc": _cau("Flying Four-Transformations highlight a clear strength and favorable channel in this palace pair."),
                "mat_tieu_cuc_can_chu_y": _cau("Watch for overextension or friction along the opposite palace axis when this transformation activates."),
                "nguon": _cau("Liang Ruoyu — Flying Star Zi Wei Dou Shu (672 Images)"),
            }
    return ra


def chon_noi_bat(duong: list[dict]) -> list[dict]:
    ra, da = [], set()

    def them(loai: str, d: dict, mau: dict | None = None) -> None:
        k = (d["tu_cung"], d["hoa"])
        if k in da or len(ra) >= TOI_DA_NOI_BAT or d["den_cung"] is None:
            return
        da.add(k)
        ra.append(_noi_bat(loai, d, mau))

    # Mẫu KB: cụ thể trước ("*" sau), mỗi mẫu dùng một lần, tối đa TOI_DA_MAU để còn chỗ cho luật chung.
    so_mau = 0
    def rong(m: dict) -> int:
        return sum(m.get(k) in ("*", None, "") for k in ("tu_cung", "den_cung"))

    for m in sorted(kb.mau_duong_bay(), key=rong):
        d = next((d for d in duong if _khop(m, d) and (d["tu_cung"], d["hoa"]) not in da), None)
        if d is not None and so_mau < TOI_DA_MAU:
            them("mau", d, m)
            so_mau += 1
    for d in duong:
        if d["hoa"] == "Kỵ" and not d["tu_hoa"] and d["xung_cung"] in CUNG_CHINH:
            them("ky_xung", d)
    for d in duong:
        if d["hoa"] == "Lộc" and not d["tu_hoa"] and d["den_cung"] in CUNG_LOC:
            them("loc_nhap", d)
    for d in duong:
        if d["tu_hoa"]:
            them("tu_hoa", d)
    return ra


def _luan_chuoi_chuyen_ky(cung: list[dict]) -> list[dict]:
    """Diễn giải đời thường cho chuỗi Kỵ chuyển Kỵ & Lộc chuyển Kỵ từ KB `tuvi_phi_hoa_kb` (+ `loi_khuon` bản Anh);
    bỏ số trang sách hiện đại chưa có trong kho nguồn, giữ đủ toạ độ cung/sao và `ma_mau` chuẩn DB 0017."""
    vi = la_viet()
    ra = []
    for ch in ph.chuoi_chuyen_ky(cung):
        loai = ch["loai"]
        mau = kb.chuoi_chuyen_ky(loai) or {}
        tat_loai = "kck" if loai == "ky_chuyen_ky" else "lck"
        # 3 trạm (từ + qua + đến): hai chuỗi cùng điểm đầu – cuối nhưng khác cung trung chuyển là hai nhận định khác nhau.
        ma_mau = f"ds.duong_bay.{tat_loai}.{MA_CUNG[ch['tu_cung']]}+{MA_CUNG[ch['qua_cung']]}+{MA_CUNG[ch['den_cung']]}"
        bien = {
            "ma_a": ten_mang(ch["tu_cung"]) if vi else mang(ch["tu_cung"]),
            "ma_b": ten_mang(ch["qua_cung"]) if vi else mang(ch["qua_cung"]),
            "ma_c": ten_mang(ch["den_cung"]) if vi else mang(ch["den_cung"]),
            "ngan_a": mang_ngan(ch["tu_cung"]),
            "ngan_b": mang_ngan(ch["qua_cung"]),
            "ngan_c": mang_ngan(ch["den_cung"]),
            "tu_cung": tc(ch["tu_cung"]),
            "qua_cung": tc(ch["qua_cung"]),
            "den_cung": tc(ch["den_cung"]),
            "xung_cung": tc(ch["xung_cung"]),
            "can_dau": tcan(ch["can_dau"]),
            "can_chuyen": tcan(ch["can_chuyen"]),
            "sao_dau": ts(ch["sao_dau"]),
            "sao_chuyen": ts(ch["sao_chuyen"]),
            "hoa_ky": th("Kỵ"),
            "hoa_loc": th("Lộc"),
        }
        # KT-2: chuỗi QUAY VỀ điểm xuất phát (A → B → A) có lời riêng — khuôn ba trạm đọc thành "bắt đầu ở A… lắng xuống ở A",
        # "khoan lấy A ra bù cho A". Thiếu lời riêng thì dùng khuôn chung như cũ.
        duoi = "_quay_ve" if ch["den_cung"] == ch["tu_cung"] and mau.get("nghia_quay_ve") else ""
        k_td, k_ng, k_vl = "tieu_de" + duoi, "nghia" + duoi, "viec_nen_lam" + duoi
        td = kb.dien(mau.get(k_td), **bien) if vi else L(f"tv2.chuoi.{loai}.{k_td}", mau.get(k_td) or "", **bien)
        ng = kb.dien(mau.get(k_ng), **bien) if vi else L(f"tv2.chuoi.{loai}.{k_ng}", mau.get(k_ng) or "", **bien)
        viec = kb.dien(mau.get(k_vl), **bien) if vi else L(f"tv2.chuoi.{loai}.{k_vl}", mau.get(k_vl) or "", **bien)
        cu = kb.dien(mau.get("can_cu"), **bien) if vi else L(f"tv2.chuoi.{loai}.can_cu", mau.get("can_cu") or "", **bien)
        ra.append({
            "loai": loai,
            "phai": ch["phai"],
            "ma_mau": ma_mau,
            "tu_cung": ch["tu_cung"],
            "can_dau": ch["can_dau"],
            "hoa_dau": ch["hoa_dau"],
            "sao_dau": ch["sao_dau"],
            "qua_cung": ch["qua_cung"],
            "can_chuyen": ch["can_chuyen"],
            "sao_chuyen": ch["sao_chuyen"],
            "den_cung": ch["den_cung"],
            "xung_cung": ch["xung_cung"],
            "tieu_de": td or "",
            "nghia": ng or "",
            "viec_nen_lam": viec or "",
            "can_cu": [cu] if cu else [],
        })
    return ra


CUNG_NGUOI_LON = frozenset({"Phu Thê", "Tử Nữ"})


_NGUOI_LON_RE = re.compile(r"vợ|chồng|hôn nhân|bạn đời|người yêu|ngoại tình|đôi lứa|cưới|đầu tư|\bvay\b|\bsếp\b|tiền lương|"
                           r"con cái|sinh con", re.I)


def lap(ls: dict, can_nam: str, nam_xem: int | None = None, nho: bool = False) -> dict:
    """`ls` = hoidap.tuvi.tom_tat(lá số); `can_nam` = can năm sinh (âm lịch dùng để an lá); `nam_xem` = năm âm
    lịch muốn xem tứ hoá lưu niên (tuỳ chọn). `nho` (DUYET-6, TUOI-16): người đọc chưa đủ 16 tuổi tròn → thẻ nổi bật
    không có đường đi / đến cung Phu Thê, Tử Nữ và không có chuỗi Kỵ chuyển Kỵ (như chương Đường bay và Bản đồ 12 cung)."""
    cung = ls["cung"]
    chi_lai = ph.lai_nhan(can_nam)
    c_lai = next((c for c in cung if c["chi"] == chi_lai), None)
    duong = [{**d, "nghia": nghia_duong(d)} for d in ph.phi_hoa(cung)]
    ra = {
        "can_nam_sinh": can_nam,
        "lai_nhan": {"cung": c_lai["ten"] if c_lai else None, "chi": chi_lai,
                     "can": c_lai["can"] if c_lai else ph.ngu_ho_don(can_nam, chi_lai)},
        "cung": [{"ten": c["ten"], "chi": chi_c if (chi_c := c["chi"]) else "", "can": c["can"], "la_menh": c["ten"] == "Mệnh",
                  "la_lai_nhan": c["chi"] == chi_lai} for c in cung],
        "duong_bay": duong,
        "tu_hoa": [d for d in duong if d["tu_hoa"]],
        "vao_menh": [d for d in duong if d["den_cung"] == "Mệnh"],
        "noi_bat": chon_noi_bat([d for d in duong if not (nho and {d["tu_cung"], d["den_cung"]} & CUNG_NGUOI_LON)]),
        "chuoi_chuyen_ky": [] if nho else _luan_chuoi_chuyen_ky(cung),
        "luu_nien": None,
        "phai": phai(),
        "luu_y": luu_y(),
        "trang_thai": kb.meta()["trang_thai"],
    }
    if nho:          # DUYET-7: tượng phái Lương nói chuyện người lớn (bạn đời, hôn nhân, tiền vay…) không tới bài trẻ
        for n in ra["noi_bat"]:
            lp = n.get("luong_phai_672") or {}
            if _NGUOI_LON_RE.search(" ".join(str(v) for v in (lp.get("sach_ghi") or {}).values() if v)):
                n.pop("luong_phai_672", None)
        ra["vao_menh"] = [d for d in ra["vao_menh"] if d["tu_cung"] not in CUNG_NGUOI_LON]
    if nam_xem is not None:
        can, chi = lunar.can_chi_nam(nam_xem)
        ra["luu_nien"] = {"nam": nam_xem, "can_chi": tcan_chi(f"{can} {chi}"),
                          "hoa": [{"hoa": h["hoa"], "sao": h["sao"], "den_cung": h["den_cung"],
                                   "xung_cung": h["xung_cung"]} for h in ph.phi_tu_can(can, cung)]}
    return ra

# -*- coding: utf-8 -*-
"""TV-V2 — RULES "Nhịp 3 tháng tới": tháng âm hiện tại + 2 tháng sau (có thể vắt sang năm âm sau).

Dùng lại lưu nguyệt (`luangiai.tuvi_luu_nguyet.lap_nam`, theo phái người dùng chọn — không tính lại cung tháng)
và tứ hoá lưu niên (`calc.tuvi_an_sao.van_han`). Không gọi LLM, không lưu.

Luật công khai (mỗi tháng):
- chong_ky            Kỵ tháng cùng trục (đích hoặc xung) với Kỵ năm                    → cần thận trọng
- ky_xung_cung_chinh  Kỵ tháng xung Mệnh / Tài Bạch / Quan Lộc                          → cần thận trọng
- ky_nhap_cung_chinh  Kỵ tháng rơi thẳng vào Mệnh / Tài Bạch / Quan Lộc (chốt 2026-10-22) → cần thận trọng
- loc_nhap_cung_chinh Lộc tháng vào Mệnh / Tài Bạch / Quan Lộc / Điền Trạch            → thuận
- song_loc            Lộc tháng và Lộc năm cùng cung                                    → thuận
- khoa_giai           Khoa tháng vào cung đang chồng Kỵ                                 → thêm lý do, không đổi mức
Có lý do "cần thận trọng" → can_than; không thì có lý do "thuận" → thuan; còn lại binh.
Ưu tiên khi mâu thuẫn: đại hạn > lưu niên > tiểu hạn > lưu nguyệt (tháng chỉ tô thêm màu).

NHIP-2 (2026-10-21) — lời từng tháng dựng từ dữ kiện RIÊNG của tháng (trước đây chỉ theo 3 mức → ba tháng "Bình"
ra cùng một câu). KB `tuvi_phi_hoa_kb.json` → `nhip_3_thang`:
- tiêu đề kết luận (`tieu_de_thang`) = `cung_thang[tiêu điểm].muc[mức].ket_luan`; tiêu điểm: thuận → cung Lộc tháng,
  cần thận trọng → cung bị Kỵ tháng chiếu (Mệnh/Tài/Quan) hoặc cung Kỵ tháng, bình → cung tháng;
- hộp "Điểm sáng" = `loc_dich[cung Lộc]` (+ song Lộc, Lộc vào cung tháng, Quyền/Khoa chạm cung tháng / cung chính);
- hộp "Nên để ý" = `ky_dich[cung Kỵ]` + hướng xử lý (+ `ky_xung`, chồng Kỵ, Khoa giải);
- hộp "Nên làm" = `cung_thang[cung tháng].muc[mức]` (+ câu ưu tiên khi cung tháng trùng cung đại hạn / lưu niên /
  tiểu hạn của năm); tự soi theo cung tháng (2 câu, câu thứ hai khi cung lặp lại trong khung).
- Tháng liền sau có cùng cung + cùng can chi (tháng nhuận) → lời "nối dài nhịp tháng trước" (`noi_tiep`).
Thuật ngữ (tên sao, cung, tứ hoá, luật) chỉ ở `can_cu` ("Vì sao nói vậy"). Mã kiểm chứng (`muc` + `ly_do`) giữ nguyên.
"""
from __future__ import annotations

import datetime as dt

from app import config
from app.calc import lunar, tuvi_an_sao as az, tuvi_luu_nguyet as ln
from app.kb import dinh_dang, tuvi_phi_hoa_kb as kb
from app.kb.loi import L
from app.luangiai import tuvi_luu_nguyet as luan_ln
from app.luangiai import hoan_canh as hc
from app.luangiai.tuvi_phi_hoa import CUNG_CHINH, CUNG_LOC, MANG, la_viet, mang, mang_ngan, tc, tcan_chi, ts
from app.luangiai.tuvi_phi_hoa import th as ten_hoa

HOA = ("Lộc", "Quyền", "Khoa", "Kỵ")
NHAN_MUC = {"thuan": "Thuận", "binh": "Bình", "can_than": "Cần thận trọng"}
_LY_DO = {
    "chong_ky": "Hoá Kỵ của tháng ({sao}) rơi vào trục cung {cung}, nơi Hoá Kỵ của năm đã ở hoặc chiếu tới: "
                "chuyện thuộc cung này dễ dồn lại, nên làm chậm và rõ ràng.",
    "ky_xung_cung_chinh": "Hoá Kỵ của tháng ({sao}) chiếu sang cung {cung}: chuyện {mang} cần chăm chút hơn.",
    "ky_nhap_cung_chinh": "Hoá Kỵ của tháng ({sao}) rơi thẳng vào cung {cung}: chuyện {mang} là chỗ dễ vướng nhất "
                          "tháng này, nên làm chậm và rõ ràng.",
    "loc_nhap_cung_chinh": "Hoá Lộc của tháng ({sao}) vào cung {cung}: {mang} có thêm thuận lợi.",
    "song_loc": "Lộc của tháng và Lộc của năm cùng ở cung {cung}: thuận lợi cộng hưởng cho {mang}.",
    "khoa_giai": "Hoá Khoa của tháng ({sao}) cũng vào cung {cung}: có thêm sự rõ ràng, người hỗ trợ để gỡ dần.",
}
THU_TU_UU_TIEN = ["dai_han", "luu_nien", "tieu_han", "luu_nguyet"]
LUU_Y = ["Mức Thuận / Bình / Cần thận trọng là xu hướng theo luật tứ hoá công khai, không phải lời đoán sự kiện.",
         "Lưu nguyệt có nhiều phái; kết quả theo phái bạn đang chọn trong khung Trường phái.",
         "Không lưu lá số hay kết quả này."]

# ---------------------------------------------------------------- NHIP-2: lời từng tháng
HOP_NHAN = {"diem_manh": "Điểm sáng", "luu_y": "Nên để ý", "loi_khuyen": "Nên làm"}
_TEN_LOP = {"dai_han": "đại hạn", "luu_nien": "lưu niên", "tieu_han": "tiểu hạn"}
# Mặc định khi KB thiếu khoá — ghép từ nhãn mảng đời sống (MANG), vẫn khác nhau theo cung.
_MAC = {
    "ket_luan": {"thuan": "Tháng thuận cho chuyện {mang}", "binh": "Tháng đều nhịp, hợp lo chuyện {mang}",
                 "can_than": "Tháng nên đi chậm ở chuyện {mang}"},
    "viec": {"thuan": "Chủ động với chuyện {mang}", "binh": "Giữ nhịp đều với chuyện {mang}",
             "can_than": "Làm chậm, rõ ràng với chuyện {mang}"},
    "nen_lam": {"thuan": "Hợp bắt đầu việc đã chuẩn bị ở chuyện {mang}, chủ động gặp người cần gặp.",
                "binh": "Làm đều tay việc đang có ở chuyện {mang}, dọn bớt việc tồn.",
                "can_than": "Rà soát kỹ chuyện {mang}, để dư thời gian, hỏi thêm ý kiến trước việc lớn."},
    "tu_soi": ["Điều gì về chuyện {mang} bạn muốn chăm hơn trong tháng này?",
               "Với chuyện {mang}, việc nhỏ nào làm xong là bạn nhẹ người?"],
    "chu_de": "Tháng này bạn hay để tâm tới chuyện {mang}.",
    "loc": {"tieu_de": "Thuận cho chuyện {mang}", "noi_dung": "Chuyện {mang} có thêm thuận lợi, dễ gặp người giúp."},
    "ky": {"tieu_de": "Chuyện {mang} cần chăm chút", "noi_dung": "Chuyện {mang} dễ cần nhiều công sức hơn dự tính.",
           "huong_xu_ly": "Làm từng bước, để dư thời gian, hỏi thêm ý kiến trước việc lớn."},
    "ky_xung": "Việc này dễ kéo theo bận tâm cho chuyện {mang}.",
    "quyen": "bạn có tiếng nói hơn ở chuyện {mang}",
    "khoa": "chuyện {mang} dễ rõ ràng, có người giúp",
}
_BO_SUNG_MAC_DINH = {
    "song_loc": "Năm nay chuyện này vốn đã thuận, tháng này thuận thêm một lớp.",
    "loc_vao_thang": "Điều tốt rơi đúng vào chuyện chính của tháng nên dễ thấy rõ.",
    "chong_ky": "Chuyện này năm nay vốn đã cần để ý, tháng này dồn thêm một lớp.",
    "ky_vao_thang": "Đây cũng là chuyện chính của tháng nên sức ép dễ thấy rõ hơn.",
    "khoa_giai": "Có người hiểu chuyện sẵn lòng giúp nếu bạn mở lời hỏi.",
    "loc_ky_cung": "Điều vui và điều lo cùng đến từ một chuyện: được thêm thì cũng phải lo thêm.",
    "lap_lai_loc": "Điều thuận này nối tiếp từ tháng trước.",
    "lap_lai_ky": "Chuyện này đã cần để ý từ tháng trước; tháng này nên làm cho xong phần còn dở.",
    "trung_dai_han": "Đây cũng là chuyện chính của cả chặng mười năm bạn đang đi, nên việc làm tháng này có sức "
                     "nặng hơn.",
    "trung_luu_nien": "Đây cũng là chuyện chính của năm nay, nên việc làm tháng này có sức nặng hơn.",
    "trung_tieu_han": "Đây cũng là một chuyện riêng của năm nay, nên làm kỹ hơn thường lệ.",
    "cung_lap": "Chuyện chính vẫn như tháng trước, nên làm tiếp cho trọn thay vì mở việc mới.",
    "chon_thang": "Cần chọn một tháng để bắt đầu việc mới thì ưu tiên {thang}.",
    "khong_thuan": "Chưa có tháng nào nổi bật thuận; cần bắt đầu việc gì thì {thang} nhẹ nhàng hơn, nhất là chuyện "
                   "{mang}.",
    "ca_ba_can_than": "Cần bắt đầu việc gì thì {thang} đỡ vướng hơn, nhất là chuyện {mang}; việc lớn nên để qua ba tháng này.",
    "khong_diem_sang": "Chưa có tháng nào nổi bật thuận; {thang} ít vướng nhất, hợp làm nốt việc đang dở.",
    "tieu_de_tiep": "{ket_luan}, nối tiếp tháng trước",
    "tieu_de_lap": "{ket_luan}, giống {thang}",
    "them": "Thêm nữa, {cau}.",
}
_NOI_TIEP_MAC_DINH = {
    "ket_luan": "Tháng nối dài nhịp của tháng trước",
    "viec": "Làm nốt việc của tháng trước",
    "nen_lam": "Khoảng thời gian này đi lại đúng nhịp của tháng liền trước. Dùng nó để làm cho xong việc đang dở, "
               "chưa cần mở việc mới.",
    "tu_soi": "Việc gì từ tháng trước bạn muốn làm cho xong trong khoảng thời gian thêm này?",
}
_GIAI_MUC = {
    "thuan": "Mức Thuận: Lộc tháng vào Mệnh / Tài Bạch / Quan Lộc / Điền Trạch hoặc trùng cung Lộc năm, "
             "và không có luật cần thận trọng nào.",
    "can_than": "Mức Cần thận trọng: Kỵ tháng cùng trục với Kỵ năm, hoặc rơi vào / chiếu Mệnh / Tài Bạch / Quan Lộc "
                "(luật cần thận trọng thắng luật thuận).",
    "binh": "Mức Bình: Lộc tháng không vào Mệnh / Tài Bạch / Quan Lộc / Điền Trạch và không trùng Lộc năm; Kỵ tháng "
            "không rơi vào hay chiếu Mệnh / Tài Bạch / Quan Lộc và không cùng trục Kỵ năm.",
}


def _chuoi(x) -> str | None:
    return x if isinstance(x, str) and x.strip() else None


def nhan_muc(muc: str) -> str:
    return L(f"tv2.n3.muc.{muc}", NHAN_MUC[muc])


def _hop_nhan(loai: str) -> str:
    return L(f"tv2.n3.hop.{loai}", HOP_NHAN[loai])


def _m(*khoa: str, **bien) -> str:
    """Lời mặc định `_MAC[...]` theo ngôn ngữ, đã thay {mang}."""
    x = _MAC
    for k in khoa:
        x = x[k]
    return L("tv2.n3.mac." + ".".join(khoa), x, **bien)


def _bo_sung(ma: str, **bien) -> str:
    return kb.dien(_chuoi(kb.nhip_lay("bo_sung", ma)) or L(f"tv2.n3.bo_sung.{ma}", _BO_SUNG_MAC_DINH[ma]), **bien)


def _noi_tiep(ma: str) -> str:
    return _chuoi(kb.nhip_lay("noi_tiep", ma)) or L(f"tv2.n3.noi_tiep.{ma}", _NOI_TIEP_MAC_DINH[ma])


def _cung_muc(cung: str, muc: str, khoa: str, nho: bool = False) -> str:
    """`nho` (DUYET-6, TUOI-16): người đọc chưa đủ 16 tuổi → ô `nho` (lời việc học, tiền tiêu vặt, góc nhà) nếu có."""
    if nho:
        x = _chuoi(kb.nhip_lay("cung_thang", cung, "muc", muc, "nho", khoa))
        if x:
            return x
    return _chuoi(kb.nhip_lay("cung_thang", cung, "muc", muc, khoa)) or _m(khoa, muc, mang=mang(cung))


def _nhan_ngan(cung: str, nho: bool = False) -> str:
    """Nhãn ngắn của cung trên vòng 12 cung; bài trẻ (CUA-TRE) dùng `nhan_ngan_nho` khi có (Tình cảm → Bạn thân…)."""
    if nho:
        n = _chuoi(kb.nhip_lay("cung_thang", cung, "nhan_ngan_nho"))
        if n:
            return n
    return _chuoi(kb.nhip_lay("cung_thang", cung, "nhan_ngan")) or mang_ngan(cung).capitalize()


def _chu_de(cung: str, nho: bool = False) -> str:
    return ((nho and _chuoi(kb.nhip_lay("cung_thang", cung, "chu_de_nho")))
            or _chuoi(kb.nhip_lay("cung_thang", cung, "chu_de")) or _m("chu_de", mang=mang(cung)))


def _tu_soi(cung: str, lan: int) -> str:
    ds = kb.nhip_lay("cung_thang", cung, "tu_soi")
    ds = [s for s in ds if _chuoi(s)] if isinstance(ds, list) else []
    ds = ds or [L(f"tv2.n3.mac.tu_soi.{i}", s, mang=mang(cung)) for i, s in enumerate(_MAC["tu_soi"])]
    return ds[lan % len(ds)]


def _theo_cung(nhom: str, cung: str, mac: str, nho: bool = False) -> dict:
    """loc_dich / ky_dich: {tieu_de, noi_dung, huong_xu_ly?} — trường thiếu lấy mặc định ghép từ MANG.
    `nho` (DUYET-6): ô `nho` (lời cho người chưa đủ 16 tuổi) thay đúng trường nó có."""
    x = kb.nhip_lay(nhom, cung)
    x = x if isinstance(x, dict) else {}
    if nho and isinstance(x.get("nho"), dict):
        x = {**x, **x["nho"]}
    return {k: _chuoi(x.get(k)) or _m(mac, k, mang=mang(cung)) for k in _MAC[mac]}


def _cau(nhom: str, cung: str, mac: str) -> str:
    return _chuoi(kb.nhip_lay(nhom, cung)) or _m(mac, mang=mang(cung))


def _chi(chi: str) -> str:
    from app.kb import ten as _ten  # noqa: PLC0415
    return _ten.ten("chi", chi)


def _do_sang(ds: str) -> str:
    from app.kb import ten as _ten  # noqa: PLC0415
    return _ten.ten("do_sang", ds)


def ten_phai(phai: str) -> str:
    """Tên phái lưu nguyệt (CALC `tuvi_luu_nguyet.PHAI`) theo ngôn ngữ."""
    return L(f"tv2.n3.phai.{phai}", ln.PHAI[phai]["ten"])


def nua_sau_nhu(thang: int) -> str:
    """Nửa sau tháng nhuận (`thang_nhuan="thang_sau"`) tính như tháng kế: "tháng 7" · tháng 12 nhuận → "tháng 1 năm
    sau". Dùng chung cho nhãn nhịp 3 tháng và hỏi đáp (`hoidap.tuvi._ten_thang`)."""
    sau = thang % 12 + 1
    if not la_viet():
        return (L("tv2.n3.thang_nam_sau", "tháng {so} năm sau", so=dinh_dang.so_thang_am(sau)) if sau == 1
                else L("tv2.n3.thang_so", "tháng {so}", so=dinh_dang.so_thang_am(sau)))
    return f"tháng {sau}" + (" năm sau" if sau == 1 else "")


def tinh_thang_sau(t: dict) -> bool:
    """TV-NHUAN3: tháng nhuận được tính CẢ tháng như tháng sau (lựa chọn `ca_thang_sau`)."""
    return bool(t.get("nhuan")) and t.get("phan") == "ca_thang" and t.get("thang_tinh", t["thang"]) != t["thang"]


def nhan_thang(t: dict) -> str:
    """"tháng 9" · "tháng 6 nhuận" · "nửa đầu tháng 6 nhuận" · "nửa sau tháng 6 nhuận (tính như tháng 7)" — chữ
    thường, để ghép giữa câu. Nửa sau mang can chi THÁNG SAU, nên nhãn nói rõ để can chi in cạnh không gây hiểu lầm."""
    if not la_viet():
        s = (L("tv2.n3.thang_nhuan", "tháng {so} nhuận", so=dinh_dang.so_thang_am(t["thang"])) if t["nhuan"]
             else L("tv2.n3.thang_am", "tháng {so}", so=dinh_dang.so_thang_am(t["thang"])))
        if t["phan"] == "nua_sau" or tinh_thang_sau(t):
            s = L("tv2.n3.tinh_nhu", "{thang} (tính như {nhu})", thang=s, nhu=nua_sau_nhu(t["thang"]))
        if t["phan"] in ("nua_dau", "nua_sau"):
            s = L(f"tv2.n3.{t['phan']}", t["phan"], thang=s)
        return s
    s = f"tháng {t['thang']}" + (" nhuận" if t["nhuan"] else "")
    if t["phan"] == "nua_sau" or tinh_thang_sau(t):
        s += f" (tính như {nua_sau_nhu(t['thang'])})"
    return {"nua_dau": "nửa đầu ", "nua_sau": "nửa sau "}.get(t["phan"], "") + s


def _hoa_chuoi(ds: list[dict]) -> str:
    return " · ".join(f"{ten_hoa(x['hoa'])} {ts(x['sao'])} "
                      f"({tc(x['cung_goc']) if x['cung_goc'] else L('tv2.n3.sao_khong_tren_la', 'sao không có trên lá')})"
                      for x in ds)


def dien_giai_thang(t: dict, th: list[dict], nam: dict, muc: str, ly: list[dict], ly_do: list[dict],
                    ten_phai: str, truoc: list[dict], nho: bool = False) -> dict:
    """Lời một tháng từ dữ kiện riêng của tháng. `t` = tháng của `lap_nam` (cung_goc, chi, chinh_tinh, trung,
    can_chi, thang_tinh…); `th` = tứ hoá tháng; `nam` = tứ hoá lưu niên của năm chứa tháng; `ly` = lý do thô của
    `xep_muc`, `ly_do` = lý do đã thành câu; `truoc` = các tháng đứng trước trong khung (đã dựng).
    `nho` (DUYET-6, TUOI-16): người đọc chưa đủ 16 tuổi → không hộp / tiêu đề / chủ đề nói về cung Phu Thê, Tử Nữ
    (tháng rơi vào hai cung ấy đọc như tháng của chính mình — cung Mệnh); mức tháng không đổi."""
    cung = t["cung_goc"]
    hoa = {x["hoa"]: x for x in th}
    loc, quyen, khoa, ky = (hoa[h]["cung_goc"] if h in hoa else None for h in HOA)
    cung_loi = "Mệnh" if nho and cung in CUNG_NGUOI_LON else cung      # cung lấy LỜI (tiêu đề, việc, chủ đề)
    ma = {x["ma"] for x in ly}
    ky_x = next((x["cung"] for x in ly if x["ma"] == "ky_xung_cung_chinh"), None)
    tieu_diem = loc if muc == "thuan" else (ky_x or ky) if muc == "can_than" else cung
    tieu_diem = tieu_diem or cung
    if nho and tieu_diem in CUNG_NGUOI_LON:
        tieu_diem = cung_loi
    # DUYET-6: lời "Nên làm" theo mức tháng chỉ khi chính cung tháng là chỗ Lộc / Kỵ tháng vào hay chiếu — mức tháng
    # do cung khác quyết thì cung tháng đọc ở nhịp đều (không gán tín hiệu cho mảng không nhận nó).
    muc_cung = muc if cung in {loc, ky, ky_x} else "binh"
    sau = truoc[-1] if truoc else None
    noi_tiep = bool(sau) and (sau["cung_goc"], sau["can_chi"]) == (cung, tcan_chi(t["can_chi"]))
    cc_t = tcan_chi(t["can_chi"])
    lan_cung = sum(1 for p in truoc if p["cung_goc"] == cung)
    ly_cau = {x["ma"]: x["noi_dung"] for x in ly_do}

    hop: list[dict] = []
    if loc and not (nho and loc in CUNG_NGUOI_LON):
        v = _theo_cung("loc_dich", loc, "loc", nho)
        nd = [v["noi_dung"]]
        cu = [L("tv2.n3.cc.loc_thang", "Hoá Lộc tháng {cc}: {sao} ở cung {cung}.", cc=cc_t, sao=ts(hoa["Lộc"]["sao"]),
                cung=tc(loc))]
        if "song_loc" in ma:
            nd.append(_bo_sung("song_loc"))
            cu.append(ly_cau["song_loc"])
        if loc == cung:
            nd.append(_bo_sung("loc_vao_thang"))
            cu.append(L("tv2.n3.cc.loc_vao_thang", "Lộc tháng rơi đúng cung tháng ({cung}).", cung=tc(cung)))
        if "loc_nhap_cung_chinh" in ma:
            cu.append(ly_cau["loc_nhap_cung_chinh"])
        gan = (cung, *CUNG_CHINH)
        for h, c, mac in (("Quyền", quyen, "quyen"), ("Khoa", khoa, "khoa")):
            if c and c in gan and not (nho and c in CUNG_NGUOI_LON):
                nd.append(_bo_sung("them", cau=_cau(f"{mac}_dich", c, mac)))
                cu.append(L("tv2.n3.cc.hoa_thang", "Hoá {hoa} tháng: {sao} ở cung {cung}.", hoa=ten_hoa(h),
                            sao=ts(hoa[h]["sao"]), cung=tc(c)))
                break
        if sau and sau.get("diem_sang") == loc and not noi_tiep:
            nd.insert(0, _bo_sung("lap_lai_loc"))
        hop.append({"loai": "diem_manh", "nhan": _hop_nhan("diem_manh"), "tieu_de": v["tieu_de"],
                    "noi_dung": " ".join(nd), "can_cu": cu, "cung": loc})
    if ky and not (nho and ky in CUNG_NGUOI_LON):
        v = _theo_cung("ky_dich", ky, "ky", nho)
        nd = [v["noi_dung"]]
        cu = [L("tv2.n3.cc.ky_thang_chieu", "Hoá Kỵ tháng {cc}: {sao} ở cung {cung}, chiếu sang {xung}.", cc=cc_t,
                sao=ts(hoa["Kỵ"]["sao"]), cung=tc(ky), xung=tc(ky_x)) if ky_x
              else L("tv2.n3.cc.ky_thang", "Hoá Kỵ tháng {cc}: {sao} ở cung {cung}.", cc=cc_t, sao=ts(hoa["Kỵ"]["sao"]),
                     cung=tc(ky))]
        if ky_x and not (nho and ky_x in CUNG_NGUOI_LON):
            nd.append(_cau("ky_xung", ky_x, "ky_xung"))
            cu.append(ly_cau["ky_xung_cung_chinh"])
        if "ky_nhap_cung_chinh" in ma:
            cu.append(ly_cau["ky_nhap_cung_chinh"])
        if "chong_ky" in ma:
            nd.append(_bo_sung("chong_ky"))
            cu.append(ly_cau["chong_ky"])
        if ky == cung:
            nd.append(_bo_sung("ky_vao_thang"))
            cu.append(L("tv2.n3.cc.ky_vao_thang", "Kỵ tháng rơi đúng cung tháng ({cung}).", cung=tc(cung)))
        if ky == loc:
            nd.append(_bo_sung("loc_ky_cung"))
            cu.append(L("tv2.n3.cc.loc_ky_cung", "Lộc và Kỵ của tháng cùng ở cung {cung}.", cung=tc(ky)))
        huong = v["huong_xu_ly"]
        if "khoa_giai" in ma:
            huong = f"{huong} {_bo_sung('khoa_giai')}"
            cu.append(ly_cau["khoa_giai"])
        if sau and sau.get("de_y") == ky and not noi_tiep:
            nd.insert(0, _bo_sung("lap_lai_ky"))
        hop.append({"loai": "luu_y", "nhan": _hop_nhan("luu_y"), "tieu_de": v["tieu_de"], "noi_dung": " ".join(nd),
                    "huong_xu_ly": huong, "can_cu": cu, "cung": ky})

    lop = next((l for l in ("dai_han", "luu_nien", "tieu_han") if l in (t.get("trung") or [])), None)
    cu_lk = [L("tv2.n3.cc.cung_thang_muc", "Cung tháng {cung} ({chi}), mức {muc}.", cung=tc(cung), chi=_chi(t["chi"]),
               muc=nhan_muc(muc))]
    if noi_tiep:
        viec, nen = _noi_tiep("viec"), _noi_tiep("nen_lam")
        cu_lk.append(L("tv2.n3.cc.noi_tiep", "Cùng cung tháng và cùng can chi với tháng liền trước → tứ hoá như nhau, "
                       "đọc như phần nối dài."))
    else:
        viec, nen = _cung_muc(cung_loi, muc_cung, "viec", nho), _cung_muc(cung_loi, muc_cung, "nen_lam", nho)
        if lan_cung:
            nen = f"{nen} {_bo_sung('cung_lap')}"
            cu_lk.append(L("tv2.n3.cc.cung_lap", "Cung tháng lặp lại cung của tháng trước trong khung ba tháng."))
        if lop:
            nen = f"{nen} {_bo_sung('trung_' + lop)}"
            cu_lk.append(L("tv2.n3.cc.trung_lop", "Cung tháng trùng cung {lop} của năm — ưu tiên: đại hạn > lưu niên > "
                           "tiểu hạn > lưu nguyệt.", lop=L(f"tv2.n3.lop.{lop}", _TEN_LOP[lop])))
    hop.append({"loai": "loi_khuyen", "nhan": _hop_nhan("loi_khuyen"), "tieu_de": viec, "noi_dung": nen,
                "can_cu": cu_lk, "cung": cung})

    da_co = {p["tieu_de_thang"] for p in truoc}
    tieu_de = _noi_tiep("ket_luan") if noi_tiep else _cung_muc(tieu_diem, muc, "ket_luan", nho)
    if tieu_de in da_co:
        tieu_de = _cung_muc(cung_loi, muc_cung, "ket_luan", nho)
    if sau and tieu_de == sau["tieu_de_thang"]:   # DUYET-6: "nối tiếp" chỉ khi trùng đúng tháng liền trước
        tieu_de = _bo_sung("tieu_de_tiep", ket_luan=tieu_de)
    elif tieu_de in da_co:                         # trùng một tháng xa hơn trong khung → nói đúng tháng ấy
        p0 = next(p for p in truoc if p["tieu_de_thang"] == tieu_de)
        tieu_de = _bo_sung("tieu_de_lap", ket_luan=tieu_de, thang=p0["nhan_thang"][:1].lower() + p0["nhan_thang"][1:])
    tu_soi = _noi_tiep("tu_soi") if noi_tiep else _tu_soi(cung_loi, lan_cung)
    if tu_soi in {p["cau_tu_soi"] for p in truoc}:
        tu_soi = _tu_soi(cung_loi, lan_cung + 1)

    can_cu = [L("tv2.n3.cc.cung_thang", "Cung tháng (lưu nguyệt, phái {phai}): {cung} ({chi}).", phai=ten_phai,
                cung=tc(cung), chi=_chi(t["chi"])),
              (L("tv2.n3.cc.chinh_tinh", "Chính tinh ở cung tháng: {ds}.", ds=", ".join(
                  f"{ts(s['ten'])} ({_do_sang(s['do_sang'])})" if s.get("do_sang") else ts(s["ten"])
                  for s in t["chinh_tinh"]))
               if t.get("chinh_tinh") else L("tv2.n3.cc.vo_chinh_dieu", "Cung tháng không có chính tinh (vô chính diệu).")),
              L("tv2.n3.cc.tu_hoa_thang", "Tứ hoá tháng {cc}: {ds}.", cc=tcan_chi(t["can_chi"]), ds=_hoa_chuoi(th)),
              L("tv2.n3.cc.tu_hoa_nam", "Tứ hoá năm {cc}: {ds}.", cc=tcan_chi(nam["can_chi"]), ds=_hoa_chuoi(nam["tu_hoa"]))]
    if t["phan"] == "nua_sau":
        so = t["thang_tinh"] % 12 or 12
        can_cu.append(L("tv2.n3.cc.nua_sau", "Nửa sau tháng nhuận tính như tháng {so}: cả cung tháng lẫn can chi tháng "
                        "(lựa chọn \"tính tháng sau\" trong khung Trường phái).", so=so))
    elif tinh_thang_sau(t):
        so = t["thang_tinh"] % 12 or 12
        can_cu.append(L("tv2.n3.cc.ca_thang_sau", "Cả tháng nhuận tính như tháng {so}: cả cung tháng lẫn can chi tháng "
                        "(lựa chọn \"cả tháng tính tháng sau\" trong khung Trường phái).", so=so))
    can_cu += [x["noi_dung"] for x in ly_do]
    can_cu.append(L(f"tv2.n3.giai_muc.{muc}", _GIAI_MUC[muc]))
    can_cu += cu_lk[1:]
    return {"nhan_thang": nhan_thang(t)[:1].upper() + nhan_thang(t)[1:], "tieu_de_thang": tieu_de,
            "chu_de_thang": _chu_de(cung_loi, nho), "tieu_diem": tieu_diem,
            "diem_sang": None if nho and loc in CUNG_NGUOI_LON else loc,
            "de_y": None if nho and ky in CUNG_NGUOI_LON else ky,
            "noi_tiep": noi_tiep, "hop": hop, "goi_y": nen, "cau_tu_soi": tu_soi, "can_cu": can_cu}


CUNG_NGUOI_LON = frozenset({"Phu Thê", "Tử Nữ"})      # TUOI-16b: mảng không nói với người dưới 16 tuổi


def tom_tat_ba_thang(ds: list[dict], nho: bool = False) -> str:
    """Một câu so ba tháng: "Tháng 9 thuận cho công việc; tháng 10 …; tháng 11 …." + tháng nên chọn để bắt đầu.
    `nho` (TUOI-16b): người đọc chưa đủ 16 tuổi → không gọi tên mảng vợ chồng / con cái (cung Phu Thê, Tử Nữ)."""
    phan = []
    for t in ds:
        kl = t["tieu_de_thang"]
        if not la_viet():
            phan.append(L("tv2.n3.tom_phan", "{thang}: {ket_luan}", thang=nhan_thang(t), ket_luan=kl[:1].lower() + kl[1:]))
            continue
        than = kl[len("Tháng "):] if kl.startswith("Tháng ") else kl[:1].lower() + kl[1:]
        phan.append(f"{nhan_thang(t)} {than}")
    s = "; ".join(phan)
    s = s[:1].upper() + s[1:] + "."
    thuan = [t for t in ds if t["muc"] == "thuan"]
    if thuan:
        return f"{s} {_bo_sung('chon_thang', thang=nhan_thang(thuan[0]))}"
    # Không tháng nào thuận: chỉ ra tháng nhẹ nhất (Bình trước Cần thận trọng, rồi tháng sớm hơn) + mảng có Lộc tháng.
    hang = sorted(ds, key=lambda t: (t["muc"] != "binh", t.get("diem_sang") is None))
    t = hang[0]
    if not t.get("diem_sang") or (nho and t["diem_sang"] in CUNG_NGUOI_LON):
        return f"{s} {_bo_sung('khong_diem_sang', thang=nhan_thang(t))}"
    ma = "khong_thuan" if t["muc"] == "binh" else "ca_ba_can_than"
    return f"{s} {_bo_sung(ma, thang=nhan_thang(t), mang=mang(t['diem_sang']))}"


def xep_muc(thang: dict, nam: dict, xung: dict) -> tuple[str, list[dict]]:
    """`thang`, `nam`: {hoa: cung_goc} của tứ hoá tháng / năm; `xung`: {cung: cung đối diện}.
    → (muc, [{"ma", "sao"?, "cung"}]) theo luật công khai ở đầu module."""
    ly: list[dict] = []
    ky_t, ky_n = thang.get("Kỵ"), nam.get("Kỵ")
    loc_t, loc_n, khoa_t = thang.get("Lộc"), nam.get("Lộc"), thang.get("Khoa")
    chong = bool(ky_t and ky_n and ky_t in (ky_n, xung.get(ky_n)))
    if chong:
        ly.append({"ma": "chong_ky", "hoa": "Kỵ", "cung": ky_t})
    if ky_t and xung.get(ky_t) in CUNG_CHINH:
        ly.append({"ma": "ky_xung_cung_chinh", "hoa": "Kỵ", "cung": xung[ky_t]})
    if ky_t in CUNG_CHINH:
        ly.append({"ma": "ky_nhap_cung_chinh", "hoa": "Kỵ", "cung": ky_t})
    if chong and khoa_t and khoa_t in (ky_t, ky_n):
        ly.append({"ma": "khoa_giai", "hoa": "Khoa", "cung": khoa_t})
    if loc_t and loc_t in CUNG_LOC:
        ly.append({"ma": "loc_nhap_cung_chinh", "hoa": "Lộc", "cung": loc_t})
    if loc_t and loc_t == loc_n:
        ly.append({"ma": "song_loc", "hoa": "Lộc", "cung": loc_t})
    ma = {x["ma"] for x in ly}
    if ma & {"chong_ky", "ky_xung_cung_chinh", "ky_nhap_cung_chinh"}:
        return "can_than", ly
    if ma & {"loc_nhap_cung_chinh", "song_loc"}:
        return "thuan", ly
    return "binh", ly


def _tz_xem(sinh: dict) -> float:
    return az.TZ_TRUNG if sinh.get("lich", "viet") == "trung" else config.CALENDAR_MERIDIAN_TZ


def _tu_hoa_nam(sinh: dict, nam_am: int, ls: dict) -> dict:
    """Tứ hoá lưu niên (iztro horoscope.yearly.mutagen, qua van_han) đặt lên cung gốc."""
    d, m, y = lunar.lunar_to_solar(1, 7, nam_am, 0, _tz_xem(sinh))        # giữa năm âm, như lap_nam
    vh = az.van_han(sinh["ngay"], sinh["ti"], sinh["gioi_tinh"], dt.date(y, m, d),
                    tz_lich=sinh.get("tz_lich", config.CALENDAR_MERIDIAN_TZ),
                    thang_nhuan=sinh.get("thang_nhuan", "thang_sau"), lich=sinh.get("lich", "viet"))
    can, chi = lunar.can_chi_nam(nam_am)
    ra = []
    for hoa, sao in zip(HOA, vh["luu_nien"]["tu_hoa"]):
        noi = next((c for c in ls["cung"] if sao in [s["ten"] for s in c["chinh_tinh"]] or sao in c["phu_tinh"]),
                   None)
        ra.append({"hoa": hoa, "sao": sao, "cung_goc": noi["ten"] if noi else None})
    return {"nam_am": nam_am, "can_chi": tcan_chi(f"{can} {chi}"), "tu_hoa": ra}


def _van(nhom: str, ma: str, mac_dinh: dict, **bien) -> str:
    s = kb.nhip(nhom, ma)
    if isinstance(s, dict):
        s = s.get("mo_ta") or s.get("nhan")
    return kb.dien(s if isinstance(s, str) and s.strip() else L(f"tv2.n3.{nhom}.{ma}", mac_dinh[ma]), **bien)


def lap(sinh: dict, ngay_xem: dt.date, phai: str = ln.MAC_DINH, ls: dict | None = None) -> dict:
    """`sinh` như `luangiai.tuvi_luu_nguyet.lap_nam`. → tháng âm chứa `ngay_xem` + 2 tháng sau."""
    sinh = az.chuan_sinh(sinh)                  # EN-6 BI-2
    if phai not in ln.PHAI:
        raise ValueError(L("tv2.n3.loi.phai", "Phái lưu nguyệt không hợp lệ: {phai}", phai=phai))
    from app.hoidap.tuvi import tom_tat          # tránh vòng import

    if ls is None:
        ls = tom_tat(az.an_sao_tho(sinh["ngay"], sinh["ti"], sinh["gioi_tinh"], "vi-VN",
                                   tz_lich=sinh.get("tz_lich", config.CALENDAR_MERIDIAN_TZ),
                                   hoa_linh=sinh.get("hoa_linh", "viet"),
                                   thang_nhuan=sinh.get("thang_nhuan", "thang_sau"), lich=sinh.get("lich", "viet")))
    nam_am = lunar.solar_to_lunar(ngay_xem.day, ngay_xem.month, ngay_xem.year, _tz_xem(sinh))[2]
    chi = {c["ten"]: lunar.CHI.index(c["chi"]) for c in ls["cung"]}
    xung = {a: next(b for b in chi if chi[b] == (chi[a] + 6) % 12) for a in chi}

    # DUYET-6 (TUOI-16): tuổi TRÒN theo sinh nhật ở ngày xem — mọi nơi gọi (API /nhip-3-thang, báo cáo, hỏi đáp,
    # Thời gian tới) cùng một cổng.
    nho = hc.tuoi_tron(sinh["ngay"], ngay_xem) < config.TUOI_NGUOI_LON
    nam = {nam_am: luan_ln.lap_nam(sinh, nam_am, phai, ls=ls)}
    ds = [(nam_am, t) for t in nam[nam_am]["thang"]]
    i = next(k for k, (_, t) in enumerate(ds) if t["tu"] <= ngay_xem <= t["den"])
    if i + 3 > len(ds):
        nam[nam_am + 1] = luan_ln.lap_nam(sinh, nam_am + 1, phai, ls=ls)
        ds += [(nam_am + 1, t) for t in nam[nam_am + 1]["thang"]]
    luu_nien = {n: _tu_hoa_nam(sinh, n, ls) for n in nam}

    def _thang(n: int, t: dict, truoc: list[dict]) -> dict:
        th = [{"hoa": x["hoa"], "sao": x["sao"], "cung_goc": x["cung_goc"]} for x in t["tu_hoa_thang"]]
        muc, ly = xep_muc({x["hoa"]: x["cung_goc"] for x in th},
                          {x["hoa"]: x["cung_goc"] for x in luu_nien[n]["tu_hoa"]}, xung)
        sao_t = {x["hoa"]: x["sao"] for x in th}
        ly_do = [{"ma": x["ma"], "noi_dung": _van("ly_do", x["ma"], _LY_DO, sao=ts(sao_t.get(x["hoa"], "")),
                                                   cung=tc(x["cung"]), mang=mang(x["cung"]))}
                 for x in ly]
        dg = dien_giai_thang(t, th, luu_nien[n], muc, ly, ly_do, ten_phai(phai), truoc, nho)
        return {"thang": t["thang"], "nhuan": t["nhuan"], "phan": t["phan"], "thang_tinh": t["thang_tinh"],
                "nam_am": n, "can_chi": tcan_chi(t["can_chi"]),
                "tu": t["tu"].isoformat(), "den": t["den"].isoformat(), "cung_goc": t["cung_goc"],
                "chu_de": t["chu_de"], "muc": muc, "nhan_muc": nhan_muc(muc), "ly_do": ly_do, "tu_hoa_thang": th,
                **dg}

    thang: list[dict] = []
    for n, t in ds[i:i + 3]:
        thang.append(_thang(n, t, thang))
    ra = {
        "ngay_xem": ngay_xem.isoformat(), "phai_luu_nguyet": phai,
        "ten_phai_luu_nguyet": ten_phai(phai),
        "luu_nien": luu_nien[nam_am],
        "tom_tat_3_thang": tom_tat_ba_thang(thang, nho=nho),
        "thang": thang,
        "cung": [{"ten": c["ten"], "chi": c["chi"], "nhan_ngan": _nhan_ngan(c["ten"], nho)} for c in ls["cung"]],
        "uu_tien": {"thu_tu": THU_TU_UU_TIEN, "ghi_chu": L("tv2.n3.uu_tien", luan_ln.UU_TIEN), "han_nam": nam[nam_am]["han_nam"]},
        "luu_y": [L(f"tv2.n3.luu_y.{i}", s) for i, s in enumerate(LUU_Y)],
    }
    if nam_am + 1 in nam:
        ra["luu_nien_sau"] = luu_nien[nam_am + 1]
    return ra

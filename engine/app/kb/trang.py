# -*- coding: utf-8 -*-
"""SEO-B — trang kiến thức công khai dựng từ KB (số · quẻ · sao).

Tầng KB: chỉ ĐỌC và GHÉP các trường có sẵn thành cấu trúc trang — không sinh nghĩa mới.
Chính sách index (chủ dự án chốt lại 2026-09-30): index CẢ nháp AI; tắt bằng INDEX_NHAP_AI = False.
SEO-K (2026-10-21, chủ dự án duyệt nới): nháp có phần riêng < 20 % trong họ trang (do_rieng) tạm index=false.

- Ý nghĩa số (thanso_meanings.json, thanso_depth.json): chủ dự án tự viết → "da_duyet".
- Quẻ (kinhdich_kb.json), sao (tuvi_kb.json): theo trường `trang_thai` của file (hiện "nhap_ai").
"""
from __future__ import annotations

import unicodedata
from pathlib import Path

from app.kb import do_rieng as _dr
from app.kb import ngay_cap_nhat as _ncn
from app.kb import tham_dinh as _td
from app.kb import nap
from app.kb import slug_en as _sle
from app.kb import ten as _tn
from app.kb.loi import L
from app import ngon_ngu

_DATA = Path(__file__).parent / "data"

# Ngày mặc định cho trang chưa có trong sổ `data/ngay_cap_nhat.json` (SEO-L4: ngày thật lấy từ sổ băm nội dung).
CAP_NHAT = "2026-10-07"

# Quyết định chủ dự án: index cả nội dung nháp AI (vẫn hiển thị nhãn nháp).
INDEX_NHAP_AI = True

LOAI = ("so", "que", "sao", "cung", "thap_than", "nhat_chu", "cap_so", "nghe", "tinh_yeu", "nam_ca_nhan", "no_nghiep",
        "sao_cung", "hoa_cung", "menh_nam", "so_kep", "dau_hieu", "co_thu", "bo_vi", "la_bai", "cung_hd")
_SO = ("1", "2", "3", "4", "5", "6", "7", "8", "9", "11", "22", "33")
_SO_GOC = {"11": "2", "22": "4", "33": "6"}
_LINH_VUC_QUE = {"cong_viec": "Công việc", "tinh_cam": "Tình cảm", "gia_dinh": "Gia đình",
                 "tien_bac": "Tiền bạc", "hoc_hanh": "Học hành"}


@nap.nho
def _slug(s: str) -> str:
    """EN-1 HT-2: hàm thuần, được gọi ~80.000 lần cho một mục lục → nhớ kết quả."""
    s = unicodedata.normalize("NFD", s.replace("Đ", "D").replace("đ", "d"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return "-".join("".join(c if c.isalnum() else " " for c in s).split())


def _cat(s: str, n: int = 158) -> str:
    s = " ".join(s.split())
    if len(s) <= n:
        return s
    return s[: s.rfind(" ", 0, n - 1)].rstrip(".,;:—-") + "…"


@nap.nho
def _doc(ten: str) -> dict:
    return nap.doc(ten)


def _cau(s: str) -> str:
    s = s.strip()
    return s if s.endswith((".", "?", "!", "…")) else s + "."


# ---- MH-1: dữ liệu hình minh hoạ (web chỉ vẽ theo đây, không tự suy ra) ----------
def _mh_que(k: str) -> dict:
    from app.calc import kinhdich_vendor as kv
    ha, thuong = next((h, t) for h, row in kv.KW.items() for t, so in row.items() if so == int(k))
    return {"kieu": "que", "so": int(k), "hao": list(kv.TRI_BITS[ha]) + list(kv.TRI_BITS[thuong])}


def _mh_thap_than(ten: str) -> dict:
    from app.calc import battu as bt
    from app.calc.kinhdich_vendor import KHAC, SINH
    from app.calc.lunar import CAN
    can = next(c for c in CAN if bt.thap_than("Giáp", c) == ten)      # quan hệ không phụ thuộc nhật chủ chọn làm mốc
    ta, no = bt.CAN_NH[0], bt.CAN_NH[CAN.index(can)]
    quan_he = ("dong_hanh" if ta == no else "ta_sinh" if SINH[ta] == no else "ta_khac" if KHAC[ta] == no
               else "khac_ta" if KHAC[no] == ta else "sinh_ta")
    # `ten` là chữ hiển thị (web vẽ nhãn) — bản Anh mang tên tiếng Anh; nhóm quan hệ là mã.
    return {"kieu": "thap_than", "ten": _tn.ten("thap_than", ten), "quan_he": quan_he, "cung_am_duong": CAN.index(can) % 2 == 0}


def _mh_nhat_chu(can: str) -> dict:
    from app.calc import battu as bt
    from app.calc.lunar import CAN
    i = CAN.index(can)
    return {"kieu": "nhat_chu", "can": can, "hanh": bt.CAN_NH[i], "duong": i % 2 == 0}


# ---- Số ------------------------------------------------------------------------
def _trang_so(so: str) -> dict:
    kb, sau = _doc("thanso_meanings.json"), _doc("thanso_depth.json")
    m = kb["so_meanings"][so]
    so_cai = bool(m.get("so_cai"))
    # EN-ALL GĐ 7: chữ khuôn qua `L()` (data/en/loi/trang_thanso.json) — bản Việt giữ nguyên từng byte.
    tra_loi = L("trang_ts.so.tra_loi", "Trong thần số học Pythagoras, số {so} gắn với: {tk}. Mặt tối cần để ý: {mt}.",
                so=so, tk=m["tu_khoa"], mt=m["mat_toi"])
    if so_cai:
        tra_loi += L("trang_ts.so.so_cai", " Số {so} là số cái — giữ nguyên, không rút gọn về {goc} khi là con số đường đời, "
                     "nhưng vẫn mang nền của số {goc}.", so=so, goc=_SO_GOC[so])
    muc = [{"tieu_de": L("trang_ts.so.vi_tri", "Số {so} xuất hiện ở đâu trong hồ sơ", so=so),
            "danh_sach": [f"{v['ten']}: {v['khung']}." for v in kb["vi_tri"].values()]}]
    if (dc := sau["dinh_cao"].get(so)):
        muc.append({"tieu_de": L("trang_ts.so.dinh_cao", "Đỉnh cao số {so}: {cd}", so=so, cd=dc["chu_de"].lower()),
                    "danh_sach": [_cau(dc["y_nghia"]), L("trang_ts.so.bong_toi", "Bóng tối: ") + _cau(dc["bong_toi"]),
                                  L("trang_ts.so.tu_soi", "Tự soi: ") + dc["phan_chung"]]})
    if (nm := sau["nam_ca_nhan"].get(so)):
        muc.append({"tieu_de": L("trang_ts.so.nam", "Năm cá nhân số {so}: {cd}", so=so, cd=nm["chu_de"].lower()),
                    "danh_sach": [_cau(nm["y_nghia"]), L("trang_ts.so.nen", "Nên: ") + _cau(nm["nen"]),
                                  L("trang_ts.so.tranh", "Tránh: ") + _cau(nm["tranh"])]})
    if (tt := sau["thu_thach"].get(so)):
        muc.append({"tieu_de": L("trang_ts.so.thu_thach", "Thử thách số {so}: {mt}", so=so, mt=tt["mo_ta"].lower()),
                    "danh_sach": [_cau(tt["y_nghia"]), L("trang_ts.so.cach_vuot", "Cách vượt: ") + _cau(tt["cach_vuot"])]})
    muc.append({"tieu_de": L("trang_ts.so.cach_tinh", "Cách tính số đường đời"),
                "doan": L("trang_ts.so.cach_tinh_doan",
                          "Rút gọn riêng ngày, tháng, năm sinh dương lịch về một chữ số (giữ 11, 22, 33 nếu gặp), cộng "
                          "ba kết quả rồi rút gọn tiếp; tổng 11, 22, 33 giữ nguyên là số cái. Hiểu Bản Thân hiển thị "
                          "từng bước cộng để bạn tự kiểm.")})
    hoi_dap = [
        {"hoi": L("trang_ts.so.hd.nghia", "Số {so} trong thần số học nghĩa là gì?", so=so), "dap": tra_loi},
        {"hoi": L("trang_ts.so.hd.mat_toi", "Mặt tối của số {so} là gì?", so=so), "dap": _cau(m["mat_toi"])},
        {"hoi": L("trang_ts.so.hd.tu_hoi", "Người mang số {so} nên tự hỏi điều gì?", so=so), "dap": m["phan_chung"]},
    ]
    if nm:
        hoi_dap.append({"hoi": L("trang_ts.nam.hd.nen", "Năm cá nhân số {so} nên làm gì?", so=so),
                        "dap": L("trang_ts.nam.nen_tranh", "Nên: {nen} Tránh: {tranh}", nen=_cau(nm["nen"]), tranh=_cau(nm["tranh"]))})
    i = _SO.index(so)
    lien = [f"so-{x}" for x in (_SO[i - 1] if i else None, _SO[i + 1] if i + 1 < len(_SO) else None, _SO_GOC.get(so)) if x]
    return {
        "loai": "so", "slug": f"so-{so}",
        # QTE: bản tiếng Anh tương ứng (hreflang hai chiều; web chỉ đọc).
        "ban_en": f"/en/numerology/life-path/{so}",
        "tieu_de": L("trang_ts.so.tieu_de", "Số {so} trong thần số học: {tk}", so=so, tk=m["tu_khoa"].lower()),
        "mo_ta": _cat(L("trang_ts.so.mo_ta", "Số {so} thần số học: {tk}. Mặt tối: {mt}. Kèm câu hỏi tự soi, năm cá nhân và cách tính.",
                        so=so, tk=m["tu_khoa"].lower(), mt=m["mat_toi"].lower())),
        "tra_loi_nhanh": tra_loi, "muc": muc, "hoi_dap": hoi_dap,
        "nguon": [f"{s['ten']} — {s['mo_ta']}" for s in kb["sources"]] + [L("trang_ts.nguon.depth", sau["_nguon"])],
        "trang_thai": "da_duyet",
        "lien_quan": [{"loai": "so", "slug": s} for s in dict.fromkeys(lien)],
        "minh_hoa": {"kieu": "so", "so": int(so), "so_cai": so in _SO_GOC, "so_goc": int(_SO_GOC.get(so, so))},
    }


# ---- Quẻ -----------------------------------------------------------------------
def _muc_cau_truc_que(k: str) -> dict:
    """AUD-P0-bis: dữ kiện TÍNH của quẻ (calc/kinhdich_vendor — bát cung, thế ứng, nạp giáp, lục thân, hỗ/thác/tổng,
    quẻ biến khi động từng hào). Tên quẻ lấy từ KB theo số; câu khung ở `su_kien_kb.json`."""
    from app.calc import kinhdich_vendor as kv
    m = _doc("su_kien_kb.json")["que_cau_truc"]
    que = _doc("kinhdich_kb.json")["que"]
    slug = dict(_ds_que())
    so_cua = {tuple(kv.TRI_BITS[h]) + tuple(kv.TRI_BITS[t]): so for h, row in kv.KW.items() for t, so in row.items()}
    bits = tuple(_mh_que(k)["hao"])
    info, bc = kv.info(bits), kv.BAT_CUNG[bits]
    tq = lambda x: _tn.ten("que_ten", x)  # noqa: E731 — EN-ALL GĐ 6: tên quẻ / quái / chi / hành… theo ngôn ngữ (bản Việt giữ nguyên)
    ten = lambda b: tq(que[str(so_cua[tuple(b)])]["ten"])  # noqa: E731
    bien = [kv._flip(bits, i) for i in range(6)]
    def chi(x: str) -> str:
        # Bản Anh: kèm con giáp ("Yin (Tiger)") — tên chi "Yin" đứng cạnh cột âm dương "Yin" dễ nhầm. Bản Việt giữ nguyên.
        t, n = _tn.ten("chi", x), _tn.nghia("chi", x)
        return t if ngon_ngu.la_viet() or not n or "(" in t else f"{t} ({n})"
    dong = [[m["hao"][i], _tn.ten("am_duong", h["am_duong"]), chi(h["dia_chi"]), _tn.ten("hanh", h["ngu_hanh"]),
             _tn.ten("luc_than_kd", h["luc_than"]), _tn.ten("the_ung_kd", h["the_ung"]) if h["the_ung"] else "", ten(bien[i])]
            for i, h in enumerate(info["hao"])]
    lien = [kv.ho_quai(bits), kv.thac_quai(bits), kv.tong_quai(bits)] + bien
    xem = list(dict.fromkeys(str(so_cua[tuple(b)]) for b in lien if so_cua[tuple(b)] != int(k)))
    tquai = lambda x: _tn.ten("quai", x)  # noqa: E731
    return {"ma": "cau_truc_que", "tieu_de": m["tieu_de"].format(ten=tq(que[k]["ten"])),
            "doan": m["doan"].format(ten=tq(que[k]["ten"]), ha=tquai(info["ha_quai"]), thuong=tquai(info["thuong_quai"]),
                                     cung=tquai(bc["cung"]), hanh=_tn.ten("hanh", bc["cung_ngu_hanh"]),
                                     loai=_tn.ten("the_bac", bc["loai"]), the=bc["the"], ung=bc["ung"],
                                     ho=ten(kv.ho_quai(bits)), thac=ten(kv.thac_quai(bits)), tong=ten(kv.tong_quai(bits))),
            "bang": {"cot": m["cot"], "dong": dong}, "danh_sach": m["chu_giai"],
            "xem_them": [{"loai": "que", "slug": slug[x]} for x in xem]}


def ten_que_day_du(k: str) -> str:
    """Tên thường gọi đủ của quẻ: hình tượng quẻ trên + quẻ dưới + tên ("Thủy Lôi Truân"); quẻ thuần → "Thuần Khảm".
    Tra từ bảng KB `su_kien_kb.ten_tuong` + quẻ dưới/trên do `kinhdich_vendor` tính (người tìm thường gõ tên này)."""
    from app.calc import kinhdich_vendor as kv
    ten = _doc("kinhdich_kb.json")["que"][k]["ten"]
    ha, thuong = next((h, t) for h, row in kv.KW.items() for t, so in row.items() if so == int(k))
    tt = _doc("su_kien_kb.json")["ten_tuong"]
    if not ngon_ngu.la_viet():
        # EN-ALL GĐ 6: "Zhun (Difficult Beginnings), Water over Thunder" — tên quẻ + hình tượng quẻ trên / dưới.
        if ha == thuong:
            return L("trang_kd.ten_thuan", "Thuần {ten}", ten=_tn.ten("que_ten", ten), tuong=tt[ha])
        return L("trang_kd.ten_day_du", "{tren} {duoi} {ten}", ten=_tn.ten("que_ten", ten), tren=tt[thuong], duoi=tt[ha])
    if ha == thuong:
        return f"Thuần {ten}"
    return f"{tt[thuong]} {tt[ha]} {ten}"


@ngon_ngu.theo_viet
def _ds_que() -> list[tuple[str, str]]:
    return [(k, f"que-{k}-{_slug(v['ten'])}") for k, v in _doc("kinhdich_kb.json")["que"].items()]


def _muc_legge(k: str, kv: dict) -> list[dict]:
    """TK-2 việc 4: bản dịch James Legge (1882) của quái từ + sáu hào — chỉ bản tiếng Anh, chỉ quẻ đã qua bộ kiểm cấu
    trúc (`kinhdich_legge.json`); lời ban biên tập vẫn đứng trước, Legge là bản dịch kinh điển được trích."""
    from app.kb import kinhdich_kb as kd
    if ngon_ngu.la_viet():
        return []
    so = int(k)
    qt = kd.legge(so, "que_tu")
    if not qt:
        return []
    ds = [L("trang_kd.legge_quai_tu", "Quái từ — {dich}", dich=qt["dich"])]
    for h in kv["hao"]:
        x = kd.legge(so, "hao", h["vi_tri"])
        if x:
            ds.append(L("trang_kd.legge_hao", "{ten} — {dich}", ten=h["ten"], dich=x["dich"]))
    if kv.get("dung") and (x := kd.legge(so, "dung")):
        ds.append(L("trang_kd.legge_hao", "{ten} — {dich}",
                    ten=(L("trang_kd.dung_cuu", "Dụng Cửu") if k == "1" else L("trang_kd.dung_luc", "Dụng Lục")), dich=x["dich"]))
    return [{"tieu_de": L("trang_kd.legge_tieu_de", "Bản dịch James Legge (1882)"), "danh_sach": ds,
             "doan": L("trang_kd.legge_doan", "Bản dịch tiếng Anh của James Legge, thuộc phạm vi công cộng.")}]


def _muc_truyen_nghia(k: str, kv: dict) -> list[dict]:
    """KT-TT: Tiểu tượng từng hào + lời Trình Di, Chu Hy (Ngô Tất Tố dịch) — chỉ bản tiếng Việt."""
    from app import ngon_ngu
    from app.kb import kinhdich_kb as kd
    if not ngon_ngu.la_viet():
        return []
    tn = kd.truyen_nghia_que(int(k))
    muc = []
    tt = [f"{h['ten']} 「{x['tieu_tuong']['han']}」 — {x['tieu_tuong']['dich']}"
          for h in kv["hao"] for x in [(tn.get("hao") or {}).get(str(h["vi_tri"])) or {}] if (x.get("tieu_tuong") or {}).get("dich")]
    if tt:
        muc.append({"tieu_de": "Tiểu tượng truyện: lời giảng từng hào", "danh_sach": tt,
                    "doan": "Tiểu tượng là lời Khổng Tử (theo truyền thống) giảng ngắn cho từng hào. Bản dịch của Ngô Tất Tố."})
    qt = tn.get("quai_tu") or {}
    ds = [f"{ten}: {loi}" for ten, loi in (("Trình Di", kd.trich_gon(qt.get("trinh"), 700)), ("Chu Hy", kd.trich_gon(qt.get("chu"), 500))) if loi]
    for h in kv["hao"]:
        x = ((tn.get("hao") or {}).get(str(h["vi_tri"])) or {}).get("tu") or {}
        loi = kd.trich_gon(x.get("chu"), 260) or kd.trich_gon(x.get("trinh"), 260)
        if loi:
            ds.append(f"Hào {h['ten']} — {'Chu Hy' if x.get('chu') else 'Trình Di'}: {loi}")
    if ds:
        muc.append({"tieu_de": "Trình Di và Chu Hy giảng quẻ này", "danh_sach": ds,
                    "doan": "Hai bản chú kinh điển của phái Nghĩa Lý đời Tống: «Dịch truyện» của Trình Di và «Chu Dịch bản nghĩa» "
                            "của Chu Hy, trích theo bản dịch của Ngô Tất Tố. Lời xưa giữ nguyên cách nói của sách."})
    return muc


def _trang_que(k: str, slug: str) -> dict:
    kb = _doc("kinhdich_kb.json")
    q = kb["que"][k]
    kv = _doc("kinhdich_hao.json")["que"].get(k)
    muc = []
    tq = _tn.ten("que_ten", q["ten"])       # EN-ALL GĐ 6: tên quẻ theo ngôn ngữ (bản Việt = q["ten"])
    lvt = lambda lv: L(f"trang_kd.lv.{lv}", _LINH_VUC_QUE.get(lv, lv))  # noqa: E731
    if kv:
        if kv.get("nom_na"):
            muc.append({"tieu_de": L("trang_kd.hieu_don_gian", "Hiểu đơn giản"), "doan": kv["nom_na"]})
        muc.append({"tieu_de": L("trang_kd.quai_tu_dai_tuong", "Quái từ và Đại tượng"),
                    "danh_sach": [L("trang_kd.quai_tu", "Quái từ 「{han}」 — {dich}", han=kv["que_tu"]["han"], dich=kv["que_tu"]["dich"]),
                                  L("trang_kd.dai_tuong", "Đại tượng 「{han}」 — {dich}", han=kv["dai_tuong"]["han"], dich=kv["dai_tuong"]["dich"])]
                    + ([L("trang_kd.thoan", "Thoán truyện 「{han}」 — {dich}", han=kv["thoan"]["han"], dich=kv["thoan"]["dich"])]
                       if kv["thoan"].get("dich") else [])})
        muc.append({"tieu_de": L("trang_kd.sau_hao", "Sáu hào (hào từ)"),
                    "danh_sach": [L("trang_kd.hao", "{ten} 「{han}」 — {dich} Ý: {y}", ten=h["ten"], han=h["han"], dich=h["dich"], y=h["y"])
                                  + (L("trang_kd.hao_hdg", " Hiểu đơn giản: {x}", x=h["nom_na"]) if h.get("nom_na") else "") for h in kv["hao"]]
                    + ([L("trang_kd.dung", "{ten} 「{han}」 — {dich}", ten=(L("trang_kd.dung_cuu", "Dụng Cửu") if k == "1"
                                                                         else L("trang_kd.dung_luc", "Dụng Lục")),
                          han=kv["dung"]["han"], dich=kv["dung"]["dich"])]
                       if kv.get("dung") else [])})
        muc += _muc_legge(k, kv)
        muc += _muc_truyen_nghia(k, kv)
    muc.append(_muc_cau_truc_que(k))
    muc += [
        {"tieu_de": L("trang_kd.loi_khuyen", "Lời khuyên"), "doan": q["loi_khuyen"]},
        {"tieu_de": L("trang_kd.mat_toi", "Mặt tối"), "doan": q["mat_toi"]},
        {"tieu_de": L("trang_kd.linh_vuc", "Theo từng lĩnh vực"), "danh_sach": [f"{lvt(lv)}: {v}" for lv, v in q["linh_vuc"].items()]},
        {"tieu_de": L("trang_kd.tu_soi", "Câu hỏi tự soi"), "doan": q["cau_tu_soi"]},
        {"tieu_de": L("trang_kd.trich_dan", "Trích dẫn"), "doan": q["trich_dan"]},
    ]
    hoi_dap = [
        {"hoi": L("trang_kd.hd.nghia", "Quẻ {que} trong Kinh Dịch nghĩa là gì?", que=tq), "dap": q["y_chinh"]},
        {"hoi": L("trang_kd.hd.nen_lam", "Gieo được quẻ {que} nên làm gì?", que=tq), "dap": q["loi_khuyen"]},
    ] + ([{"hoi": L("trang_kd.hd.quai_tu", "Quái từ quẻ {que} nói gì?", que=tq), "dap": f"「{kv['que_tu']['han']}」 — {kv['que_tu']['dich']}"}] if kv else []) + [
        {"hoi": L("trang_kd.hd.lv", "Quẻ {que} nói gì về {lv}?", que=tq, lv=lvt(lv).lower()), "dap": q["linh_vuc"][lv]}
        for lv, ten in _LINH_VUC_QUE.items() if lv in q["linh_vuc"]][:2]
    ds = _ds_que()
    i = [s for _, s in ds].index(slug)
    return {
        "loai": "que", "slug": slug,
        "tieu_de": L("trang_kd.tieu_de", "Quẻ {so} {ten} ({han}) — ý nghĩa Kinh Dịch", so=k, ten=ten_que_day_du(k), han=q["ten_han"]),
        "mo_ta": _cat(L("trang_kd.mo_ta", "Quẻ {que} ({han}): {y}", que=tq, han=q["ten_han"], y=q["y_chinh"])),
        # AUD-P0: câu đầu tự đứng (tên quẻ + Kinh Dịch) — AI / đoạn trích Google trích đúng đối tượng.
        "tra_loi_nhanh": _doc("su_kien_kb.json")["que_cau_truc"]["tra_loi"].format(
            ten_day_du=ten_que_day_du(k), ten_han=q["ten_han"], so=k, y=q["y_chinh"][:1].lower() + q["y_chinh"][1:]),
        "muc": muc, "hoi_dap": hoi_dap,
        "nguon": list(kb["source"].values()),
        "trang_thai": kb.get("trang_thai", "nhap_ai"),
        "lien_quan": [{"loai": "que", "slug": ds[j][1]} for j in (i - 1, i + 1) if 0 <= j < len(ds)],
        "minh_hoa": _mh_que(k),
    }


# ---- Sao -----------------------------------------------------------------------
@ngon_ngu.theo_viet
def _ds_sao() -> list[tuple[str, str]]:
    return [(ten, f"sao-{_slug(ten)}") for ten in _doc("tuvi_kb.json")["chinh_tinh"]]


def _trang_sao(ten: str, slug: str) -> dict:
    # EN-ALL GĐ 4: chữ khuôn qua `L()` (data/en/loi/trang_tuvi.json), tên riêng qua `kb/ten` — bản Việt giữ nguyên từng byte.
    kb = _doc("tuvi_kb.json")
    s = kb["chinh_tinh"][ten]
    T, H = _ttv.ts(ten), _ttv.hanh(s["ngu_hanh"])
    N, NG = _ttv.nhom_sao(s["nhom"]), _tn.nghia("chinh_tinh", ten) or ""
    tra_loi = L("trang_tv.sao.tra_loi", "{ten} là chính tinh hành {hanh}, nhóm {nhom}. {tc}",
                ten=T, hanh=H, nhom=N, nghia=NG, tc=_cau(s["tinh_chat"]))
    o_cung = kb["sao_cung"].get(ten, {})
    muc = [
        {"tieu_de": L("trang_tv.sao.diem_manh", "Điểm mạnh"), "doan": _cau(s["diem_manh"][:1].upper() + s["diem_manh"][1:])},
        {"tieu_de": L("trang_tv.sao.mat_toi", "Mặt tối"), "doan": _cau(s["mat_toi"][:1].upper() + s["mat_toi"][1:])},
        {"tieu_de": L("trang_tv.sao.bieu_hien", "Biểu hiện thường gặp"),
         "doan": _cau(s["bieu_hien"][:1].upper() + s["bieu_hien"][1:])},
    ]
    if o_cung:
        muc.append({"tieu_de": L("trang_tv.sao.o_12_cung", "{ten} ở 12 cung", ten=T),
                    "danh_sach": [f"{_ttv.tc_ngan(c)}: {v}" for c, v in o_cung.items()]})
    from app.kb import trang_tuvi as ttv          # SEO-K: 12 vị trí theo chi đặt ở trang sao (trước lặp ở 12 trang sao × cung)
    muc.append({"tieu_de": L("trang_tv.sao.o_12_chi", "{ten} ở 12 chi: độ sáng và sao đi cùng", ten=T),
                "doan": L("trang_tv.sao.o_12_chi_doan",
                          "Cung nào chứa {ten} cũng rơi vào một trong 12 chi. Ở mỗi chi, độ sáng (bảng Nam phái), "
                          "chính tinh đi cùng và chính tinh ở cung đối diện là cố định:", ten=T),
                "danh_sach": ttv.theo_chi_sao(ten)})
    from app.kb import trang_co_thu as tct      # TV-CTP: câu Cốt Tuỷ Phú nhắc sao này (≤ 2 câu, trỏ về trang trụ)
    if (ct := tct.muc_trich(sao=ten)):
        muc.append(ct)
    muc.append({"tieu_de": L("trang.tu_soi", "Câu hỏi tự soi"), "doan": s["cau_tu_soi"]})
    hoi_dap = [{"hoi": L("trang_tv.sao.hoi_la_gi", "Sao {ten} trong Tử vi là gì?", ten=T, nghia=NG), "dap": tra_loi},
               {"hoi": L("trang_tv.sao.hoi_mat_toi", "Mặt tối của sao {ten}?", ten=T), "dap": _cau(s["mat_toi"])}]
    if "Mệnh" in o_cung:
        hoi_dap.insert(1, {"hoi": L("trang_tv.sao.hoi_menh", "Sao {ten} thủ cung Mệnh nói gì?", ten=T, cung=_ttv.tc("Mệnh")),
                           "dap": o_cung["Mệnh"]})
    ds = _ds_sao()
    i = [x for _, x in ds].index(slug)
    return _ttv.them_y_bo_sung({
        "loai": "sao", "slug": slug,
        "tieu_de": L("trang_tv.sao.tieu_de", "Sao {ten} ({han}) trong Tử vi — tính chất và 12 cung", ten=T, han=s["ten_han"]),
        "mo_ta": _cat(L("trang_tv.sao.mo_ta", "Sao {ten} ({han}), hành {hanh}: {tc} Điểm mạnh, mặt tối và ý nghĩa ở 12 cung.",
                        ten=T, han=s["ten_han"], hanh=H, tc=s["tinh_chat"])),
        "tra_loi_nhanh": tra_loi, "muc": muc, "hoi_dap": hoi_dap,
        "nguon": _ttv.nguon_kb(kb),
        "trang_thai": kb.get("trang_thai", "nhap_ai"),
        "lien_quan": [{"loai": "sao", "slug": ds[j][1]} for j in (i - 1, i + 1) if 0 <= j < len(ds)],
        # `ten` là chữ hiển thị (web vẽ nhãn) — bản Anh mang tên tiếng Anh; `ngu_hanh` là mã (web tô màu theo hành).
        "minh_hoa": {"kieu": "sao", "ten": T, "ten_han": s["ten_han"], "ngu_hanh": s["ngu_hanh"]},
        # SEO-H: 12 trang "sao ở từng cung"
        "trang_con": {"tieu_de": L("trang_tv.sao.tung_cung", "{ten} ở từng cung", ten=T),
                      "ds": [{"loai": "sao_cung", "slug": f"{_slug(ten)}-cung-{_slug(c)}"} for c in o_cung]},
    }, "sao", ten)


# ---- SEO-C: 12 cung Tử vi ---------------------------------------------------------
def _ds_cung() -> list[tuple[str, str]]:
    return [(ten, f"cung-{_slug(ten)}") for ten in _doc("tuvi_kb.json")["cung"]]


def _trang_cung(ten: str, slug: str) -> dict:
    kb = _doc("tuvi_kb.json")
    c = kb["cung"][ten]
    C = _ttv.tc(ten)
    tra_loi = L("trang_tv.cung.tra_loi", "Cung {cung} trong Tử vi: {y} Cung này cho thấy {xem}; nó {khong}.",
                cung=C, y=c["y_nghia"], xem=c["xem_duoc"], khong=c["khong_tra_loi"])
    muc = [{"tieu_de": L("trang_tv.cung.cho_thay", "Cung này cho thấy gì"),
            "doan": _cau(c["xem_duoc"][:1].upper() + c["xem_duoc"][1:])},
           {"tieu_de": L("trang_tv.cung.khong_tra_loi", "Cung này không trả lời được gì"),
            "doan": _cau(c["khong_tra_loi"][:1].upper() + c["khong_tra_loi"][1:])},
           {"tieu_de": L("trang_tv.cung.chinh_tinh", "14 chính tinh ở cung {cung}", cung=C),
            "danh_sach": [f"{_ttv.ts(sao)}: {o[ten]}" for sao, o in kb["sao_cung"].items() if ten in o]},
           {"tieu_de": L("trang_tv.cung.tu_hoa", "Tứ hoá rơi vào cung {cung}", cung=C),
            "danh_sach": [L("trang_tv.cung.tu_hoa_dong", "Hoá {h}: {x}", h=_ttv.th(h), x=o[ten])
                          for h, o in kb["tu_hoa_cung"].items() if ten in o]}]
    if ten in kb.get("chu_de_han", {}):
        muc.append({"tieu_de": L("trang_tv.cung.han", "Khi đại hạn, lưu niên đi qua cung {cung}", cung=C),
                    "doan": kb["chu_de_han"][ten]})
    muc.append({"tieu_de": L("trang.tu_soi", "Câu hỏi tự soi"), "doan": c["cau_tu_soi"]})
    hoi_dap = [{"hoi": L("trang_tv.cung.hoi_la_gi", "Cung {cung} trong Tử vi nói về điều gì?", cung=C), "dap": _cau(c["y_nghia"])},
               {"hoi": L("trang_tv.cung.hoi_cu_the", "Cung {cung} có đoán được chuyện cụ thể không?", cung=C),
                "dap": _cau(L("trang_tv.cung.dap_cu_the", "Không — cung {cung} {khong}; nó cho thấy {xem}",
                              cung=C, khong=c["khong_tra_loi"], xem=c["xem_duoc"]))}]
    ds = _ds_cung()
    i = [x for _, x in ds].index(slug)
    return _ttv.them_y_bo_sung({
        "loai": "cung", "slug": slug,
        "tieu_de": L("trang_tv.cung.tieu_de", "Cung {cung} trong Tử vi — ý nghĩa và 14 chính tinh", cung=C),
        "mo_ta": _cat(L("trang_tv.cung.mo_ta", "Cung {cung} Tử vi: {y} 14 chính tinh và tứ hoá ở cung {cung}, kèm câu hỏi tự soi.",
                        cung=C, y=c["y_nghia"])),
        "tra_loi_nhanh": tra_loi, "muc": muc, "hoi_dap": hoi_dap,
        "nguon": _ttv.nguon_kb(kb),
        "trang_thai": kb.get("trang_thai", "nhap_ai"),
        "lien_quan": [{"loai": "cung", "slug": ds[j % len(ds)][1]} for j in (i - 1, i + 1)],
        # `vong` là nhãn hiển thị (web vẽ vòng 12 cung theo `chi_so`) — bản Anh mang tên tiếng Anh.
        "minh_hoa": {"kieu": "cung", "chi_so": list(kb["cung"]).index(ten), "vong": _ttv.vong_hien()},
        # SEO-I: 4 trang "Hoá X ở cung này"
        "trang_con_hoa": {"tieu_de": L("trang_tv.cung.trang_con_hoa", "Tứ hoá ở cung {cung}", cung=C),
                          "ds": [{"loai": "hoa_cung", "slug": f"hoa-{_slug(h)}-cung-{_slug(ten)}"} for h in kb["tu_hoa_cung"]
                                 if ten in kb["tu_hoa_cung"][h]]},
        # SEO-H: 14 trang "chính tinh ở cung này"
        "trang_con": {"tieu_de": L("trang_tv.cung.trang_con", "14 chính tinh ở cung {cung}", cung=C),
                      "ds": [{"loai": "sao_cung", "slug": f"{_slug(sao)}-cung-{_slug(ten)}"}
                             for sao, o in kb["sao_cung"].items() if ten in o]},
    }, "cung", ten)


# ---- SEO-C: 10 thập thần · 10 nhật chủ Bát tự --------------------------------------
# EN-ALL GĐ 3: chữ khuôn qua `L()` (data/en/loi/trang_battu.json), tên riêng qua `kb/ten` — bản Việt giữ nguyên từng byte.
def _hoa1(s: str) -> str:
    return _cau(s[:1].upper() + s[1:])


def _ds_thap_than() -> list[tuple[str, str]]:
    return [(ten, _slug(ten)) for ten in _doc("battu_kb.json")["thap_than"]]


def _trang_thap_than(ten: str, slug: str) -> dict:
    kb = _doc("battu_kb.json")
    t = kb["thap_than"][ten]
    tt = _tn.ten("thap_than", ten)
    pin = (_tn.muc("thap_than", ten) or {}).get("pinyin", "")
    nhom = _tn.ten("nhom_thap_than", t["nhom"])
    tra_loi = L("trang_bt.tt.tra_loi", "{ten} trong Bát tự thuộc nhóm {nhom}, nói về {y_thuong} Tính cách thường gặp: {tc}.",
                ten=tt, pin=pin, nhom=nhom, y=t["y_nghia"], y_thuong=t["y_nghia"][:1].lower() + t["y_nghia"][1:].replace(":", ","),
                tc=t["tinh_cach"])
    muc = [{"tieu_de": L("trang_bt.tt.tinh_cach", "Tính cách"), "doan": _hoa1(t["tinh_cach"])},
           {"tieu_de": L("trang_bt.tt.khi_nhieu", "Khi {ten} quá nhiều", ten=tt), "doan": _hoa1(t["khi_nhieu"])},
           {"tieu_de": L("trang_bt.tt.khi_thieu", "Khi thiếu {ten}", ten=tt), "doan": _hoa1(t["khi_thieu"])},
           {"tieu_de": L("trang_bt.tt.nam_nu", "Với nam, với nữ"),
            "danh_sach": [L("trang_bt.tt.nam", "Với nam: {x}.", x=t["nam"]), L("trang_bt.tt.nu", "Với nữ: {x}.", x=t["nu"])]},
           {"tieu_de": L("trang.tu_soi", "Câu hỏi tự soi"), "doan": t["cau_tu_soi"]}]
    cv = (kb.get("co_van_thap_than") or {}).get(ten)      # KT-TT: câu nguyên văn Uyên Hải Tử Bình + tóm ý
    if cv:
        muc.insert(-1, {"tieu_de": L("trang_bt.tt.co_van", "Uyên Hải Tử Bình nói gì về {ten}", ten=tt), "doan": cv["y"],
                        "danh_sach": [L("trang_bt.tt.co_van_van", "Nguyên văn: 「{han}」", han=h) for h in cv["han"]]})
    hoi_dap = [{"hoi": L("trang_bt.tt.hoi_la_gi", "{ten} trong Bát tự là gì?", ten=tt, pin=pin), "dap": tra_loi},
               {"hoi": L("trang_bt.tt.hoi_nhieu", "Lá số nhiều {ten} thì sao?", ten=tt), "dap": L("trang_bt.tt.dap_nhieu", "Khi {ten} quá nhiều, người ấy dễ {x}.", ten=tt, x=t["khi_nhieu"].removeprefix("dễ "),
                                                                    X=_hoa1(t["khi_nhieu"]))}]
    ds = _ds_thap_than()
    i = [x for _, x in ds].index(slug)
    return {
        "loai": "thap_than", "slug": slug,
        "tieu_de": L("trang_bt.tt.tieu_de", "{ten} trong Bát tự (thập thần) — ý nghĩa, khi nhiều, khi thiếu", ten=tt, pin=pin),
        "mo_ta": _cat(L("trang_bt.tt.mo_ta", "{ten} — thập thần nhóm {nhom}: {y} Tính cách, khi quá nhiều, khi thiếu và câu hỏi tự soi.",
                        ten=tt, pin=pin, nhom=nhom, y=t["y_nghia"])),
        "tra_loi_nhanh": tra_loi, "muc": muc, "hoi_dap": hoi_dap,
        "nguon": list(kb["source"].values()),
        "trang_thai": kb.get("trang_thai", "nhap_ai"),
        "lien_quan": [{"loai": "thap_than", "slug": ds[j % len(ds)][1]} for j in (i - 1, i + 1)],
        "minh_hoa": _mh_thap_than(ten),
    }


_MUA = {"xuan": "Sinh mùa xuân", "ha": "Sinh mùa hạ", "thu": "Sinh mùa thu", "dong": "Sinh mùa đông"}


def _ds_nhat_chu() -> list[tuple[str, str]]:
    return [(can, f"nhat-chu-{_slug(can)}") for can in _doc("battu_kb.json")["nhat_chu"]]


def _trang_nhat_chu(can: str, slug: str) -> dict:
    kb = _doc("battu_kb.json")
    n = kb["nhat_chu"][can]
    nh = kb["ngu_hanh"].get(n["ngu_hanh"], {})
    c, h = _tn.ten("can", can), _tn.ten("hanh", n["ngu_hanh"])
    loai_can = _tn.nghia("can", can) or ""          # "Yang Wood" — chỉ mẫu câu bản Anh dùng
    tra_loi = L("trang_bt.nc.tra_loi", "Nhật chủ {can} (hành {hanh}) mang hình tượng {ht}: {tc}. Điểm mạnh: {dm}. Mặt tối: {mt}.",
                can=c, hanh=h, loai=loai_can, ht=n["hinh_tuong"], tc=n["tinh_chat"], dm=n["diem_manh"], mt=n["mat_toi"])
    muc = [{"tieu_de": L("trang_bt.nc.diem_manh", "Điểm mạnh"), "doan": _hoa1(n["diem_manh"])},
           {"tieu_de": L("trang_bt.nc.mat_toi", "Mặt tối"), "doan": _hoa1(n["mat_toi"])},
           {"tieu_de": L("trang_bt.nc.theo_mua", "Theo mùa sinh"),
            # Câu KB tiếng Việt đã mở bằng "Mùa xuân …" → không thêm nhãn "Sinh mùa xuân:" (DUYET-12)
            "danh_sach": [v if v.startswith("Mùa ") else f"{L(f'trang_bt.nc.mua.{k}', _MUA[k])}: {v}"
                          for k, v in n["mua"].items() if k in _MUA]}]
    if nh:
        muc.append({"tieu_de": L("trang_bt.nc.hanh", "Hành {hanh}", hanh=h), "danh_sach": [
            L("trang_bt.nc.hanh_tinh_chat", "Tính chất: {x}.", x=nh["tinh_chat"]), _hoa1(nh["khi_thieu"]),
            _hoa1(nh["khi_thua"]), L("trang_bt.nc.hanh_ung_dung", "Ứng dụng dân gian: {x}.", x=nh["ung_dung"])]})
    ct = (kb.get("co_tho") or {}).get(can)          # KT-TT: bài «thể tượng» của can trong Uyên Hải Tử Bình
    if ct:
        muc.append({"tieu_de": L("trang_bt.nc.co_tho", "Uyên Hải Tử Bình tả can {can} thế nào", can=c, loai=loai_can), "doan": ct["y"],
                    "danh_sach": [L("trang_bt.nc.co_tho_van", "Nguyên văn (thiên «Can chi thể tượng»): 「{han}」", han=ct["han"])]})
    muc.append({"tieu_de": L("trang.tu_soi", "Câu hỏi tự soi"), "doan": n["cau_tu_soi"]})
    hoi_dap = [{"hoi": L("trang_bt.nc.hoi_nguoi", "Nhật chủ {can} là người thế nào?", can=c, loai=loai_can), "dap": tra_loi},
               {"hoi": L("trang_bt.nc.hoi_dong", "Nhật chủ {can} sinh mùa đông thì sao?", can=c, loai=loai_can),
                "dap": n["mua"].get("dong", "")}]
    ds = _ds_nhat_chu()
    i = [x for _, x in ds].index(slug)
    return {
        "loai": "nhat_chu", "slug": slug,
        "tieu_de": L("trang_bt.nc.tieu_de", "Nhật chủ {can} ({hanh}) trong Bát tự — tính cách và mùa sinh",
                     can=c, hanh=h, loai=loai_can),
        "mo_ta": _cat(L("trang_bt.nc.mo_ta", "Nhật chủ {can}, hình tượng {ht}: {tc}. Điểm mạnh, mặt tối, ảnh hưởng mùa sinh.",
                        can=c, loai=loai_can, ht=n["hinh_tuong"], tc=n["tinh_chat"])),
        "tra_loi_nhanh": tra_loi, "muc": muc, "hoi_dap": [h for h in hoi_dap if h["dap"]],
        "nguon": list(kb["source"].values()),
        "trang_thai": kb.get("trang_thai", "nhap_ai"),
        "lien_quan": [{"loai": "nhat_chu", "slug": ds[j % len(ds)][1]} for j in (i - 1, i + 1)],
        "minh_hoa": _mh_nhat_chu(can),
    }


_TRANG = {"cung": (_ds_cung, _trang_cung), "thap_than": (_ds_thap_than, _trang_thap_than),
          "nhat_chu": (_ds_nhat_chu, _trang_nhat_chu)}
from app.kb import trang_thanso as _tts  # noqa: E402 — SEO-G: cụm trang thần số theo nhu cầu tìm kiếm
_TRANG.update(_tts.TRANG)
from app.kb import trang_tuvi as _ttv  # noqa: E402 — SEO-H: 168 trang sao × cung Tử vi
_TRANG.update(_ttv.TRANG)
from app.kb import trang_menh as _tm  # noqa: E402 — SEO-J: 76 trang "sinh năm X mệnh gì"
_TRANG.update(_tm.TRANG)
from app.kb import trang_phongthuy as _tpt  # noqa: E402 — Y5: dấu hiệu nhà ở (bo_tri) /phong-thuy/dau-hieu
_TRANG.update(_tpt.TRANG)
from app.kb import trang_co_thu as _tct  # noqa: E402 — TV-CTP: cổ thư Tử vi /tu-vi/co-thu (Đẩu Số Cốt Tuỷ Phú)
_TRANG.update(_tct.TRANG)
from app.kb import trang_nhan_tuong as _tnt  # noqa: E402 — NT-1: bộ vị gương mặt /nhan-tuong/bo-vi
_TRANG.update(_tnt.TRANG)
from app.kb import trang_tarot as _ttr  # noqa: E402 — TR-1: 78 lá bài Tarot /tarot/la-bai
_TRANG.update(_ttr.TRANG)
from app.kb import trang_chiem_tinh as _tch  # noqa: E402 — CHT-1: 12 cung hoàng đạo /chiem-tinh/cung-hoang-dao
_TRANG.update(_tch.TRANG)
_TEN_NGAN = {**_tts.TEN_NGAN, **_ttv.TEN_NGAN, **_tm.TEN_NGAN, **_tpt.TEN_NGAN, **_tct.TEN_NGAN, **_tnt.TEN_NGAN, **_ttr.TEN_NGAN, **_tch.TEN_NGAN}
from app.kb import y_chinh_tu_dong as _yct  # noqa: E402
from app.kb import bo_sung as _bs  # noqa: E402 — SEO-M: nội dung bổ sung trang mỏng (KB bo_sung_<loai>.json)
# EN-ALL GĐ 2: danh sách (khoá, slug Việt) luôn dựng ở ngữ cảnh tiếng Việt — slug là KHOÁ URL, không đổi theo ngôn ngữ
# (trước đây lá bài dựng slug từ tên đã phủ tiếng Anh → bản Anh 404 với slug Việt).
_TRANG = {k: (ngon_ngu.theo_viet(ds), _bs.boc(dung)) for k, (ds, dung) in _TRANG.items()}


# ---- API công khai của module -------------------------------------------------
@nap.nho
def _ten_ngan(loai: str, slug: str) -> str:
    """Tên ngắn của một trang (cho link liên quan). EN-1 HT-2: nhớ kết quả — mỗi link trước đây dựng lại cả danh sách
    slug của loại trang (O(n²), mục lục 564 trang mất ~1,35 s). Dữ liệu KB tĩnh trong một bản deploy."""
    if loai == "so":
        return L("trang_ts.ten_ngan.so", "Số {so}", so=slug[3:])
    if loai == "que":
        k = slug.split("-")[1]
        return L("trang_kd.ten_ngan", "Quẻ {que}", que=_tn.ten("que_ten", _doc('kinhdich_kb.json')['que'][k]['ten']))
    if loai in _TRANG:
        ten = dict((s, t) for t, s in _TRANG[loai][0]())[slug]
        if loai in _TEN_NGAN:
            return _TEN_NGAN[loai](ten)
        if loai == "thap_than":
            return _tn.ten("thap_than", ten)
        if loai == "nhat_chu":
            return L("trang_bt.ten_ngan.nhat_chu", "Nhật chủ {can}", can=_tn.ten("can", ten), loai=_tn.nghia("can", ten) or "")
        return {"cung": L("trang_tv.ten_ngan.cung", "Cung {cung}", cung=_ttv.tc(ten))}[loai]
    return L("trang_tv.ten_ngan.sao", "Sao {ten}", ten=_ttv.ts(dict((s, t) for t, s in _ds_sao())[slug]))


# SEO-P (2026-11-16) — H2 tự đứng được: heading chung lặp ở mọi trang của cụm ("Mặt tối", "Sách xưa nói gì"…) mang tên chủ
# thể của trang, để Google / AI trích riêng một mục vẫn biết mục nói về sao, quẻ, số nào. Chỉ bản Việt (bản Anh có mẫu
# câu riêng). {s} = chủ thể viết thường đầu (giữa câu), {S} = viết hoa đầu (đầu câu).
_H2_CHUNG = {
    "Sách xưa nói gì": "Sách xưa nói gì về {s}", "Cách đọc truyền thống": "Cách đọc truyền thống về {s}", "Câu hỏi tự soi": "Câu hỏi tự soi {ve} {s}",
    "Mặt tối": "Mặt tối của {s}", "Mặt tối cần để ý": "Mặt tối cần để ý của {s}", "Điểm mạnh": "Điểm mạnh của {s}",
    "Lời khuyên": "Lời khuyên của {s}", "Trích dẫn": "Trích dẫn về {s}", "Theo từng lĩnh vực": "Ý nghĩa {s} theo từng lĩnh vực",
    "Hiểu đơn giản": "Hiểu {s} đơn giản", "Sáu hào (hào từ)": "Sáu hào của {s} (hào từ)",
    "Quái từ và Đại tượng": "Quái từ và Đại tượng của {s}", "Biểu hiện thường gặp": "Biểu hiện thường gặp của {s}",
    "Cung này cho thấy gì": "{S} cho thấy gì", "Cung này không trả lời được gì": "{S} không trả lời được gì",
    "Tính cách": "Tính cách người có {s}", "Với nam, với nữ": "{S} với nam, với nữ", "Theo mùa sinh": "{S} theo mùa sinh",
    "Khi nào bạn mang số kép này": "Khi nào bạn mang {s}", "Nên đọc thế nào": "Nên đọc {s} thế nào",
    "Dễ hoà ở đâu": "{S} dễ hoà ở đâu", "Dễ va ở đâu": "{S} dễ va ở đâu", "Cùng làm gì để êm": "{S} cùng làm gì để êm",
    "Vai trò dễ toả sáng": "Vai trò dễ toả sáng của {s}", "Môi trường làm việc hợp": "Môi trường làm việc hợp với {s}",
    "Thế mạnh trong công việc": "Thế mạnh trong công việc của {s}", "Cái bẫy nghề nghiệp": "Cái bẫy nghề nghiệp của {s}",
    "Thường hợp kiểu người": "{S} thường hợp kiểu người nào", "Hôn nhân": "Hôn nhân của {s}", "Cách yêu": "Cách yêu của {s}",
    "Dấu hiệu đang lệch nhịp": "Dấu hiệu {s} đang lệch nhịp trong tình cảm",
    "Điểm mù trong tình cảm": "Điểm mù trong tình cảm của {s}", "Cần được": "{S} cần được gì trong tình yêu",
    "Gợi ý": "Gợi ý cho {s}", "Chủ đề của năm": "Chủ đề của {s}", "Nên làm": "Nên làm gì trong {s}",
    "Nên tránh": "Nên tránh gì trong {s}", "Hay gặp trong năm này": "Hay gặp gì trong {s}",
    "Nên hiểu thế nào": "Nên hiểu {s} thế nào", "Ý nghĩa": "Ý nghĩa {s}", "Lưu ý khi đọc": "Lưu ý khi đọc {s}",
    "Màu và nhóm nghề theo ngũ hành (dân gian)": "Màu và nhóm nghề hợp {s} (dân gian)",
    "Hay gặp ở đâu, liên quan chuyện gì": "{S}: hay gặp ở đâu, liên quan chuyện gì",
    "Việc nên làm theo chi phí": "Cách xử lý {s} theo chi phí", "Nhìn theo đời sống hiện đại": "{S} nhìn theo đời sống hiện đại",
    "Tự kiểm tra nhà bạn": "Tự kiểm tra nhà bạn: {s}", "Dân gian nói gì": "Dân gian nói gì về {s}",
    "Theo từng chuyện": "{S} theo từng chuyện", "Xuôi và ngược": "{S} xuôi và ngược",
    "Bốn trường phái đọc lá này thế nào": "Bốn trường phái đọc {s} thế nào",
    "Việc nên làm khi rút được lá này": "Việc nên làm khi rút được {s}",
    "Hình trên lá (bộ Waite 1909)": "Hình trên {s} (bộ Waite 1909)",
}
_GIU_HOA = ("thap_than", "sao_cung", "hoa_cung")          # chủ thể là tên riêng (Thực Thần, Tử Vi ở…, Hoá Lộc…)
_NGUOI = ("nghe", "tinh_yeu", "menh_nam")                   # chủ thể là người → "Câu hỏi tự soi cho …"


def _chu_the(loai: str, slug: str) -> str | None:
    import re as _re
    tn = _ten_ngan(loai, slug)
    so = _re.search(r"\d+", tn)
    if loai in ("nghe", "tinh_yeu") and so:
        return f"người số {so.group()}"
    if loai == "menh_nam" and so:
        return f"người sinh năm {so.group()}"
    if loai == "la_bai":
        return f"lá {tn}"
    if loai in ("bo_vi", "co_thu"):
        return None
    tn = tn.replace(" (Chaldea)", "")
    return tn if loai in _GIU_HOA else tn[:1].lower() + tn[1:]


def _h2_rieng(t: dict) -> None:
    s = _chu_the(t["loai"], t["slug"])
    if not s:
        return
    ve = "cho" if t["loai"] in _NGUOI else "về"
    for m in t["muc"]:
        if (mau := _H2_CHUNG.get(m["tieu_de"])):
            m["tieu_de"] = mau.format(s=s, S=s[:1].upper() + s[1:], ve=ve)


def _hoan_tat(t: dict) -> dict:
    if not t.get("y_chinh") and ngon_ngu.la_viet() and (yc := _yct.tao(t)):
        t["y_chinh"] = yc           # KB-TT1: ý chính rút từ chính trang → có ảnh tóm tắt (alt + ImageObject) cho họ chưa có KB bổ sung
    elif not t.get("y_chinh") and not ngon_ngu.la_viet() and t.get("loai") == "sao_cung":
        # EN-ALL GĐ 4: bản Anh có cùng SỐ ý chính như bản Việt (bản Việt quyết), chữ rút từ trang tiếng Anh.
        vi = ngon_ngu.theo_viet(_lay)(t["loai"], t["slug"]) or {}
        if yc := _ttv.y_chinh_en(t, len(vi.get("y_chinh") or [])):
            t["y_chinh"] = yc
    elif not t.get("y_chinh") and not ngon_ngu.la_viet() and t.get("loai") == "bo_vi":
        # EN-ALL GĐ 8: cùng khe như `y_chinh_tu_dong._bo_vi`, SỐ ý do bản Việt quyết, chữ rút từ trang tiếng Anh.
        vi = ngon_ngu.theo_viet(_lay)(t["loai"], t["slug"]) or {}
        if yc := _tnt.y_chinh_en(t, len(vi.get("y_chinh") or [])):
            t["y_chinh"] = yc
    if t.get("y_chinh") and ngon_ngu.la_viet() and any(len(y) > _yct.TOI_DA for y in t["y_chinh"]):
        t["y_chinh"] = [y if len(y) <= _yct.TOI_DA else _yct._cat(y) for y in t["y_chinh"]]   # lá bài: ý dài tràn khung ảnh
    if ngon_ngu.la_viet():
        _h2_rieng(t)
    _td.gan(t)                      # EEAT-1: chủ biên / tác giả / thẩm định (thẩm định → "da_duyet")
    # SEO-K (2026-10-21): nháp có phần riêng < 20 % trong họ trang → tạm không index (vẫn có link, .md).
    t["index"] = t["trang_thai"] == "da_duyet" or (INDEX_NHAP_AI and not _dr.thap(t["loai"], t["slug"]))
    for l in (t["lien_quan"] + (t.get("trang_con") or {}).get("ds", []) + (t.get("trang_con_hoa") or {}).get("ds", [])
              + [x for m in t["muc"] for x in m.get("xem_them", [])]):
        l["tieu_de"] = _ten_ngan(l["loai"], l["slug"])
    # SEO-L4: ngày thật theo sổ băm nội dung (kb/ngay_cap_nhat.py); thẩm định mới hơn thì lấy ngày thẩm định.
    dang, sua = _ncn.ngay(t["loai"], t["slug"], CAP_NHAT)
    t["ngay_dang"] = dang
    t["cap_nhat"] = max(sua, (t["tham_dinh"] or {}).get("ngay", ""))
    if not ngon_ngu.la_viet():
        # EN-ALL GĐ 2: slug Anh của chính trang + mọi link tới trang kiến thức khác (web dựng URL /en/… từ đây). Bản Việt
        # không mang trường này → đầu ra bản Việt giữ nguyên từng byte.
        t["slug_en"] = _sle.cua(t["loai"], t["slug"])
        for l in (t["lien_quan"] + (t.get("trang_con") or {}).get("ds", []) + (t.get("trang_con_hoa") or {}).get("ds", [])
                  + [x for m in t["muc"] for x in m.get("xem_them", [])]):
            if l.get("loai") in LOAI:
                l["slug_en"] = _sle.cua(l["loai"], l["slug"])
    return t


def lay(loai: str, slug: str) -> dict | None:
    """Trang kiến thức theo slug Việt; bản Anh nhận cả slug Anh (EN-ALL GĐ 2)."""
    if not ngon_ngu.la_viet() and loai in LOAI:
        slug = _sle.ve_viet(loai, slug) or slug
    return _lay(loai, slug)


def _lay(loai: str, slug: str) -> dict | None:
    if loai == "so" and slug.startswith("so-") and slug[3:] in _SO:
        return _hoan_tat(_bs.ap(_trang_so(slug[3:])))
    if loai == "que":
        for k, s in _ds_que():
            if s == slug:
                return _hoan_tat(_bs.ap(_trang_que(k, s)))     # KB-TT3: nội dung bổ sung 64 quẻ
    if loai == "sao":
        for ten, s in _ds_sao():
            if s == slug:
                return _hoan_tat(_bs.ap(_trang_sao(ten, s)))     # KB-TT1: nội dung bổ sung cho 14 chính tinh
    if loai in _TRANG:
        ds, dung = _TRANG[loai]
        for ten, s in ds():
            if s == slug:
                return _hoan_tat(dung(ten, s))
    return None


def danh_sach() -> list[dict]:
    """Mục lục gọn cho sitemap / trang chủ đề (không kèm nội dung)."""
    ra = []
    for loai, slugs in (("so", [f"so-{s}" for s in _SO]), ("que", [s for _, s in _ds_que()]),
                        ("sao", [s for _, s in _ds_sao()]),
                        *((l, [s for _, s in ds()]) for l, (ds, _) in _TRANG.items())):
        for slug in slugs:
            t = lay(loai, slug)
            assert t is not None
            ra.append({k: t[k] for k in ("loai", "slug", "slug_en", "tieu_de", "mo_ta", "trang_thai", "index", "cap_nhat", "ngay_dang",
                                       "chu_bien", "tac_gia", "tham_dinh", "bien_soan") if k in t})
    return ra
